import { Router, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { requireAdmin } from '../auth/adminAuth.ts';
import { exportStoreSnapshot } from '../data/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

export const downloadZipRouter = Router();

interface ZipEntryInput {
  name: string;
  data: Buffer;
}

const SEPARATED_FILES_SPEC = [
  {
    src: 'server/export/backend/server.js',
    path: 'server.js',
  },
  {
    src: 'server/export/backend/auth/adminAuth.js',
    path: 'auth/adminAuth.js',
  },
  {
    src: 'server/export/backend/routes/admin.js',
    path: 'routes/admin.js',
  },
  {
    src: 'server/export/backend/routes/tables.js',
    path: 'routes/tables.js',
  },
  {
    src: 'server/export/backend/routes/menu.js',
    path: 'routes/menu.js',
  },
  {
    src: 'server/export/backend/routes/orders.js',
    path: 'routes/orders.js',
  },
  {
    src: 'server/export/backend/data/store.js',
    path: 'data/store.js',
  },
  {
    src: 'server/export/backend/package.json',
    path: 'package.json',
  },
  {
    src: 'server/export/kori-cafe-source.html',
    path: 'public/index.html',
  },
];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function buildZipBuffer(entries: ZipEntryInput[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;
  const { dosTime, dosDate } = toDosTimeDate(new Date());

  for (const entry of entries) {
    const cleanName = entry.name.replace(/\\/g, '/').replace(/^\/+/, '');
    const nameBuf = Buffer.from(cleanName, 'utf8');
    const uncompressed = entry.data;
    const compressed = zlib.deflateRawSync(uncompressed);
    const useDeflate = compressed.length < uncompressed.length;
    const payload = useDeflate ? compressed : uncompressed;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(uncompressed);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

function readConfinedFile(relPath: string): Buffer | null {
  const resolved = path.resolve(PROJECT_ROOT, relPath);
  if (!resolved.startsWith(PROJECT_ROOT + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return null;
  }
  return fs.readFileSync(resolved);
}

function pushFile(entries: ZipEntryInput[], srcRel: string, zipPath: string): void {
  const data = readConfinedFile(srcRel);
  if (data) {
    entries.push({ name: zipPath, data });
  }
}

function pushJson(entries: ZipEntryInput[], zipPath: string, payload: unknown): void {
  entries.push({
    name: zipPath,
    data: Buffer.from(JSON.stringify(payload, null, 2), 'utf8'),
  });
}

function collectDirectoryEntries(
  relDir: string,
  zipPrefix: string,
  out: ZipEntryInput[],
  skipDirs: Set<string> = new Set()
): void {
  const baseDir = path.resolve(PROJECT_ROOT, relDir);
  if (!baseDir.startsWith(PROJECT_ROOT + path.sep) || !fs.existsSync(baseDir)) {
    return;
  }

  const stack = [baseDir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const items = fs.readdirSync(current, { withFileTypes: true });
    for (const item of items) {
      if (
        item.name === 'node_modules' ||
        item.name === 'dist' ||
        item.name === '.git' ||
        item.name.startsWith('.env') ||
        skipDirs.has(item.name)
      ) {
        continue;
      }
      const absPath = path.resolve(current, item.name);
      if (!absPath.startsWith(baseDir + path.sep)) {
        continue;
      }
      if (item.isDirectory()) {
        stack.push(absPath);
      } else if (item.isFile()) {
        const relFromBase = path.relative(baseDir, absPath).replace(/\\/g, '/');
        out.push({
          name: `${zipPrefix}/${relFromBase}`,
          data: fs.readFileSync(absPath),
        });
      }
    }
  }
}

function sendZip(res: Response, filename: string, entries: ZipEntryInput[]): void {
  const zipBuffer = buildZipBuffer(entries);
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', String(zipBuffer.length));
  res.send(zipBuffer);
}

function appendTablesSystemFiles(prefix: string, entries: ZipEntryInput[]): void {
  const snapshot = exportStoreSnapshot();
  pushFile(entries, 'server/routes/tables.ts', `${prefix}/backend/tables.ts`);
  pushFile(entries, 'server/export/backend/routes/tables.js', `${prefix}/backend-js/tables.js`);
  pushFile(entries, 'server/data/store.ts', `${prefix}/backend/store.ts`);
  pushFile(entries, 'src/components/TableBookingSection.tsx', `${prefix}/frontend/TableBookingSection.tsx`);
  pushFile(entries, 'src/data/cafeData.ts', `${prefix}/shared/cafeData.ts`);
  pushJson(entries, `${prefix}/data/tables.json`, snapshot.tables);
  pushJson(entries, `${prefix}/data/bookings.json`, snapshot.bookings);
  pushJson(entries, `${prefix}/data/waitlist.json`, snapshot.waitlist);
  pushJson(entries, `${prefix}/data/table-overrides.json`, snapshot.tableOverrides);
}

function appendMenuOrdersSystemFiles(prefix: string, entries: ZipEntryInput[]): void {
  const snapshot = exportStoreSnapshot();
  pushFile(entries, 'server/routes/menu.ts', `${prefix}/backend/menu.ts`);
  pushFile(entries, 'server/routes/orders.ts', `${prefix}/backend/orders.ts`);
  pushFile(entries, 'server/export/backend/routes/menu.js', `${prefix}/backend-js/menu.js`);
  pushFile(entries, 'server/export/backend/routes/orders.js', `${prefix}/backend-js/orders.js`);
  pushFile(entries, 'server/data/store.ts', `${prefix}/backend/store.ts`);
  pushFile(entries, 'src/components/MenuDeliverySection.tsx', `${prefix}/frontend/MenuDeliverySection.tsx`);
  pushFile(entries, 'src/components/MenuItemVisual.tsx', `${prefix}/frontend/MenuItemVisual.tsx`);
  pushFile(entries, 'src/components/CartCheckoutDrawer.tsx', `${prefix}/frontend/CartCheckoutDrawer.tsx`);
  pushFile(entries, 'src/data/cafeData.ts', `${prefix}/shared/cafeData.ts`);
  pushJson(entries, `${prefix}/data/menu-items.json`, snapshot.menuItems);
  pushJson(entries, `${prefix}/data/orders.json`, snapshot.orders);
}

function appendAdminSystemFiles(prefix: string, entries: ZipEntryInput[]): void {
  pushFile(entries, 'server/auth/adminAuth.ts', `${prefix}/backend/adminAuth.ts`);
  pushFile(entries, 'server/routes/admin.ts', `${prefix}/backend/admin.ts`);
  pushFile(entries, 'server/routes/downloadZip.ts', `${prefix}/backend/downloadZip.ts`);
  pushFile(entries, 'server/export/backend/auth/adminAuth.js', `${prefix}/backend-js/adminAuth.js`);
  pushFile(entries, 'server/export/backend/routes/admin.js', `${prefix}/backend-js/admin.js`);
  pushFile(entries, 'src/components/AdminPortalModal.tsx', `${prefix}/frontend/AdminPortalModal.tsx`);
  pushFile(entries, '.env.example', `${prefix}/.env.example`);
}

function appendDatabaseSystemFiles(prefix: string, entries: ZipEntryInput[]): void {
  const snapshot = exportStoreSnapshot();
  pushJson(entries, `${prefix}/summary.json`, {
    exportedAt: snapshot.exportedAt,
    summary: snapshot.summary,
  });
  pushJson(entries, `${prefix}/tables.json`, snapshot.tables);
  pushJson(entries, `${prefix}/table-overrides.json`, snapshot.tableOverrides);
  pushJson(entries, `${prefix}/bookings.json`, snapshot.bookings);
  pushJson(entries, `${prefix}/waitlist.json`, snapshot.waitlist);
  pushJson(entries, `${prefix}/menu-items.json`, snapshot.menuItems);
  pushJson(entries, `${prefix}/orders.json`, snapshot.orders);
}

function appendBackendSystemFiles(prefix: string, entries: ZipEntryInput[]): void {
  pushFile(entries, 'server.ts', `${prefix}/server.ts`);
  pushFile(entries, 'package.json', `${prefix}/package.json`);
  pushFile(entries, 'tsconfig.json', `${prefix}/tsconfig.json`);
  pushFile(entries, '.env.example', `${prefix}/.env.example`);
  collectDirectoryEntries('server', `${prefix}/server`, entries, new Set(['export']));
  for (const spec of SEPARATED_FILES_SPEC) {
    pushFile(entries, spec.src, `${prefix}/standalone-js/${spec.path}`);
  }
}

// ทุกเส้นทางดาวน์โหลดไฟล์ ZIP จำกัดเฉพาะแอดมินเท่านั้น
downloadZipRouter.use(requireAdmin);

// 1. ไฟล์ ZIP รวมทุกระบบ (แยกแต่ละระบบไว้คนละโฟลเดอร์/คนละไฟล์ชัดเจนภายใน ZIP)
downloadZipRouter.get('/download/all-systems.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  const root = 'kori-cafe-all-systems';

  const rootFiles = [
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    'index.html',
    'metadata.json',
    'server.ts',
    '.env.example',
    '.gitignore',
  ];
  for (const file of rootFiles) {
    pushFile(entries, file, `${root}/${file}`);
  }

  // โครงสร้างหลักสำหรับรันโปรเจกต์เต็ม
  collectDirectoryEntries('src', `${root}/src`, entries);
  collectDirectoryEntries('public', `${root}/public`, entries);
  collectDirectoryEntries('server', `${root}/server`, entries, new Set(['export']));

  // แยกระบบต่างๆ ออกอยู่คนละโฟลเดอร์/คนละไฟล์อย่างชัดเจน
  appendTablesSystemFiles(`${root}/systems/01-tables-booking-system`, entries);
  appendMenuOrdersSystemFiles(`${root}/systems/02-menu-orders-system`, entries);
  appendAdminSystemFiles(`${root}/systems/03-admin-security-system`, entries);
  appendBackendSystemFiles(`${root}/systems/04-backend-server-system`, entries);
  appendDatabaseSystemFiles(`${root}/systems/05-database-json-files`, entries);

  const readme = [
    'KŌRI CAFÉ — All Systems Separated Inside ZIP',
    '===========================================',
    '',
    'ระบบต่างๆ ถูกแยกออกอยู่คนละโฟลเดอร์และคนละไฟล์:',
    '1. systems/01-tables-booking-system/ -> ระบบจองโต๊ะ คิวรอ และตารางเวลา',
    '2. systems/02-menu-orders-system/   -> ระบบเมนู 62 รายการ ตะกร้าสินค้า และคำสั่งซื้อ',
    '3. systems/03-admin-security-system/ -> ระบบล็อกรหัสผ่านแอดมินและการจัดการหลังบ้าน',
    '4. systems/04-backend-server-system/ -> ระบบเซิร์ฟเวอร์ Express + ชุดแยกไฟล์ JS พร้อมรัน',
    '5. systems/05-database-json-files/  -> ข้อมูลแยกคนละไฟล์ JSON (tables, bookings, waitlist, menu-items, orders, table-overrides)',
    '6. src/ + public/ + server/          -> โครงสร้างโปรเจกต์หลักพร้อมรัน npm install && npm run dev',
  ].join('\n');
  entries.push({ name: `${root}/README.txt`, data: Buffer.from(readme, 'utf8') });

  sendZip(res, 'kori-cafe-all-systems.zip', entries);
});

// 2. ดาวน์โหลดแยกรายระบบ — คนละไฟล์ ZIP ตามหน้าที่
downloadZipRouter.get('/download/system/frontend.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  const root = 'kori-cafe-frontend-system';
  for (const file of ['index.html', 'package.json', 'tsconfig.json', 'vite.config.ts', 'metadata.json']) {
    pushFile(entries, file, `${root}/${file}`);
  }
  collectDirectoryEntries('src', `${root}/src`, entries);
  collectDirectoryEntries('public', `${root}/public`, entries);
  sendZip(res, 'kori-cafe-frontend-system.zip', entries);
});

downloadZipRouter.get('/download/system/tables.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  appendTablesSystemFiles('kori-cafe-tables-system', entries);
  sendZip(res, 'kori-cafe-tables-system.zip', entries);
});

downloadZipRouter.get('/download/system/menu-orders.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  appendMenuOrdersSystemFiles('kori-cafe-menu-orders-system', entries);
  sendZip(res, 'kori-cafe-menu-orders-system.zip', entries);
});

downloadZipRouter.get('/download/system/admin.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  appendAdminSystemFiles('kori-cafe-admin-system', entries);
  sendZip(res, 'kori-cafe-admin-system.zip', entries);
});

