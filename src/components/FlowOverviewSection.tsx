import { Maximize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { KORI_FLOWCHART_IMAGE, SERVICE_BENEFITS } from '../data/cafeData';

export function FlowOverviewSection() {
  const [flowOpen, setFlowOpen] = useState(false);

  useEffect(() => {
    if (!flowOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFlowOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flowOpen]);

  return (
    <section id="flow-overview" className="py-16 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-xs font-mono text-[#5C554E] mb-2">
              03. ขั้นตอนการใช้งานและมาตรฐานบริการ
            </div>
            <h2 className="font-display text-2xl lg:text-3xl font-semibold tracking-tight text-[#1F1B18]">
              สรุปขั้นตอนการจองร้านและการสั่งล่วงหน้า
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setFlowOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1F1B18] bg-[#FFFFFF] hover:bg-[#F2F0EA] border border-[#DFDDD4] rounded-md cursor-pointer self-start whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#2D4A36]" />
            <span>ดูภาพผัง Flowchart</span>
          </button>
        </div>

        {/* Side-by-side Flowchart Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-6 lg:p-8">
            <h3 className="text-lg font-semibold text-[#1F1B18] pb-3 border-b border-[#ECEAE2]">
              การจองร้าน (จองที่นั่งออนไลน์)
            </h3>
            <ol className="mt-4 space-y-2.5 text-sm text-[#5C554E]">
              <li>01. เข้าสู่เว็บไซต์ KŌRI CAFÉ และเลือกเมนู “จองที่นั่ง”</li>
              <li>02. เลือกวันที่ เวลา จำนวนที่นั่ง และโซนที่ต้องการ</li>
              <li>03. ระบบตรวจสอบความพร้อมของที่นั่ง (แนะนำเวลาอื่นหากเต็ม)</li>
              <li>04. กรอกข้อมูลผู้จองและกดยืนยันการจอง</li>
              <li>05. รับอีเมลยืนยันรหัสการจองทันที</li>
            </ol>
          </div>

          <div className="bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-6 lg:p-8">
            <h3 className="text-lg font-semibold text-[#1F1B18] pb-3 border-b border-[#ECEAE2]">
              การจองชิ้นเค้ก สั่งเครื่องดื่ม และส่งอาหาร
            </h3>
            <ol className="mt-4 space-y-2.5 text-sm text-[#5C554E]">
              <li>01. เลือกสินค้า (เค้ก / เครื่องดื่ม / อาหารจานเดียว) ลงตะกร้า</li>
              <li>02. เลือกรูปแบบรับสินค้า (จัดส่งถึงบ้าน หรือ รับเองที่ร้าน)</li>
              <li>03. ระบุวันที่ เวลารับหรือจัดส่ง และยืนยันคำสั่งซื้อ</li>
              <li>04. ตรวจสอบการชำระเงิน (สามารถชำระใหม่ได้หากไม่สำเร็จ)</li>
              <li>05. รับเลขคำสั่งซื้อพร้อมแจ้งเตือนสถานะเตรียมสินค้า</li>
            </ol>
          </div>
        </div>

        {/* 4-Column Service Promises Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-[#DFDDD4] divide-y sm:divide-y-0 sm:divide-x divide-[#DFDDD4]">
          {SERVICE_BENEFITS.map((benefit, idx) => (
            <div key={benefit.title} className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0">
              <div className="text-xs font-mono text-[#2D4A36] mb-1">
                0{idx + 1}.
              </div>
              <div className="text-sm font-semibold text-[#1F1B18]">
                {benefit.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5C554E]">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {flowOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="แผนผังขั้นตอนบริการ KŌRI CAFÉ"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setFlowOpen(false)}
        >
          <div
            className="relative max-w-6xl w-full max-h-[90vh] bg-[#FAF9F6] rounded-lg overflow-hidden border border-[#DFDDD4]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#DFDDD4] bg-[#FAF9F6]">
              <span className="text-sm font-medium text-[#1F1B18]">
                Flowchart การจองร้านและการสั่งล่วงหน้า KŌRI CAFÉ
              </span>
              <button
                type="button"
                onClick={() => setFlowOpen(false)}
                aria-label="ปิดหน้าต่างขยายภาพ"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-[#F2F0EA] text-[#1F1B18] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto max-h-[calc(90vh-52px)] bg-[#F2F0EA]">
              <img
                src={KORI_FLOWCHART_IMAGE.src}
                alt={KORI_FLOWCHART_IMAGE.alt}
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
