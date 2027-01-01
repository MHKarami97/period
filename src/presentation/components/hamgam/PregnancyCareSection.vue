<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import {
  PRENATAL_KIND_LABELS,
  PRENATAL_SCHEDULE,
  PRENATAL_WARNING_SIGNS,
  prenatalItemsForTrimester,
  prenatalWeekLabel,
  type PrenatalItemKind,
} from "@domain/hamgam/prenatalSchedule";
import type { FetalWeekInfo } from "@domain/hamgam/pregnancyWeeks";
import { useHamgamStore } from "@application/stores/hamgamStore";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * PregnancyCareSection - checkable antenatal care/test/ultrasound schedule,
 * weekly care tips and warning signs for the active pregnancy.
 */
const props = defineProps<{
  week: number;
  trimester: 1 | 2 | 3;
  fetalInfo: FetalWeekInfo;
}>();

const hamgamStore = useHamgamStore();
const showAll = ref(false);

const filteredItems = computed(() => {
  if (showAll.value) return PRENATAL_SCHEDULE;
  // Show this trimester's items plus anything still pending from earlier weeks.
  const trimesterItems = new Set(prenatalItemsForTrimester(props.trimester).map((item) => item.id));
  return PRENATAL_SCHEDULE.filter((item) => trimesterItems.has(item.id) || (!hamgamStore.isChecked(item.id, "prenatal") && item.fromWeek < props.week));
});

const doneCount = computed(() => PRENATAL_SCHEDULE.filter((item) => hamgamStore.isChecked(item.id, "prenatal")).length);
const fa = (value: number): string => value.toLocaleString("fa-IR");

const kindClass: Record<PrenatalItemKind, string> = {
  visit: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200",
  test: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200",
  ultrasound: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200",
  supplement: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200",
  vaccine: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200",
  care: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

function isDueSoon(fromWeek: number, toWeek: number): boolean {
  return props.week >= fromWeek - 1 && props.week <= toWeek && !showAll.value;
}

async function toggle(itemId: string, done: boolean): Promise<void> {
  await hamgamStore.setCheckoff(itemId, "prenatal", done);
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Weekly care tips -->
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="مراقبت‌های هفته جاری">
      <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <AppIcon name="sparkles" size="md" class="text-rose-500 dark:text-rose-300" aria-hidden="true" />
        مراقبت‌های هفته {{ fa(week) }}
      </h2>
      <ul class="flex flex-col gap-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
        <li v-for="(item, index) in fetalInfo.care" :key="index" class="flex gap-2">
          <span class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" aria-hidden="true"></span>{{ item }}
        </li>
      </ul>
      <div class="flex flex-wrap gap-2">
        <RouterLink :to="{ name: 'hamdel-section', params: { section: 'fetalMovement' } }" class="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25">
          <AppIcon name="baby" size="sm" aria-hidden="true" /> ثبت حرکات جنین
        </RouterLink>
        <RouterLink :to="{ name: 'hamdel-section', params: { section: 'pregnancy' } }" class="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
          <AppIcon name="note" size="sm" aria-hidden="true" /> یادداشت‌های بارداری
        </RouterLink>
      </div>
    </section>

    <!-- Checkable schedule -->
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="برنامه مراقبت‌ها، آزمایش‌ها و سونوگرافی‌ها">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="stethoscope" size="md" class="text-teal-500 dark:text-teal-300" aria-hidden="true" />
          مراقبت‌ها، آزمایش‌ها و سونوگرافی‌ها
        </h2>
        <span class="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-200">{{ fa(doneCount) }} از {{ fa(PRENATAL_SCHEDULE.length) }} انجام شده</span>
      </div>

      <ul class="flex flex-col gap-2">
        <li
          v-for="item in filteredItems"
          :key="item.id"
          class="flex items-start gap-3 rounded-xl p-3 ring-1 transition"
          :class="hamgamStore.isChecked(item.id, 'prenatal') ? 'bg-slate-50 ring-slate-200/70 dark:bg-slate-800/40 dark:ring-slate-700/60' : 'bg-white ring-slate-200 dark:bg-slate-900 dark:ring-slate-800'"
        >
          <button
            type="button"
            class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition"
            :class="hamgamStore.isChecked(item.id, 'prenatal') ? 'border-teal-500 bg-teal-500 text-white' : 'border-slate-300 bg-transparent text-transparent hover:border-teal-400 dark:border-slate-600'"
            :aria-pressed="hamgamStore.isChecked(item.id, 'prenatal')"
            :aria-label="`${hamgamStore.isChecked(item.id, 'prenatal') ? 'برداشتن تیک' : 'علامت زدن'} ${item.title}`"
            @click="toggle(item.id, !hamgamStore.isChecked(item.id, 'prenatal'))"
          >
            <AppIcon name="check" size="xs" aria-hidden="true" />
          </button>
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold" :class="kindClass[item.kind]">
                <AppIcon :name="item.icon" size="xs" aria-hidden="true" /> {{ PRENATAL_KIND_LABELS[item.kind] }}
              </span>
              <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{{ prenatalWeekLabel(item) }}</span>
              <span v-if="isDueSoon(item.fromWeek, item.toWeek)" class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-200">زمان تقریبی همین حالا</span>
            </div>
            <p class="text-sm font-semibold" :class="hamgamStore.isChecked(item.id, 'prenatal') ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'">{{ item.title }}</p>
            <p class="text-xs leading-6 text-slate-500 dark:text-slate-400">{{ item.detail }}</p>
          </div>
        </li>
      </ul>

      <button type="button" class="self-start rounded-lg px-2 py-1 text-xs font-bold text-teal-600 transition hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-500/10" @click="showAll = !showAll">
        {{ showAll ? "نمایش موارد مرتبط با این سه‌ماهه" : `نمایش همه ${fa(PRENATAL_SCHEDULE.length)} مورد` }}
      </button>
    </section>

    <!-- Warning signs -->
    <section class="flex flex-col gap-2 rounded-2xl bg-rose-50 p-4 ring-1 ring-rose-200/80 dark:bg-rose-500/10 dark:ring-rose-500/25" aria-label="علائم هشدار بارداری">
      <h2 class="inline-flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-200">
        <AppIcon name="siren" size="md" aria-hidden="true" />
        علائمی که باید فوراً به پزشک مراجعه کنید
      </h2>
      <ul class="grid grid-cols-1 gap-1.5 text-xs leading-6 text-rose-900/85 dark:text-rose-100/85 sm:grid-cols-2">
        <li v-for="(item, index) in PRENATAL_WARNING_SIGNS" :key="index" class="flex gap-1.5">
          <span class="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-rose-500" aria-hidden="true"></span>{{ item }}
        </li>
      </ul>
      <p class="text-[11px] leading-5 text-rose-700/70 dark:text-rose-200/70">این فهرست کامل نیست؛ هر علامت غیرعادی یا نگران‌کننده را با پزشک یا ماما مطرح کنید.</p>
    </section>
  </div>
</template>
