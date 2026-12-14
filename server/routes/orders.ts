import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { addOrder, getMenuItemById, listOrders, type OrderItemLine } from '../data/store.ts';

export const ordersRouter = Router();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}$/;
const PHONE_PATTERN = /^0\d{8,9}$/;
const VALID_MODES = new Set(['delivery', 'pickup']);
const VALID_PAYMENTS = new Set(['promptpay', 'card', 'cod']);

ordersRouter.get('/orders', (_req: Request, res: Response) => {
  const summaries = listOrders().map((order) => ({
    orderId: order.orderId,
    mode: order.mode,
    orderDate: order.orderDate,
    orderTime: order.orderTime,
    total: order.total,
    status: order.status,
    itemCount: order.items.reduce((sum, line) => sum + line.qty, 0),
    createdAt: order.createdAt,
  }));

  res.json({ orders: summaries });
});

ordersRouter.post('/orders', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const mode = typeof body.mode === 'string' ? body.mode.trim() : '';
  const orderDate = typeof body.orderDate === 'string' ? body.orderDate.trim() : '';
  const orderTime = typeof body.orderTime === 'string' ? body.orderTime.trim() : '';
  const receiverName = typeof body.receiverName === 'string' ? body.receiverName.trim() : '';
  const receiverPhone = typeof body.receiverPhone === 'string'
    ? body.receiverPhone.replace(/[\s-]/g, '')
    : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const paymentMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod.trim() : '';
  const simulateFailedPayment = Boolean(body.simulateFailedPayment);
  const rawItems: unknown = body.items;

  if (!VALID_MODES.has(mode)) {
    res.status(400).json({ error: 'รูปแบบรับสินค้าไม่ถูกต้อง' });
    return;
  }
  if (!DATE_PATTERN.test(orderDate) || !TIME_PATTERN.test(orderTime)) {
    res.status(400).json({ error: 'กรุณาระบุวันที่และเวลาให้ถูกต้อง' });
    return;
  }
  if (receiverName.length < 2 || receiverName.length > 100) {
    res.status(400).json({ error: 'กรุณากรอกชื่อผู้รับสินค้า' });
    return;
  }
  if (!PHONE_PATTERN.test(receiverPhone)) {
    res.status(400).json({ error: 'กรุณากรอกเบอร์โทรศัพท์ 9–10 หลัก' });
    return;
  }
  if (mode === 'delivery' && (address.length < 8 || address.length > 300)) {
    res.status(400).json({ error: 'กรุณาระบุที่อยู่สำหรับจัดส่งอาหารให้ครบถ้วน' });
    return;
  }
  if (!VALID_PAYMENTS.has(paymentMethod)) {
    res.status(400).json({ error: 'วิธีชำระเงินไม่ถูกต้อง' });
    return;
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 62) {
    res.status(400).json({ error: 'ไม่พบรายการสินค้าในคำสั่งซื้อ' });
    return;
  }

  // Verify every item against canonical server-side menu pricing
  const verifiedLines: OrderItemLine[] = [];
  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') {
      res.status(400).json({ error: 'ข้อมูลรายการสินค้าไม่ถูกต้อง' });
      return;
    }
    const id = typeof (entry as { id?: unknown }).id === 'string' ? (entry as { id: string }).id.trim() : '';
    const qty = Number((entry as { qty?: unknown }).qty);
    const menuItem = getMenuItemById(id);

    if (!menuItem || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      res.status(400).json({ error: `รายการสินค้า ${id || 'ที่เลือก'} ไม่ถูกต้อง` });
      return;
    }

    verifiedLines.push({
      id: menuItem.id,
      name: menuItem.name,
      unitPrice: menuItem.price,
      qty,
      lineTotal: menuItem.price * qty,
    });
  }

  if (simulateFailedPayment) {
    res.status(402).json({
      error: 'ตรวจสอบการชำระเงินไม่สำเร็จ กรุณาตรวจสอบวงเงินหรือเปลี่ยนวิธีชำระเงินแล้วลองใหม่อีกครั้ง',
    });
    return;
  }

  const subtotal = verifiedLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const deliveryFee = mode === 'delivery' && subtotal > 0 && subtotal < 500 ? 35 : 0;
  const total = subtotal + deliveryFee;
  const orderId = `KORI-ORD-${crypto.randomInt(1000, 10000)}`;

  const savedOrder = addOrder({
    orderId,
    mode: mode as 'delivery' | 'pickup',
    orderDate,
    orderTime,
    receiverName,
    receiverPhone,
    address: mode === 'delivery' ? address : 'รับที่ร้าน KŌRI CAFÉ',
    paymentMethod: paymentMethod as 'promptpay' | 'card' | 'cod',
    items: verifiedLines,
    subtotal,
    deliveryFee,
    total,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({ order: savedOrder });
});
