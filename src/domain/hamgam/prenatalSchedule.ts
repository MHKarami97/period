import type { Trimester } from "./pregnancyWeeks";

export type PrenatalItemKind = "visit" | "test" | "ultrasound" | "supplement" | "vaccine" | "care";

export interface PrenatalItem {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly kind: PrenatalItemKind;
  /** Recommended pregnancy week window (completed weeks) */
  readonly fromWeek: number;
  readonly toWeek: number;
  readonly icon: string;
}

export const PRENATAL_KIND_LABELS: Readonly<Record<PrenatalItemKind, string>> = {
  visit: "ویزیت و مراقبت",
  test: "آزمایش و غربالگری",
  ultrasound: "سونوگرافی",
  supplement: "مکمل و تغذیه",
  vaccine: "واکسن",
  care: "مراقبت روزانه",
};

/**
 * Typical antenatal care schedule. Timing reflects common NHS / ACOG / WHO
 * recommendations; the exact tests and dates for each person are decided by
 * the midwife/obstetrician and local guidelines.
 */
export const PRENATAL_SCHEDULE: readonly PrenatalItem[] = [
  {
    id: "booking-visit",
    title: "اولین ویزیت بارداری (ثبت پرونده)",
    detail: "تاریخ اولین روز آخرین پریود، سابقه پزشکی، داروها و وزن پایه بررسی می‌شود و آزمایش‌های اولیه درخواست می‌گردد.",
    kind: "visit",
    fromWeek: 6,
    toWeek: 10,
    icon: "stethoscope",
  },
  {
    id: "initial-labs",
    title: "آزمایش‌های اولیه",
    detail: "شمارش خون، گروه خونی و Rh، قند خون، عملکرد کلیه و کبد، تیروئید و غربالگری عفونت‌ها (مانند HIV، هپاتیت B و سیفلیس) طبق نظر پزشک.",
    kind: "test",
    fromWeek: 6,
    toWeek: 10,
    icon: "test-tube",
  },
  {
    id: "dating-scan",
    title: "سونوگرافی تعیین سن بارداری",
    detail: "بین هفته ۷ تا ۱۳ برای تایید محل لانه‌گزینی و تعیین دقیق سن حاملگی؛ سن سونوگرافی برای تعیین تاریخ زایمان دقیق‌تر از قاعده نِگِله است.",
    kind: "ultrasound",
    fromWeek: 7,
    toWeek: 13,
    icon: "image",
  },
  {
    id: "folic-acid",
    title: "اسید فولیک و ویتامین D",
    detail: "اسید فولیک معمولاً از قبل از بارداری تا پایان سه‌ماهه اول (حداقل تا هفته ۱۲) و ویتامین D طبق دستور پزشک مصرف می‌شود.",
    kind: "supplement",
    fromWeek: 4,
    toWeek: 12,
    icon: "pill",
  },
  {
    id: "nt-scan",
    title: "غربالگری سه‌ماهه اول (NT و ترکیبی)",
    detail: "بین هفته ۱۱ تا ۱۳ هفته و ۶ روز انجام می‌شود؛ شامل سونوگرافی شفافیت نوکال و آزمایش خون ترکیبی برای ارزیابی برخی ناهنجاری‌های کروموزومی.",
    kind: "ultrasound",
    fromWeek: 11,
    toWeek: 13,
    icon: "test-tube",
  },
  {
    id: "nausea-care",
    title: "مدیریت تهوع و استفراغ بارداری",
    detail: "وعده‌های کوچک و مکرر، هیدراتاسیون کافی و پرهیز از بوهای محرک. اگر استفراغ شدید یا کاهش وزن داری، با پزشک صحبت کن.",
    kind: "care",
    fromWeek: 5,
    toWeek: 16,
    icon: "nausea",
  },
  {
    id: "second-trimester-visit",
    title: "ویزیت سه‌ماهه دوم",
    detail: "بررسی وزن، فشار خون، اندازه رحم و ضربان قلب جنین؛ فرصت خوبی برای پرسیدن سوال‌ها درباره غربالگری‌ها.",
    kind: "visit",
    fromWeek: 14,
    toWeek: 16,
    icon: "stethoscope",
  },
  {
    id: "anomaly-scan",
    title: "سونوگرافی غربالگری ناهنجاری‌ها (آنومالی)",
    detail: "معمولاً بین هفته ۱۸ تا ۲۲ هفته انجام می‌شود و اندام‌ها، جفت، مایع آمنیوتیک و رشد جنین بررسی می‌شود.",
    kind: "ultrasound",
    fromWeek: 18,
    toWeek: 22,
    icon: "image",
  },
  {
    id: "quad-test",
    title: "غربالگری سه‌ماهه دوم (در صورت نظر پزشک)",
    detail: "برخی افراد بر اساس شرایط یا نظر پزشک آزمایش‌های تکمیلی سه‌ماهه دوم (مانند غربالگری چهارگانه) انجام می‌دهند.",
    kind: "test",
    fromWeek: 15,
    toWeek: 20,
    icon: "test-tube",
  },
  {
    id: "iron-calcium",
    title: "آهن، کلسیم و تغذیه بارداری",
    detail: "مکمل آهن معمولاً از سه‌ماهه دوم یا طبق دستور پزشک شروع می‌شود. لبنیات، حبوبات، سبزیجات برگ‌سبز و پروتئین کافی مصرف کن.",
    kind: "supplement",
    fromWeek: 14,
    toWeek: 40,
    icon: "pill",
  },
  {
    id: "gdm-screening",
    title: "غربالگری دیابت بارداری",
    detail: "معمولاً بین هفته ۲۴ تا ۲۸ با آزمون تحمل گلوکز (GTT) یا روش مورد توصیه پزشک انجام می‌شود.",
    kind: "test",
    fromWeek: 24,
    toWeek: 28,
    icon: "test-tube",
  },
  {
    id: "fetal-movement",
    title: "شمارش و پایش حرکات جنین",
    detail: "از حدود هفته ۲۸ حرکات جنین را روزانه پایش کن. کاهش یا تغییر واضح در حرکات باید سریع به پزشک گزارش شود.",
    kind: "care",
    fromWeek: 28,
    toWeek: 40,
    icon: "baby",
  },
  {
    id: "rh-prophylaxis",
    title: "ایمونوگلوبولین Rh (در صورت Rh منفی)",
    detail: "اگر گروه خونی Rh منفی است، طبق نظر پزشک حدود هفته ۲۸ تزریق ایمونوگلوبولین انجام می‌شود.",
    kind: "test",
    fromWeek: 28,
    toWeek: 28,
    icon: "drop",
  },
  {
    id: "tdap-flu",
    title: "واکسن آنفلوآنزا و Tdap",
    detail: "واکسن آنفلوآنزا در فصل سرما و واکسن کزاز/دیفتری/سیاه‌سرفه (Tdap) معمولاً بین هفته ۲۷ تا ۳۶ طبق توصیه پزشک تزریق می‌شود.",
    kind: "vaccine",
    fromWeek: 27,
    toWeek: 36,
    icon: "shield",
  },
  {
    id: "third-trimester-visit",
    title: "ویزیت سه‌ماهه سوم",
    detail: "پایش فشار خون، وزن، رشد رحم و ارزیابی علائم هشدار؛ تقسیم‌بندی ویزیت‌ها تا هفته ۳۶ هر دو هفته و بعد از آن هفتگی است.",
    kind: "visit",
    fromWeek: 28,
    toWeek: 36,
    icon: "stethoscope",
  },
  {
    id: "gbs-screening",
    title: "غربالگری استرپتوکوک گروه B (GBS)",
    detail: "معمولاً بین هفته ۳۵ تا ۳۷ هفته با کشت ترشحات واژینال-رکتال انجام می‌شود (طبق دستور پزشک).",
    kind: "test",
    fromWeek: 35,
    toWeek: 37,
    icon: "test-tube",
  },
  {
    id: "birth-plan",
    title: "برنامه زایمان و آماده‌سازی کیسه زایمان",
    detail: "محل زایمان، مسیر، همراه، مدارک و لوازم نوزاد را از قبل آماده کن و علائم هشدار را بشناس.",
    kind: "care",
    fromWeek: 34,
    toWeek: 40,
    icon: "book",
  },
];

