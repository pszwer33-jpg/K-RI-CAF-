import {
  MENU_ITEMS,
  PRESET_TABLE_STATUS,
  TABLES,
  TIME_SLOTS,
  type MenuItem,
  type TableBookingRecord,
  type TableDefinition,
  type TableStatus,
} from '../../src/data/cafeData.ts';

export interface WaitlistRecord {
  id: string;
  date: string;
  time: string;
  zoneId: 'garden' | 'indoor' | 'counter';
  createdAt: string;
}

export interface OrderItemLine {
  id: string;
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export type OrderStatus = 'confirmed' | 'preparing' | 'delivering' | 'completed';

export interface OrderRecord {
  orderId: string;
  mode: 'delivery' | 'pickup';
  orderDate: string;
  orderTime: string;
  receiverName: string;
  receiverPhone: string;
  address: string;
  paymentMethod: 'promptpay' | 'card' | 'cod';
  items: OrderItemLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

const bookings: TableBookingRecord[] = [];
const orders: OrderRecord[] = [];
const waitlistRequests: WaitlistRecord[] = [];
const tableOverrides = new Map<string, { status: TableStatus; detail: string }>();

const menuIndex = new Map<string, MenuItem>(MENU_ITEMS.map((item) => [item.id, item]));
const tableIndex = new Map<string, TableDefinition>(TABLES.map((t) => [t.id, t]));

export function isValidTimeSlot(time: string): boolean {
  return TIME_SLOTS.includes(time);
}

export function getTableById(tableId: string): TableDefinition | undefined {
  return tableIndex.get(tableId);
}

export function getMenuItemById(itemId: string): MenuItem | undefined {
  return menuIndex.get(itemId);
}

function getOverrideKey(date: string, time: string, tableId: string): string {
  return `${date}_${time}_${tableId}`;
}

export function setTableOverride(
  date: string,
  time: string,
  tableId: string,
  status: TableStatus,
  detail: string
): void {
  tableOverrides.set(getOverrideKey(date, time, tableId), { status, detail });
}

export function clearTableOverride(date: string, time: string, tableId: string): void {
  tableOverrides.delete(getOverrideKey(date, time, tableId));
}

export function getTableStatus(
  tableId: string,
  date: string,
  time: string
): { status: TableStatus; detail: string } {
  const override = tableOverrides.get(getOverrideKey(date, time, tableId));
  if (override) {
    return override;
  }

  const userMatch = bookings.find(
    (b) => b.date === date && b.time === time && b.tableId === tableId
  );
  if (userMatch) {
    return {
      status: 'reserved',
      detail: `จองแล้ว (คุณ${userMatch.customerName})`,
    };
  }

  const preset = PRESET_TABLE_STATUS[time]?.[tableId];
  if (preset) {
    return preset;
  }

  const table = tableIndex.get(tableId);
  return {
    status: 'available',
    detail: `ว่าง · ${table?.seats ?? 2} ที่นั่ง`,
  };
}

export function getAllTablesWithStatus(date: string, time: string) {
  return TABLES.map((table) => ({
    table,
    ...getTableStatus(table.id, date, time),
  }));
}

export function listBookingsForSlot(date?: string, time?: string): TableBookingRecord[] {
  return bookings.filter((b) => {
    if (date && b.date !== date) return false;
    if (time && b.time !== time) return false;
    return true;
  });
}

export function addBooking(record: TableBookingRecord): TableBookingRecord {
  tableOverrides.delete(getOverrideKey(record.date, record.time, record.tableId));
  bookings.push(record);
  return record;
}

export function cancelBooking(bookingCode: string): boolean {
  const idx = bookings.findIndex((b) => b.bookingCode === bookingCode);
  if (idx === -1) return false;
  bookings.splice(idx, 1);
  return true;
}

export function addWaitlistRequest(entry: WaitlistRecord): WaitlistRecord {
  waitlistRequests.push(entry);
  return entry;
}

export function listWaitlist(): WaitlistRecord[] {
  return [...waitlistRequests].reverse();
}

export function addOrder(order: OrderRecord): OrderRecord {
  orders.push(order);
  return order;
}

export function updateOrderStatus(orderId: string, status: OrderStatus): OrderRecord | null {
  const target = orders.find((o) => o.orderId === orderId);
  if (!target) return null;
  target.status = status;
  return target;
}

export function listOrders(): OrderRecord[] {
  return [...orders].reverse();
}

export function exportStoreSnapshot() {
  const overrides: { key: string; status: TableStatus; detail: string }[] = [];
  for (const [key, val] of tableOverrides.entries()) {
    overrides.push({ key, status: val.status, detail: val.detail });
  }
  return {
    exportedAt: new Date().toISOString(),
    summary: {
      tablesCount: TABLES.length,
      menuItemsCount: MENU_ITEMS.length,
      bookingsCount: bookings.length,
      ordersCount: orders.length,
      waitlistCount: waitlistRequests.length,
      tableOverridesCount: overrides.length,
    },
    tables: TABLES,
    menuItems: MENU_ITEMS,
    bookings: [...bookings],
    orders: [...orders],
    waitlist: [...waitlistRequests],
    tableOverrides: overrides,
  };
}

export { MENU_ITEMS, TABLES, TIME_SLOTS };
