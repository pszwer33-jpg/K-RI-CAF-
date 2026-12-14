import { Router, type Request, type Response } from 'express';
import { MENU_ITEMS } from '../data/store.ts';

export const menuRouter = Router();

const VALID_CATEGORIES = new Set([
  'all',
  'coffee',
  'matcha_tea',
  'special',
  'soda',
  'bakery',
  'japanese_dessert',
  'food',
]);

menuRouter.get('/menu', (req: Request, res: Response) => {
  const rawCategory = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'all';
  const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

  const items = MENU_ITEMS.filter((item) => {
    const matchCategory = category === 'all' || item.category === category;
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.englishName.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchCategory && matchQuery;
  });

  res.json({
    total: items.length,
    category,
    items,
  });
});
