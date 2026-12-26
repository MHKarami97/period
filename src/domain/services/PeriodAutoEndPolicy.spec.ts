import { describe, expect, it } from "vitest";
import { Cycle } from "../entities/Cycle";
import { DateOnly } from "../valueObjects/DateOnly";
import { PeriodAutoEndPolicy } from "./PeriodAutoEndPolicy";

function openCycle(startIso: string): Cycle {
  return Cycle.start({ id: startIso, startDate: DateOnly.fromIsoString(startIso) });
}

describe("PeriodAutoEndPolicy.resolveEndDate", () => {
  const start = "2026-01-01";

  it("keeps the cycle open before seven days have elapsed", () => {
    expect(PeriodAutoEndPolicy.resolveEndDate(openCycle(start), DateOnly.fromIsoString("2026-01-01"))).toBeNull();
    expect(PeriodAutoEndPolicy.resolveEndDate(openCycle(start), DateOnly.fromIsoString("2026-01-07"))).toBeNull();
  });

  it("closes the cycle on day seven once seven days have elapsed", () => {
    const endDate = PeriodAutoEndPolicy.resolveEndDate(openCycle(start), DateOnly.fromIsoString("2026-01-08"));
    expect(endDate?.toIsoString()).toBe("2026-01-07");
  });

  it("still closes an older forgotten cycle with the same seven-day end date", () => {
    const endDate = PeriodAutoEndPolicy.resolveEndDate(openCycle(start), DateOnly.fromIsoString("2026-02-15"));
    expect(endDate?.toIsoString()).toBe("2026-01-07");
  });

  it("leaves already closed cycles untouched", () => {
    const closed = openCycle(start).endPeriod(DateOnly.fromIsoString("2026-01-05"));
    expect(PeriodAutoEndPolicy.resolveEndDate(closed, DateOnly.fromIsoString("2026-02-15"))).toBeNull();
  });
});