export function prenatalItemsForWeek(week: number): readonly PrenatalItem[] {
  return PRENATAL_SCHEDULE.filter((item) => week >= item.fromWeek && week <= item.toWeek);
}

export function prenatalItemsForTrimester(trimester: Trimester): readonly PrenatalItem[] {
  const range: Record<Trimester, readonly [number, number]> = { 1: [4, 13], 2: [14, 27], 3: [28, 40] };
  const [start, end] = range[trimester];
  return PRENATAL_SCHEDULE.filter((item) => item.fromWeek <= end && item.toWeek >= start);
}

export function prenatalWeekLabel(item: PrenatalItem): string {
  if (item.fromWeek === item.toWeek) return `هفته ${item.fromWeek.toLocaleString("fa-IR")}`;
  return `هفته ${item.fromWeek.toLocaleString("fa-IR")} تا ${item.toWeek.toLocaleString("fa-IR")}`;
}

export const PRENATAL_WARNING_SIGNS: readonly string[] = [
  "خونریزی واژینال یا لکه‌بینی جدید",
  "درد شکم یا انقباضات منظم و دردناک",
  "سردرد شدید، تاری دید یا ورم ناگهانی صورت و دست‌ها",
  "استفراغ پایدار و ناتوانی در حفظ مایعات",
  "کاهش یا نبود حرکت جنین",
  "پارگی مایع آمنیوتیک یا تب و لرز",
];
