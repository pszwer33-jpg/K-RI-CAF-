import crypto from 'node:crypto';
import { Router } from 'express';
import { MENU_ITEMS, orders } from '../data/store.js';

export const ordersRouter = Router();

const PHONE_PATTERN = /^0\d{8,9}$/;
const menuMap = new Map(MENU_ITEMS.map((item) => [item.id, item]));

// 1. ดูรายการสั่งซื้อทั้งหมด
ordersRouter.get('/orders', (_req, res) => {
  res.json({ orders });
});

// 2. สร้างคำสั่งซื้อใหม่ พร้อมคำนวณราคาฝั่งหลังบ้าน
ordersRouter.post('/orders', (req, res) => {
  const {
    mode = 'delivery',
    orderDate,
    orderTime = '12:30',
    receiverName = '',
    receiverPhone = '',
    address = '',
    paymentMethod = 'promptpay',
    simulateFailedPayment = false,
    items = [],
  } = req.body || {};

  const cleanPhone = String(receiverPhone).replace(/[\s-]/g, '');
  if (String(receiverName).trim().length < 2 || !PHONE_PATTERN.test(cleanPhone)) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อและเบอร์โทรผู้รับให้ถูกต้อง' });
  }
  if (mode === 'delivery' && String(address).trim().length < 8) {
    return res.status(400).json({ error: 'กรุณาระบุที่อยู่จัดส่งให้ครบถ้วน' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'ไม่มีรายการสินค้าในตะกร้า' });
  }

  const verifiedItems = [];
  for (const row of items) {
    const menuItem = menuMap.get(row?.id);
    const qty = Number(row?.qty);
    if (!menuItem || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ error: 'ข้อมูลรายการสินค้าไม่ถูกต้อง' });
    }
    verifiedItems.push({
      id: menuItem.id,
      name: menuItem.name,
      unitPrice: menuItem.price,
      qty,
      lineTotal: menuItem.price * qty,
    });
  }

  if (simulateFailedPayment) {
    return res.status(402).json({
      error: 'ตรวจสอบการชำระเงินไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
    });
  }

  const subtotal = verifiedItems.reduce((sum, line) => sum + line.lineTotal, 0);
  const deliveryFee = mode === 'delivery' && subtotal > 0 && subtotal < 500 ? 35 : 0;
  const total = subtotal + deliveryFee;

  const saved = {
    orderId: `KORI-ORD-${crypto.randomInt(1000, 10000)}`,
    mode,
    orderDate,
    orderTime,
    receiverName: String(receiverName).trim(),
    receiverPhone: cleanPhone,
    address: mode === 'delivery' ? String(address).trim() : 'รับที่ร้าน KŌRI CAFÉ',
    paymentMethod,
    items: verifiedItems,
    subtotal,
    deliveryFee,
    total,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  orders.push(saved);
  return res.status(201).json({ order: saved });
});
