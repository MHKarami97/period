<script setup lang="ts">
import { computed } from "vue";
import {
  GROWTH_METRIC_LABEL,
  growthReference,
  type BabySex,
  type GrowthMetric,
} from "@domain/hamgam/growthStandards";

export interface ChartPoint {
  readonly ageMonths: number;
  readonly value: number;
  readonly label: string;
}

/**
 * BabyGrowthChart - dependency-free inline SVG growth chart drawing the WHO
 * ±2SD band, median curve and the baby's own measurements (0..24 months).
 */
const props = defineProps<{
  metric: GrowthMetric;
  sex: BabySex;
  points: readonly ChartPoint[];
}>();

const WIDTH = 340;
const HEIGHT = 210;
const PAD_LEFT = 34;
const PAD_RIGHT = 10;
const PAD_TOP = 12;
const PAD_BOTTOM = 26;
const PLOT_W = WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM;
const MAX_MONTH = 24;

interface RefSeries {
  readonly months: number[];
  readonly low: number[];
  readonly mid: number[];
  readonly high: number[];
}

const series = computed<RefSeries>(() => {
  const months: number[] = [];
  const low: number[] = [];
  const mid: number[] = [];
  const high: number[] = [];
  for (let month = 0; month <= MAX_MONTH; month += 1) {
    const ref = growthReference(props.metric, props.sex, month);
    months.push(month);
    low.push(ref.sd2neg);
    mid.push(ref.median);
    high.push(ref.sd2pos);
  }
  return { months, low, mid, high };
});

const bounds = computed(() => {
  const all = [...series.value.low, ...series.value.high];
  let min = Math.min(...all);
  let max = Math.max(...all);
  const margin = (max - min) * 0.08 || 1;
  min = Math.max(0, min - margin);
  max += margin;
  return { min, max };
});

function x(month: number): number {
  const clamped = Math.min(MAX_MONTH, Math.max(0, month));
  return PAD_LEFT + (clamped / MAX_MONTH) * PLOT_W;
}

function y(value: number): number {
  const { min, max } = bounds.value;
  const ratio = (value - min) / (max - min || 1);
  return PAD_TOP + (1 - Math.min(1.1, Math.max(-0.1, ratio))) * PLOT_H;
}

function linePath(values: readonly number[]): string {
  return series.value.months.map((month, index) => `${index === 0 ? "M" : "L"}${x(month).toFixed(1)},${y(values[index]).toFixed(1)}`).join(" ");
}

const bandPath = computed<string>(() => {
  const upper = series.value.months.map((month, index) => `${x(month).toFixed(1)},${y(series.value.high[index]).toFixed(1)}`).join(" L");
  const lower = [...series.value.months]
    .reverse()
    .map((month, reverseIndex) => {
      const index = series.value.months.length - 1 - reverseIndex;
      return `${x(month).toFixed(1)},${y(series.value.low[index]).toFixed(1)}`;
    })
    .join(" L");
  return `M${upper} L${lower} Z`;
});

const medianPath = computed(() => linePath(series.value.mid));
const lowPath = computed(() => linePath(series.value.low));
const highPath = computed(() => linePath(series.value.high));

const chartPoints = computed(() =>
  props.points
    .filter((point) => Number.isFinite(point.ageMonths) && Number.isFinite(point.value) && point.ageMonths >= 0 && point.ageMonths <= MAX_MONTH)
    .map((point) => ({ ...point, cx: x(point.ageMonths), cy: y(point.value) })),
);

const yTicks = computed<readonly number[]>(() => {
  const { min, max } = bounds.value;
  return [min, (min + max) / 2, max];
});

const xTicks = [0, 6, 12, 18, 24];

const fa = (value: number, digits = 0): string => value.toLocaleString("fa-IR", { maximumFractionDigits: digits });
</script>

<template>
  <figure class="flex flex-col gap-2">
    <figcaption class="text-xs font-medium text-slate-600 dark:text-slate-300">
      نمودار {{ GROWTH_METRIC_LABEL[metric] }} بر اساس سن (ماه) و محدوده استاندارد WHO
    </figcaption>
    <div class="overflow-hidden rounded-2xl bg-slate-50 p-2 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
      <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" class="h-auto w-full" role="img" :aria-label="`نمودار رشد ${GROWTH_METRIC_LABEL[metric]} با محدوده طبیعی سازمان جهانی بهداشت و اندازه‌گیری‌های ثبت‌شده`" direction="ltr">
        <!-- grid -->
        <g class="stroke-slate-200 dark:stroke-slate-700" stroke-width="0.7" stroke-dasharray="2 3">
          <line v-for="tick in yTicks" :key="`yt-${tick}`" :x1="PAD_LEFT" :x2="WIDTH - PAD_RIGHT" :y1="y(tick)" :y2="y(tick)" />
          <line v-for="tick in xTicks" :key="`xt-${tick}`" :x1="x(tick)" :x2="x(tick)" :y1="PAD_TOP" :y2="HEIGHT - PAD_BOTTOM" />
        </g>

        <!-- WHO ±2SD band and median -->
        <path :d="bandPath" class="fill-teal-500/15" />
        <path :d="lowPath" class="fill-none stroke-teal-500/60" stroke-width="1.2" stroke-dasharray="3 2" />
        <path :d="highPath" class="fill-none stroke-teal-500/60" stroke-width="1.2" stroke-dasharray="3 2" />
        <path :d="medianPath" class="fill-none stroke-teal-600 dark:stroke-teal-300" stroke-width="1.8" />

        <!-- axis labels -->
        <g class="fill-slate-500 text-[9px] dark:fill-slate-400">
          <text v-for="tick in yTicks" :key="`yl-${tick}`" :x="PAD_LEFT - 4" :y="y(tick) + 3" text-anchor="end">{{ fa(tick, 1) }}</text>
          <text v-for="tick in xTicks" :key="`xl-${tick}`" :x="x(tick)" :y="HEIGHT - 8" text-anchor="middle">{{ fa(tick) }}</text>
        </g>

        <!-- user points -->
        <g v-for="(point, index) in chartPoints" :key="index">
          <circle :cx="point.cx" :cy="point.cy" r="4.2" class="fill-rose-500 stroke-white dark:stroke-slate-900" stroke-width="1.5" />
          <title>{{ point.label }}: {{ fa(point.value, 2) }}</title>
        </g>
      </svg>
    </div>
    <div class="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400">
      <span class="inline-flex items-center gap-1"><span class="h-2 w-4 rounded-sm bg-teal-500/25 ring-1 ring-teal-500/40" aria-hidden="true"></span> محدوده معمول (‎-2SD تا ‎+2SD)</span>
      <span class="inline-flex items-center gap-1"><span class="h-0.5 w-4 bg-teal-600 dark:bg-teal-300" aria-hidden="true"></span> میانه</span>
      <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true"></span> اندازه‌گیری‌های کودک</span>
    </div>
  </figure>
</template>
