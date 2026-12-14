interface FooterProps {
  onOpenAdmin?: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="site-footer py-12">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#DFDDD4]">
          <div className="md:col-span-5 space-y-4">
            <div>
              <div className="font-display text-lg font-bold tracking-tight text-[#1F1B18]">
                KŌRI CAFÉ
              </div>
              <p className="mt-2 text-sm text-[#5C554E] leading-relaxed max-w-[38ch]">
                Good Coffee · Good Mood — คาเฟ่มัทฉะและเบเกอรี่สไตล์ญี่ปุ่น พร้อมบริการจองโต๊ะและจัดส่งอาหารออนไลน์
              </p>
            </div>
          </div>

          <div className="md:col-span-4 space-y-1.5 text-sm">
            <div className="font-semibold text-[#1F1B18]">เวลาทำการและติดต่อ</div>
            <p className="text-[#5C554E]">เปิดบริการทุกวัน 08:30 – 21:00 น.</p>
            <p className="font-mono tabular-nums text-xs text-[#5C554E]">
              โทร. 02-118-4920 · hello@koricafe.th
            </p>
          </div>

          <div className="md:col-span-3 space-y-1.5 text-sm">
            <div className="font-semibold text-[#1F1B18]">ลิงก์ด่วน</div>
            <ul className="space-y-1 text-[#5C554E]">
              <li>
                <a href="#hero" className="hover:text-[#1F1B18] transition-colors">
                  หน้าแรก
                </a>
              </li>
              <li>
                <a href="#table-booking" className="hover:text-[#1F1B18] transition-colors">
                  จองที่นั่งออนไลน์
                </a>
              </li>
              <li>
                <a href="#menu-delivery" className="hover:text-[#1F1B18] transition-colors">
                  เมนูเค้กและส่งอาหาร
                </a>
              </li>
              <li>
                <a href="#flow-overview" className="hover:text-[#1F1B18] transition-colors">
                  ขั้นตอนบริการ
                </a>
              </li>
              {onOpenAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-[#2D4A36] hover:text-[#1F1B18] font-medium transition-colors cursor-pointer"
                  >
                    ระบบจัดการร้าน (เฉพาะแอดมิน)
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5C554E]">
          <span>© 2026 KŌRI CAFÉ · โครงสร้าง HTML5 และ CSS สำหรับระบบจองโต๊ะและส่งอาหาร</span>
          <span>จัดทำโดย นายชชชล ระบือนาม เลขที่ 17 ม.5/12</span>
        </div>
      </div>
    </footer>
  );
}
