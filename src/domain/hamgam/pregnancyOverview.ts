import { PregnancyCalculator, type PregnancyProgress } from "../health/PregnancyProgress";
import { DateOnly } from "../valueObjects/DateOnly";
import { TRIMESTER_SHORT_LABELS } from "./pregnancyWeeks";

export interface PregnancyOverview {
  readonly progress: PregnancyProgress;
  readonly lmp: DateOnly;
  readonly trimesterLabel: string;
  readonly weekLabel: string;
  readonly dueDateLabel: string;
  /** Days since LMP (the "today" of the pregnancy journey). */
  readonly elapsedDays: number;
  /** Completed days out of 280, clamped to 0..280 */
  readonly completedDays: number;
  readonly daysLeftLabel: string;
}

export function buildPregnancyOverview(lmpIso: string, today: DateOnly = DateOnly.today()): PregnancyOverview | null {
  let lmp: DateOnly;
  try {
    lmp = DateOnly.fromIsoString(lmpIso);
  } catch {
    return null;
  }
  const progress = PregnancyCalculator.fromLastPeriod(lmp, today);
  if (!progress) return null;
  const fa = (value: number): string => value.toLocaleString("fa-IR");
  const daysLeftLabel = progress.isOverdue
    ? `${fa(Math.abs(progress.daysLeft))} روز از موعد گذشته`
    : progress.daysLeft === 0
      ? "امروز روز موعد تقریبی است"
      : `${fa(progress.daysLeft)} روز باقی مانده`;
  return {
    progress,
    lmp,
    trimesterLabel: TRIMESTER_SHORT_LABELS[progress.trimester],
    weekLabel: `هفته ${fa(progress.weeks)} و ${fa(progress.extraDays)} روز`,
    dueDateLabel: formatIsoAsJalali(progress.dueDate),
    elapsedDays: progress.totalDays,
    completedDays: Math.min(280, Math.max(0, progress.totalDays)),
    daysLeftLabel,
  };
}

function formatIsoAsJalali(date: DateOnly): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "long", day: "numeric" }).format(date.toDate());
  } catch {
    return date.toIsoString();
  }
}
