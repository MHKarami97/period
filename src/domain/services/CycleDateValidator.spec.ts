import { describe, expect, it } from "vitest";
import { Cycle } from "../entities/Cycle";
import { DateOnly } from "../valueObjects/DateOnly";
import { CycleDateValidator } from "./CycleDateValidator";

const d = (iso: string): DateOnly => DateOnly.fromIsoString(iso);
const cycle = (id: string, start: string, end: string | null): Cycle =>
  Cycle.reconstitute({ id, startDate: d(start), endDate: end ? d(end) : null, isEarlyOrLateAdjusted: false });

describe("CycleDateValidator", () => {
  const others = [cycle("a", "2026-01-01", "2026-01-05"), cycle("b", "2026-02-01", null)];

  it("accepts a valid non-overlapping range", () => {
    expect(CycleDateValidator.validate({ id: "c", startDate: d("2026-01-10"), endDate: d("2026-01-14") }, others)).toBeNull();
  });

  it("rejects end before start", () => {
    expect(CycleDateValidator.validate({ id: "c", startDate: d("2026-01-10"), endDate: d("2026-01-09") }, others)).toBe("END_BEFORE_START");
  });

  it("rejects overlap with a closed cycle", () => {
    expect(CycleDateValidator.validate({ id: "c", startDate: d("2026-01-04"), endDate: d("2026-01-08") }, others)).toBe("OVERLAP");
  });

  it("rejects overlap with an ongoing cycle's start day", () => {
    expect(CycleDateValidator.validate({ id: "c", startDate: d("2026-01-30"), endDate: d("2026-02-01") }, others)).toBe("OVERLAP");
  });

  it("ignores the cycle being edited", () => {
    expect(CycleDateValidator.validate({ id: "a", startDate: d("2026-01-02"), endDate: d("2026-01-06") }, others)).toBeNull();
  });
});
