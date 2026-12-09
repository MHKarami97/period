import type { Cycle } from "../entities/Cycle";
import { DateOnly } from "../valueObjects/DateOnly";

export type CycleDateErrorCode = "END_BEFORE_START" | "OVERLAP";

/**
 * Validates edited cycle dates against the other recorded cycles.
 * An ongoing cycle (no end) occupies only its start day.
 */
export const CycleDateValidator = {
  validate(
    candidate: { id: string; startDate: DateOnly; endDate: DateOnly | null },
    others: readonly Cycle[],
  ): CycleDateErrorCode | null {
    if (candidate.endDate && candidate.endDate.isBefore(candidate.startDate)) {
      return "END_BEFORE_START";
    }
    const candidateEnd = candidate.endDate ?? candidate.startDate;
    const overlaps = others.some((other) => {
      if (other.id === candidate.id) return false;
      const otherEnd = other.endDate ?? other.startDate;
      return !candidate.startDate.isAfter(otherEnd) && !other.startDate.isAfter(candidateEnd);
    });
    return overlaps ? "OVERLAP" : null;
  },
};
