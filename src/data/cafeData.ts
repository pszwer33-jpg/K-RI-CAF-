export type MenuCategory =
  | 'all'
  | 'coffee'
  | 'matcha_tea'
  | 'special'
  | 'soda'
  | 'bakery'
  | 'japanese_dessert'
  | 'food';

export interface MenuItem {
  id: string;
  number: number;
  name: string;
  englishName: string;
  category: Exclude<MenuCategory, 'all'>;
  categoryLabel: string;
  price: number;
  prepTime: string;
  description: string;
  image?: string;
  signature?: boolean;
  signatureNote?: string;
}

export interface TableDefinition {
  id: string;
  code: string;
  zoneId: 'garden' | 'indoor' | 'counter';
  zoneName: string;
  seats: number;
  feature: string;
}

export type TableStatus = 'available' | 'reserved' | 'full';

export interface TableBookingRecord {
  bookingCode: string;
  date: string;
  time: string;
  tableId: string;
  tableCode: string;
  zoneName: string;
  guests: number;
  customerName: string;
  email: string;
  phone: string;
}

export const KORI_HERO_IMAGE = {
  src: '/assets/aistudio/_________________________K_RI_f1fdb1e2.png',
  alt: 'บรรยากาศร้าน KŌRI CAFÉ — Coffee & Matcha สไตล์ญี่ปุ่นมินิมอล พร้อมเครื่องดื่มมัทฉะและเค้ก',
};

export const KORI_FLOWCHART_IMAGE = {
  src: '/assets/aistudio/______________________K_RI_CAF___1__10dee4b9.png',
  alt: 'Flowchart การจองร้านแบบออนไลน์และการจองชิ้นเค้กหรือสั่งเครื่องดื่มล่วงหน้า ของร้าน KŌRI CAFÉ',
};

export const KORI_MENU_BOARD_IMAGE = {
  src: '/assets/aistudio/___________________________K_RI_ed82d7eb.png',
  alt: 'ป้ายเมนู KŌRI CAFÉ ครบทั้ง 60 รายการ กาแฟ มัทฉะและชา เครื่องดื่มพิเศษ โซดา เบเกอรี่ และขนมญี่ปุ่น',
};

export const TABLE_ZONES = [
  {
    id: 'garden' as const,
    name: 'โซนสวนญี่ปุ่น (Window Garden)',
    capacityLabel: '2–6 ที่นั่ง',
    description: 'มุมกระจกบานใหญ่รับแสงธรรมชาติ ชมวิวสวนหินและต้นซากุระ',
  },
  {
    id: 'indoor' as const,
    name: 'โซนห้องแอร์ (Main Hall)',
    capacityLabel: '2–8 ที่นั่ง',
    description: 'โต๊ะไม้โอ๊คขนาดกว้าง เหมาะสำหรับนั่งทำงานหรือรับประทานอาหารเป็นกลุ่ม',
  },
  {
    id: 'counter' as const,
    name: 'โซนเคาน์เตอร์สโลว์บาร์ (Slow Bar)',
    capacityLabel: '1–2 ที่นั่ง',
    description: 'ชมการชงมัทฉะและดริปกาแฟแบบใกล้ชิด พร้อมปลั๊กไฟประจำที่นั่ง',
  },
];

export const TABLES: TableDefinition[] = [
  // Garden Zone (4 tables)
  { id: 'G1', code: 'G1', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 2, feature: 'ริมกระจกสวนหิน' },
  { id: 'G2', code: 'G2', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 4, feature: 'มุมต้นซากุระ' },
  { id: 'G3', code: 'G3', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 4, feature: 'โซฟาริมหน้าต่าง' },
  { id: 'G4', code: 'G4', zoneId: 'garden', zoneName: 'โซนสวนญี่ปุ่น', seats: 6, feature: 'โต๊ะกลุ่มชมสวน' },
  // Indoor Main Hall (6 tables)
  { id: 'M1', code: 'M1', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 2, feature: 'ใกล้ตู้เบเกอรี่' },
  { id: 'M2', code: 'M2', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 2, feature: 'มุมเงียบสงบ' },
  { id: 'M3', code: 'M3', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 4, feature: 'โต๊ะไม้โอ๊คกลางห้อง' },
  { id: 'M4', code: 'M4', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 4, feature: 'มีปลั๊กไฟทำงาน' },
  { id: 'M5', code: 'M5', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 6, feature: 'โต๊ะประชุมเล็ก' },
  { id: 'M6', code: 'M6', zoneId: 'indoor', zoneName: 'โซนห้องแอร์', seats: 8, feature: 'โต๊ะกลุ่มใหญ่' },
  // Slow Bar Counter (4 seats)
  { id: 'S1', code: 'S1', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 1, feature: 'หน้าบาร์ชงมัทฉะ' },
  { id: 'S2', code: 'S2', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 1, feature: 'หน้าบาร์ดริปกาแฟ' },
  { id: 'S3', code: 'S3', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 2, feature: 'คู่ริมเคาน์เตอร์' },
  { id: 'S4', code: 'S4', zoneId: 'counter', zoneName: 'โซนสโลว์บาร์', seats: 2, feature: 'มุมสงบพร้อมปลั๊ก' },
];

