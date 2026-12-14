import { Lock, Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#hero', label: 'หน้าแรก' },
  { href: '#table-booking', label: 'จองที่นั่ง' },
  { href: '#menu-delivery', label: 'เมนูและส่งอาหาร' },
  { href: '#flow-overview', label: 'ขั้นตอนบริการ' },
];

export function Header({ cartCount, onOpenCart, onOpenAdmin }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#hero"
          className="font-display text-lg font-bold tracking-tight text-[#1F1B18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D4A36]"
        >
          KŌRI CAFÉ
        </a>

        {/* Zone 2: 5 concise single-line nav items (4 sections + Admin-Only trigger) */}
        <nav aria-label="เมนูนำทางหลัก" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C554E]">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 whitespace-nowrap shrink-0 hover:text-[#1F1B18] border-b border-transparent hover:border-[#1F1B18] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D4A36]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 py-1 whitespace-nowrap shrink-0 text-[#2D4A36] hover:text-[#1F1B18] border-b border-transparent hover:border-[#2D4A36] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D4A36]"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>เข้าหน้าแอดมิน</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D4A36]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>ตะกร้าสั่งซื้อ</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#1F1B18] hover:bg-[#F2F0EA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2D4A36]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DFDDD4] bg-[#FAF9F6] px-6 py-4 space-y-2">
          <nav aria-label="เมนูนำทางมือถือ" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-base font-medium text-[#1F1B18] border-b border-[#ECEAE2] whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="py-3 text-left text-base font-medium text-[#2D4A36] flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>เข้าสู่ระบบแอดมิน</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
