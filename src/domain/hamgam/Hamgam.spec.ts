import { describe, expect, it } from "vitest";
import { DateOnly } from "../valueObjects/DateOnly";
import { BABY_STAGES, BABY_STAGE_SOURCE_NOTE, previousStage, stageForAgeMonths } from "./babyMilestones";
import { DAILY_GUIDE_SOURCE_NOTE, DAILY_GUIDES, dailyGuideFor, type DailyGuideAudience } from "./dailyTips";
import { ageInMonthsFromDays, evaluateGrowth, growthReference, growthZScore, isWithinGrowthAge, type BabySex, type GrowthMetric } from "./growthStandards";
import { buildPregnancyOverview } from "./pregnancyOverview";
import { FETAL_WEEKS, FETAL_WEEKS_SOURCE_NOTE, FIRST_WEEK_SHOWN, LAST_WEEK_SHOWN, fetalInfoForWeek } from "./pregnancyWeeks";
import { PRENATAL_SCHEDULE, PRENATAL_WARNING_SIGNS, prenatalItemsForTrimester, prenatalItemsForWeek, prenatalWeekLabel } from "./prenatalSchedule";
import { VACCINE_SCHEDULE, VACCINE_SOURCE_NOTE, nextVaccineAfter, vaccineForAge } from "./vaccines";

describe("pregnancy week content", () => {
  it("covers every week from 4 to 40 without gaps", () => {
    expect(FIRST_WEEK_SHOWN).toBe(4);
    expect(LAST_WEEK_SHOWN).toBe(40);
    expect(FETAL_WEEKS.map((item) => item.week)).toEqual(Array.from({ length: 37 }, (_, index) => index + 4));
    for (const item of FETAL_WEEKS) {
      expect(item.fruit.length).toBeGreaterThan(0);
      expect(item.lengthCm.length).toBeGreaterThan(0);
      expect(item.weightG.length).toBeGreaterThan(0);
      expect(item.baby.length).toBeGreaterThan(0);
      expect(item.mother.length).toBeGreaterThan(0);
      expect(item.care.length).toBeGreaterThan(0);
    }
    expect(FETAL_WEEKS_SOURCE_NOTE.length).toBeGreaterThan(0);
  });

  it("clamps out-of-range weeks to the nearest stage", () => {
    expect(fetalInfoForWeek(1).week).toBe(4);
    expect(fetalInfoForWeek(45).week).toBe(40);
    expect(fetalInfoForWeek(20.4).week).toBe(20);
    expect(fetalInfoForWeek(20.6).week).toBe(21);
  });

  it("assigns trimesters consistently", () => {
    expect(fetalInfoForWeek(12).trimester).toBe(1);
    expect(fetalInfoForWeek(14).trimester).toBe(2);
    expect(fetalInfoForWeek(28).trimester).toBe(3);
  });
});

describe("prenatal care schedule", () => {
  it("has unique ids, valid windows and Persian labels", () => {
    const ids = PRENATAL_SCHEDULE.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of PRENATAL_SCHEDULE) {
      expect(item.fromWeek).toBeGreaterThanOrEqual(4);
      expect(item.toWeek).toBeLessThanOrEqual(40);
      expect(item.fromWeek).toBeLessThanOrEqual(item.toWeek);
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.detail.length).toBeGreaterThan(0);
      expect(prenatalWeekLabel(item)).toContain("هفته");
    }
    expect(PRENATAL_WARNING_SIGNS.length).toBeGreaterThanOrEqual(4);
  });

  it("returns items active in a week and overlapping a trimester", () => {
    const week12 = prenatalItemsForWeek(12);
    expect(week12.some((item) => item.id === "nt-scan")).toBe(true);
    expect(prenatalItemsForTrimester(1).some((item) => item.id === "booking-visit")).toBe(true);
    expect(prenatalItemsForTrimester(3).some((item) => item.id === "booking-visit")).toBe(false);
    expect(prenatalItemsForTrimester(2).some((item) => item.id === "folic-acid")).toBe(false);
  });
});

