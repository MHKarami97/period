import { computed, onMounted, shallowRef } from "vue";
import { useAppModeStore } from "@application/stores/appModeStore";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { dailyGuideFor, type DailyGuideAudience, type DailyGuideItem } from "@domain/hamgam/dailyTips";
import { fetalInfoForWeek, TRIMESTER_SHORT_LABELS, type FetalWeekInfo } from "@domain/hamgam/pregnancyWeeks";
import { buildPregnancyOverview, type PregnancyOverview } from "@domain/hamgam/pregnancyOverview";
import { DateOnly } from "@domain/valueObjects/DateOnly";

/**
 * Shared pregnancy-mode state for the home page, the companion dashboard and
 * the Hamgam page. It does not depend on cycleStore so dialogs/locks can use it
 * without circular imports.
 */
export function useHamgamHome() {
  const hamgamStore = useHamgamStore();
  const appModeStore = useAppModeStore();
  const today = shallowRef(DateOnly.today());

  onMounted(() => {
    void hamgamStore.ensureLoaded();
  });

  const activePregnancy = computed(() => hamgamStore.activePregnancy);
  const isPregnancyActive = computed(() => hamgamStore.hasActivePregnancy);

  const pregnancyOverview = computed<PregnancyOverview | null>(() => {
    const active = activePregnancy.value;
    if (!active) return null;
    return buildPregnancyOverview(active.lmpIso, today.value);
  });

  const fetalInfo = computed<FetalWeekInfo | null>(() => {
    const overview = pregnancyOverview.value;
    if (!overview) return null;
    return fetalInfoForWeek(overview.progress.weeks);
  });

  const trimesterLabel = computed<string>(() => (pregnancyOverview.value ? TRIMESTER_SHORT_LABELS[pregnancyOverview.value.progress.trimester] : ""));

  const dailyGuide = computed<DailyGuideItem | null>(() => {
    const overview = pregnancyOverview.value;
    if (!overview) return null;
    const audience: DailyGuideAudience = appModeStore.isPartnerMode ? "partner" : "mother";
    return dailyGuideFor(overview.progress.trimester, audience, overview.elapsedDays);
  });

  return {
    today,
    activePregnancy,
    isPregnancyActive,
    pregnancyOverview,
    fetalInfo,
    trimesterLabel,
    dailyGuide,
  };
}
