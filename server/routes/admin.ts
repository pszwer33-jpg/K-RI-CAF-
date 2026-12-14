import { Router, type Request, type Response } from 'express';
import {
  claimInitialAdminPasscode,
  extractBearerToken,
  getAdminAuthMode,
  issueAdminToken,
  requireAdmin,
  verifyAdminPasscode,
  verifyAdminToken,
} from '../auth/adminAuth.ts';
import {
  cancelBooking,
  clearTableOverride,
  getAllTablesWithStatus,
  getTableById,
  isValidTimeSlot,
  listBookingsForSlot,
  listOrders,
  listWaitlist,
  setTableOverride,
  updateOrderStatus,
  type OrderStatus,
} from '../data/store.ts';
import type { TableStatus } from '../../src/data/cafeData.ts';

export const adminRouter = Router();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const VALID_TABLE_STATUS = new Set<TableStatus>(['available', 'reserved', 'full']);
const VALID_ORDER_STATUS = new Set<OrderStatus>(['confirmed', 'preparing', 'delivering', 'completed']);

// ตรวจสอบสถานะการตั้งรหัสผ่านแอดมินและสิทธิ์ปัจจุบัน
adminRouter.get('/status', (req: Request, res: Response) => {
  const mode = getAdminAuthMode();
  const token = extractBearerToken(req);
  const authenticated = verifyAdminToken(token);

  res.json({
    mode,
    configured: mode !== 'unclaimed',
    authenticated,
  });
});

// ตั้งรหัสผ่านแอดมินครั้งแรก (ใช้ได้ครั้งเดียวเมื่อยังไม่ได้ตั้งค่า ADMIN_PASSCODE)
adminRouter.post('/claim', (req: Request, res: Response) => {
  if (getAdminAuthMode() !== 'unclaimed') {
    res.status(409).json({ error: 'ระบบแอดมินถูกล็อกด้วยรหัสผ่านแล้ว กรุณาเข้าสู่ระบบ' });
    return;
  }

  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 6 || passcode.length > 128) {
    res.status(400).json({ error: 'กรุณาตั้งรหัสผ่านแอดมินอย่างน้อย 6 ตัวอักษร' });
    return;
  }

  const claimed = claimInitialAdminPasscode(passcode);
  if (!claimed) {
    res.status(409).json({ error: 'มีการตั้งค่ารหัสผ่านแอดมินไปแล้ว' });
    return;
  }

  const token = issueAdminToken();
  res.status(201).json({ token, mode: getAdminAuthMode() });
});

// เข้าสู่ระบบแอดมิน
adminRouter.post('/login', (req: Request, res: Response) => {
  const mode = getAdminAuthMode();
  if (mode === 'unclaimed') {
    res.status(409).json({ error: 'กรุณาตั้งรหัสผ่านแอดมินครั้งแรกก่อนเข้าสู่ระบบ' });
    return;
  }

  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode || !verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'รหัสผ่านแอดมินไม่ถูกต้อง' });
    return;
  }

  const token = issueAdminToken();
  res.json({ token, mode });
});

// ========== เส้นทางเฉพาะแอดมินเท่านั้น (Protected by requireAdmin) ==========
adminRouter.use(requireAdmin);

adminRouter.get('/dashboard', (req: Request, res: Response) => {
  const today = new Date().toISOString().split('T')[0];
  const date = typeof req.query.date === 'string' && DATE_PATTERN.test(req.query.date)
    ? req.query.date
    : today;
  const time = typeof req.query.time === 'string' && isValidTimeSlot(req.query.time)
    ? req.query.time
    : '12:30';

  const tables = getAllTablesWithStatus(date, time);
  const bookings = listBookingsForSlot(date);
  const orders = listOrders();
  const waitlist = listWaitlist();

  res.json({
    date,
    time,
    tables,
    bookings,
    orders,
    waitlist,
    metrics: {
      totalBookings: bookings.length,
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
      availableTables: tables.filter((t) => t.status === 'available').length,
      reservedTables: tables.filter((t) => t.status === 'reserved').length,
      fullTables: tables.filter((t) => t.status === 'full').length,
    },
  });
});

adminRouter.patch('/tables/status', (req: Request, res: Response) => {
  const date = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
  const time = typeof req.body?.time === 'string' ? req.body.time.trim() : '';
  const tableId = typeof req.body?.tableId === 'string' ? req.body.tableId.trim() : '';
  const action = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
  const detail = typeof req.body?.detail === 'string' ? req.body.detail.trim().slice(0, 80) : '';

  if (!DATE_PATTERN.test(date) || !isValidTimeSlot(time) || !getTableById(tableId)) {
    res.status(400).json({ error: 'ข้อมูลวันที่ เวลา หรือหมายเลขโต๊ะไม่ถูกต้อง' });
    return;
  }

  if (action === 'reset') {
    clearTableOverride(date, time, tableId);
    res.json({ ok: true });
    return;
  }

  if (!VALID_TABLE_STATUS.has(action as TableStatus)) {
    res.status(400).json({ error: 'สถานะโต๊ะไม่ถูกต้อง' });
    return;
  }

  const defaultDetail =
    action === 'available'
      ? `ว่าง (อัปเดตโดยแอดมิน)`
      : action === 'reserved'
      ? detail || 'จองแล้ว (จัดการโดยแอดมิน)'
      : detail || 'เต็ม (จัดการโดยแอดมิน)';

  setTableOverride(date, time, tableId, action as TableStatus, defaultDetail);
  res.json({ ok: true });
});

adminRouter.delete('/bookings/:bookingCode', (req: Request, res: Response) => {
  const bookingCode = typeof req.params.bookingCode === 'string' ? req.params.bookingCode.trim() : '';
  if (!bookingCode || !cancelBooking(bookingCode)) {
    res.status(404).json({ error: 'ไม่พบรหัสการจองที่ต้องการยกเลิก' });
    return;
  }
  res.json({ ok: true });
});

adminRouter.patch('/orders/:orderId/status', (req: Request, res: Response) => {
  const orderId = typeof req.params.orderId === 'string' ? req.params.orderId.trim() : '';
  const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';

  if (!VALID_ORDER_STATUS.has(status as OrderStatus)) {
    res.status(400).json({ error: 'สถานะคำสั่งซื้อไม่ถูกต้อง' });
    return;
  }

  const updated = updateOrderStatus(orderId, status as OrderStatus);
  if (!updated) {
    res.status(404).json({ error: 'ไม่พบคำสั่งซื้อที่ต้องการอัปเดต' });
    return;
  }

  res.json({ order: updated });
});