downloadZipRouter.get('/download/system/backend.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  appendBackendSystemFiles('kori-cafe-backend-system', entries);
  sendZip(res, 'kori-cafe-backend-system.zip', entries);
});

downloadZipRouter.get('/download/system/database.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  appendDatabaseSystemFiles('kori-cafe-database-system', entries);
  sendZip(res, 'kori-cafe-database-system.zip', entries);
});

// คงเส้นทางเดิมไว้เพื่อความเข้ากันได้ย้อนหลัง
downloadZipRouter.get('/download/backend.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  appendBackendSystemFiles('kori-cafe-backend', entries);
  sendZip(res, 'kori-cafe-backend.zip', entries);
});

downloadZipRouter.get('/download/full-project.zip', (_req: Request, res: Response) => {
  const entries: ZipEntryInput[] = [];
  for (const file of ['package.json', 'tsconfig.json', 'vite.config.ts', 'index.html', 'metadata.json', 'server.ts', '.env.example', '.gitignore']) {
    pushFile(entries, file, `kori-cafe-project/${file}`);
  }
  collectDirectoryEntries('server', 'kori-cafe-project/server', entries, new Set(['export']));
  collectDirectoryEntries('src', 'kori-cafe-project/src', entries);
  collectDirectoryEntries('public', 'kori-cafe-project/public', entries);
  sendZip(res, 'kori-cafe-full-project.zip', entries);
});
