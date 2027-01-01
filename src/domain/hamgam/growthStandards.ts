import { WHO_GROWTH_LMS, type BabySex, type GrowthMetric, type WhoRow } from './whoGrowthData';

export type { BabySex, GrowthMetric };

export type GrowthBand = 'severeLow' | 'low' | 'normal' | 'high' | 'severeHigh';

export interface GrowthLms {
  month: number;
  L: number;
  M: number;
  S: number;
}

export interface GrowthReference extends GrowthLms {
  sd2neg: number;
  median: number;
  sd2pos: number;
}

export interface GrowthEvaluation extends GrowthReference {
  metric: GrowthMetric;
  sex: BabySex;
  ageMonths: number;
  value: number;
  zScore: number;
  band: GrowthBand;
  label: string;
  message: string;
}

export const GROWTH_METRIC_LABEL: Record<GrowthMetric, string> = {
  weight: 'وزن (کیلوگرم)',
  height: 'قد (سانتی‌متر)',
  head: 'دور سر (سانتی‌متر)',
};

export const GROWTH_BAND_LABEL: Record<GrowthBand, string> = {
  severeLow: 'کمتر از محدوده معمول',
  low: 'کمی پایین‌تر از محدوده معمول',
  normal: 'در محدوده معمول',
  high: 'کمی بالاتر از محدوده معمول',
  severeHigh: 'بیشتر از محدوده معمول',
};

export const GROWTH_SOURCE_URL = 'https://www.who.int/tools/child-growth-standards/standards';

export const GROWTH_DISCLAIMER =
  'این مقادیر از استانداردهای رشد سازمان جهانی بهداشت (WHO) برای ۰ تا ۲۴ ماه استخراج شده و تنها جنبه آموزشی دارد؛ تشخیص یا جایگزین معاینه پزشک و مرکز بهداشت نیست.';

const MIN_MONTH = 0;
const MAX_MONTH = 24;

function clampMonth(ageMonths: number): number {
  if (!Number.isFinite(ageMonths)) return MIN_MONTH;
  return Math.min(MAX_MONTH, Math.max(MIN_MONTH, ageMonths));
}

function rowAt(rows: readonly WhoRow[], month: number): GrowthLms {
  const lower = Math.floor(month);
  const upper = Math.ceil(month);
  const a = rows[lower];
  const b = rows[upper];
  const t = upper === lower ? 0 : month - lower;
  return {
    month,
    L: a[1] + (b[1] - a[1]) * t,
    M: a[2] + (b[2] - a[2]) * t,
    S: a[3] + (b[3] - a[3]) * t,
  };
}

function valueAtLms(lms: GrowthLms, z: number): number {
  if (Math.abs(lms.L) < 1e-7) return lms.M * Math.exp(lms.S * z);
  return lms.M * Math.pow(1 + lms.L * lms.S * z, 1 / lms.L);
}

export function growthLms(metric: GrowthMetric, sex: BabySex, ageMonths: number): GrowthLms {
  const rows = WHO_GROWTH_LMS[metric][sex];
  return rowAt(rows, clampMonth(ageMonths));
}

export function growthReference(metric: GrowthMetric, sex: BabySex, ageMonths: number): GrowthReference {
  const lms = growthLms(metric, sex, ageMonths);
  const median = valueAtLms(lms, 0);
  return {
    ...lms,
    median,
    sd2neg: valueAtLms(lms, -2),
    sd2pos: valueAtLms(lms, 2),
  };
}

export function growthZScore(lms: GrowthLms, value: number): number {
  if (value <= 0 || !Number.isFinite(value)) return Number.NaN;
  if (Math.abs(lms.L) < 1e-7) return Math.log(value / lms.M) / lms.S;
  return (Math.pow(value / lms.M, lms.L) - 1) / (lms.L * lms.S);
}

function bandForZ(z: number): GrowthBand {
  const rounded = Math.round(z * 1e6) / 1e6;
  if (rounded < -3) return 'severeLow';
  if (rounded < -2) return 'low';
  if (rounded <= 2) return 'normal';
  if (rounded <= 3) return 'high';
  return 'severeHigh';
}

export function evaluateGrowth(
  metric: GrowthMetric,
  sex: BabySex,
  ageMonths: number,
  value: number,
): GrowthEvaluation {
  const reference = growthReference(metric, sex, ageMonths);
  const zScore = growthZScore(reference, value);
  const band = bandForZ(zScore);
  const label = GROWTH_BAND_LABEL[band];
  const formatted = Number.isFinite(value)
    ? value.toLocaleString('fa-IR', { maximumFractionDigits: 2 })
    : '—';
  const range = `${reference.sd2neg.toLocaleString('fa-IR', { maximumFractionDigits: 1 })} تا ${reference.sd2pos.toLocaleString('fa-IR', { maximumFractionDigits: 1 })}`;
  let message: string;
  if (band === 'normal') {
    message = `مقدار ${formatted} در محدوده معمول برای این سن (حدود ${range}) قرار دارد.`;
  } else if (band === 'low' || band === 'severeLow') {
    message = `مقدار ${formatted} پایین‌تر از محدوده معمول برای این سن (حدود ${range}) است. روند رشد مهم‌تر از یک اندازه‌گیری است؛ در صورت تداوم یا نگرانی با پزشک کودک یا مرکز بهداشت مشورت کنید.`;
  } else {
    message = `مقدار ${formatted} بالاتر از محدوده معمول برای این سن (حدود ${range}) است. روند رشد مهم‌تر از یک اندازه‌گیری است؛ در صورت تداوم یا نگرانی با پزشک کودک یا مرکز بهداشت مشورت کنید.`;
  }
  return {
    ...reference,
    metric,
    sex,
    ageMonths: clampMonth(ageMonths),
    value,
    zScore,
    band,
    label,
    message,
  };
}

/** Age in months using the WHO average month length (30.4375 days). */
export function ageInMonthsFromDays(days: number): number {
  if (!Number.isFinite(days) || days < 0) return 0;
  return days / 30.4375;
}

export function isWithinGrowthAge(ageMonths: number): boolean {
  return Number.isFinite(ageMonths) && ageMonths >= MIN_MONTH && ageMonths <= MAX_MONTH;
}
