export const TABLES = [
  { id: 'G1', code: 'G1', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 2, feature: 'ริมกระจกสวนหิน' },
  { id: 'G2', code: 'G2', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 4, feature: 'มุมต้นซากุระ' },
  { id: 'G3', code: 'G3', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 4, feature: 'โซฟาริมหน้าต่าง' },
  { id: 'G4', code: 'G4', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 6, feature: 'โต๊ะกลุ่มชมสวน' },
  { id: 'M1', code: 'M1', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 2, feature: 'ใกล้ตู้เบเกอรี่' },
  { id: 'M2', code: 'M2', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 2, feature: 'มุมเงียบสงบ' },
  { id: 'M3', code: 'M3', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 4, feature: 'โต๊ะไม้โอ๊คกลางห้อง' },
  { id: 'M4', code: 'M4', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 4, feature: 'มีปลั๊กไฟทำงาน' },
  { id: 'M5', code: 'M5', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 6, feature: 'โต๊ะประชุมเล็ก' },
  { id: 'M6', code: 'M6', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 8, feature: 'โต๊ะกลุ่มใหญ่' },
  { id: 'S1', code: 'S1', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 1, feature: 'หน้าบาร์ชงมัทฉะ' },
  { id: 'S2', code: 'S2', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 1, feature: 'หน้าบาร์ดริปกาแฟ' },
  { id: 'S3', code: 'S3', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 2, feature: 'คู่ริมเคาน์เตอร์' },
  { id: 'S4', code: 'S4', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 2, feature: 'มุมสงบพร้อมปลั๊ก' },
];

export const TIME_SLOTS = ['09:30', '11:00', '12:30', '14:00', '16:00', '18:00', '19:30'];

export const PRESET_TABLE_STATUS = {
  '09:30': { G1: { status: 'reserved', detail: 'จองแล้ว (09:30 น.)' }, M3: { status: 'reserved', detail: 'จองแล้ว (09:30 น.)' } },
  '11:00': { G2: { status: 'reserved', detail: 'จองแล้ว (11:00 น.)' }, G4: { status: 'full', detail: 'เต็ม (6/6 ที่นั่ง)' }, M5: { status: 'reserved', detail: 'จองแล้ว (11:00 น.)' }, S1: { status: 'reserved', detail: 'จองแล้ว (11:00 น.)' } },
  '12:30': { G1: { status: 'reserved', detail: 'จองแล้ว (คุณกมล)' }, G2: { status: 'full', detail: 'เต็ม (4/4 ที่นั่ง)' }, G3: { status: 'full', detail: 'เต็ม (4/4 ที่นั่ง)' }, G4: { status: 'reserved', detail: 'จองแล้ว (กลุ่ม 6 ท่าน)' }, M1: { status: 'reserved', detail: 'จองแล้ว (12:30 น.)' }, M3: { status: 'full', detail: 'เต็ม (4/4 ที่นั่ง)' }, M5: { status: 'reserved', detail: 'จองแล้ว (12:30 น.)' }, S1: { status: 'full', detail: 'เต็ม' } },
  '14:00': { G3: { status: 'reserved', detail: 'จองแล้ว (14:00 น.)' }, M2: { status: 'reserved', detail: 'จองแล้ว (14:00 น.)' }, M6: { status: 'full', detail: 'เต็ม (8/8 ที่นั่ง)' } },
  '16:00': { G1: { status: 'full', detail: 'เต็ม' }, G2: { status: 'reserved', detail: 'จองแล้ว (16:00 น.)' }, M4: { status: 'reserved', detail: 'จองแล้ว (16:00 น.)' }, S2: { status: 'reserved', detail: 'จองแล้ว (16:00 น.)' } },
  '18:00': { G1: { status: 'full', detail: 'เต็ม' }, G2: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' }, G3: { status: 'full', detail: 'เต็ม' }, G4: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' }, M1: { status: 'full', detail: 'เต็ม' }, M2: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' }, M3: { status: 'full', detail: 'เต็ม' }, M4: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' }, M5: { status: 'full', detail: 'เต็ม' }, M6: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' }, S1: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' } },
  '19:30': { G4: { status: 'reserved', detail: 'จองแล้ว (19:30 น.)' }, M4: { status: 'reserved', detail: 'จองแล้ว (19:30 น.)' } },
};

