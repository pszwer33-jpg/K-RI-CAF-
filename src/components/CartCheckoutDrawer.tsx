import { AlertCircle, Bike, CheckCircle2, CreditCard, Minus, Plus, Store, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { MENU_ITEMS } from '../data/cafeData';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearCart: () => void;
}

type FulfillmentMode = 'delivery' | 'pickup';
type PaymentMethod = 'promptpay' | 'card' | 'cod';

export function CartCheckoutDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onClearCart,
}: CartCheckoutDrawerProps) {
  const today = new Date().toISOString().split('T')[0];

  const [mode, setMode] = useState<FulfillmentMode>('delivery');
  const [orderDate, setOrderDate] = useState(today);
  const [orderTime, setOrderTime] = useState('12:30');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');
  const [simulateFailedPayment, setSimulateFailedPayment] = useState(false);

  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const cartItems = MENU_ITEMS.filter((item) => (cart[item.id] || 0) > 0).map((item) => ({
    ...item,
    qty: cart[item.id],
  }));

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = mode === 'delivery' && subtotal > 0 && subtotal < 500 ? 35 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setPaymentError(null);
    setFormError(null);

    if (cartItems.length === 0) return;

    if (!receiverName.trim()) {
      setFormError('กรุณากรอกชื่อผู้รับสินค้า');
      return;
    }
    const cleanPhone = receiverPhone.replace(/[\s-]/g, '');
    if (!/^0\d{8,9}$/.test(cleanPhone)) {
      setFormError('กรุณากรอกเบอร์โทรศัพท์ 9–10 หลัก');
      return;
    }
    if (mode === 'delivery' && address.trim().length < 8) {
      setFormError('กรุณาระบุที่อยู่สำหรับจัดส่งอาหารให้ครบถ้วน');
      return;
    }

    setSubmittingOrder(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          orderDate,
          orderTime,
          receiverName: receiverName.trim(),
          receiverPhone: cleanPhone,
          address: address.trim(),
          paymentMethod,
          simulateFailedPayment,
          items: cartItems.map((item) => ({ id: item.id, qty: item.qty })),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (response.status === 402) {
        setPaymentError(
          typeof payload.error === 'string'
            ? payload.error
            : 'ตรวจสอบการชำระเงินไม่สำเร็จ กรุณาตรวจสอบวงเงินหรือเปลี่ยนวิธีชำระเงินแล้วลองใหม่อีกครั้ง'
        );
        setSubmittingOrder(false);
        return;
      }

      if (!response.ok) {
        setFormError(
          typeof payload.error === 'string' ? payload.error : 'ไม่สามารถยืนยันคำสั่งซื้อได้'
        );
        setSubmittingOrder(false);
        return;
      }

      setConfirmedOrderId(payload.order?.orderId || `KORI-ORD-${Math.floor(1000 + Math.random() * 9000)}`);
      onClearCart();
      setSubmittingOrder(false);
    } catch {
      if (simulateFailedPayment) {
        setPaymentError(
          'ตรวจสอบการชำระเงินไม่สำเร็จ กรุณาตรวจสอบวงเงินหรือเปลี่ยนวิธีชำระเงินแล้วลองใหม่อีกครั้ง'
        );
        setSubmittingOrder(false);
        return;
      }

      const orderNum = Math.floor(1000 + Math.random() * 9000);
      setConfirmedOrderId(`KORI-ORD-${orderNum}`);
      onClearCart();
      setSubmittingOrder(false);
    }
  };

  const resetAndClose = () => {
    setConfirmedOrderId(null);
    setPaymentError(null);
    setFormError(null);
    setSubmittingOrder(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสั่งซื้อและชำระเงิน"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={resetAndClose}
    >
      <aside
        className="w-full max-w-lg h-full bg-[#FAF9F6] border-l border-[#DFDDD4] flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F6]/95 backdrop-blur-xs border-b border-[#DFDDD4]">
          <div>
            <h2 className="text-lg font-semibold text-[#1F1B18]">
              สั่งล่วงหน้าและจัดส่งอาหาร
            </h2>
            <p className="text-xs text-[#5C554E]">
              ส่งฟรีเมื่อยอดสั่งซื้อครบ ฿500
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#F2F0EA] text-[#1F1B18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 flex-1 space-y-6">
          {confirmedOrderId ? (
            <div
              role="status"
              className="p-6 bg-[#FFFFFF] border border-[#2D4A36]/40 rounded-lg space-y-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#2D4A36] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono text-[#2D4A36] font-medium">
                    ชำระเงินสำเร็จ · ยืนยันคำสั่งซื้อแล้ว
                  </div>
                  <h3 className="mt-1 text-xl font-semibold text-[#1F1B18]">
                    คำสั่งซื้อ #{confirmedOrderId}
                  </h3>
                  <p className="mt-2 text-sm text-[#5C554E] leading-relaxed">
                    {mode === 'delivery'
                      ? `ทางร้านกำลังจัดเตรียมอาหารและจะจัดส่งไปยังที่อยู่ของคุณในวันที่ ${orderDate} เวลาประมาณ ${orderTime} น.`
                      : `ทางร้านกำลังจัดเตรียมสินค้าและจะแจ้งเตือนเมื่อพร้อมให้คุณรับที่ร้านในวันที่ ${orderDate} เวลา ${orderTime} น.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md cursor-pointer"
              >
                กลับสู่หน้าเว็บไซต์
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-base font-medium text-[#1F1B18]">
                ยังไม่มีสินค้าในตะกร้าของคุณ
              </p>
              <p className="text-sm text-[#5C554E]">
                เลือกเค้ก เครื่องดื่ม หรืออาหารจานเดียวจากเมนูเพื่อสั่งล่วงหน้าหรือจัดส่งถึงบ้าน
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md cursor-pointer"
              >
                เลือกดูเมนูอาหาร
              </button>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} noValidate className="space-y-6">
              {/* Itemized List */}
              <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg divide-y divide-[#ECEAE2]">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1F1B18] truncate">
                        {item.name}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#5C554E]">
                        ฿{item.price} / ชิ้น
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center border border-[#DFDDD4] rounded-md bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`ลด ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F2F0EA] cursor-pointer"
                        >
                          {item.qty === 1 ? (
                            <Trash2 className="w-3.5 h-3.5 text-[#991B1B]" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="w-7 text-center font-mono tabular-nums text-xs font-semibold">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`เพิ่ม ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F2F0EA] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-16 text-right font-mono tabular-nums text-sm font-semibold text-[#1F1B18]">
                        ฿{item.price * item.qty}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fulfillment Toggle: Delivery vs Pickup */}
              <div>
                <div className="text-xs font-semibold text-[#1F1B18] mb-2">
                  เลือกรูปแบบรับสินค้า
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode('delivery')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md border text-xs font-medium cursor-pointer ${
                      mode === 'delivery'
                        ? 'bg-[#2D4A36] text-white border-[#2D4A36]'
                        : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                    }`}
                  >
                    <Bike className="w-4 h-4" />
                    <span>จัดส่งถึงบ้าน (Delivery)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('pickup')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md border text-xs font-medium cursor-pointer ${
                      mode === 'pickup'
                        ? 'bg-[#2D4A36] text-white border-[#2D4A36]'
                        : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>รับเองที่ร้านล่วงหน้า</span>
                  </button>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ord-date" className="block text-xs font-semibold text-[#1F1B18] mb-1.5">
                    {mode === 'delivery' ? 'วันที่จัดส่ง' : 'วันที่มารับสินค้า'}
                  </label>
                  <input
                    id="ord-date"
                    type="date"
                    min={today}
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#FFFFFF] border border-[#DFDDD4] rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="ord-time" className="block text-xs font-semibold text-[#1F1B18] mb-1.5">
                    {mode === 'delivery' ? 'เวลาจัดส่งโดยประมาณ' : 'เวลามารับสินค้า'}
                  </label>
                  <select
                    id="ord-time"
                    value={orderTime}
                    onChange={(e) => setOrderTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#FFFFFF] border border-[#DFDDD4] rounded-md"
                  >
                    <option value="10:30">10:30 น.</option>
                    <option value="12:30">12:30 น.</option>
                    <option value="14:30">14:30 น.</option>
                    <option value="16:30">16:30 น.</option>
                    <option value="18:30">18:30 น.</option>
                  </select>
                </div>
              </div>

              {/* Customer & Delivery Details */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ord-name" className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      ชื่อผู้รับ *
                    </label>
                    <input
                      id="ord-name"
                      type="text"
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      placeholder="ชื่อ-นามสกุล"
                      className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DFDDD4] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="ord-phone" className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      เบอร์โทรศัพท์ *
                    </label>
                    <input
                      id="ord-phone"
                      type="tel"
                      value={receiverPhone}
                      onChange={(e) => setReceiverPhone(e.target.value)}
                      placeholder="0812345678"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FFFFFF] border border-[#DFDDD4] rounded-md"
                    />
                  </div>
                </div>

                {mode === 'delivery' && (
                  <div>
                    <label htmlFor="ord-address" className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      ที่อยู่จัดส่งอาหาร *
                    </label>
                    <textarea
                      id="ord-address"
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="บ้านเลขที่ ซอย ถนน จุดสังเกต"
                      className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DFDDD4] rounded-md"
                    />
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B18]">
                  <CreditCard className="w-3.5 h-3.5 text-[#2D4A36]" />
                  <span>วิธีชำระเงิน</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'promptpay', label: 'PromptPay' },
                    { id: 'card', label: 'บัตรเครดิต' },
                    { id: 'cod', label: mode === 'delivery' ? 'เก็บเงินปลายทาง' : 'ชำระหน้าร้าน' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as PaymentMethod)}
                      className={`py-2 px-2 text-xs font-medium rounded-md border cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'bg-[#1F1B18] text-white border-[#1F1B18]'
                          : 'bg-[#FFFFFF] text-[#1F1B18] border-[#DFDDD4]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs text-[#5C554E] pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateFailedPayment}
                    onChange={(e) => setSimulateFailedPayment(e.target.checked)}
                    className="accent-[#991B1B]"
                  />
                  <span>จำลองกรณีตรวจสอบการชำระเงินไม่สำเร็จ (ตามผัง Flowchart)</span>
                </label>
              </div>

              {formError && (
                <div className="p-3 bg-[#FEF2F2] border border-[#991B1B]/30 rounded-md flex items-center gap-2 text-xs text-[#991B1B]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {paymentError && (
                <div className="p-3.5 bg-[#FEF2F2] border border-[#991B1B]/40 rounded-md space-y-1.5 text-xs text-[#991B1B]">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                  <p className="text-[#5C554E]">
                    นำเครื่องหมายจำลองข้อผิดพลาดออกแล้วกดยืนยันคำสั่งซื้อเพื่อชำระเงินใหม่อีกครั้ง
                  </p>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Sticky Subtotal & Submit Footer */}
        {cartItems.length > 0 && !confirmedOrderId && (
          <div className="sticky bottom-0 z-10 p-6 bg-[#FFFFFF] border-t border-[#DFDDD4] space-y-3">
            <div className="space-y-1.5 text-xs text-[#5C554E]">
              <div className="flex justify-between">
                <span>ค่าอาหารและเครื่องดื่ม</span>
                <span className="font-mono tabular-nums text-[#1F1B18]">฿{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>ค่าจัดส่ง ({mode === 'delivery' ? 'ครบ ฿500 ฟรี' : 'รับที่ร้าน'})</span>
                <span className="font-mono tabular-nums text-[#1F1B18]">
                  {deliveryFee === 0 ? 'ฟรี' : `฿${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#ECEAE2] text-sm font-semibold text-[#1F1B18]">
                <span>ยอดชำระสุทธิ</span>
                <span className="font-mono tabular-nums text-base">฿{total}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submittingOrder}
              className="w-full py-3 px-4 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {submittingOrder ? 'กำลังตรวจสอบและบันทึกคำสั่งซื้อ...' : 'ยืนยันคำสั่งซื้อและชำระเงิน'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
