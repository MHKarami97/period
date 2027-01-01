<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useAppModeStore } from "@application/stores/appModeStore";
import { useHamgamStore } from "@application/stores/hamgamStore";
import CompanionTabIcon from "@presentation/components/common/CompanionTabIcon.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import DashboardView from "@presentation/views/DashboardView.vue";

type CompanionTab = "overview" | "history" | "calendar" | "symptoms" | "stats" | "health" | "pregnancy";

interface TabDefinition {
  readonly id: CompanionTab;
  readonly label: string;
  readonly selfOnly: boolean;
}

const TABS: readonly TabDefinition[] = [
  { id: "overview", label: "وضعیت", selfOnly: false },
  { id: "history", label: "تاریخچه", selfOnly: false },
  { id: "calendar", label: "تقویم", selfOnly: false },
  { id: "symptoms", label: "علائم", selfOnly: true },
  { id: "stats", label: "آمار", selfOnly: false },
  { id: "health", label: "سلامت", selfOnly: false },
  { id: "pregnancy", label: "بارداری", selfOnly: false },
];

const CycleHistoryList = defineAsyncComponent(() => import("@presentation/components/dashboard/CycleHistoryList.vue"));
const CalendarView = defineAsyncComponent(() => import("@presentation/views/CalendarView.vue"));
const SymptomsView = defineAsyncComponent(() => import("@presentation/views/SymptomsView.vue"));
const CycleStatsPanel = defineAsyncComponent(() => import("@presentation/components/insights/CycleStatsPanel.vue"));
const HealthPanel = defineAsyncComponent(() => import("@presentation/components/insights/HealthPanel.vue"));
const PregnancyPanel = defineAsyncComponent(() => import("@presentation/components/insights/PregnancyPanel.vue"));

const route = useRoute();
const router = useRouter();
const appModeStore = useAppModeStore();
const hamgamStore = useHamgamStore();

onMounted(() => {
  void hamgamStore.ensureLoaded();
});

const visibleTabs = computed(() => TABS.filter((tab) => !tab.selfOnly || !appModeStore.isPartnerMode));

const activeTab = computed<CompanionTab>(() => {
  const requested = visibleTabs.value.find((tab) => tab.id === route.query.tab);
  return requested ? requested.id : "overview";
});

/** Tabs that belong to the period tracker, which is paused while a pregnancy is active. */
const PERIOD_TRACKER_TABS: readonly CompanionTab[] = ["history", "calendar", "stats"];
const showPregnancyLockNotice = computed(() => hamgamStore.hasActivePregnancy && PERIOD_TRACKER_TABS.includes(activeTab.value));

function selectTab(tab: CompanionTab): void {
  if (tab === activeTab.value) return;
  void router.replace({ query: { ...route.query, tab: tab === "overview" ? undefined : tab } });
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-5xl flex-col gap-4">
    <div
      class="flex gap-1.5 overflow-x-auto rounded-2xl bg-slate-100 p-1.5 shadow-2xs ring-1 ring-slate-200/80 [scrollbar-width:none] dark:bg-slate-900 dark:ring-slate-800 [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="بخش‌های همراه"
    >
      <button
        v-for="tab in visibleTabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.id"
        class="group flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-200 active:scale-[0.98] sm:flex-1 sm:px-3.5 sm:text-sm"
        :class="
          activeTab === tab.id
            ? 'bg-white text-rose-600 shadow-sm ring-1 ring-slate-200/60 dark:bg-slate-800 dark:text-rose-300 dark:ring-slate-700'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        "
        @click="selectTab(tab.id)"
      >
        <span
          aria-hidden="true"
          class="flex h-6 w-6 items-center justify-center rounded-lg transition-colors duration-200 sm:h-7 sm:w-7"
          :class="
            activeTab === tab.id
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
              : 'text-slate-400 group-hover:bg-slate-200/60 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:bg-slate-800 dark:group-hover:text-slate-300'
          "
        >
          <CompanionTabIcon :name="tab.id" :active="activeTab === tab.id" />
        </span>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <div
      v-if="showPregnancyLockNotice"
      class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-rose-50 p-3.5 text-xs leading-5 text-rose-900 ring-1 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-100 dark:ring-rose-500/25"
    >
      <p class="inline-flex items-center gap-2">
        <AppIcon name="lock" size="sm" class="shrink-0" aria-hidden="true" />
        بارداری فعال است؛ ردیاب پریود تا ثبت پایان بارداری غیرفعال می‌ماند. اطلاعات بارداری در همگام است.
      </p>
      <RouterLink :to="{ name: 'hamgam', query: { tab: 'pregnancy' } }" class="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-rose-600">
        <AppIcon name="pregnancy" size="xs" aria-hidden="true" /> رفتن به همگام
      </RouterLink>
    </div>

    <DashboardView v-if="activeTab === 'overview'" />
    <CycleHistoryList v-else-if="activeTab === 'history'" />
    <CalendarView v-else-if="activeTab === 'calendar'" />
    <SymptomsView v-else-if="activeTab === 'symptoms'" />
    <CycleStatsPanel v-else-if="activeTab === 'stats'" />
    <HealthPanel v-else-if="activeTab === 'health'" />
    <PregnancyPanel v-else />
  </div>
</template>
