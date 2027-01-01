<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { useCycleStore } from "@application/stores/cycleStore";
import { useHamdelStore } from "@application/stores/hamdelStore";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { CyclePredictionService } from "@domain/services/CyclePredictionService";
import { useJalali } from "@presentation/composables/useJalali";
import { useHamgamHome } from "@presentation/composables/useHamgamHome";
import AppIcon from "@presentation/components/common/AppIcon.vue";

const hamdelStore = useHamdelStore();
const cycleStore = useCycleStore();
const hamgamStore = useHamgamStore();
const router = useRouter();
const { toJalaliLabel } = useJalali();
const { pregnancyOverview, isPregnancyActive, fetalInfo } = useHamgamHome();

onMounted(() => {
  void hamdelStore.ensureLoaded();
  void hamgamStore.ensureLoaded();
});

// TTC ("planning for pregnancy") still uses the Hamdel entry so existing data keeps working.
const ttcEntry = computed(() => hamdelStore.entriesOf("pregnancy").find((entry) => entry.valueOf("status") === "active" && entry.valueOf("kind") === "ttc") ?? null);

const fertile = computed(() => {
  if (!ttcEntry.value || !cycleStore.hasHistory) return null;
  const prediction = CyclePredictionService.predictNextCycle(cycleStore.sortedCycles);
  return {
    start: toJalaliLabel(prediction.fertileWindowStart, "d MMMM"),
    end: toJalaliLabel(prediction.fertileWindowEnd, "d MMMM"),
    ovulation: toJalaliLabel(prediction.ovulationDate, "d MMMM"),
  };
});

