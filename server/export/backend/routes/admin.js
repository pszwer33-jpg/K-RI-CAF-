import { Router } from 'express';
import {
  claimInitialAdminPasscode,
  extractBearerToken,
  getAdminAuthMode,
  issueAdminToken,
  requireAdmin,
  verifyAdminPasscode,
  verifyAdminToken,
} from '../auth/adminAuth.js';
import { TABLES, bookings, getTableStatus, orders, setTableOverride } from '../data/store.js';

export const adminRouter = Router();

adminRouter.get('/status', (req, res) => {
  const mode = getAdminAuthMode();
  const authenticated = verifyAdminToken(extractBearerToken(req));
  res.json({ mode, configured: mode !== 'unclaimed', authenticated });
});

adminRouter.post('/claim', (req, res) => {
  if (getAdminAuthMode() !== 'unclaimed') {
    return res.status(409).json({ error: 'ระบบแอดมินตั้งรหัสผ่านไว้แล้ว' });
  }
  const passcode = String(req.body?.passcode || '').trim();
  if (passcode.length < 6) {
    return res.status(400).json({ error: 'กรุณาตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร' });
  }
  claimInitialAdminPasscode(passcode);
  return res.status(201).json({ token: issueAdminToken(), mode: getAdminAuthMode() });
});

adminRouter.post('/login', (req, res) => {
  const passcode = String(req.body?.passcode || '').trim();
  if (!verifyAdminPasscode(passcode)) {
    return res.status(401).json({ error: 'รหัสผ่านแอดมินไม่ถูกต้อง' });
  }
  return res.json({ token: issueAdminToken(), mode: getAdminAuthMode() });
});

adminRouter.use(requireAdmin);

adminRouter.get('/dashboard', (req, res) => {
  const date = String(req.query.date || new Date().toISOString().split('T')[0]);
  const time = String(req.query.time || '12:30');
  const tables = TABLES.map((table) => ({ table, ...getTableStatus(table.id, date, time) }));
  res.json({
    date,
    time,
    tables,
    bookings: bookings.filter((b) => b.date === date),
    orders,
  });
});

adminRouter.patch('/tables/status', (req, res) => {
  const { date, time, tableId, status } = req.body || {};
  setTableOverride(date, time, tableId, status, `อัปเดตสถานะเป็น ${status} โดยแอดมิน`);
  res.json({ ok: true });
});

adminRouter.delete('/bookings/:bookingCode', (req, res) => {
  const idx = bookings.findIndex((b) => b.bookingCode === req.params.bookingCode);
  if (idx === -1) return res.status(404).json({ error: 'ไม่พบการจอง' });
  bookings.splice(idx, 1);
  return res.json({ ok: true });
});
