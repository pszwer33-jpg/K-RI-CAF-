import crypto from 'node:crypto';
import { Router } from 'express';
import {
  TABLES,
  TIME_SLOTS,
  bookings,
  getTableStatus,
  waitlistRequests,
} from '../data/store.js';

export const tablesRouter = Router();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^0\d{8,9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 1. ดึงสถานะโต๊ะทั้งหมด (ว่าง / จองแล้ว / เต็ม)
tablesRouter.get('/tables', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const date = DATE_PATTERN.test(String(req.query.date || '')) ? String(req.query.date) : today;
  const time = TIME_SLOTS.includes(String(req.query.time || '')) ? String(req.query.time) : '12:30';

  const result = TABLES.map((table) => ({
    table,
    ...getTableStatus(table.id, date, time),
  }));

  res.json({
    date,
    time,
    summary: {
      available: result.filter((t) => t.status === 'available').length,
      reserved: result.filter((t) => t.status === 'reserved').length,
      full: result.filter((t) => t.status === 'full').length,
    },
    tables: result,
  });
});

// 2. ดึงรายการจองของวันที่เลือก
tablesRouter.get('/bookings', (req, res) => {
  const date = req.query.date ? String(req.query.date) : null;
  const list = date ? bookings.filter((b) => b.date === date) : bookings;
  res.json({ bookings: list });
});

// 3. บันทึกการจองโต๊ะใหม่
tablesRouter.post('/bookings', (req, res) => {
  const { date, time, tableId, guests = 2, customerName = '', phone = '', email = '' } = req.body || {};
  const cleanPhone = String(phone).replace(/[\s-]/g, '');
  const table = TABLES.find((t) => t.id === tableId);

  if (!DATE_PATTERN.test(String(date)) || !TIME_SLOTS.includes(String(time)) || !table) {
    return res.status(400).json({ error: 'ข้อมูลวันที่ เวลา หรือหมายเลขโต๊ะไม่ถูกต้อง' });
  }
  if (String(customerName).trim().length < 2 || !PHONE_PATTERN.test(cleanPhone) || !EMAIL_PATTERN.test(String(email).trim())) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อ เบอร์โทรศัพท์ และอีเมลให้ถูกต้อง' });
  }

  const current = getTableStatus(table.id, date, time);
  if (current.status !== 'available') {
    return res.status(409).json({ error: `โต๊ะ ${table.code} ถูกจองแล้วหรือเต็มในเวลานี้` });
  }

  const record = {
    bookingCode: `KORI-TB-${crypto.randomInt(1000, 10000)}`,
    date,
    time,
    tableId: table.id,
    tableCode: table.code,
    zoneName: table.zoneName,
    guests: Number(guests),
    customerName: String(customerName).trim(),
    phone: cleanPhone,
    email: String(email).trim(),
  };

  bookings.push(record);
  return res.status(201).json({ booking: record });
});

// 4. บันทึกคำขอแจ้งเตือนเมื่อโต๊ะว่าง
tablesRouter.post('/waitlist', (req, res) => {
  const { date, time, zoneId } = req.body || {};
  if (!DATE_PATTERN.test(String(date)) || !TIME_SLOTS.includes(String(time))) {
    return res.status(400).json({ error: 'ข้อมูลไม่ถูกต้อง' });
  }
  const entry = {
    id: `WL-${crypto.randomInt(1000, 10000)}`,
    date,
    time,
    zoneId,
    createdAt: new Date().toISOString(),
  };
  waitlistRequests.push(entry);
  return res.status(201).json({ waitlist: entry });
});
