import { Maximize2, Minus, Plus, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  KORI_MENU_BOARD_IMAGE,
  MENU_ITEMS,
  MenuCategory,
  MenuItem,
} from '../data/cafeData';
import { MenuItemVisual } from './MenuItemVisual';

interface MenuDeliverySectionProps {
  cart: Record<string, number>;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenCart: () => void;
}

const CATEGORY_TABS: { id: MenuCategory; label: string; count: number }[] = [
  { id: 'all', label: 'ทั้งหมด', count: 62 },
  { id: 'coffee', label: 'กาแฟ', count: 10 },
  { id: 'matcha_tea', label: 'มัทฉะและชา', count: 10 },
  { id: 'special', label: 'เครื่องดื่มพิเศษ', count: 10 },
  { id: 'soda', label: 'โซดา', count: 10 },
  { id: 'bakery', label: 'เบเกอรี่', count: 10 },
  { id: 'japanese_dessert', label: 'ขนมญี่ปุ่น', count: 10 },
  { id: 'food', label: 'อาหารจานเดียว', count: 2 },
];

export function MenuDeliverySection({
  cart,
  onAddToCart,
  onUpdateQty,
  onOpenCart,
}: MenuDeliverySectionProps) {
  const [category, setCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [boardError, setBoardError] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);

  useEffect(() => {
    if (!boardOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBoardOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [boardOpen]);

  const signatureItems = MENU_ITEMS.filter((item) => item.signature);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    if (!matchesCat) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.englishName.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery)
    );
  });

  const totalItemsInCart = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  return (
    <section id="menu-delivery" className="py-16 lg:py-20 border-b border-[#DFDDD4]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="mb-8">
          <div className="text-xs font-mono text-[#5C554E] mb-2">
            02. เมนู KŌRI CAFÉ — ครบทั้ง 6 หมวด 60+ รายการ (สั่งล่วงหน้าและจัดส่งอาหาร)
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-semibold tracking-tight text-[#1F1B18]">
            กาแฟดี ชีวิตดีขึ้นทุกวัน — สั่งเครื่องดื่ม เบเกอรี่ และขนมญี่ปุ่น
          </h2>
        </div>

        {/* Uploaded 60-item Menu Board Preview */}
        {!boardError && (
          <div className="mb-10 bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 relative min-h-[220px] bg-[#F2F0EA] border-b lg:border-b-0 lg:border-r border-[#DFDDD4]">
              <img
                src={KORI_MENU_BOARD_IMAGE.src}
                alt={KORI_MENU_BOARD_IMAGE.alt}
                referrerPolicy="no-referrer"
                onError={() => setBoardError(true)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-[#2D4A36] mb-1.5">
                  เมนูแนะนำ · Signature Menu
                </div>
                <h3 className="text-xl font-semibold text-[#1F1B18]">
                  เมนูยอดนิยมประจำร้านและรายการครบ 60 เมนู
                </h3>

                {/* 4 Signature Cards with thumbnail */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {signatureItems.map((sig) => {
                    const qty = cart[sig.id] || 0;
                    return (
                      <div
                        key={sig.id}
                        className="p-3 bg-[#FAF9F6] border border-[#DFDDD4] rounded-md flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-md overflow-hidden border border-[#DFDDD4] shrink-0 bg-[#F2F0EA]">
                            <MenuItemVisual item={sig} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#1F1B18] truncate">
                              {sig.name}
                            </div>
                            <div className="text-xs text-[#5C554E] truncate">
                              {sig.signatureNote} ·{' '}
                              <span className="font-mono tabular-nums font-semibold text-[#1F1B18]">
                                ฿{sig.price}
                              </span>
                            </div>
                          </div>
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onAddToCart(sig)}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md shrink-0 cursor-pointer"
                          >
                            + สั่ง
                          </button>
                        ) : (
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#2D4A36] shrink-0">
                            ในตะกร้า {qty}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#ECEAE2] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#5C554E]">
                  นั่งสบาย บรรยากาศอบอุ่น · สั่งออนไลน์รับที่ร้านหรือจัดส่ง
                </span>
                <button
                  type="button"
                  onClick={() => setBoardOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1F1B18] bg-[#FAF9F6] hover:bg-[#F2F0EA] border border-[#DFDDD4] rounded-md cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#2D4A36]" />
                  <span>ดูภาพใบเมนู 60 รายการเต็มจอ</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar + Live Menu Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div
            role="tablist"
            aria-label="หมวดหมู่เมนูอาหารและเครื่องดื่ม"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EA] border border-[#DFDDD4] rounded-lg"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] text-[#1F1B18] shadow-xs'
                      : 'text-[#5C554E] hover:text-[#1F1B18]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#5C554E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเมนู เช่น Matcha, Soda, Mochi..."
              aria-label="ค้นหาชื่อเมนู"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#DFDDD4] rounded-md focus:outline-2 focus:outline-[#2D4A36]"
            />
          </div>
        </div>

        {/* Menu Grid with Visual for Every Item */}
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg">
            <p className="text-sm text-[#5C554E]">
              ไม่พบเมนูที่ตรงกับคำค้นหา “{searchQuery}”
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategory('all');
              }}
              className="mt-3 px-4 py-2 text-xs font-medium text-[#2D4A36] bg-[#F2F0EA] rounded-md cursor-pointer"
            >
              แสดงเมนูทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <article
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#2D4A36]/50"
                >
                  <div>
                    <div className="w-full aspect-4/3 border-b border-[#DFDDD4] bg-[#F2F0EA] overflow-hidden">
                      <MenuItemVisual item={item} />
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C554E] mb-1.5">
                        <span>
                          <span className="font-mono tabular-nums font-medium text-[#2D4A36]">
                            {String(item.number).padStart(2, '0')}.
                          </span>{' '}
                          {item.categoryLabel}
                        </span>
                        <span className="font-mono tabular-nums">{item.prepTime}</span>
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-base font-semibold text-[#1F1B18]">
                          {item.name}
                        </h3>
                        <span className="font-mono tabular-nums text-base font-semibold text-[#1F1B18] shrink-0">
                          ฿{item.price}
                        </span>
                      </div>

                      <div className="text-xs text-[#5C554E] mt-0.5">
                        {item.englishName}
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[#5C554E]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                    {item.signature ? (
                      <span className="text-xs font-medium text-[#2D4A36]">
                        เมนูแนะนำ
                      </span>
                    ) : (
                      <span className="text-xs text-[#5C554E]">
                        สั่งล่วงหน้า / จัดส่ง
                      </span>
                    )}

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>เพิ่มลงตะกร้า</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center border border-[#DFDDD4] rounded-md bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`ลดจำนวน ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#1F1B18] hover:bg-[#F2F0EA] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono tabular-nums text-xs font-semibold text-[#1F1B18]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`เพิ่มจำนวน ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#1F1B18] hover:bg-[#F2F0EA] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalItemsInCart > 0 && (
          <div className="mt-8 p-4 bg-[#FFFFFF] border border-[#2D4A36]/40 rounded-lg flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-[#1F1B18]">
              มีรายการอาหารและเครื่องดื่มในตะกร้า{' '}
              <span className="font-mono tabular-nums font-semibold">{totalItemsInCart}</span>{' '}
              รายการ พร้อมเลือกเวลารับหรือจัดส่ง
            </div>
            <button
              type="button"
              onClick={onOpenCart}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              เปิดตะกร้าและชำระเงิน
            </button>
          </div>
        )}
      </div>

      {/* Lightbox for 60-item Menu Board */}
      {boardOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ภาพใบเมนู KŌRI CAFÉ 60 รายการ"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setBoardOpen(false)}
        >
          <div
            className="relative max-w-6xl w-full max-h-[90vh] bg-[#FAF9F6] rounded-lg overflow-hidden border border-[#DFDDD4]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#DFDDD4] bg-[#FAF9F6]">
              <span className="text-sm font-medium text-[#1F1B18]">
                เมนูเครื่องดื่ม เบเกอรี่ และขนมญี่ปุ่น KŌRI CAFÉ (60 รายการ)
              </span>
              <button
                type="button"
                onClick={() => setBoardOpen(false)}
                aria-label="ปิดหน้าต่างขยายภาพเมนู"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-[#F2F0EA] text-[#1F1B18] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto max-h-[calc(90vh-52px)] bg-[#F2F0EA]">
              <img
                src={KORI_MENU_BOARD_IMAGE.src}
                alt={KORI_MENU_BOARD_IMAGE.alt}
                referrerPolicy="no-referrer"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
