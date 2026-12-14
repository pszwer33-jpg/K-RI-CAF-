import { Router } from 'express';
import { MENU_ITEMS } from '../data/store.js';

export const menuRouter = Router();

// ดึงเมนูทั้งหมด 62 รายการ พร้อมตัวกรองหมวดหมู่และคำค้นหา
menuRouter.get('/menu', (req, res) => {
  const category = String(req.query.category || 'all').trim();
  const q = String(req.query.q || '').trim().toLowerCase();

  const items = MENU_ITEMS.filter((item) => {
    const matchCat = category === 'all' || item.category === category;
    const matchQ = !q || item.name.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  res.json({
    total: items.length,
    category,
    items,
  });
});
