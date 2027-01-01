<script setup lang="ts">
import { computed, ref } from "vue";
import {
  FETAL_WEEKS,
  FETAL_WEEKS_SOURCE_NOTE,
  FIRST_WEEK_SHOWN,
  LAST_WEEK_SHOWN,
  TRIMESTER_LABELS,
  TRIMESTER_SHORT_LABELS,
  type FetalWeekInfo,
  type Trimester,
} from "@domain/hamgam/pregnancyWeeks";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * PregnancyWeeklyTimeline - browse fetal development week by week (4..40)
 * with size comparison, approximate length/weight, baby & mother changes.
 */
const props = defineProps<{ currentWeek: number }>();

const selectedWeek = ref<number>(Math.min(LAST_WEEK_SHOWN, Math.max(FIRST_WEEK_SHOWN, Math.round(props.currentWeek))));
const selectedTrimester = ref<Trimester>(trimesterOf(selectedWeek.value));

function trimesterOf(week: number): Trimester {
  return week <= 13 ? 1 : week <= 27 ? 2 : 3;
}

const trimesterWeeks = computed(() => FETAL_WEEKS.filter((item) => item.trimester === selectedTrimester.value));
const currentWeekLabel = computed(() => Math.min(LAST_WEEK_SHOWN, Math.max(FIRST_WEEK_SHOWN, Math.round(props.currentWeek))));
const info = computed<FetalWeekInfo>(() => FETAL_WEEKS.find((item) => item.week === selectedWeek.value) ?? FETAL_WEEKS[0]);
const fa = (value: number): string => value.toLocaleString("fa-IR");

function selectTrimester(trimester: Trimester): void {
  selectedTrimester.value = trimester;
  const weeks = FETAL_WEEKS.filter((item) => item.trimester === trimester);
  if (!weeks.some((item) => item.week === selectedWeek.value) && weeks.length > 0) {
    selectedWeek.value = weeks[0].week;
  }
}
</script>

<template>
  <section class="flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="رشد جنین هفته به هفته">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <AppIcon name="baby" size="md" class="text-rose-500 dark:text-rose-300" aria-hidden="true" />
        رشد جنین هفته به هفته
      </h2>
      <span class="text-[11px] text-slate-500 dark:text-slate-400">هفته‌های {{ fa(FIRST_WEEK_SHOWN) }} تا {{ fa(LAST_WEEK_SHOWN) }}</span>
    </div>

    <!-- Trimester tabs -->
    <div class="flex gap-1.5 overflow-x-auto rounded-xl bg-slate-100 p-1 [scrollbar-width:none] dark:bg-slate-800 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="سه‌ماهه بارداری">
      <button
        v-for="trimester in ([1, 2, 3] as const)"
        :key="trimester"
        type="button"
        role="tab"
        :aria-selected="selectedTrimester === trimester"
        class="flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition"
        :class="selectedTrimester === trimester ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-700 dark:text-rose-300' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'"
        @click="selectTrimester(trimester)"
      >
        {{ TRIMESTER_SHORT_LABELS[trimester] }}
      </button>
    </div>

    <!-- Week chips -->
    <div class="flex flex-wrap gap-1.5" role="group" :aria-label="TRIMESTER_LABELS[selectedTrimester]">
      <button
        v-for="item in trimesterWeeks"
        :key="item.week"
        type="button"
        class="flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition"
        :class="[
          item.week === selectedWeek
            ? 'bg-rose-500 text-white shadow-sm'
            : item.week === currentWeekLabel
              ? 'bg-rose-100 text-rose-700 ring-1 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-200 dark:ring-rose-500/40'
              : 'bg-slate-100 text-slate-600 hover:bg-rose-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
        ]"
        :aria-current="item.week === currentWeekLabel ? 'true' : undefined"
        @click="selectedWeek = item.week"
      >
        {{ fa(item.week) }}
      </button>
    </div>

    <!-- Selected week card -->
    <article class="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p class="text-sm font-extrabold text-slate-900 dark:text-slate-100">هفته {{ fa(info.week) }} بارداری</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ TRIMESTER_SHORT_LABELS[info.trimester] }} · به اندازه {{ info.fruit }}</p>
        </div>
        <span v-if="info.week === currentWeekLabel" class="rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-600 ring-1 ring-rose-500/20 dark:text-rose-300">هفته شما</span>
      </div>

      <dl class="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div class="rounded-xl bg-white p-2.5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          <dt class="text-[10px] text-slate-500 dark:text-slate-400">اندازه تقریبی</dt>
          <dd class="text-sm font-bold text-slate-800 dark:text-slate-100">{{ info.fruit }}</dd>
        </div>
        <div class="rounded-xl bg-white p-2.5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          <dt class="text-[10px] text-slate-500 dark:text-slate-400">طول تقریبی</dt>
          <dd class="text-sm font-bold text-slate-800 dark:text-slate-100">{{ info.lengthCm }} سانتی‌متر</dd>
        </div>
        <div class="rounded-xl bg-white p-2.5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          <dt class="text-[10px] text-slate-500 dark:text-slate-400">وزن تقریبی</dt>
          <dd class="text-sm font-bold text-slate-800 dark:text-slate-100">{{ info.weightG }} گرم</dd>
        </div>
      </dl>

      <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <h3 class="text-xs font-bold text-rose-600 dark:text-rose-300">در بدن جنین چه می‌گذرد؟</h3>
          <ul class="flex flex-col gap-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
            <li v-for="(item, index) in info.baby" :key="index" class="flex gap-1.5">
              <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-rose-400" aria-hidden="true"></span>{{ item }}
            </li>
          </ul>
        </div>
        <div class="flex flex-col gap-1.5">
          <h3 class="text-xs font-bold text-teal-600 dark:text-teal-300">تغییرات و حال مادر</h3>
          <ul class="flex flex-col gap-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
            <li v-for="(item, index) in info.mother" :key="index" class="flex gap-1.5">
              <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-teal-400" aria-hidden="true"></span>{{ item }}
            </li>
          </ul>
        </div>
      </div>

      <div class="rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
        <h3 class="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="sparkles" size="sm" class="text-amber-500 dark:text-amber-300" aria-hidden="true" /> مراقبت‌های این هفته
        </h3>
        <ul class="flex flex-col gap-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
          <li v-for="(item, index) in info.care" :key="index">• {{ item }}</li>
        </ul>
      </div>
    </article>

    <p class="text-[11px] leading-5 text-slate-400 dark:text-slate-500">{{ FETAL_WEEKS_SOURCE_NOTE }}</p>
  </section>
</template>