export const MENU_ITEMS = [
  { id: 'm01', name: '01. Espresso', category: 'coffee', price: 70 },
  { id: 'm02', name: '02. Americano', category: 'coffee', price: 75 },
  { id: 'm03', name: '03. Honey Americano', category: 'coffee', price: 90 },
  { id: 'm04', name: '04. Orange Americano', category: 'coffee', price: 95 },
  { id: 'm05', name: '05. Latte', category: 'coffee', price: 85 },
  { id: 'm06', name: '06. Cappuccino', category: 'coffee', price: 85 },
  { id: 'm07', name: '07. Mocha', category: 'coffee', price: 95 },
  { id: 'm08', name: '08. Caramel Macchiato', category: 'coffee', price: 95 },
  { id: 'm09', name: '09. Vanilla Latte', category: 'coffee', price: 95 },
  { id: 'm10', name: '10. Coconut Latte', category: 'coffee', price: 100 },
  { id: 'm11', name: '11. Matcha Latte', category: 'matcha_tea', price: 105 },
  { id: 'm12', name: '12. Premium Matcha', category: 'matcha_tea', price: 125 },
  { id: 'm13', name: '13. Strawberry Matcha', category: 'matcha_tea', price: 115 },
  { id: 'm14', name: '14. Coconut Matcha', category: 'matcha_tea', price: 115 },
  { id: 'm15', name: '15. Honey Matcha', category: 'matcha_tea', price: 110 },
  { id: 'm16', name: '16. Matcha Float', category: 'matcha_tea', price: 125 },
  { id: 'm17', name: '17. Hojicha Latte', category: 'matcha_tea', price: 105 },
  { id: 'm18', name: '18. Thai Milk Tea', category: 'matcha_tea', price: 75 },
  { id: 'm19', name: '19. Green Tea Latte', category: 'matcha_tea', price: 85 },
  { id: 'm20', name: '20. Peach Tea', category: 'matcha_tea', price: 90 },
  { id: 'm21', name: '21. Strawberry Milk', category: 'special', price: 90 },
  { id: 'm22', name: '22. Fresh Milk', category: 'special', price: 70 },
  { id: 'm23', name: '23. Cocoa Latte', category: 'special', price: 85 },
  { id: 'm24', name: '24. Dark Chocolate', category: 'special', price: 95 },
  { id: 'm25', name: '25. Vanilla Milk', category: 'special', price: 80 },
  { id: 'm26', name: '26. Yuzu Honey', category: 'special', price: 95 },
  { id: 'm27', name: '27. Lychee Rose', category: 'special', price: 95 },
  { id: 'm28', name: '28. Mango Smoothie', category: 'special', price: 100 },
  { id: 'm29', name: '29. Strawberry Smoothie', category: 'special', price: 100 },
  { id: 'm30', name: '30. Blueberry Yogurt', category: 'special', price: 105 },
  { id: 'm31', name: '31. Strawberry Soda', category: 'soda', price: 75 },
  { id: 'm32', name: '32. Blue Hawaii Soda', category: 'soda', price: 75 },
  { id: 'm33', name: '33. Lemon Soda', category: 'soda', price: 75 },
  { id: 'm34', name: '34. Honey Lemon Soda', category: 'soda', price: 85 },
  { id: 'm35', name: '35. Yuzu Soda', category: 'soda', price: 95 },
  { id: 'm36', name: '36. Lychee Soda', category: 'soda', price: 80 },
  { id: 'm37', name: '37. Apple Soda', category: 'soda', price: 80 },
  { id: 'm38', name: '38. Grape Soda', category: 'soda', price: 80 },
  { id: 'm39', name: '39. Passion Fruit Soda', category: 'soda', price: 85 },
  { id: 'm40', name: '40. Plum Soda', category: 'soda', price: 85 },
  { id: 'm41', name: '41. Basque Cheesecake', category: 'bakery', price: 105 },
  { id: 'm42', name: '42. Matcha Roll Cake', category: 'bakery', price: 95 },
  { id: 'm43', name: '43. Strawberry Shortcake', category: 'bakery', price: 110 },
  { id: 'm44', name: '44. Chocolate Brownie', category: 'bakery', price: 75 },
  { id: 'm45', name: '45. Butter Croissant', category: 'bakery', price: 75 },
  { id: 'm46', name: '46. Chocolate Croissant', category: 'bakery', price: 85 },
  { id: 'm47', name: '47. Japanese Pancake', category: 'bakery', price: 115 },
  { id: 'm48', name: '48. Blueberry Cheesecake', category: 'bakery', price: 105 },
  { id: 'm49', name: '49. Chocolate Cake', category: 'bakery', price: 95 },
  { id: 'm50', name: '50. Matcha Cheesecake', category: 'bakery', price: 115 },
  { id: 'm51', name: '51. Dorayaki', category: 'japanese_dessert', price: 65 },
  { id: 'm52', name: '52. Matcha Mochi', category: 'japanese_dessert', price: 75 },
  { id: 'm53', name: '53. Strawberry Mochi', category: 'japanese_dessert', price: 85 },
  { id: 'm54', name: '54. Taiyaki', category: 'japanese_dessert', price: 75 },
  { id: 'm55', name: '55. Japanese Dango', category: 'japanese_dessert', price: 75 },
  { id: 'm56', name: '56. Warabi Mochi', category: 'japanese_dessert', price: 85 },
  { id: 'm57', name: '57. Japanese Waffle', category: 'japanese_dessert', price: 89 },
  { id: 'm58', name: '58. Matcha Tiramisu', category: 'japanese_dessert', price: 115 },
  { id: 'm59', name: '59. Japanese Pudding', category: 'japanese_dessert', price: 75 },
  { id: 'm60', name: '60. Anmitsu', category: 'japanese_dessert', price: 95 },
  { id: 'm61', name: '61. Kurobuta Katsu Sando', category: 'food', price: 220 },
  { id: 'm62', name: '62. Japanese Beef Curry Rice', category: 'food', price: 245 },
];

export const bookings = [];
export const orders = [];
export const waitlistRequests = [];
const tableOverrides = new Map();

export function setTableOverride(date, time, tableId, status, detail) {
  tableOverrides.set(`${date}_${time}_${tableId}`, { status, detail });
}

export function getTableStatus(tableId, date, time) {
  const override = tableOverrides.get(`${date}_${time}_${tableId}`);
  if (override) return override;

  const userMatch = bookings.find(
    (b) => b.date === date && b.time === time && b.tableId === tableId
  );
  if (userMatch) {
    return { status: 'reserved', detail: `จองแล้ว (คุณ${userMatch.customerName})` };
  }
  const preset = PRESET_TABLE_STATUS[time]?.[tableId];
  if (preset) return preset;

  const table = TABLES.find((t) => t.id === tableId);
  return { status: 'available', detail: `ว่าง · ${table?.seats ?? 2} ที่นั่ง` };
}