export const TIME_SLOTS = ['09:30', '11:00', '12:30', '14:00', '16:00', '18:00', '19:30'];

// Pre-existing booked or full tables per time slot to clearly demonstrate "จองแล้ว" & "เต็ม"
export const PRESET_TABLE_STATUS: Record<
  string,
  Record<string, { status: Exclude<TableStatus, 'available'>; detail: string }>
> = {
  '09:30': {
    G1: { status: 'reserved', detail: 'จองแล้ว (09:30 น.)' },
    M3: { status: 'reserved', detail: 'จองแล้ว (09:30 น.)' },
  },
  '11:00': {
    G2: { status: 'reserved', detail: 'จองแล้ว (11:00 น.)' },
    G4: { status: 'full', detail: 'เต็ม (กลุ่มจองครบ 6 ที่)' },
    M5: { status: 'reserved', detail: 'จองแล้ว (11:00 น.)' },
    S1: { status: 'reserved', detail: 'จองแล้ว (11:00 น.)' },
  },
  '12:30': {
    // Busy lunch hour: all Garden tables are booked or full!
    G1: { status: 'reserved', detail: 'จองแล้ว (คุณกมล)' },
    G2: { status: 'full', detail: 'เต็ม (4/4 ที่นั่ง)' },
    G3: { status: 'full', detail: 'เต็ม (4/4 ที่นั่ง)' },
    G4: { status: 'reserved', detail: 'จองแล้ว (กลุ่ม 6 ท่าน)' },
    M1: { status: 'reserved', detail: 'จองแล้ว (12:30 น.)' },
    M3: { status: 'full', detail: 'เต็ม (4/4 ที่นั่ง)' },
    M5: { status: 'reserved', detail: 'จองแล้ว (12:30 น.)' },
    S1: { status: 'full', detail: 'เต็ม' },
  },
  '14:00': {
    G3: { status: 'reserved', detail: 'จองแล้ว (14:00 น.)' },
    M2: { status: 'reserved', detail: 'จองแล้ว (14:00 น.)' },
    M6: { status: 'full', detail: 'เต็ม (8/8 ที่นั่ง)' },
  },
  '16:00': {
    G1: { status: 'full', detail: 'เต็ม' },
    G2: { status: 'reserved', detail: 'จองแล้ว (16:00 น.)' },
    M4: { status: 'reserved', detail: 'จองแล้ว (16:00 น.)' },
    S2: { status: 'reserved', detail: 'จองแล้ว (16:00 น.)' },
  },
  '18:00': {
    // Busy dinner hour: Garden and Indoor are completely full/booked
    G1: { status: 'full', detail: 'เต็ม' },
    G2: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' },
    G3: { status: 'full', detail: 'เต็ม' },
    G4: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' },
    M1: { status: 'full', detail: 'เต็ม' },
    M2: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' },
    M3: { status: 'full', detail: 'เต็ม' },
    M4: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' },
    M5: { status: 'full', detail: 'เต็ม' },
    M6: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' },
    S1: { status: 'reserved', detail: 'จองแล้ว (18:00 น.)' },
  },
  '19:30': {
    G4: { status: 'reserved', detail: 'จองแล้ว (19:30 น.)' },
    M4: { status: 'reserved', detail: 'จองแล้ว (19:30 น.)' },
  },
};

