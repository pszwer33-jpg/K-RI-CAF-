import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  FileArchive,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { TIME_SLOTS, type TableBookingRecord, type TableDefinition, type TableStatus } from '../data/cafeData';

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onTablesMutated: () => void;
}

type AdminTab = 'tables' | 'orders' | 'backend';
type OrderStatus = 'confirmed' | 'preparing' | 'delivering' | 'completed';

interface AdminTableItem {
  table: TableDefinition;
  status: TableStatus;
  detail: string;
}

interface AdminOrderItem {
  orderId: string;
  mode: 'delivery' | 'pickup';
  orderDate: string;
  orderTime: string;
  receiverName: string;
  receiverPhone: string;
  address: string;
  paymentMethod: string;
  items: { id: string; name: string; unitPrice: number; qty: number; lineTotal: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

interface AdminWaitlistItem {
  id: string;
  date: string;
  time: string;
  zoneId: string;
  createdAt: string;
}

interface AdminDashboardData {
  date: string;
  time: string;
  tables: AdminTableItem[];
  bookings: TableBookingRecord[];
  orders: AdminOrderItem[];
  waitlist: AdminWaitlistItem[];
  metrics: {
    totalBookings: number;
    totalOrders: number;
    totalRevenue: number;
    availableTables: number;
    reservedTables: number;
    fullTables: number;
  };
}

const ORDER_STATUS_OPTIONS: { id: OrderStatus; label: string }[] = [
  { id: 'confirmed', label: 'ยืนยันแล้ว' },
  { id: 'preparing', label: 'กำลังเตรียม' },
  { id: 'delivering', label: 'กำลังจัดส่ง' },
  { id: 'completed', label: 'เสร็จสิ้น' },
];

export function AdminPortalModal({
  open,
  onClose,
  adminToken,
  onTokenChange,
  onTablesMutated,
}: AdminPortalModalProps) {
  const today = new Date().toISOString().split('T')[0];

  const [authMode, setAuthMode] = useState<'env' | 'claimed' | 'unclaimed'>('unclaimed');
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('tables');
  const [filterDate, setFilterDate] = useState(today);
  const [filterTime, setFilterTime] = useState('12:30');
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loadingDash, setLoadingDash] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [downloadingZipKey, setDownloadingZipKey] = useState<string | null>(null);

  const fetchAuthStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await fetch('/api/admin/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        setAuthMode(data.mode);
        if (adminToken && !data.authenticated) {
          onTokenChange(null);
        }
      }
    } catch {
      setAuthError('ไม่สามารถเชื่อมต่อระบบยืนยันตัวตนหลังบ้านได้');
    } finally {
      setLoadingStatus(false);
    }
  }, [adminToken, onTokenChange]);

  const fetchDashboard = useCallback(async () => {
    if (!adminToken) return;
    setLoadingDash(true);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/admin/dashboard?date=${encodeURIComponent(filterDate)}&time=${encodeURIComponent(filterTime)}`,
        {
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.status === 401) {
        onTokenChange(null);
        setAuthError('เซสชันแอดมินหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
        return;
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setActionError(typeof err.error === 'string' ? err.error : 'โหลดข้อมูลแอดมินไม่สำเร็จ');
        return;
      }
      const data: AdminDashboardData = await res.json();
      setDashboard(data);
    } catch {
      setActionError('ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้');
    } finally {
      setLoadingDash(false);
    }
  }, [adminToken, filterDate, filterTime, onTokenChange]);

  useEffect(() => {
    if (!open) return;
    fetchAuthStatus();
  }, [open, fetchAuthStatus]);

  useEffect(() => {
    if (open && adminToken) {
      fetchDashboard();
    }
  }, [open, adminToken, fetchDashboard]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleClaim = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 6) {
      setAuthError('กรุณาตั้งรหัสผ่านแอดมินอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (passcode.trim() !== confirmPasscode.trim()) {
      setAuthError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(typeof data.error === 'string' ? data.error : 'ตั้งรหัสผ่านไม่สำเร็จ');
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setAuthMode(data.mode || 'claimed');
      onTokenChange(data.token);
    } catch {
      setAuthError('เกิดข้อผิดพลาดในการเชื่อมต่อระบบหลังบ้าน');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('กรุณากรอกรหัสผ่านแอดมิน');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(typeof data.error === 'string' ? data.error : 'รหัสผ่านแอดมินไม่ถูกต้อง');
        return;
      }
      setPasscode('');
      onTokenChange(data.token);
    } catch {
      setAuthError('เกิดข้อผิดพลาดในการเชื่อมต่อระบบหลังบ้าน');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    onTokenChange(null);
    setDashboard(null);
    setPasscode('');
    setConfirmPasscode('');
    setAuthError(null);
  };

  const handleTableStatusChange = async (tableId: string, status: TableStatus | 'reset') => {
    if (!adminToken) return;
    setActionError(null);
    try {
      const res = await fetch('/api/admin/tables/status', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ date: filterDate, time: filterTime, tableId, status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(typeof data.error === 'string' ? data.error : 'อัปเดตสถานะโต๊ะไม่สำเร็จ');
        return;
      }
      await fetchDashboard();
      onTablesMutated();
    } catch {
      setActionError('ไม่สามารถอัปเดตสถานะโต๊ะได้');
    }
  };

  const handleCancelBooking = async (bookingCode: string) => {
    if (!adminToken) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingCode)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        setActionError('ไม่สามารถยกเลิกการจองได้');
        return;
      }
      await fetchDashboard();
      onTablesMutated();
    } catch {
      setActionError('เกิดข้อผิดพลาดในการยกเลิกการจอง');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        setActionError('อัปเดตสถานะคำสั่งซื้อไม่สำเร็จ');
        return;
      }
      await fetchDashboard();
    } catch {
      setActionError('เกิดข้อผิดพลาดในการอัปเดตคำสั่งซื้อ');
    }
  };


  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const SYSTEM_ZIP_ITEMS = [
    {
      key: 'frontend',
      endpoint: '/api/admin/download/system/frontend.zip',
      filename: 'kori-cafe-frontend-system.zip',
      title: '1. ระบบหน้าเว็บหลัก (Frontend UI & รูปภาพ)',
      desc: 'หน้าเว็บ React, Tailwind, รูปภาพร้านและเมนูทั้งหมด',
    },
    {
      key: 'tables',
      endpoint: '/api/admin/download/system/tables.zip',
      filename: 'kori-cafe-tables-system.zip',
      title: '2. ระบบจองโต๊ะและคิวรอ (Tables & Booking)',
      desc: 'API โต๊ะ 14 โต๊ะ, หน้าผังจองโต๊ะ และไฟล์ข้อมูลโต๊ะ/คิว',
    },
    {
      key: 'menu-orders',
      endpoint: '/api/admin/download/system/menu-orders.zip',
      filename: 'kori-cafe-menu-orders-system.zip',
      title: '3. ระบบเมนูอาหารและออเดอร์ (Menu & Orders)',
      desc: 'API เมนู 62 รายการ, ระบบตะกร้าสินค้า, ค่าส่ง และคำสั่งซื้อ',
    },
    {
      key: 'admin',
      endpoint: '/api/admin/download/system/admin.zip',
      filename: 'kori-cafe-admin-system.zip',
      title: '4. ระบบแอดมินและรหัสผ่าน (Admin & Security)',
      desc: 'ระบบตรวจรหัสผ่าน, โทเคน Bearer และหน้าต่างจัดการร้าน',
    },
    {
      key: 'backend',
      endpoint: '/api/admin/download/system/backend.zip',
      filename: 'kori-cafe-backend-system.zip',
      title: '5. ระบบเซิร์ฟเวอร์หลังบ้าน (Backend Server)',
      desc: 'Express Server หลัก + ชุดแยกไฟล์ JS สำหรับรันแยกอิสระ',
    },
    {
      key: 'database',
      endpoint: '/api/admin/download/system/database.zip',
      filename: 'kori-cafe-database-system.zip',
      title: '6. ระบบฐานข้อมูล JSON แยกคนละไฟล์ (Data)',
      desc: 'tables.json, bookings.json, orders.json, menu-items.json, waitlist.json',
    },
  ] as const;

  const handleDownloadZip = async (key: string, endpoint: string, filename: string) => {
    if (!adminToken) return;
    setDownloadingZipKey(key);
    setActionError(null);
    try {
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onTokenChange(null);
        setAuthError('เซสชันแอดมินหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
        return;
      }
      if (!res.ok) {
        setActionError('ไม่สามารถสร้างไฟล์ ZIP ได้');
        return;
      }
      const blob = await res.blob();
      triggerBlobDownload(blob, filename);
    } catch {
      setActionError('เกิดข้อผิดพลาดในการดาวน์โหลดไฟล์ ZIP');
    } finally {
      setDownloadingZipKey(null);
    }
  };


  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="พื้นที่สำหรับแอดมินเท่านั้น"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] bg-[#FAF9F6] border border-[#DFDDD4] rounded-lg flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-6 py-4 bg-[#FFFFFF] border-b border-[#DFDDD4] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#2D4A36]" />
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[#1F1B18]">
                ระบบจัดการร้าน KŌRI CAFÉ (เฉพาะแอดมิน)
              </h2>
              <p className="text-xs text-[#5C554E]">
                พื้นที่จำกัดสิทธิ์เฉพาะผู้ดูแลระบบสำหรับจัดการสถานะโต๊ะ รายการจอง และคำสั่งซื้อ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-md cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างแอดมิน"
              className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-[#F2F0EA] text-[#1F1B18] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {loadingStatus ? (
            <div className="py-12 text-center text-sm text-[#5C554E]">
              กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
            </div>
          ) : !adminToken ? (
            <div className="max-w-md mx-auto bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-6 sm:p-7 space-y-5">
              {authMode === 'unclaimed' ? (
                <>
                  <div className="text-center space-y-1.5">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#F2F0EA] text-[#2D4A36] mx-auto">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="text-[11px] font-mono font-semibold text-[#2D4A36]">
                      FIRST-RUN ADMIN PASSCODE SETUP
                    </div>
                    <h3 className="text-lg font-semibold text-[#1F1B18]">
                      ตั้งรหัสผ่านเพื่อเข้าหน้าสำหรับแอดมิน
                    </h3>
                    <p className="text-xs text-[#5C554E] leading-relaxed">
                      กำหนดรหัสผ่านแอดมินครั้งแรก (อย่างน้อย 6 ตัวอักษร) เพื่อเปิดใช้ระบบล็อกหน้าแอดมิน
                    </p>
                  </div>

                  <form onSubmit={handleClaim} className="space-y-3.5">
                    <div>
                      <label htmlFor="admin-claim-pass" className="block text-xs font-semibold text-[#1F1B18] mb-1">
                        รหัสผ่านแอดมิน
                      </label>
                      <div className="relative">
                        <input
                          id="admin-claim-pass"
                          type={showPasscode ? 'text' : 'password'}
                          autoFocus
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="กรอกรหัสผ่านอย่างน้อย 6 ตัว"
                          className="w-full px-3.5 py-2.5 pr-10 text-base font-mono tracking-[0.2em] text-center bg-[#FAF9F6] border border-[#DFDDD4] rounded-md focus:outline-2 focus:outline-[#2D4A36]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasscode((v) => !v)}
                          aria-label={showPasscode ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C554E] hover:text-[#1F1B18] cursor-pointer"
                        >
                          {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-claim-confirm" className="block text-xs font-semibold text-[#1F1B18] mb-1">
                        ยืนยันรหัสผ่านอีกครั้ง
                      </label>
                      <input
                        id="admin-claim-confirm"
                        type={showPasscode ? 'text' : 'password'}
                        value={confirmPasscode}
                        onChange={(e) => setConfirmPasscode(e.target.value)}
                        placeholder="กรอกรหัสผ่านเดิมซ้ำ"
                        className="w-full px-3.5 py-2.5 text-base font-mono tracking-[0.2em] text-center bg-[#FAF9F6] border border-[#DFDDD4] rounded-md focus:outline-2 focus:outline-[#2D4A36]"
                      />
                    </div>

                    {authError && (
                      <div className="p-2.5 bg-[#FEF2F2] border border-[#991B1B]/30 rounded-md flex items-center gap-2 text-xs text-[#991B1B]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {authBusy ? 'กำลังบันทึกรหัสผ่าน...' : 'ตั้งรหัสผ่านและเข้าหน้าแอดมิน'}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="text-center space-y-1.5">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#F2F0EA] text-[#2D4A36] mx-auto">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="text-[11px] font-mono font-semibold text-[#2D4A36]">
                      ADMIN PASSCODE REQUIRED
                    </div>
                    <h3 className="text-lg font-semibold text-[#1F1B18]">
                      ใส่รหัสผ่านเพื่อเข้าหน้าสำหรับแอดมิน
                    </h3>
                    <p className="text-xs text-[#5C554E]">
                      กรอกรหัสผ่านแอดมินบนแป้นพิมพ์หรือกดตัวเลขด้านล่างเพื่อปลดล็อก
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label htmlFor="admin-login-pass" className="sr-only">
                        รหัสผ่านแอดมิน
                      </label>
                      <div className="relative">
                        <input
                          id="admin-login-pass"
                          type={showPasscode ? 'text' : 'password'}
                          autoFocus
                          autoComplete="current-password"
                          value={passcode}
                          onChange={(e) => {
                            setPasscode(e.target.value);
                            if (authError) setAuthError(null);
                          }}
                          placeholder="•••••••"
                          className="w-full px-4 py-3 pr-10 text-xl font-mono tracking-[0.3em] text-center bg-[#FAF9F6] border border-[#DFDDD4] rounded-md focus:outline-2 focus:outline-[#2D4A36]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasscode((v) => !v)}
                          aria-label={showPasscode ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C554E] hover:text-[#1F1B18] cursor-pointer"
                        >
                          {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Interactive Numeric Keypad for quick passcode entry */}
                    <div className="grid grid-cols-3 gap-2" aria-label="แป้นพิมพ์ตัวเลข">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                        <button
                          key={digit}
                          type="button"
                          onClick={() => {
                            setPasscode((prev) => prev + digit);
                            if (authError) setAuthError(null);
                          }}
                          className="py-2.5 text-base font-mono font-semibold bg-[#FAF9F6] hover:bg-[#F2F0EA] text-[#1F1B18] border border-[#DFDDD4] rounded-md transition-colors cursor-pointer"
                        >
                          {digit}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setPasscode('');
                          setAuthError(null);
                        }}
                        className="py-2.5 text-xs font-medium bg-[#F2F0EA] hover:bg-[#E7E4DC] text-[#5C554E] border border-[#DFDDD4] rounded-md transition-colors cursor-pointer"
                      >
                        ล้าง
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPasscode((prev) => prev + '0');
                          if (authError) setAuthError(null);
                        }}
                        className="py-2.5 text-base font-mono font-semibold bg-[#FAF9F6] hover:bg-[#F2F0EA] text-[#1F1B18] border border-[#DFDDD4] rounded-md transition-colors cursor-pointer"
                      >
                        0
                      </button>
                      <button
                        type="button"
                        onClick={() => setPasscode((prev) => prev.slice(0, -1))}
                        className="py-2.5 text-xs font-medium bg-[#F2F0EA] hover:bg-[#E7E4DC] text-[#5C554E] border border-[#DFDDD4] rounded-md transition-colors cursor-pointer"
                      >
                        ลบ
                      </button>
                    </div>

                    {authError && (
                      <div className="p-2.5 bg-[#FEF2F2] border border-[#991B1B]/30 rounded-md flex items-center gap-2 text-xs text-[#991B1B]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full py-3 px-4 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {authBusy ? 'กำลังตรวจสอบรหัสผ่าน...' : 'ปลดล็อกเข้าหน้าแอดมิน'}
                    </button>
                  </form>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Admin KPI Strip */}
              {dashboard && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-md p-3.5">
                    <div className="text-xs text-[#5C554E]">โต๊ะว่าง (เวลา {filterTime} น.)</div>
                    <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#2D4A36]">
                      {dashboard.metrics.availableTables} / 14
                    </div>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-md p-3.5">
                    <div className="text-xs text-[#5C554E]">การจองวันที่ {filterDate}</div>
                    <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#1F1B18]">
                      {dashboard.metrics.totalBookings} รายการ
                    </div>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-md p-3.5">
                    <div className="text-xs text-[#5C554E]">คำสั่งซื้ออาหารทั้งหมด</div>
                    <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#1F1B18]">
                      {dashboard.metrics.totalOrders} ออเดอร์
                    </div>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-md p-3.5">
                    <div className="text-xs text-[#5C554E]">ยอดขายออเดอร์สะสม</div>
                    <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#2D4A36]">
                      ฿{dashboard.metrics.totalRevenue.toLocaleString()}
                    </div>
                  </div>
                </div>
              )}

              {/* Tabs & Refresh */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap gap-1.5 bg-[#FFFFFF] border border-[#DFDDD4] p-1 rounded-md">
                  <button
                    type="button"
                    onClick={() => setActiveTab('tables')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                      activeTab === 'tables'
                        ? 'bg-[#2D4A36] text-white'
                        : 'text-[#5C554E] hover:text-[#1F1B18]'
                    }`}
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    <span>จัดการโต๊ะและคิวจอง</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-[#2D4A36] text-white'
                        : 'text-[#5C554E] hover:text-[#1F1B18]'
                    }`}
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>จัดการออเดอร์ ({dashboard?.orders.length ?? 0})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('backend')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                      activeTab === 'backend'
                        ? 'bg-[#2D4A36] text-white'
                        : 'text-[#5C554E] hover:text-[#1F1B18]'
                    }`}
                  >
                    <FileArchive className="w-3.5 h-3.5" />
                    <span>ดาวน์โหลด ZIP</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={fetchDashboard}
                  disabled={loadingDash}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] border border-[#DFDDD4] hover:border-[#2D4A36] rounded-md cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingDash ? 'animate-spin' : ''}`} />
                  <span>รีเฟรชข้อมูล</span>
                </button>
              </div>

              {actionError && (
                <div className="p-3 bg-[#FEF2F2] border border-[#991B1B]/30 rounded-md flex items-center gap-2 text-xs text-[#991B1B]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Tab 1: Tables & Bookings */}
              {activeTab === 'tables' && dashboard && (
                <div className="space-y-5">
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-[#1F1B18]">
                        ปรับสถานะโต๊ะ (ว่าง / จองแล้ว / เต็ม)
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="date"
                          value={filterDate}
                          onChange={(e) => setFilterDate(e.target.value)}
                          className="px-2.5 py-1.5 text-xs font-mono bg-[#FAF9F6] border border-[#DFDDD4] rounded-md"
                        />
                        <select
                          value={filterTime}
                          onChange={(e) => setFilterTime(e.target.value)}
                          className="px-2.5 py-1.5 text-xs font-mono bg-[#FAF9F6] border border-[#DFDDD4] rounded-md"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot} น.
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {dashboard.tables.map(({ table, status, detail }) => (
                        <div
                          key={table.id}
                          className="p-3 bg-[#FAF9F6] border border-[#DFDDD4] rounded-md flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-semibold text-[#1F1B18]">
                                {table.code}
                              </span>
                              <span className="text-xs text-[#5C554E] truncate">
                                {table.zoneName} · {table.seats} ที่นั่ง
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 text-[11px]">
                              {status === 'available' ? (
                                <CheckCircle2 className="w-3 h-3 text-[#2D4A36]" />
                              ) : status === 'reserved' ? (
                                <Lock className="w-3 h-3 text-[#7C5E3C]" />
                              ) : (
                                <Ban className="w-3 h-3 text-[#991B1B]" />
                              )}
                              <span className="text-[#5C554E] truncate">{detail}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleTableStatusChange(table.id, 'available')}
                              className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                                status === 'available'
                                  ? 'bg-[#2D4A36] text-white border-[#2D4A36]'
                                  : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                              }`}
                            >
                              ว่าง
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTableStatusChange(table.id, 'reserved')}
                              className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                                status === 'reserved'
                                  ? 'bg-[#7C5E3C] text-white border-[#7C5E3C]'
                                  : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                              }`}
                            >
                              จองแล้ว
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTableStatusChange(table.id, 'full')}
                              className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                                status === 'full'
                                  ? 'bg-[#991B1B] text-white border-[#991B1B]'
                                  : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                              }`}
                            >
                              เต็ม
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Customer Bookings List (Admin sees phone & email) */}
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-4 space-y-3">
                    <h3 className="text-sm font-semibold text-[#1F1B18]">
                      รายการจองโต๊ะของลูกค้า ({dashboard.bookings.length} รายการ)
                    </h3>

                    {dashboard.bookings.length === 0 ? (
                      <p className="text-xs text-[#5C554E] py-4">
                        ยังไม่มีการจองใหม่จากลูกค้าในวันที่ {filterDate}
                      </p>
                    ) : (
                      <div className="divide-y divide-[#ECEAE2]">
                        {dashboard.bookings.map((b) => (
                          <div
                            key={b.bookingCode}
                            className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="font-mono font-semibold text-[#1F1B18]">
                                {b.bookingCode} · โต๊ะ {b.tableCode} ({b.time} น. · {b.guests} ท่าน)
                              </div>
                              <div className="text-[#5C554E]">
                                คุณ{b.customerName} · โทร {b.phone} · {b.email}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b.bookingCode)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>ยกเลิกการจอง</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Orders */}
              {activeTab === 'orders' && dashboard && (
                <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1F1B18]">
                    รายการสั่งอาหารและจัดส่งทั้งหมด ({dashboard.orders.length} ออเดอร์)
                  </h3>

                  {dashboard.orders.length === 0 ? (
                    <p className="text-xs text-[#5C554E] py-4">
                      ยังไม่มีคำสั่งซื้อเข้ามาในขณะนี้
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.orders.map((ord) => (
                        <div
                          key={ord.orderId}
                          className="p-4 bg-[#FAF9F6] border border-[#DFDDD4] rounded-md space-y-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono font-semibold text-sm text-[#1F1B18]">
                                {ord.orderId}
                              </span>
                              <span className="ml-2 text-[#5C554E]">
                                ({ord.mode === 'delivery' ? 'จัดส่ง Delivery' : 'รับที่ร้าน'}) · {ord.orderDate} {ord.orderTime} น.
                              </span>
                            </div>
                            <span className="font-mono tabular-nums text-sm font-semibold text-[#2D4A36]">
                              ฿{ord.total.toLocaleString()}
                            </span>
                          </div>

                          <div className="text-[#5C554E]">
                            ผู้รับ: <strong className="text-[#1F1B18]">{ord.receiverName}</strong> · โทร{' '}
                            <span className="font-mono">{ord.receiverPhone}</span> · ที่อยู่: {ord.address}
                          </div>

                          <div className="text-[#1F1B18] bg-[#FFFFFF] border border-[#ECEAE2] rounded p-2.5 space-y-1">
                            {ord.items.map((line) => (
                              <div key={line.id} className="flex justify-between">
                                <span>
                                  {line.name} × {line.qty}
                                </span>
                                <span className="font-mono tabular-nums">฿{line.lineTotal}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[#5C554E] mr-1">สถานะ:</span>
                            {ORDER_STATUS_OPTIONS.map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => handleOrderStatusChange(ord.orderId, st.id)}
                                className={`px-2.5 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                                  ord.status === st.id
                                    ? 'bg-[#2D4A36] text-white border-[#2D4A36]'
                                    : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Separated Per-System & All-Systems ZIP Downloads (Admin Only) */}
              {activeTab === 'backend' && (
                <div className="space-y-4">
                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1F1B18]">
                          ดาวน์โหลดไฟล์ .ZIP รวมทุกระบบ (แยกโฟลเดอร์แต่ละระบบภายใน)
                        </h3>
                        <p className="text-xs text-[#5C554E] mt-1">
                          รวมทุกระบบไว้ในไฟล์เดียว โดยแยกโฟลเดอร์และไฟล์ข้อมูล JSON ของแต่ละระบบออกเป็นสัดส่วนชัดเจน
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={downloadingZipKey !== null}
                        onClick={() =>
                          handleDownloadZip(
                            'all',
                            '/api/admin/download/all-systems.zip',
                            'kori-cafe-all-systems.zip'
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#2D4A36] hover:bg-[#213828] disabled:opacity-60 rounded-md cursor-pointer"
                      >
                        <FileArchive className="w-4 h-4" />
                        <span>
                          {downloadingZipKey === 'all'
                            ? 'กำลังบีบอัดไฟล์...'
                            : 'โหลดรวมทุกระบบ (.zip)'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-5 space-y-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1F1B18]">
                        ดาวน์โหลดแยกระบบต่างๆ ออกอยู่คนละไฟล์ (.ZIP)
                      </h3>
                      <p className="text-xs text-[#5C554E] mt-0.5">
                        เลือกรับเฉพาะระบบที่ต้องการเป็นไฟล์ .ZIP แยกอิสระตามหน้าที่ของแต่ละระบบ
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {SYSTEM_ZIP_ITEMS.map((item) => (
                        <div
                          key={item.key}
                          className="p-3.5 bg-[#FAF9F6] border border-[#DFDDD4] rounded-md flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="text-xs font-semibold text-[#1F1B18]">{item.title}</div>
                            <div className="text-[11px] text-[#5C554E] leading-relaxed">{item.desc}</div>
                          </div>
                          <div>
                            <button
                              type="button"
                              disabled={downloadingZipKey !== null}
                              onClick={() => handleDownloadZip(item.key, item.endpoint, item.filename)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-white bg-[#1F1B18] hover:bg-[#332D28] disabled:opacity-60 rounded cursor-pointer"
                            >
                              <FileArchive className="w-3.5 h-3.5" />
                              <span>
                                {downloadingZipKey === item.key
                                  ? 'กำลังสร้าง ZIP...'
                                  : `โหลด ${item.filename}`}
                              </span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
