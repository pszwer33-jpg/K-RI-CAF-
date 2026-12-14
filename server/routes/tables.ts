import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import {
  addBooking,
  addWaitlistRequest,
  getAllTablesWithStatus,
  getTableById,
  getTableStatus,
  isValidTimeSlot,
  listBookingsForSlot,
} from '../data/store.ts';

export const tablesRouter = Router();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^0\d{8,9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ZONES = new Set(['garden', 'indoor', 'counter']);

tablesRouter.get('/tables', (req: Request, res: Response) => {
  const today = new Date().toISOString().split('T')[0];
  const date = typeof req.query.date === 'string' && DATE_PATTERN.test(req.query.date)
    ? req.query.date
    : today;
  const time = typeof req.query.time === 'string' && isValidTimeSlot(req.query.time)
    ? req.query.time
    : '12:30';

  const tables = getAllTablesWithStatus(date, time);
  const summary = {
    available: tables.filter((t) => t.status === 'available').length,
    reserved: tables.filter((t) => t.status === 'reserved').length,
    full: tables.filter((t) => t.status === 'full').length,
  };

  res.json({ date, time, summary, tables });
});

tablesRouter.get('/bookings', (req: Request, res: Response) => {
  const date = typeof req.query.date === 'string' && DATE_PATTERN.test(req.query.date)
    ? req.query.date
    : undefined;
  const time = typeof req.query.time === 'string' && isValidTimeSlot(req.query.time)
    ? req.query.time
    : undefined;

  const records = listBookingsForSlot(date, time).map((b) => ({
    bookingCode: b.bookingCode,
    date: b.date,
    time: b.time,
    tableId: b.tableId,
    tableCode: b.tableCode,
    zoneName: b.zoneName,
    guests: b.guests,
    customerName: b.customerName,
  }));

  res.json({ bookings: records });
});

tablesRouter.post('/bookings', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const date = typeof body.date === 'string' ? body.date.trim() : '';
  const time = typeof body.time === 'string' ? body.time.trim() : '';
  const tableId = typeof body.tableId === 'string' ? body.tableId.trim() : '';
  const guests = Number(body.guests);
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.replace(/[\s-]/g, '') : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';

  if (!DATE_PATTERN.test(date)) {
    res.status(400).json({ error: 'รูปแบบวันที่ไม่ถูกต้อง' });
    return;
  }
  if (!isValidTimeSlot(time)) {
    res.status(400).json({ error: 'ช่วงเวลาที่เลือกไม่ถูกต้อง' });
    return;
  }
  const table = getTableById(tableId);
  if (!table) {
    res.status(400).json({ error: 'ไม่พบหมายเลขโต๊ะที่เลือก' });
    return;
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 12) {
    res.status(400).json({ error: 'จำนวนผู้เข้าใช้บริการต้องอยู่ระหว่าง 1–12 ท่าน' });
    return;
  }
  if (customerName.length < 2 || customerName.length > 100) {
    res.status(400).json({ error: 'กรุณากรอกชื่อผู้จอง (2–100 ตัวอักษร)' });
    return;
  }
  if (!PHONE_PATTERN.test(phone)) {
    res.status(400).json({ error: 'กรุณากรอกเบอร์โทรศัพท์ 9–10 หลัก' });
    return;
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    res.status(400).json({ error: 'กรุณากรอกอีเมลให้ถูกต้อง' });
    return;
  }

  const currentStatus = getTableStatus(table.id, date, time);
  if (currentStatus.status !== 'available') {
    res.status(409).json({
      error: `โต๊ะ ${table.code} เวลา ${time} น. ถูกจองแล้วหรือเต็ม กรุณาเลือกโต๊ะอื่น`,
    });
    return;
  }

  const bookingCode = `KORI-TB-${crypto.randomInt(1000, 10000)}`;
  const record = addBooking({
    bookingCode,
    date,
    time,
    tableId: table.id,
    tableCode: table.code,
    zoneName: table.zoneName,
    guests,
    customerName,
    email,
    phone,
  });

  res.status(201).json({ booking: record });
});

tablesRouter.post('/waitlist', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const date = typeof body.date === 'string' ? body.date.trim() : '';
  const time = typeof body.time === 'string' ? body.time.trim() : '';
  const zoneId = typeof body.zoneId === 'string' ? body.zoneId.trim() : '';

  if (!DATE_PATTERN.test(date) || !isValidTimeSlot(time) || !VALID_ZONES.has(zoneId)) {
    res.status(400).json({ error: 'ข้อมูลสำหรับแจ้งเตือนคิวโต๊ะว่างไม่ถูกต้อง' });
    return;
  }

  const entry = addWaitlistRequest({
    id: `WL-${crypto.randomInt(1000, 10000)}`,
    date,
    time,
    zoneId: zoneId as 'garden' | 'indoor' | 'counter',
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({ waitlist: entry });
});