function openHamgam(): void {
  void router.push({ name: "hamgam", query: { tab: "pregnancy" } });
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Active pregnancy (from Hamgam; legacy Hamdel entries are migrated automatically) -->
    <section
      v-if="pregnancyOverview"
      class="flex flex-col gap-3 rounded-2xl bg-gradient-to-br from-rose-500 to-fuchsia-600 p-5 text-white shadow-md dark:from-rose-700 dark:to-fuchsia-800"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs font-bold text-white/80">{{ pregnancyOverview.trimesterLabel }}</p>
        <span class="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-2.5 py-1 text-[11px] font-semibold">
          <AppIcon name="lock" size="xs" aria-hidden="true" /> ردیاب پریود غیرفعال
        </span>
      </div>
      <h2 class="text-2xl font-extrabold">{{ pregnancyOverview.weekLabel }}</h2>
      <div class="h-2 overflow-hidden rounded-full bg-black/20" role="progressbar" :aria-valuenow="pregnancyOverview.progress.percent" aria-valuemin="0" aria-valuemax="100">
        <div class="h-full rounded-full bg-white/90" :style="{ width: `${pregnancyOverview.progress.percent}%` }"></div>
      </div>
      <p class="text-sm leading-6 text-white/90">
        تاریخ تقریبی زایمان: {{ pregnancyOverview.dueDateLabel }} — {{ pregnancyOverview.daysLeftLabel }}
      </p>
      <p v-if="fetalInfo" class="rounded-xl bg-white/15 p-3 text-xs leading-6 backdrop-blur-sm">
        این هفته: به اندازه {{ fetalInfo.fruit }} · {{ fetalInfo.baby[0] }}
      </p>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-700 shadow-sm transition hover:bg-white/90 active:scale-[0.99]"
        @click="openHamgam"
      >
        <AppIcon name="pregnancy" size="sm" aria-hidden="true" /> ورود به همگام: رشد، مراقبت‌ها و حال مادر
      </button>
      <p class="text-[11px] leading-5 text-white/75">محاسبه با قاعده‌ی نِگِله (اولین روز آخرین پریود + ۲۸۰ روز) است و تقریبی است؛ تاریخ دقیق را سونوگرافی و پزشک تعیین می‌کنند.</p>
    </section>

    <!-- Planning / TTC -->
    <section v-else-if="fertile" class="flex flex-col gap-2 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <h2 class="text-base font-medium text-slate-900 dark:text-slate-100">برنامه‌ریزی بارداری</h2>
      <p class="text-sm leading-6 text-slate-700 dark:text-slate-200">بازه‌ی باروری پیش‌بینی‌شده: {{ fertile.start }} تا {{ fertile.end }} (تخمک‌گذاری برآوردی {{ fertile.ovulation }}).</p>
      <p class="text-[11px] leading-5 text-slate-400 dark:text-slate-500">پیش‌بینی تخمینی است؛ اگر پس از یک سال تلاش (یا ۶ ماه بالای ۳۵ سال) نتیجه نگرفتید با پزشک مشورت کنید.</p>
    </section>

    <!-- Empty state -->
    <section v-else-if="!isPregnancyActive" class="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div class="flex items-start gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300" aria-hidden="true">
          <AppIcon name="pregnancy" size="lg" />
        </span>
        <div class="flex flex-col gap-1">
          <h2 class="text-base font-medium text-slate-900 dark:text-slate-100">بارداری و مراقبت از نوزاد در همگام</h2>
          <p class="text-sm leading-6 text-slate-600 dark:text-slate-300">
            با ثبت تاریخ آخرین پریود در همگام، شمارش هفته‌ها، رشد جنین، مراقبت‌ها و آزمایش‌های بارداری، ثبت حال و خلق و راهنمای روزانه فعال می‌شود. بخش نوزاد هم نقاط عطف، بازی، نمودار رشد و واکسن‌ها را دارد.
          </p>
        </div>
      </div>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-600 active:scale-[0.99]"
        @click="openHamgam"
      >
        <AppIcon name="plus" size="sm" aria-hidden="true" /> شروع بارداری در همگام
      </button>
    </section>

    <section class="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <RouterLink :to="{ name: 'hamgam', query: { tab: 'pregnancy' } }" class="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-rose-300 active:scale-[0.99] dark:bg-slate-900 dark:ring-slate-800">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300" aria-hidden="true"><AppIcon name="pregnancy" size="lg" /></span>
        <span class="text-sm font-bold text-slate-800 dark:text-slate-100">همگام · بارداری</span>
      </RouterLink>
      <RouterLink :to="{ name: 'hamgam', query: { tab: 'baby' } }" class="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-rose-300 active:scale-[0.99] dark:bg-slate-900 dark:ring-slate-800">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300" aria-hidden="true"><AppIcon name="baby" size="lg" /></span>
        <span class="text-sm font-bold text-slate-800 dark:text-slate-100">همگام · نوزاد و کودک</span>
      </RouterLink>
      <RouterLink :to="{ name: 'hamdel-section', params: { section: 'fetalMovement' } }" class="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-rose-300 active:scale-[0.99] dark:bg-slate-900 dark:ring-slate-800">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300" aria-hidden="true"><AppIcon name="baby" size="lg" /></span>
        <span class="text-sm font-bold text-slate-800 dark:text-slate-100">شمارش حرکات جنین</span>
      </RouterLink>
      <RouterLink :to="{ name: 'hamdel-section', params: { section: 'pregnancy' } }" class="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-rose-300 active:scale-[0.99] dark:bg-slate-900 dark:ring-slate-800">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300" aria-hidden="true"><AppIcon name="note" size="lg" /></span>
        <span class="text-sm font-bold text-slate-800 dark:text-slate-100">یادداشت‌های بارداری در همدل</span>
      </RouterLink>
      <RouterLink :to="{ name: 'hamyar-guide', params: { guideId: 'motherhood' } }" class="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-rose-300 active:scale-[0.99] dark:bg-slate-900 dark:ring-slate-800 sm:col-span-2">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300" aria-hidden="true"><AppIcon name="flower" size="lg" /></span>
        <span class="text-sm font-bold text-slate-800 dark:text-slate-100">راهنمای «مادر شدن» در همیار</span>
      </RouterLink>
    </section>
  </div>
</template>