export const MENU_ITEMS: MenuItem[] = [
  // หมวด 1: กาแฟ (Coffee) 1–10
  { id: 'm01', number: 1, name: 'Espresso', englishName: 'เอสเพรสโซ', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 70, prepTime: '4 นาที', description: 'ช็อตเอสเพรสโซสกัดสด เข้มข้นเต็มรสชาติ' },
  { id: 'm02', number: 2, name: 'Americano', englishName: 'อเมริกาโน', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 75, prepTime: '5 นาที', description: 'เอสเพรสโซคั่วกลาง-เข้ม ผสมน้ำเย็นใสสะอาด ดื่มง่าย', image: '/src/assets/images/menu_coffee_iced_1796006218362.jpg' },
  { id: 'm03', number: 3, name: 'Honey Americano', englishName: 'ฮันนี่อเมริกาโน', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 90, prepTime: '5 นาที', description: 'กาแฟดำหอมกลิ่นน้ำผึ้งดอกไม้ป่าแท้ หวานละมุน' },
  { id: 'm04', number: 4, name: 'Orange Americano', englishName: 'ออเรนจ์อเมริกาโน', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 95, prepTime: '5 นาที', description: 'เอสเพรสโซราดบนน้ำส้มคั้นสดเย็นจัด หอมสดชื่น' },
  { id: 'm05', number: 5, name: 'Latte', englishName: 'ลาเต้', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 85, prepTime: '5 นาที', description: 'กาแฟเอสเพรสโซผสานนมสดเนื้อเนียน นุ่มละมุน' },
  { id: 'm06', number: 6, name: 'Cappuccino', englishName: 'คาปูชิโน', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 85, prepTime: '5 นาที', description: 'กาแฟนมสดพร้อมฟองนมนุ่มฟู โรยผงโกโก้บางเบา' },
  { id: 'm07', number: 7, name: 'Mocha', englishName: 'มอคค่า', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 95, prepTime: '5 นาที', description: 'เอสเพรสโซเข้มข้นผสมซอสช็อกโกแลตและนมสด' },
  { id: 'm08', number: 8, name: 'Caramel Macchiato', englishName: 'คาราเมลมัคคิอาโต', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 95, prepTime: '6 นาที', description: 'นมสดวานิลลาท็อปด้วยกาแฟและซอสคาราเมลโฮมเมด' },
  { id: 'm09', number: 9, name: 'Vanilla Latte', englishName: 'วานิลลาลาเต้', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 95, prepTime: '5 นาที', description: 'ลาเต้เย็นหอมกลิ่นฝักวานิลลามาดากัสการ์' },
  { id: 'm10', number: 10, name: 'Coconut Latte', englishName: 'โคโคนัทลาเต้', category: 'coffee', categoryLabel: 'กาแฟ · Coffee', price: 100, prepTime: '5 นาที', description: 'กาแฟลาเต้ผสานความหอมหวานของน้ำมะพร้าวน้ำหอม' },

  // หมวด 2: มัทฉะและชา (Matcha & Tea) 11–20
  { id: 'm11', number: 11, name: 'Matcha Latte', englishName: 'มัทฉะลาเต้', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 105, prepTime: '5 นาที', description: 'มัทฉะอูจิตีสดผสมนมสดฮอกไกโด รสกลมกล่อม' },
  { id: 'm12', number: 12, name: 'Premium Matcha', englishName: 'มัทฉะพรีเมียมเข้มข้น', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 125, prepTime: '6 นาที', description: 'มัทฉะพรีเมียมเกรดพิธีชงชา อูมามิเข้มข้น ไม่ขมฝาด', image: '/src/assets/images/menu_matcha_uji_1796006218776.jpg', signature: true, signatureNote: 'มัทฉะพรีเมียมเข้มข้น' },
  { id: 'm13', number: 13, name: 'Strawberry Matcha', englishName: 'มัทฉะผสมสตรอว์เบอร์รี', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 115, prepTime: '6 นาที', description: 'มัทฉะเข้มข้นแยกชั้นบนซอสสตรอว์เบอร์รีและนมสด', signature: true, signatureNote: 'มัทฉะผสมสตรอว์เบอร์รี' },
  { id: 'm14', number: 14, name: 'Coconut Matcha', englishName: 'โคโคนัทมัทฉะ', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 115, prepTime: '5 นาที', description: 'มัทฉะแท้ตีสดราดบนน้ำมะพร้าวน้ำหอมเย็นสดชื่น' },
  { id: 'm15', number: 15, name: 'Honey Matcha', englishName: 'ฮันนี่มัทฉะ', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 110, prepTime: '5 นาที', description: 'มัทฉะเย็นใสไร้นม เติมความหวานธรรมชาติจากน้ำผึ้งแท้' },
  { id: 'm16', number: 16, name: 'Matcha Float', englishName: 'มัทฉะโฟลต', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 125, prepTime: '6 นาที', description: 'มัทฉะลาเต้เย็นท็อปด้วยไอศกรีมซอฟต์ครีมวานิลลา' },
  { id: 'm17', number: 17, name: 'Hojicha Latte', englishName: 'โฮจิฉะลาเต้', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 105, prepTime: '5 นาที', description: 'ชาเขียวคั่วญี่ปุ่นหอมกลิ่นคั่วอ่อนๆ คาเฟอีนต่ำ' },
  { id: 'm18', number: 18, name: 'Thai Milk Tea', englishName: 'ชาไทยนมสด', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 75, prepTime: '5 นาที', description: 'ชาไทยชงสดหอมเข้มข้น ผสมนมสดหวานพอดี' },
  { id: 'm19', number: 19, name: 'Green Tea Latte', englishName: 'ชาเขียวนมสด', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 85, prepTime: '5 นาที', description: 'ชานมเขียวรสละมุน ดื่มง่าย สดชื่นตลอดบ่าย' },
  { id: 'm20', number: 20, name: 'Peach Tea', englishName: 'ชาพีชญี่ปุ่น', category: 'matcha_tea', categoryLabel: 'มัทฉะและชา · Matcha & Tea', price: 90, prepTime: '5 นาที', description: 'ชาดำสกัดเย็นผสานกลิ่นหอมหวานของพีชขาว' },

  // หมวด 3: เครื่องดื่มพิเศษ (Special Drinks) 21–30
  { id: 'm21', number: 21, name: 'Strawberry Milk', englishName: 'นมสดสตรอว์เบอร์รี', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 90, prepTime: '5 นาที', description: 'นมสดแท้ผสมแยมสตรอว์เบอร์รีโฮมเมดเนื้อฉ่ำ' },
  { id: 'm22', number: 22, name: 'Fresh Milk', englishName: 'นมสดฮอกไกโด', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 70, prepTime: '4 นาที', description: 'นมสดพาสเจอไรส์หอมมันธรรมชาติ เสิร์ฟเย็นจัด' },
  { id: 'm23', number: 23, name: 'Cocoa Latte', englishName: 'โกโก้ลาเต้', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 85, prepTime: '5 นาที', description: 'โกโก้เข้มข้นผสานนมสดเนื้อเนียน หวานกำลังดี' },
  { id: 'm24', number: 24, name: 'Dark Chocolate', englishName: 'ดาร์กช็อกโกแลต', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 95, prepTime: '5 นาที', description: 'ช็อกโกแลตแท้ 70% เข้มข้นถึงใจสำหรับคนรักโกโก้' },
  { id: 'm25', number: 25, name: 'Vanilla Milk', englishName: 'นมสดวานิลลา', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 80, prepTime: '4 นาที', description: 'นมสดเย็นหอมกลิ่นวานิลลาอ่อนโยน ดื่มได้ทุกวัย' },
  { id: 'm26', number: 26, name: 'Yuzu Honey', englishName: 'น้ำผึ้งยูซุ', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 95, prepTime: '5 นาที', description: 'น้ำส้มยูซุแท้จากญี่ปุ่นผสมน้ำผึ้งป่า เปรี้ยวหวานชุ่มคอ' },
  { id: 'm27', number: 27, name: 'Lychee Rose', englishName: 'ลิ้นจี่กุหลาบ', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 95, prepTime: '5 นาที', description: 'น้ำลิ้นจี่จักรพรรดิผสานกลิ่นหอมละมุนของชากุหลาบ' },
  { id: 'm28', number: 28, name: 'Mango Smoothie', englishName: 'มะม่วงสมูทตี้', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 100, prepTime: '6 นาที', description: 'มะม่วงน้ำดอกไม้สุกปั่นละเอียด หอมหวานธรรมชาติ' },
  { id: 'm29', number: 29, name: 'Strawberry Smoothie', englishName: 'สตรอว์เบอร์รีสมูทตี้', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 100, prepTime: '6 นาที', description: 'สตรอว์เบอร์รีสดปั่นเนื้อเนียนเปรี้ยวหวานสดชื่น', image: '/src/assets/images/menu_strawberry_smoothie_1796006219294.jpg' },
  { id: 'm30', number: 30, name: 'Blueberry Yogurt', englishName: 'บลูเบอร์รีโยเกิร์ต', category: 'special', categoryLabel: 'เครื่องดื่มพิเศษ · Special Drinks', price: 105, prepTime: '6 นาที', description: 'โยเกิร์ตปั่นเนื้อละมุนผสานซอสบลูเบอร์รีเต็มคำ' },

  // หมวด 4: โซดา (Soda) 31–40
  { id: 'm31', number: 31, name: 'Strawberry Soda', englishName: 'สตรอว์เบอร์รีโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 75, prepTime: '4 นาที', description: 'ซอสสตรอว์เบอร์รีเข้มข้นซ่าสดชื่นกับโซดาเย็นจัด' },
  { id: 'm32', number: 32, name: 'Blue Hawaii Soda', englishName: 'บลูฮาวายโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 75, prepTime: '4 นาที', description: 'เครื่องดื่มโซดาสีฟ้าใส รสเปรี้ยวอมหวานซ่าสดชื่น' },
  { id: 'm33', number: 33, name: 'Lemon Soda', englishName: 'เลมอนโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 75, prepTime: '4 นาที', description: 'น้ำเลมอนคั้นสดผสมโซดาเย็น ซ่าตื่นตัวทันใจ' },
  { id: 'm34', number: 34, name: 'Honey Lemon Soda', englishName: 'น้ำผึ้งมะนาวโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 85, prepTime: '4 นาที', description: 'น้ำผึ้งแท้และมะนาวสดผสานความซ่าของโซดา' },
  { id: 'm35', number: 35, name: 'Yuzu Soda', englishName: 'ยูซุโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 95, prepTime: '4 นาที', description: 'ส้มยูซุญี่ปุ่นหอมสดชื่นผสมโซดาฟองละเอียด', image: '/src/assets/images/menu_yuzu_soda_1796006219210.jpg' },
  { id: 'm36', number: 36, name: 'Lychee Soda', englishName: 'ลิ้นจี่โซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 80, prepTime: '4 นาที', description: 'ความหอมหวานของลิ้นจี่ตัดกับความซ่าลงตัว' },
  { id: 'm37', number: 37, name: 'Apple Soda', englishName: 'แอปเปิลเขียวโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 80, prepTime: '4 นาที', description: 'แอปเปิลเขียวเปรี้ยวสดชื่นซ่าเต็มแก้ว' },
  { id: 'm38', number: 38, name: 'Grape Soda', englishName: 'องุ่นเคียวโฮโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 80, prepTime: '4 นาที', description: 'กลิ่นหอมองุ่นเคียวโฮญี่ปุ่นผสมโซดาเย็น' },
  { id: 'm39', number: 39, name: 'Passion Fruit Soda', englishName: 'เสาวรสโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 85, prepTime: '4 นาที', description: 'เนื้อเสาวรสสดเปรี้ยวจี๊ดจ๊าดคู่โซดาซ่า' },
  { id: 'm40', number: 40, name: 'Plum Soda', englishName: 'บ๊วยญี่ปุ่นโซดา', category: 'soda', categoryLabel: 'โซดา · Soda', price: 85, prepTime: '4 นาที', description: 'บ๊วยดองอุเมะสไตล์ญี่ปุ่น เปรี้ยวเค็มซ่าชื่นใจ' },

  // หมวด 5: เบเกอรี่ (Bakery) 41–50
  { id: 'm41', number: 41, name: 'Basque Cheesecake', englishName: 'ชีสเค้กเนื้อนุ่มหอมชีส', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 105, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'ชีสเค้กหน้าไหม้สไตล์บาสก์ เนื้อเนียนละลายในปาก', image: '/src/assets/images/menu_basque_cheesecake_1796006219785.jpg', signature: true, signatureNote: 'ชีสเค้กเนื้อนุ่มหอมชีส' },
  { id: 'm42', number: 42, name: 'Matcha Roll Cake', englishName: 'มัทฉะโรลเค้ก', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 95, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'โรลเค้กสปองจ์มัทฉะนุ่มฟูสอดไส้ครีมสดฮอกไกโด' },
  { id: 'm43', number: 43, name: 'Strawberry Shortcake', englishName: 'สตรอว์เบอร์รีชอร์ตเค้ก', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 110, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'เค้กเนื้อเบาครีมสดนมแท้สลับชั้นสตรอว์เบอร์รีสด' },
  { id: 'm44', number: 44, name: 'Chocolate Brownie', englishName: 'บราวนีช็อกโกแลต', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 75, prepTime: 'พร้อมรับ / ส่ง 10 นาที', description: 'บราวนีเนื้อหนึบเข้มข้นจากดาร์กช็อกโกแลตแท้' },
  { id: 'm45', number: 45, name: 'Butter Croissant', englishName: 'ครัวซองต์เนยสด', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 75, prepTime: 'อุ่นร้อน 8 นาที', description: 'ครัวซองต์เนยฝรั่งเศสกรอบนอกเป็นโพรงนุ่มใน' },
  { id: 'm46', number: 46, name: 'Chocolate Croissant', englishName: 'ช็อกโกแลตครัวซองต์', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 85, prepTime: 'อุ่นร้อน 8 นาที', description: 'ครัวซองต์อบกรอบสอดไส้แท่งดาร์กช็อกโกแลต' },
  { id: 'm47', number: 47, name: 'Japanese Pancake', englishName: 'ซูเฟล่แพนเค้กญี่ปุ่น', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 115, prepTime: 'อบสด 15 นาที', description: 'แพนเค้กเนื้อฟูเด้งสไตล์ญี่ปุ่นเสิร์ฟพร้อมวิปครีม' },
  { id: 'm48', number: 48, name: 'Blueberry Cheesecake', englishName: 'บลูเบอร์รีชีสเค้ก', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 105, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'ชีสเค้กเย็นฐานแครกเกอร์เนยสดราดซอสบลูเบอร์รี' },
  { id: 'm49', number: 49, name: 'Chocolate Cake', englishName: 'เค้กช็อกโกแลตหน้านิ่ม', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 95, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'เค้กช็อกโกแลตเนื้อนุ่มราดซอสฟัดจ์เข้มข้น' },
  { id: 'm50', number: 50, name: 'Matcha Cheesecake', englishName: 'มัทฉะชีสเค้ก', category: 'bakery', categoryLabel: 'เบเกอรี่ · Bakery', price: 115, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'ชีสเค้กเนื้อเนียนผสานรสเข้มข้นของมัทฉะแท้' },

  // หมวด 6: ขนมญี่ปุ่น (Japanese Desserts) 51–60
  { id: 'm51', number: 51, name: 'Dorayaki', englishName: 'โดรายากิถั่วแดง', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 65, prepTime: '10 นาที', description: 'แพนเค้กเนื้อนุ่มสอดไส้ถั่วแดงอะซึกิกวนหวานน้อย' },
  { id: 'm52', number: 52, name: 'Matcha Mochi', englishName: 'โมจิมัทฉะครีมสด', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 75, prepTime: '10 นาที', description: 'แป้งโมจิเหนียวนุ่มห่อไส้ครีมมัทฉะเข้มข้น' },
  { id: 'm53', number: 53, name: 'Strawberry Mochi', englishName: 'ไดฟุกุสตรอว์เบอร์รี', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 85, prepTime: '10 นาที', description: 'โมจิแป้งนุ่มห่อถั่วแดงกวนและสตรอว์เบอร์รีสดทั้งลูก' },
  { id: 'm54', number: 54, name: 'Taiyaki', englishName: 'ไทยากิไส้ถั่วแดง / คัสตาร์ด', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 75, prepTime: 'อบสด 10 นาที', description: 'ขนมรูปปลากรอบนอกนุ่มใน หอมกลิ่นเนยและวานิลลา' },
  { id: 'm55', number: 55, name: 'Japanese Dango', englishName: 'ดังโงะสามสี / ซอสมิตาราชิ', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 75, prepTime: '10 นาที', description: 'แป้งดังโงะย่างหอมเหนียวนุ่มราดซอสหวานเค็มญี่ปุ่น' },
  { id: 'm56', number: 56, name: 'Warabi Mochi', englishName: 'วาราบิโมจิผงคินาโกะ', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 85, prepTime: '10 นาที', description: 'วาราบิโมจิเนื้อเด้งละลายในปากคลุกผงถั่วคินาโกะและคุโรมิตสึ' },
  { id: 'm57', number: 57, name: 'Japanese Waffle', englishName: 'วาฟเฟิลญี่ปุ่นเบอร์รีครีม', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 89, prepTime: 'อบสด 10 นาที', description: 'วาฟเฟิลสไตล์ญี่ปุ่นกรอบนอกนุ่มในพร้อมผลไม้เบอร์รี' },
  { id: 'm58', number: 58, name: 'Matcha Tiramisu', englishName: 'ทีรามิสุรสมัทฉะ', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 115, prepTime: 'พร้อมรับ / ส่ง 15 นาที', description: 'ทีรามิสุมาสคาร์โปเนสลับชั้นเลดี้ฟิงเกอร์ซอสมัทฉะอูจิ', image: '/src/assets/images/menu_matcha_tiramisu_1796006219966.jpg', signature: true, signatureNote: 'ทีรามิสุรสมัทฉะ' },
  { id: 'm59', number: 59, name: 'Japanese Pudding', englishName: 'คัสตาร์ดพุดดิ้งญี่ปุ่น', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 75, prepTime: 'พร้อมรับ / ส่ง 10 นาที', description: 'พุดดิ้งเนื้อนุ่มละมุนราดซอสคาราเมลไหม้หอมกรุ่น' },
  { id: 'm60', number: 60, name: 'Anmitsu', englishName: 'อันมิตสึรวมมิตรญี่ปุ่น', category: 'japanese_dessert', categoryLabel: 'ขนมญี่ปุ่น · Japanese Desserts', price: 95, prepTime: '10 นาที', description: 'วุ้นคันเต็น ถั่วแดงกวน โมจิ และผลไม้รวมราดน้ำเชื่อมคุโรมิตสึ' },

  // หมวด 7: อาหารจานเดียว (Food Delivery) 61–62
  { id: 'm61', number: 61, name: 'Kurobuta Katsu Sando', englishName: 'แซนด์วิชหมูทอดคุโรบูตะ', category: 'food', categoryLabel: 'อาหารจานเดียว · Food', price: 220, prepTime: '15 นาที', description: 'ขนมปังโชกุปังปิ้งเนยสด ประกบสันนอกหมูคุโรบูตะทอดกรอบและซอสทงคัตสึ' },
  { id: 'm62', number: 62, name: 'Japanese Beef Curry Rice', englishName: 'ข้าวแกงกะหรี่ญี่ปุ่นไข่นุ่ม', category: 'food', categoryLabel: 'อาหารจานเดียว · Food', price: 245, prepTime: '18 นาที', description: 'ซอสแกงกะหรี่เคี่ยว 12 ชั่วโมง เสิร์ฟพร้อมข้าวญี่ปุ่นและไข่ข้นเนื้อเนียน' },
];

export const SERVICE_BENEFITS = [
  {
    title: 'วัตถุดิบคุณภาพ คัดสรรอย่างพิถีพิถัน',
    description: 'ใช้ผงมัทฉะแท้จากญี่ปุ่น เมล็ดกาแฟคั่วสด และวัตถุดิบเบเกอรี่ทำสดใหม่ทุกวัน',
  },
  {
    title: 'บรรยากาศสไตล์ญี่ปุ่น มินิมอล อบอุ่น',
    description: 'ตรวจสถานะโต๊ะว่าง จองแล้ว หรือเต็มได้ชัดเจนรายโต๊ะ พร้อมแนะนำช่วงเวลาอื่นทันที',
  },
  {
    title: 'เมนูครบ 60+ รายการในที่เดียว',
    description: 'ครอบคลุมกาแฟ มัทฉะ เครื่องดื่มพิเศษ โซดา เบเกอรี่ ขนมญี่ปุ่น และอาหารจานเดียว',
  },
  {
    title: 'สะดวกทั้งรับหน้าร้านและส่งถึงบ้าน',
    description: 'รับแจ้งเตือนยืนยันการจองโต๊ะและสถานะคำสั่งซื้อครบถ้วนทุกขั้นตอน',
  },
];
