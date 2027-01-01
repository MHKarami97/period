<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useHamgamHome } from "@presentation/composables/useHamgamHome";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import PregnancySection from "@presentation/components/hamgam/PregnancySection.vue";
import PregnancyCareSection from "@presentation/components/hamgam/PregnancyCareSection.vue";
import PregnancyBodyLog from "@presentation/components/hamgam/PregnancyBodyLog.vue";

type PregnancySubTab = "overview" | "care" | "body";

const route = useRoute();
const router = useRouter();
const { pregnancyOverview, isPregnancyActive, fetalInfo } = useHamgamHome();

// Legacy URLs that opened the old combined page's baby tab now go to Hamaghosh.
if (route.query.tab === "baby") {
  void router.replace({ name: "hamaghosh" });
}

const pregnancySubTab = ref<PregnancySubTab>("overview");

const pregnancySubTabs: readonly { id: PregnancySubTab; label: string; icon: string }[] = [
  { id: "overview", label: "خلاصه و رشد", icon: "heart" },
  { id: "care", label: "مراقبت‌ها و آزمایش‌ها", icon: "stethoscope" },
  { id: "body", label: "حال و خلق من", icon: "mood-calm" },
];

const careWeek = computed(() => pregnancyOverview.value?.progress.weeks ?? 1);
const careTrimester = computed(() => pregnancyOverview.value?.progress.trimester ?? 1);

watch(isPregnancyActive, (active) => {
  if (!active && pregnancySubTab.value !== "overview") {
    pregnancySubTab.value = "overview";
  }
});
</script>

<template>
  <div class="mx-auto flex w-full max-w-5xl flex-col gap-4">
    <!-- Page header -->
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300" aria-hidden="true">
          <AppIcon name="pregnancy" size="lg" />
        </span>
        <div class="flex flex-col gap-0.5">
          <h1 class="text-xl font-extrabold text-slate-900 dark:text-slate-100">همگام</h1>
          <p class="text-xs leading-5 text-slate-500 dark:text-slate-400">همراه بارداری؛ رشد جنین، مراقبت‌ها، آزمایش‌ها و حال مادر</p>
        </div>
      </div>
      <span
        v-if="isPregnancyActive"
        class="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/25"
      >
        <AppIcon name="lock" size="xs" aria-hidden="true" /> ردیاب پریود در بارداری غیرفعال است
      </span>
    </header>

    <!-- No active pregnancy: setup + history -->
    <PregnancySection v-if="!isPregnancyActive" />

    <!-- Active pregnancy with sub-tabs -->
    <template v-else>
      <div class="flex gap-1.5 overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200 [scrollbar-width:none] dark:bg-slate-900 dark:ring-slate-800 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="بخش‌های بارداری">
        <button
          v-for="tab in pregnancySubTabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="pregnancySubTab === tab.id"
          class="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition"
          :class="pregnancySubTab === tab.id ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-300'"
          @click="pregnancySubTab = tab.id"
        >
          <AppIcon :name="tab.icon" size="sm" aria-hidden="true" /> {{ tab.label }}
        </button>
      </div>

      <PregnancySection v-if="pregnancySubTab === 'overview'" />
      <PregnancyCareSection v-else-if="pregnancySubTab === 'care' && fetalInfo" :week="careWeek" :trimester="careTrimester" :fetal-info="fetalInfo" />
      <PregnancyBodyLog v-else />
    </template>
  </div>
</template>
