import type { Cycle } from "../entities/Cycle";
import { DateOnly } from "../valueObjects/DateOnly";

/** An unfinished period is auto-closed once this many days have passed since its start. */
export const AUTO_END_AFTER_DAYS = 7;

/** Bleeding days recorded for an auto-closed period (the start day counts as day 1). */
export const AUTO_END_PERIOD_LENGTH_DAYS = 7;

/**
 * PeriodAutoEndPolicy - Domain Service that decides when a forgotten open
 * period should be closed automatically. Pure and framework-agnostic so it
 * can be reused by the application layer and unit-tested in isolation.
 */
export class PeriodAutoEndPolicy {
  /**
   * Returns the end date to persist for an open cycle, or null when the
   * cycle must stay open. Once AUTO_END_AFTER_DAYS days have elapsed since
   * the start without a logged end, the period is closed on its seventh
   * day (start + 6) so an old forgotten cycle never becomes an endlessly
   * long bleeding window.
   */
  public static resolveEndDate(cycle: Cycle, today: DateOnly = DateOnly.today()): DateOnly | null {
    if (!cycle.isOngoing) {
      return null;
    }
    if (today.diffInDays(cycle.startDate) < AUTO_END_AFTER_DAYS) {
      return null;
    }
    return cycle.startDate.addDays(AUTO_END_PERIOD_LENGTH_DAYS - 1);
  }
}
