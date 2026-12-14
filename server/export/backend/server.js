import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { adminRouter } from './routes/admin.js';
import { tablesRouter } from './routes/tables.js';
import { menuRouter } from './routes/menu.js';
import { ordersRouter } from './routes/orders.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ตรวจสถานะระบบหลังบ้าน
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'kori-cafe-backend' });
});

// แยก Router ตามระบบหลังบ้าน
app.use('/api', tablesRouter);      // ระบบจองโต๊ะ (ว่าง / จองแล้ว / เต็ม)
app.use('/api', menuRouter);        // ระบบเมนูอาหารและเครื่องดื่ม 62 รายการ
app.use('/api', ordersRouter);      // ระบบตะกร้า คำนวณราคา และจัดส่ง
app.use('/api/admin', adminRouter); // ระบบเฉพาะแอดมิน (Admin Only)

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KŌRI CAFÉ Backend running at http://localhost:${PORT}`);
});
