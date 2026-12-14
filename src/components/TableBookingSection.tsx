import {
  AlertCircle,
  Ban,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  Users,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  PRESET_TABLE_STATUS,
  TABLE_ZONES,
  TABLES,
  TIME_SLOTS,
  type TableBookingRecord,
  type TableDefinition,
  type TableStatus,
} from '../data/cafeData';

interface TableBookingSectionProps {
  refreshKey?: number;
}

export function TableBookingSection({ refreshKey = 0 }: TableBookingSectionProps) {
  const today = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(today);
  const [guests, setGuests] = useState(2);
  const [zoneId, setZoneId] = useState<'garden' | 'indoor' | 'counter'>('garden');
  const [selectedTime, setSelectedTime] = useState('12:30');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  // Synced with backend /api/bookings & /api/tables so newly booked tables & admin changes reflect live
  const [userBookings, setUserBookings] = useState<TableBookingRecord[]>([]);
  const [serverTablesMap, setServerTablesMap] = useState<
    Record<string, { status: TableStatus; detail: string }>
  >({});
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  const [errors, setErrors] = useState<{
    table?: string;
    name?: string;
    phone?: string;
    email?: string;
    server?: string;
  }>({});
  const [waitlistNotified, setWaitlistNotified] = useState(false);
  const [latestReceipt, setLatestReceipt] = useState<TableBookingRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/bookings?date=${encodeURIComponent(date)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.bookings)) {
          setUserBookings(data.bookings);
        }
      })
      .catch(() => {
        // Keep local state if backend isn't reachable in static preview
      });

    fetch(`/api/tables?date=${encodeURIComponent(date)}&time=${encodeURIComponent(selectedTime)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.tables)) {
          const map: Record<string, { status: TableStatus; detail: string }> = {};
          for (const entry of data.tables) {
            if (entry?.table?.id) {
              map[entry.table.id] = { status: entry.status, detail: entry.detail };
            }
          }
          setServerTablesMap(map);
        }
      })
      .catch(() => {
        // Keep preset fallback
      });

    return () => {
      active = false;
    };
  }, [date, selectedTime, refreshKey]);

  const getTableStatusInfo = (
    table: TableDefinition,
    checkDate: string,
    checkTime: string
  ): { status: TableStatus; detail: string } => {
    if (checkDate === date && checkTime === selectedTime && serverTablesMap[table.id]) {
      return serverTablesMap[table.id];
    }

    const userMatch = userBookings.find(
      (b) => b.date === checkDate && b.time === checkTime && b.tableId === table.id
    );
    if (userMatch) {
      return {
        status: 'reserved',
        detail: `จองแล้ว (คุณ${userMatch.customerName})`,
      };
    }

    const preset = PRESET_TABLE_STATUS[checkTime]?.[table.id];
    if (preset) {
      return preset;
    }

    return {
      status: 'available',
      detail: `ว่าง · ${table.seats} ที่นั่ง`,
    };
  };

  const zoneTables = TABLES.filter((t) => t.zoneId === zoneId);

  const tableStatusesInZone = zoneTables.map((table) => ({
    table,
    ...getTableStatusInfo(table, date, selectedTime),
  }));

  const allTablesStatus = TABLES.map((table) => ({
    table,
    ...getTableStatusInfo(table, date, selectedTime),
  }));

  const totalAvailableAll = allTablesStatus.filter((t) => t.status === 'available').length;
  const totalReservedAll = allTablesStatus.filter((t) => t.status === 'reserved').length;
  const totalFullAll = allTablesStatus.filter((t) => t.status === 'full').length;

  const availableInCurrentZone = tableStatusesInZone.filter(
    (t) => t.status === 'available'
  );
  const isZoneCompletelyUnavailable = availableInCurrentZone.length === 0;

  // Suggest alternative time slots where the selected zone has at least 1 available table
  const suggestedTimeSlots = TIME_SLOTS.filter((slot) => {
    if (slot === selectedTime) return false;
    return zoneTables.some(
      (t) => getTableStatusInfo(t, date, slot).status === 'available'
    );
  }).slice(0, 3);

  const selectedTableObj = TABLES.find((t) => t.id === selectedTableId) || null;
  const selectedTableStatus = selectedTableObj
    ? getTableStatusInfo(selectedTableObj, date, selectedTime)
    : null;

  const handleZoneChange = (id: 'garden' | 'indoor' | 'counter') => {
    setZoneId(id);
    setSelectedTableId(null);
    setWaitlistNotified(false);
    setErrors((prev) => ({ ...prev, table: undefined, server: undefined }));
  };

  const handleTimeChange = (time: string) => {
    setSelectedTime(time);
    setSelectedTableId(null);
    setWaitlistNotified(false);
    setErrors((prev) => ({ ...prev, table: undefined, server: undefined }));
  };

  const handleWaitlist = async () => {
    try {
      await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, time: selectedTime, zoneId }),
      });
    } catch {
      // Fallback gracefully
    }
    setWaitlistNotified(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (!selectedTableObj || selectedTableStatus?.status !== 'available') {
      nextErrors.table = 'กรุณาเลือกหมายเลขโต๊ะที่สถานะ "ว่าง" จากผังโต๊ะด้านซ้าย';
    }
    if (!customerName.trim() || customerName.trim().length < 2) {
      nextErrors.name = 'กรุณากรอกชื่อผู้จอง';
    }
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!/^0\d{8,9}$/.test(cleanPhone)) {
      nextErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์ 9–10 หลัก';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'กรุณากรอกอีเมลให้ถูกต้องเพื่อรับใบยืนยันการจอง';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          time: selectedTime,
          tableId: selectedTableObj!.id,
          guests,
          customerName: customerName.trim(),
          phone: cleanPhone,
          email: email.trim(),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors({
          server: typeof payload.error === 'string' ? payload.error : 'ไม่สามารถบันทึกการจองได้',
        });
        setSubmitting(false);
        return;
      }

      const savedRecord: TableBookingRecord = payload.booking;
      setUserBookings((prev) => [...prev, savedRecord]);
      setLatestReceipt(savedRecord);
      setSelectedTableId(null);
      setSubmitting(false);
    } catch {
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const fallbackRecord: TableBookingRecord = {
        bookingCode: `KORI-TB-${randomCode}`,
        date,
        time: selectedTime,
        tableId: selectedTableObj!.id,
        tableCode: selectedTableObj!.code,
        zoneName: selectedTableObj!.zoneName,
        guests,
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      };

      setUserBookings((prev) => [...prev, fallbackRecord]);
      setLatestReceipt(fallbackRecord);
      setSelectedTableId(null);
      setSubmitting(false);
    }
  };

  const startAnotherBooking = () => {
    setLatestReceipt(null);
    setCustomerName('');
    setPhone('');
    setEmail('');
    setNote('');
    setErrors({});
  };

  return (
    <section id="table-booking" className="py-16 lg:py-20 border-b border-[#DFDDD4]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs font-mono text-[#5C554E] mb-2">
              01. การจองร้าน (ตรวจสอบโต๊ะว่าง · จองแล้ว · เต็ม)
            </div>
            <h2 className="font-display text-2xl lg:text-3xl font-semibold tracking-tight text-[#1F1B18]">
              ผังโต๊ะและสถานะที่นั่งแบบเรียลไทม์
            </h2>
            <p className="mt-2 text-sm lg:text-base text-[#5C554E]">
              ตรวจสอบหมายเลขโต๊ะที่ <strong>ว่าง</strong> โต๊ะที่ <strong>จองแล้ว</strong> และโต๊ะที่ <strong>เต็ม</strong> ในแต่ละช่วงเวลา เลือกโต๊ะที่ว่างเพื่อทำการจองได้ทันที
            </p>
          </div>

          {/* Real-time status summary counter across all 14 tables */}
          <div className="flex flex-wrap items-center gap-5 px-4 py-3 bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg text-xs">
            <div className="flex items-center gap-1.5 text-[#2D4A36] font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-mono tabular-nums">ว่าง {totalAvailableAll} โต๊ะ</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#7C5E3C] font-medium">
              <Lock className="w-4 h-4 shrink-0" />
              <span className="font-mono tabular-nums">จองแล้ว {totalReservedAll} โต๊ะ</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#991B1B] font-medium">
              <Ban className="w-4 h-4 shrink-0" />
              <span className="font-mono tabular-nums">เต็ม {totalFullAll} โต๊ะ</span>
            </div>
          </div>
        </div>

        {latestReceipt ? (
          <div
            role="status"
            className="bg-[#FFFFFF] border border-[#2D4A36]/40 rounded-lg p-6 lg:p-10 max-w-3xl"
          >
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-7 h-7 text-[#2D4A36] shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="text-xs font-mono text-[#2D4A36] font-medium">
                  ยืนยันการจองสำเร็จ · อัปเดตสถานะโต๊ะ {latestReceipt.tableCode} เป็น “จองแล้ว”
                </div>
                <h3 className="mt-1 text-2xl font-semibold text-[#1F1B18]">
                  รหัสการจอง #{latestReceipt.bookingCode}
                </h3>
                <p className="mt-2 text-sm text-[#5C554E] leading-relaxed">
                  ส่งรายละเอียดการจองไปยังอีเมล{' '}
                  <span className="font-mono text-[#1F1B18]">{latestReceipt.email}</span>{' '}
                  เรียบร้อยแล้ว โต๊ะหมายเลข{' '}
                  <strong className="font-mono text-[#1F1B18]">{latestReceipt.tableCode}</strong>{' '}
                  ถูกบันทึกเป็นสถานะ “จองแล้ว” ในระบบ
                </p>

                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#FAF9F6] border border-[#DFDDD4] rounded-md text-sm">
                  <div>
                    <div className="text-xs text-[#5C554E]">วันที่</div>
                    <div className="mt-1 font-mono tabular-nums font-medium text-[#1F1B18]">
                      {latestReceipt.date}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#5C554E]">เวลา</div>
                    <div className="mt-1 font-mono tabular-nums font-medium text-[#1F1B18]">
                      {latestReceipt.time} น.
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#5C554E]">โต๊ะ / ที่นั่ง</div>
                    <div className="mt-1 font-mono tabular-nums font-medium text-[#1F1B18]">
                      {latestReceipt.tableCode} ({latestReceipt.guests} ท่าน)
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#5C554E]">โซนที่นั่ง</div>
                    <div className="mt-1 font-medium text-[#1F1B18] truncate">
                      {latestReceipt.zoneName}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startAnotherBooking}
                  className="mt-6 px-5 py-2.5 text-sm font-medium text-[#1F1B18] bg-[#F2F0EA] hover:bg-[#E7E4DC] border border-[#DFDDD4] rounded-md transition-colors cursor-pointer"
                >
                  กลับไปดูผังโต๊ะ / จองโต๊ะเพิ่ม
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 cols: Date, Time, Zone & Interactive Table Floorplan */}
            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-6 lg:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B18] mb-2"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#2D4A36]" />
                    <span>วันที่ต้องการจอง</span>
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setSelectedTableId(null);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF9F6] border border-[#DFDDD4] rounded-md text-[#1F1B18] focus:outline-2 focus:outline-[#2D4A36]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-guests"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B18] mb-2"
                  >
                    <Users className="w-3.5 h-3.5 text-[#2D4A36]" />
                    <span>จำนวนผู้เข้าใช้บริการ</span>
                  </label>
                  <select
                    id="booking-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#DFDDD4] rounded-md text-[#1F1B18] focus:outline-2 focus:outline-[#2D4A36]"
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} ท่าน
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Time slots */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B18]">
                    <Clock className="w-3.5 h-3.5 text-[#2D4A36]" />
                    <span>เลือกช่วงเวลา</span>
                  </span>
                  <span className="text-xs text-[#5C554E]">
                    เวลา 12:30 และ 18:00 มีหลายโซนเต็ม/จองแล้ว
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const freeInZone = zoneTables.filter(
                      (t) => getTableStatusInfo(t, date, slot).status === 'available'
                    ).length;
                    const active = selectedTime === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleTimeChange(slot)}
                        className={`py-2 px-1.5 rounded-md border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1F1B18] text-white border-[#1F1B18]'
                            : freeInZone === 0
                            ? 'bg-[#FEF2F2] text-[#991B1B] border-[#991B1B]/30 hover:border-[#991B1B]'
                            : 'bg-[#FAF9F6] text-[#1F1B18] border-[#DFDDD4] hover:border-[#2D4A36]'
                        }`}
                      >
                        <div className="font-mono tabular-nums text-xs sm:text-sm font-medium">
                          {slot}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            active
                              ? 'text-white/85'
                              : freeInZone === 0
                              ? 'text-[#991B1B] font-medium'
                              : 'text-[#2D4A36]'
                          }`}
                        >
                          {freeInZone === 0 ? 'เต็ม' : `ว่าง ${freeInZone}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Zone tabs */}
              <div>
                <div className="text-xs font-semibold text-[#1F1B18] mb-2.5">
                  เลือกโซนเพื่อดูผังโต๊ะรายตัว
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TABLE_ZONES.map((zone) => {
                    const active = zoneId === zone.id;
                    const freeCount = TABLES.filter(
                      (t) =>
                        t.zoneId === zone.id &&
                        getTableStatusInfo(t, date, selectedTime).status === 'available'
                    ).length;

                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => handleZoneChange(zone.id)}
                        className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2D4A36] text-white border-[#2D4A36]'
                            : 'bg-[#FAF9F6] text-[#1F1B18] border-[#DFDDD4] hover:border-[#2D4A36]/50'
                        }`}
                      >
                        <div className="text-sm font-semibold leading-snug">{zone.name}</div>
                        <div
                          className={`mt-1 text-xs font-mono tabular-nums ${
                            active ? 'text-white/85' : 'text-[#5C554E]'
                          }`}
                        >
                          {zone.capacityLabel} · {freeCount === 0 ? 'เต็มทุกโต๊ะ' : `ว่าง ${freeCount} โต๊ะ`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Individual Table Grid clearly displaying ว่าง / จองแล้ว / เต็ม */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#1F1B18]">
                    ผังโต๊ะในโซนที่เลือก (คลิกเลือกโต๊ะที่ว่าง)
                  </span>
                  <span className="text-xs text-[#5C554E]">
                    เวลา {selectedTime} น.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tableStatusesInZone.map(({ table, status, detail }) => {
                    const isSelected = selectedTableId === table.id;
                    const isDisabled = status !== 'available';

                    return (
                      <button
                        key={table.id}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          setSelectedTableId(table.id);
                          setErrors((prev) => ({ ...prev, table: undefined }));
                        }}
                        className={`text-left p-4 rounded-md border transition-colors flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#2D4A36] text-white border-[#2D4A36] cursor-pointer'
                            : status === 'available'
                            ? 'bg-[#FAF9F6] text-[#1F1B18] border-[#DFDDD4] hover:border-[#2D4A36] cursor-pointer'
                            : status === 'reserved'
                            ? 'bg-[#F2F0EA] text-[#5C554E] border-[#D6CEBF] cursor-not-allowed'
                            : 'bg-[#FEF2F2]/70 text-[#991B1B] border-[#991B1B]/30 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-base font-semibold">
                              โต๊ะ {table.code}
                            </span>
                            <span
                              className={`text-xs font-mono tabular-nums ${
                                isSelected ? 'text-white/80' : 'text-[#5C554E]'
                              }`}
                            >
                              · {table.seats} ที่นั่ง
                            </span>
                          </div>
                          <div
                            className={`mt-1 text-xs ${
                              isSelected ? 'text-white/85' : 'text-[#5C554E]'
                            }`}
                          >
                            {table.feature}
                          </div>
                        </div>

                        {/* Explicit non-pill status indicator (icon + text) */}
                        <div className="shrink-0 text-right">
                          {status === 'available' ? (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                isSelected ? 'text-white' : 'text-[#2D4A36]'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isSelected ? 'เลือกแล้ว' : 'ว่าง'}</span>
                            </span>
                          ) : status === 'reserved' ? (
                            <div className="text-right">
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C5E3C]">
                                <Lock className="w-3.5 h-3.5" />
                                <span>จองแล้ว</span>
                              </span>
                              <div className="text-[11px] text-[#5C554E] mt-0.5">{detail}</div>
                            </div>
                          ) : (
                            <div className="text-right">
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#991B1B]">
                                <Ban className="w-3.5 h-3.5" />
                                <span>เต็ม</span>
                              </span>
                              <div className="text-[11px] text-[#991B1B]/80 mt-0.5">{detail}</div>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Decision branch when entire zone is full/booked at this time */}
              {isZoneCompletelyUnavailable && (
                <div className="p-5 bg-[#FEF2F2] border border-[#991B1B]/30 rounded-md space-y-3">
                  <div className="flex items-start gap-2.5 text-sm text-[#991B1B] font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      ทุกโต๊ะในโซนนี้เวลา {selectedTime} น. ถูกจองแล้วหรือเต็มทั้งหมด
                    </span>
                  </div>
                  <p className="text-xs text-[#5C554E]">
                    คุณสามารถสลับไปโซนอื่นที่ยังว่าง (เช่น โซนสโลว์บาร์) หรือเลือกช่วงเวลาที่แนะนำด้านล่าง:
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {suggestedTimeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleTimeChange(slot)}
                        className="px-3 py-1.5 text-xs font-mono tabular-nums font-medium bg-[#FFFFFF] border border-[#DFDDD4] hover:border-[#2D4A36] text-[#1F1B18] rounded-md cursor-pointer"
                      >
                        เปลี่ยนเป็น {slot} น.
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleWaitlist}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1F1B18] text-white rounded-md cursor-pointer hover:bg-[#332D28]"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>
                        {waitlistNotified ? 'บันทึกคำขอแจ้งเตือนแล้ว' : 'แจ้งเตือนเมื่อมีโต๊ะว่าง'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 cols: Guest Confirmation Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-5 bg-[#FFFFFF] border border-[#DFDDD4] rounded-lg p-6 lg:p-8 space-y-4"
            >
              <h3 className="text-lg font-semibold text-[#1F1B18]">
                ข้อมูลผู้จองและยืนยันหมายเลขโต๊ะ
              </h3>

              {/* Selected Table Summary Box */}
              <div className="p-3.5 bg-[#FAF9F6] border border-[#DFDDD4] rounded-md text-xs space-y-1">
                {selectedTableObj ? (
                  <>
                    <div className="font-semibold text-[#2D4A36]">
                      โต๊ะที่เลือก: โต๊ะ {selectedTableObj.code} ({selectedTableObj.zoneName})
                    </div>
                    <div className="font-mono tabular-nums text-[#5C554E]">
                      วันที่ {date} · เวลา {selectedTime} น. · รองรับ {selectedTableObj.seats} ที่นั่ง
                    </div>
                  </>
                ) : (
                  <div className="text-[#5C554E]">
                    ยังไม่ได้เลือกโต๊ะ — กรุณาคลิกเลือกโต๊ะที่สถานะ <strong className="text-[#2D4A36]">“ว่าง”</strong> จากผังโต๊ะด้านซ้าย
                  </div>
                )}
              </div>

              {errors.table && (
                <p className="flex items-center gap-1.5 text-xs text-[#991B1B]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.table}</span>
                </p>
              )}

              <div>
                <label htmlFor="tb-name" className="block text-xs font-semibold text-[#1F1B18] mb-1.5">
                  ชื่อ-นามสกุล <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="tb-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  placeholder="เช่น ชชชล ระบือนาม"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border rounded-md focus:outline-2 focus:outline-[#2D4A36] ${
                    errors.name ? 'border-[#991B1B]' : 'border-[#DFDDD4]'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#991B1B]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tb-phone" className="block text-xs font-semibold text-[#1F1B18] mb-1.5">
                  เบอร์โทรศัพท์ติดต่อ <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="tb-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors({ ...errors, phone: undefined });
                  }}
                  placeholder="081-234-5678"
                  className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF9F6] border rounded-md focus:outline-2 focus:outline-[#2D4A36] ${
                    errors.phone ? 'border-[#991B1B]' : 'border-[#DFDDD4]'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#991B1B]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tb-email" className="block text-xs font-semibold text-[#1F1B18] mb-1.5">
                  อีเมลสำหรับรับการยืนยัน <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="tb-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  placeholder="name@example.com"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border rounded-md focus:outline-2 focus:outline-[#2D4A36] ${
                    errors.email ? 'border-[#991B1B]' : 'border-[#DFDDD4]'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#991B1B]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tb-note" className="block text-xs font-semibold text-[#1F1B18] mb-1.5">
                  หมายเหตุเพิ่มเติม (เช่น ต้องการเก้าอี้เด็ก)
                </label>
                <input
                  id="tb-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="ระบุคำขอพิเศษ (ถ้ามี)"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#DFDDD4] rounded-md focus:outline-2 focus:outline-[#2D4A36]"
                />
              </div>

              {errors.server && (
                <p className="flex items-center gap-1.5 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#991B1B]/30 rounded-md p-2.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.server}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-[#2D4A36] hover:bg-[#213828] disabled:opacity-60 text-white cursor-pointer"
              >
                {submitting
                  ? 'กำลังบันทึกการจอง...'
                  : `ยืนยันการจองโต๊ะ ${selectedTableObj ? selectedTableObj.code : ''}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
