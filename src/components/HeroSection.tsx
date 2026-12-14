import { CalendarCheck, Maximize2, UtensilsCrossed, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { KORI_HERO_IMAGE } from '../data/cafeData';

interface HeroSectionProps {
  onBookTable: () => void;
  onOrderFood: () => void;
}

export function HeroSection({ onBookTable, onOrderFood }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  return (
    <section id="hero" className="py-10 lg:py-16 border-b border-[#DFDDD4]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left 5 columns: Proposition & Two Core Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between py-1">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5C554E] mb-4">
                <span>KŌRI CAFÉ</span>
                <span aria-hidden="true">·</span>
                <span>Coffee & Matcha</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">เปิดทุกวัน 08:30–21:00</span>
              </div>

              <h1
                className="font-display font-semibold tracking-tight text-[#1F1B18] leading-[1.16]"
                style={{ fontSize: 'clamp(2.25rem, 3.6vw, 3.4rem)' }}
              >
                จองโต๊ะและสั่งอาหารล่วงหน้า สะดวก ง่าย ที่ KŌRI CAFÉ
              </h1>

              <p className="mt-5 text-base lg:text-[17px] leading-[1.68] text-[#5C554E] max-w-[46ch]">
                เลือกโซนที่นั่งที่ต้องการพร้อมตรวจสอบคิวว่างทันที หรือสั่งชิ้นเค้กมัทฉะ เครื่องดื่ม และอาหารจานเดียวล่วงหน้าเพื่อรับที่ร้านหรือจัดส่งถึงบ้าน
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#DFDDD4] space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onBookTable}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#2D4A36] hover:bg-[#213828] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D4A36]"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>จองที่นั่งออนไลน์</span>
                </button>

                <button
                  type="button"
                  onClick={onOrderFood}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1F1B18] bg-[#FFFFFF] hover:bg-[#F2F0EA] border border-[#DFDDD4] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D4A36]"
                >
                  <UtensilsCrossed className="w-4 h-4 text-[#2D4A36]" />
                  <span>สั่งอาหารและเค้ก</span>
                </button>
              </div>

              <p className="text-xs text-[#5C554E]">
                จัดส่งฟรีเมื่อสั่งอาหารและเครื่องดื่มครบ{' '}
                <span className="font-mono tabular-nums font-medium text-[#1F1B18]">฿500</span>{' '}
                ขึ้นไป หรือเลือกรับที่ร้านตามเวลาที่นัดหมาย
              </p>
            </div>
          </div>

          {/* Right 7 columns: KŌRI CAFÉ Storefront & Brand Showcase Image */}
          <div className="lg:col-span-7">
            <div className="relative h-full bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#DFDDD4] bg-[#F2F0EA]/60">
                <span className="text-xs font-medium text-[#5C554E]">
                  บรรยากาศร้าน KŌRI CAFÉ · Coffee & Matcha
                </span>
                {!imgError && (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D4A36] hover:text-[#213828] cursor-pointer whitespace-nowrap"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>ขยายดูเต็มจอ</span>
                  </button>
                )}
              </div>

              <div className="relative flex-1 bg-[#F2F0EA] min-h-[300px] lg:min-h-[480px] flex items-center justify-center overflow-hidden">
                {!imgError ? (
                  <img
                    src={KORI_HERO_IMAGE.src}
                    alt={KORI_HERO_IMAGE.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-8 text-center text-sm text-[#5C554E]">
                    บรรยากาศร้าน KŌRI CAFÉ · Coffee & Matcha
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox modal for inspecting the storefront showcase */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="บรรยากาศร้าน KŌRI CAFÉ"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] bg-[#FAF9F6] rounded-lg overflow-hidden border border-[#DFDDD4]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#DFDDD4] bg-[#FAF9F6]">
              <span className="text-sm font-medium text-[#1F1B18]">
                บรรยากาศร้านและเมนูซิกเนเจอร์ KŌRI CAFÉ
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="ปิดหน้าต่างขยายภาพ"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-[#F2F0EA] text-[#1F1B18] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto max-h-[calc(90vh-52px)] bg-[#F2F0EA]">
              <img
                src={KORI_HERO_IMAGE.src}
                alt={KORI_HERO_IMAGE.alt}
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