describe("daily guide", () => {
  it("has at least one guide for every trimester and audience", () => {
    const audiences: readonly DailyGuideAudience[] = ["mother", "partner"];
    for (const trimester of [1, 2, 3] as const) {
      for (const audience of audiences) {
        const matching = DAILY_GUIDES.filter((item) => item.trimester === trimester && item.audience === audience);
        expect(matching.length).toBeGreaterThan(0);
      }
    }
    expect(DAILY_GUIDE_SOURCE_NOTE.length).toBeGreaterThan(0);
  });

  it("rotates deterministically by day and is stable for repeated calls", () => {
    const pool = DAILY_GUIDES.filter((item) => item.trimester === 2 && item.audience === "mother");
    const first = dailyGuideFor(2, "mother", 100);
    expect(dailyGuideFor(2, "mother", 100).id).toBe(first.id);
    expect(dailyGuideFor(2, "mother", 100 + pool.length).id).toBe(first.id);
    const distinct = new Set(Array.from({ length: pool.length }, (_, index) => dailyGuideFor(2, "mother", index).id));
    expect(distinct.size).toBe(pool.length);
  });

  it("handles negative day numbers safely", () => {
    expect(dailyGuideFor(1, "partner", -5).trimester).toBe(1);
    expect(dailyGuideFor(3, "mother", Number.NaN).trimester).toBe(3);
  });
});

describe("baby milestones", () => {
  it("lists stages in order with milestones, play ideas and red flags", () => {
    const months = BABY_STAGES.map((stage) => stage.month);
    expect(months).toEqual([...months].sort((a, b) => a - b));
    expect(months[0]).toBe(1);
    expect(months).toContain(12);
    expect(months).toContain(36);
    for (const stage of BABY_STAGES) {
      expect(stage.milestones.length).toBeGreaterThan(0);
      expect(stage.playIdeas.length).toBeGreaterThan(0);
      expect(stage.redFlags.length).toBeGreaterThan(0);
      expect(stage.label.length).toBeGreaterThan(0);
    }
    const milestoneIds = BABY_STAGES.flatMap((stage) => stage.milestones.map((item) => item.id));
    expect(new Set(milestoneIds).size).toBe(milestoneIds.length);
    expect(BABY_STAGE_SOURCE_NOTE.length).toBeGreaterThan(0);
  });

  it("picks the current and previous stage for an age", () => {
    expect(stageForAgeMonths(0).month).toBe(1);
    expect(stageForAgeMonths(1).month).toBe(1);
    expect(stageForAgeMonths(3).month).toBe(4);
    expect(stageForAgeMonths(6).month).toBe(6);
    expect(stageForAgeMonths(13).month).toBe(15);
    expect(stageForAgeMonths(60).month).toBe(36);
    expect(previousStage(0)).toBeNull();
    expect(previousStage(3)?.month).toBe(2);
    expect(previousStage(36)?.month).toBe(30);
  });
});

describe("vaccine schedule", () => {
  it("is ordered by age with non-empty vaccine names", () => {
    const ages = VACCINE_SCHEDULE.map((item) => item.ageMonths);
    expect(ages).toEqual([...ages].sort((a, b) => a - b));
    for (const item of VACCINE_SCHEDULE) {
      expect(item.vaccines.length).toBeGreaterThan(0);
      expect(item.ageLabel.length).toBeGreaterThan(0);
    }
    expect(VACCINE_SOURCE_NOTE.length).toBeGreaterThan(0);
  });

  it("finds the current and next due rows", () => {
    expect(vaccineForAge(0)?.ageKey).toBe("birth");
    expect(vaccineForAge(2.2)?.ageKey).toBe("2m");
    expect(vaccineForAge(5)?.ageKey).toBe("6m");
    expect(vaccineForAge(12.4)?.ageKey).toBe("12m");
    expect(nextVaccineAfter(0)?.ageKey).toBe("2m");
    expect(nextVaccineAfter(2)?.ageKey).toBe("4m");
    expect(nextVaccineAfter(72)).toBeNull();
  });
});

