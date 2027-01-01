export interface VaccineItem {
  readonly ageKey: string;
  readonly ageLabel: string;
  /** Approximate age in months for sorting/highlighting */
  readonly ageMonths: number;
  readonly vaccines: readonly string[];
  readonly note?: string;
}

/**
 * Routine childhood immunization schedule commonly followed in Iran's national
 * immunization programme (وزارت بهداشت). It is an educational summary only;
 * the child's vaccination card and health centre determine the exact dates
 * and any extra/optional vaccines.
 */
export const VACCINE_SCHEDULE: readonly VaccineItem[] = [
  { ageKey: "birth", ageLabel: "هنگام تولد", ageMonths: 0, vaccines: ["واکسن سل (BCG)", "واکسن هپاتیت B (نوبت اول)"] },
  { ageKey: "2m", ageLabel: "۲ ماهگی", ageMonths: 2, vaccines: ["واکسن پنج‌گانه (DTP-HepB-Hib) نوبت اول", "قطره فلج اطفال (OPV) نوبت اول"] },
  { ageKey: "4m", ageLabel: "۴ ماهگی", ageMonths: 4, vaccines: ["واکسن پنج‌گانه نوبت دوم", "قطره فلج اطفال نوبت دوم"] },
  { ageKey: "6m", ageLabel: "۶ ماهگی", ageMonths: 6, vaccines: ["واکسن پنج‌گانه نوبت سوم", "قطره فلج اطفال نوبت سوم"] },
  { ageKey: "12m", ageLabel: "۱۲ ماهگی", ageMonths: 12, vaccines: ["واکسن MMR نوبت اول"] },
  { ageKey: "18m", ageLabel: "۱۸ ماهگی", ageMonths: 18, vaccines: ["واکسن MMR نوبت دوم", "واکسن پنج‌گانه یادآور", "قطره فلج اطفال نوبت چهارم"] },
  { ageKey: "6y", ageLabel: "۶ سالگی", ageMonths: 72, vaccines: ["واکسن سه‌گانه (کزاز، دیفتری، سیاه‌سرفه) یادآور", "واکسن فلج اطفال تقویتی"] },
];

export const VACCINE_SOURCE_NOTE =
  "این جدول خلاصه‌ای از برنامه کشوری ایمن‌سازی ایران برای اطلاع‌رسانی است؛ تاریخ و نوع واکسن‌های فرزندتان را از کارت واکسن و مرکز بهداشت پیگیری کنید و درباره واکسن‌های اختیاری (مثل پنوموکوک، روتاویروس یا آبله مرغان) با پزشک مشورت کنید.";

/** The vaccine row due at/after birth and closest to the current age (window closes one month after the due age). */
export function vaccineForAge(ageMonths: number): VaccineItem | null {
  const safe = Number.isFinite(ageMonths) && ageMonths > 0 ? ageMonths : 0;
  return VACCINE_SCHEDULE.find((item) => safe < item.ageMonths + 1) ?? null;
}

export function nextVaccineAfter(ageMonths: number): VaccineItem | null {
  const safe = Number.isFinite(ageMonths) && ageMonths > 0 ? ageMonths : 0;
  return VACCINE_SCHEDULE.find((item) => item.ageMonths > safe + 0.5) ?? null;
}
