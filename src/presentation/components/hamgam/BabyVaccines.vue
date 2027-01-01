<script setup lang="ts">
import { computed } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { VACCINE_SCHEDULE, VACCINE_SOURCE_NOTE, nextVaccineAfter, vaccineForAge } from "@domain/hamgam/vaccines";
import { ageInMonthsFromDays } from "@domain/hamgam/growthStandards";
import type { BabyProfileRecord } from "@domain/hamgam/HamgamModels";
import { useHamgamStore } from "@application/stores/hamgamStore";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * BabyVaccines - checkable childhood immunization schedule with the current
 * and next due age highlighted.
 */
const props = defineProps<{ baby: BabyProfileRecord }>();

const hamgamStore = useHamgamStore();

const ageMonths = computed<number>(() => {
  try {
    const days = DateOnly.today().diffInDays(DateOnly.fromIsoString(props.baby.birthDateIso));
    return Math.max(0, ageInMonthsFromDays(days));
  } catch {
    return 0;
  }
});

const currentDue = computed(() => vaccineForAge(ageMonths.value));
const nextDue = computed(() => nextVaccineAfter(ageMonths.value));

const doneCount = computed(
  () => VACCINE_SCHEDULE.filter((item) => hamgamStore.isChecked(`vaccine-${item.ageKey}`, "vaccine", props.baby.id)).length,
);

const fa = (value: number): string => value.toLocaleString("fa-IR");

async function toggleVaccine(ageKey: string, done: boolean): Promise<void> {
  await hamgamStore.setCheckoff(`vaccine-${ageKey}`, "vaccine", done, props.baby.id);
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="برنامه واکسیناسیون کودک">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="shield" size="md" class="text-sky-500 dark:text-sky-300" aria-hidden="true" />
          واکسن‌های {{ baby.name }}
        </h2>
        <span class="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-200">{{ fa(doneCount) }} از {{ fa(VACCINE_SCHEDULE.length) }} مرحله انجام شده</span>
      </div>

      <div class="flex flex-col gap-1.5 rounded-xl bg-sky-50 p-3 text-xs leading-6 text-sky-900 ring-1 ring-sky-200/70 dark:bg-sky-500/10 dark:text-sky-100 dark:ring-sky-500/25">
        <p v-if="currentDue" class="inline-flex items-center gap-1.5 font-bold">
          <AppIcon name="calendar" size="sm" aria-hidden="true" /> {{ currentDue.ageLabel }}: {{ currentDue.vaccines.join("، ") }}
        </p>
        <p v-if="nextDue" class="inline-flex items-center gap-1.5">
          <AppIcon name="calendar-next" size="sm" aria-hidden="true" /> نوبت بعدی: {{ nextDue.ageLabel }}
        </p>
        <p v-if="!nextDue && !currentDue" class="inline-flex items-center gap-1.5">
          <AppIcon name="check" size="sm" aria-hidden="true" /> نوبت‌های اصلی تا ۶ سالگی در جدول آمده است؛ کارت واکسن را با مرکز بهداشت هماهنگ نگه دارید.
        </p>
      </div>

      <ol class="flex flex-col gap-2">
        <li
          v-for="item in VACCINE_SCHEDULE"
          :key="item.ageKey"
          class="flex items-start gap-3 rounded-xl p-3 ring-1 transition"
          :class="hamgamStore.isChecked(`vaccine-${item.ageKey}`, 'vaccine', baby.id) ? 'bg-slate-50 ring-slate-200/70 dark:bg-slate-800/40 dark:ring-slate-700/60' : currentDue?.ageKey === item.ageKey ? 'bg-sky-50/70 ring-sky-200 dark:bg-sky-500/10 dark:ring-sky-500/30' : 'bg-white ring-slate-200 dark:bg-slate-900 dark:ring-slate-800'"
        >
          <button
            type="button"
            class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition"
            :class="hamgamStore.isChecked(`vaccine-${item.ageKey}`, 'vaccine', baby.id) ? 'border-sky-500 bg-sky-500 text-white' : 'border-slate-300 text-transparent hover:border-sky-400 dark:border-slate-600'"
            :aria-pressed="hamgamStore.isChecked(`vaccine-${item.ageKey}`, 'vaccine', baby.id)"
            :aria-label="`${hamgamStore.isChecked(`vaccine-${item.ageKey}`, 'vaccine', baby.id) ? 'برداشتن تیک' : 'علامت زدن'} واکسن ${item.ageLabel}`"
            @click="toggleVaccine(item.ageKey, !hamgamStore.isChecked(`vaccine-${item.ageKey}`, 'vaccine', baby.id))"
          >
            <AppIcon name="check" size="xs" aria-hidden="true" />
          </button>
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-sm font-bold" :class="hamgamStore.isChecked(`vaccine-${item.ageKey}`, 'vaccine', baby.id) ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'">{{ item.ageLabel }}</span>
              <span v-if="currentDue?.ageKey === item.ageKey" class="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-white">اکنون</span>
            </div>
            <ul class="flex flex-col gap-1 text-xs leading-6 text-slate-600 dark:text-slate-300">
              <li v-for="(vaccine, index) in item.vaccines" :key="index">• {{ vaccine }}</li>
            </ul>
            <p v-if="item.note" class="text-[11px] leading-5 text-slate-500 dark:text-slate-400">{{ item.note }}</p>
          </div>
        </li>
      </ol>

      <p class="text-[11px] leading-5 text-slate-400 dark:text-slate-500">{{ VACCINE_SOURCE_NOTE }}</p>
    </section>
  </div>
</template>