describe("WHO growth standards", () => {
  it("matches the WHO month-0 reference values (boys, weight)", () => {
    const reference = growthReference("weight", "boy", 0);
    expect(reference.median).toBeCloseTo(3.3464, 3);
    expect(reference.sd2neg).toBeCloseTo(2.459, 2);
    expect(reference.sd2pos).toBeCloseTo(4.419, 2);
  });

  it("matches WHO month-0 median length and head circumference for boys", () => {
    expect(growthReference("height", "boy", 0).median).toBeCloseTo(49.884, 2);
    expect(growthReference("head", "boy", 0).median).toBeCloseTo(34.462, 2);
  });

  it("interpolates linearly between months", () => {
    const start = growthReference("weight", "girl", 1);
    const end = growthReference("weight", "girl", 2);
    const middle = growthReference("weight", "girl", 1.5);
    expect(middle.median).toBeCloseTo((start.median + end.median) / 2, 6);
    expect(middle.L).toBeCloseTo((start.L + end.L) / 2, 8);
  });

  it("clamps ages outside 0..24 months and reports the supported range", () => {
    expect(isWithinGrowthAge(0)).toBe(true);
    expect(isWithinGrowthAge(24)).toBe(true);
    expect(isWithinGrowthAge(24.1)).toBe(false);
    expect(growthReference("weight", "boy", -2).median).toBe(growthReference("weight", "boy", 0).median);
    expect(growthReference("weight", "boy", 40).median).toBe(growthReference("weight", "boy", 24).median);
  });

  it("evaluates the median as appropriate and bands by z-score cutoffs", () => {
    const atMedian = evaluateGrowth("weight", "boy", 0, 3.3464);
    expect(atMedian.zScore).toBeCloseTo(0, 2);
    expect(atMedian.band).toBe("normal");
    expect(atMedian.message.length).toBeGreaterThan(0);

    const reference = growthReference("weight", "boy", 0);
    expect(evaluateGrowth("weight", "boy", 0, reference.sd2neg).band).toBe("normal");
    expect(evaluateGrowth("weight", "boy", 0, reference.sd2pos).band).toBe("normal");
    expect(evaluateGrowth("weight", "boy", 0, reference.sd2neg * 0.98).band).toBe("low");
    expect(evaluateGrowth("weight", "boy", 0, reference.sd2pos * 1.02).band).toBe("high");
  });

  it("flags severe low and severe high values beyond 3 SD", () => {
    const lms = growthReference("weight", "boy", 0);
    const severeLowValue = lms.M * Math.pow(1 + lms.L * lms.S * -3.4, 1 / lms.L);
    const severeHighValue = lms.M * Math.pow(1 + lms.L * lms.S * 3.4, 1 / lms.L);
    expect(evaluateGrowth("weight", "boy", 0, severeLowValue).band).toBe("severeLow");
    expect(evaluateGrowth("weight", "boy", 0, severeHighValue).band).toBe("severeHigh");
  });

  it("computes z-scores for both L != 0 and L ~ 0 cases", () => {
    expect(growthZScore({ month: 0, L: 0, M: 10, S: 0.1 }, 10)).toBe(0);
    const z = growthZScore({ month: 0, L: 0, M: 10, S: 0.1 }, 11);
    expect(z).toBeCloseTo(Math.log(1.1) / 0.1, 6);
    expect(Number.isNaN(growthZScore({ month: 0, L: 1, M: 10, S: 0.1 }, 0))).toBe(true);
  });

  it("returns labelled evaluations for every metric and sex", () => {
    const metrics: readonly GrowthMetric[] = ["weight", "height", "head"];
    const sexes: readonly BabySex[] = ["boy", "girl"];
    for (const metric of metrics) {
      for (const sex of sexes) {
        const reference = growthReference(metric, sex, 6);
        const evaluation = evaluateGrowth(metric, sex, 6, reference.median);
        expect(evaluation.label).toBe("در محدوده معمول");
        expect(evaluation.band).toBe("normal");
      }
    }
  });

  it("converts days to months using the WHO month length", () => {
    expect(ageInMonthsFromDays(30.4375)).toBeCloseTo(1, 6);
    expect(ageInMonthsFromDays(-5)).toBe(0);
    expect(ageInMonthsFromDays(365.25)).toBeCloseTo(12, 2);
  });
});

describe("pregnancy overview", () => {
  const lmp = "2026-01-01";

  it("builds week, trimester, due date and countdown from the last period", () => {
    const today = DateOnly.fromIsoString(lmp).addDays(100);
    const overview = buildPregnancyOverview(lmp, today);
    expect(overview).not.toBeNull();
    expect(overview?.trimesterLabel).toBe("سه‌ماهه دوم");
    expect(overview?.weekLabel).toBe("هفته ۱۴ و ۲ روز");
    expect(overview?.elapsedDays).toBe(100);
    expect(overview?.completedDays).toBe(100);
    expect(overview?.daysLeftLabel).toContain("۱۸۰");
    expect(overview?.dueDateLabel.length).toBeGreaterThan(0);
  });

  it("reports overdue pregnancies and clamps completed days", () => {
    const today = DateOnly.fromIsoString(lmp).addDays(285);
    const overview = buildPregnancyOverview(lmp, today);
    expect(overview?.progress.isOverdue).toBe(true);
    expect(overview?.daysLeftLabel).toContain("گذشته");
    expect(overview?.completedDays).toBe(280);
  });

  it("returns null for invalid or implausible dates", () => {
    expect(buildPregnancyOverview("not-a-date")).toBeNull();
    const today = DateOnly.fromIsoString(lmp).addDays(-3);
    expect(buildPregnancyOverview(lmp, today)).toBeNull();
    const farFuture = DateOnly.fromIsoString(lmp).addDays(400);
    expect(buildPregnancyOverview(lmp, farFuture)).toBeNull();
  });
});
