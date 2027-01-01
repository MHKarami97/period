<script setup lang="ts">
import { computed, reactive, ref, watch, shallowRef } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import {
  GROWTH_DISCLAIMER,
  GROWTH_METRIC_LABEL,
  GROWTH_SOURCE_URL,
  ageInMonthsFromDays,
  evaluateGrowth,
  isWithinGrowthAge,
  type BabySex,
  type GrowthMetric,
} from "@domain/hamgam/growthStandards";
import type { BabyProfileRecord, MeasurementRecord } from "@domain/hamgam/HamgamModels";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { useToast } from "@presentation/composables/useToast";
import { useJalali } from "@presentation/composables/useJalali";
import JalaliDatePicker from "@presentation/components/shared/JalaliDatePicker.vue";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import BabyGrowthChart, { type ChartPoint } from "./BabyGrowthChart.vue";

/**
 * BabyGrowth - record baby measurements and compare them against WHO growth
 * standards (0-24 months) with an inline chart and a plain-language message.
 */
const props = defineProps<{ baby: BabyProfileRecord }>();

const hamgamStore = useHamgamStore();
const { showToast } = useToast();
const { toJalaliLabel } = useJalali();

const selectedMetric = ref<GrowthMetric>("weight");
const editingId = ref<string | null>(null);
const formError = ref<string | null>(null);
const isSaving = ref(false);
const deleteId = ref<string | null>(null);

// Keep DateOnly out of reactive(): Vue would unwrap the private timestamp field
// into a plain object and break date methods / toIsoString().
const formDate = shallowRef<DateOnly>(DateOnly.today());
const form = reactive({
  weightKg: "",
  heightCm: "",
  headCm: "",
  note: "",
});

const chartSex = computed<BabySex>(() => (props.baby.sex === "girl" ? "girl" : "boy"));

const measurements = computed<readonly MeasurementRecord[]>(() => hamgamStore.measurementsForBaby(props.baby.id));

function ageInMonthsAt(dateIso: string): number {
  try {
    return Math.max(0, ageInMonthsFromDays(DateOnly.fromIsoString(dateIso).diffInDays(DateOnly.fromIsoString(props.baby.birthDateIso))));
  } catch {
    return 0;
  }
}

const valueOfMetric = (record: MeasurementRecord, metric: GrowthMetric): number | null => {
  if (metric === "weight") return record.weightKg;
  if (metric === "height") return record.heightCm;
  return record.headCm;
};

const chartPoints = computed<readonly ChartPoint[]>(() =>
  measurements.value
    .map((record) => {
      const value = valueOfMetric(record, selectedMetric.value);
      if (value === null) return null;
      const ageMonths = ageInMonthsAt(record.dateIso);
      return {
        ageMonths,
        value,
        label: `${toJalaliLabel(DateOnly.fromIsoString(record.dateIso))} (${ageMonths.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} Ã™â€¦Ã˜Â§Ã™â€¡ÃšÂ¯Ã›Å’)`,
      };
    })
    .filter((point): point is ChartPoint => point !== null && isWithinGrowthAge(point.ageMonths)),
);

const latestForSelected = computed<MeasurementRecord | null>(() => {
  const withMetric = measurements.value.filter((record) => valueOfMetric(record, selectedMetric.value) !== null);
  return withMetric.length > 0 ? withMetric[withMetric.length - 1] : null;
});

interface EvaluationRow {
  readonly metric: GrowthMetric;
  readonly value: number;
  readonly ageMonths: number;
  readonly label: string;
  readonly message: string;
  readonly band: string;
  readonly tone: string;
  readonly inRange: boolean;
}

const evaluations = computed<readonly EvaluationRow[]>(() => {
  const latest = latestForSelected.value;
  if (!latest) return [];
  const ageMonths = ageInMonthsAt(latest.dateIso);
  if (!isWithinGrowthAge(ageMonths)) return [];
  const rows: EvaluationRow[] = [];
  for (const metric of ["weight", "height", "head"] as const) {
    const value = valueOfMetric(latest, metric);
    if (value === null) continue;
    const result = evaluateGrowth(metric, chartSex.value, ageMonths, value);
    rows.push({
      metric,
      value,
      ageMonths,
      label: result.label,
      message: result.message,
      band: result.band,
      tone:
        result.band === "normal"
          ? "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/25"
          : result.band === "low" || result.band === "high"
            ? "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/25"
            : "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/25",
      inRange: result.band === "normal",
    });
  }
  return rows;
});

const latestAgeLabel = computed<string>(() => {
  const latest = latestForSelected.value;
  if (!latest) return "";
  const months = ageInMonthsAt(latest.dateIso);
  return `${months.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} Ã™â€¦Ã˜Â§Ã™â€¡ÃšÂ¯Ã›Å’`;
});

const fa = (value: number, digits = 1): string => value.toLocaleString("fa-IR", { maximumFractionDigits: digits });

function resetForm(): void {
  formDate.value = DateOnly.today();
  form.weightKg = "";
  form.heightCm = "";
  form.headCm = "";
  form.note = "";
  editingId.value = null;
  formError.value = null;
}

function startEdit(record: MeasurementRecord): void {
  editingId.value = record.id;
  formDate.value = DateOnly.fromIsoString(record.dateIso);
  form.weightKg = record.weightKg === null ? "" : String(record.weightKg);
  form.heightCm = record.heightCm === null ? "" : String(record.heightCm);
  form.headCm = record.headCm === null ? "" : String(record.headCm);
  form.note = record.note;
  formError.value = null;
}

async function submit(): Promise<void> {
  if (isSaving.value) return;
  isSaving.value = true;
  formError.value = null;
  try {
    await hamgamStore.saveMeasurement(
      {
        babyId: props.baby.id,
        dateIso: formDate.value.toIsoString(),
        weightKg: form.weightKg,
        heightCm: form.heightCm,
        headCm: form.headCm,
        note: form.note,
      },
      editingId.value ?? undefined,
    );
    showToast(editingId.value ? "Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â¨Ã™â€¡Ã¢â‚¬Å’Ã˜Â±Ã™Ë†Ã˜Â²Ã˜Â±Ã˜Â³Ã˜Â§Ã™â€ Ã›Å’ Ã˜Â´Ã˜Â¯." : "Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜Â´Ã˜Â¯.");
    resetForm();
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â§Ã™â€ Ã˜Â¬Ã˜Â§Ã™â€¦ Ã™â€ Ã˜Â´Ã˜Â¯.";
  } finally {
    isSaving.value = false;
  }
}

async function confirmDelete(): Promise<void> {
  const id = deleteId.value;
  if (!id) return;
  try {
    await hamgamStore.removeMeasurement(id);
    if (editingId.value === id) resetForm();
    showToast("Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â­Ã˜Â°Ã™Â Ã˜Â´Ã˜Â¯.");
  } catch {
    showToast("Ã˜Â­Ã˜Â°Ã™Â Ã˜Â§Ã™â€ Ã˜Â¬Ã˜Â§Ã™â€¦ Ã™â€ Ã˜Â´Ã˜Â¯Ã˜â€º Ã˜Â¯Ã™Ë†Ã˜Â¨Ã˜Â§Ã˜Â±Ã™â€¡ Ã˜ÂªÃ™â€žÃ˜Â§Ã˜Â´ ÃšÂ©Ã™â€ Ã›Å’Ã˜Â¯.");
  } finally {
    deleteId.value = null;
  }
}

watch(
  () => props.baby.id,
  () => resetForm(),
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Measurement form -->
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯">
      <div class="flex items-center justify-between gap-2">
        <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="ruler" size="md" class="text-teal-500 dark:text-teal-300" aria-hidden="true" />
          {{ editingId ? "Ã™Ë†Ã›Å’Ã˜Â±Ã˜Â§Ã›Å’Ã˜Â´ Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’" : "Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â¬Ã˜Â¯Ã›Å’Ã˜Â¯" }}
        </h2>
        <button v-if="editingId" type="button" class="text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400" @click="resetForm">Ã˜Â§Ã™â€ Ã˜ÂµÃ˜Â±Ã˜Â§Ã™Â</button>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-600 dark:text-slate-300">Ã˜ÂªÃ˜Â§Ã˜Â±Ã›Å’Ã˜Â® Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’</span>
          <JalaliDatePicker v-model="formDate" />
        </div>
        <p class="flex items-end text-[11px] leading-5 text-slate-500 dark:text-slate-400">
          Ã˜Â³Ã™â€  ÃšÂ©Ã™Ë†Ã˜Â¯ÃšÂ© Ã˜Â¯Ã˜Â± Ã˜Â§Ã›Å’Ã™â€  Ã˜ÂªÃ˜Â§Ã˜Â±Ã›Å’Ã˜Â®: {{ formDate.isBefore(DateOnly.fromIsoString(baby.birthDateIso)) ? "Ã™â€šÃ˜Â¨Ã™â€ž Ã˜Â§Ã˜Â² Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯" : `${fa(ageInMonthsAt(formDate.toIsoString()))} Ã™â€¦Ã˜Â§Ã™â€¡` }}
        </p>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ã™Ë†Ã˜Â²Ã™â€  (ÃšÂ©Ã›Å’Ã™â€žÃ™Ë†ÃšÂ¯Ã˜Â±Ã™â€¦)
          <input v-model="form.weightKg" type="number" inputmode="decimal" step="0.01" min="0.5" max="60" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã›ÂµÃ™Â«Ã›Â¸" />
        </label>
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ã™â€šÃ˜Â¯ (Ã˜Â³Ã˜Â§Ã™â€ Ã˜ÂªÃ›Å’Ã¢â‚¬Å’Ã™â€¦Ã˜ÂªÃ˜Â±)
          <input v-model="form.heightCm" type="number" inputmode="decimal" step="0.1" min="20" max="150" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã›Â¶Ã›Â°Ã™Â«Ã›Âµ" />
        </label>
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ã˜Â¯Ã™Ë†Ã˜Â± Ã˜Â³Ã˜Â± (Ã˜Â³Ã˜Â§Ã™â€ Ã˜ÂªÃ›Å’Ã¢â‚¬Å’Ã™â€¦Ã˜ÂªÃ˜Â±)
          <input v-model="form.headCm" type="number" inputmode="decimal" step="0.1" min="15" max="70" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã›Â³Ã›Â¹" />
        </label>
      </div>

      <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
        Ã›Å’Ã˜Â§Ã˜Â¯Ã˜Â¯Ã˜Â§Ã˜Â´Ã˜Âª (Ã˜Â§Ã˜Â®Ã˜ÂªÃ›Å’Ã˜Â§Ã˜Â±Ã›Å’)
        <input v-model="form.note" type="text" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â¯Ã˜Â± Ã™Ë†Ã›Å’Ã˜Â²Ã›Å’Ã˜Âª Ã™â€¦Ã˜Â§Ã™â€¡Ã˜Â§Ã™â€ Ã™â€¡ Ã™â€¦Ã˜Â±ÃšÂ©Ã˜Â² Ã˜Â¨Ã™â€¡Ã˜Â¯Ã˜Â§Ã˜Â´Ã˜Âª" />
      </label>

      <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>

      <button type="button" :disabled="isSaving" class="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 active:scale-[0.99] disabled:opacity-60" @click="submit">
        <AppIcon :name="editingId ? 'save' : 'plus'" size="sm" aria-hidden="true" />
        {{ editingId ? "Ã˜Â°Ã˜Â®Ã›Å’Ã˜Â±Ã™â€¡ Ã˜ÂªÃ˜ÂºÃ›Å’Ã›Å’Ã˜Â±Ã˜Â§Ã˜Âª" : "Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’" }}
      </button>
    </section>

    <!-- Chart + evaluation -->
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="Ã™â€ Ã™â€¦Ã™Ë†Ã˜Â¯Ã˜Â§Ã˜Â± Ã˜Â±Ã˜Â´Ã˜Â¯ Ã™Ë† Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã˜Â¨Ã˜Â§ Ã™â€¦Ã˜Â­Ã˜Â¯Ã™Ë†Ã˜Â¯Ã™â€¡ Ã˜Â·Ã˜Â¨Ã›Å’Ã˜Â¹Ã›Å’">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="chart" size="md" class="text-rose-500 dark:text-rose-300" aria-hidden="true" />
          Ã™â€ Ã™â€¦Ã™Ë†Ã˜Â¯Ã˜Â§Ã˜Â± Ã˜Â±Ã˜Â´Ã˜Â¯ Ã™Ë† Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã˜Â¨Ã˜Â§ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â±Ã˜Â¯
        </h2>
        <div class="flex rounded-lg bg-slate-100 p-0.5 text-[11px] dark:bg-slate-800" role="tablist" aria-label="Ã˜Â§Ã™â€ Ã˜ÂªÃ˜Â®Ã˜Â§Ã˜Â¨ Ã˜Â´Ã˜Â§Ã˜Â®Ã˜Âµ Ã˜Â±Ã˜Â´Ã˜Â¯">
          <button
            v-for="metric in (['weight', 'height', 'head'] as const)"
            :key="metric"
            type="button"
            role="tab"
            :aria-selected="selectedMetric === metric"
            class="rounded-md px-2.5 py-1 font-semibold transition"
            :class="selectedMetric === metric ? 'bg-white text-teal-700 shadow-sm dark:bg-slate-700 dark:text-teal-200' : 'text-slate-500 dark:text-slate-400'"
            @click="selectedMetric = metric"
          >
            {{ metric === "weight" ? "Ã™Ë†Ã˜Â²Ã™â€ " : metric === "height" ? "Ã™â€šÃ˜Â¯" : "Ã˜Â¯Ã™Ë†Ã˜Â± Ã˜Â³Ã˜Â±" }}
          </button>
        </div>
      </div>

      <div v-if="measurements.length === 0" class="rounded-xl bg-slate-50 p-5 text-center text-xs leading-6 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
        Ã˜Â§Ã™Ë†Ã™â€žÃ›Å’Ã™â€  Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ {{ baby.name }} Ã˜Â±Ã˜Â§ Ã˜Â«Ã˜Â¨Ã˜Âª ÃšÂ©Ã™â€ Ã›Å’Ã˜Â¯ Ã˜ÂªÃ˜Â§ Ã™â€ Ã™â€¦Ã™Ë†Ã˜Â¯Ã˜Â§Ã˜Â± Ã˜Â±Ã˜Â´Ã˜Â¯ Ã™Ë† Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã˜Â¨Ã˜Â§ Ã™â€¦Ã˜Â­Ã˜Â¯Ã™Ë†Ã˜Â¯Ã™â€¡ Ã˜Â·Ã˜Â¨Ã›Å’Ã˜Â¹Ã›Å’ WHO Ã™â€ Ã™â€¦Ã˜Â§Ã›Å’Ã˜Â´ Ã˜Â¯Ã˜Â§Ã˜Â¯Ã™â€¡ Ã˜Â´Ã™Ë†Ã˜Â¯.
      </div>

      <template v-else>
        <BabyGrowthChart :metric="selectedMetric" :sex="chartSex" :points="chartPoints" />
        <p v-if="chartPoints.length === 0" class="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
          Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã˜Â§Ã›Å’Ã™â€  Ã˜Â´Ã˜Â§Ã˜Â®Ã˜Âµ Ã˜Â¯Ã˜Â± Ã›Â° Ã˜ÂªÃ˜Â§ Ã›Â²Ã›Â´ Ã™â€¦Ã˜Â§Ã™â€¡ÃšÂ¯Ã›Å’ Ã˜Â¯Ã˜Â§Ã˜Â¯Ã™â€¡Ã¢â‚¬Å’Ã˜Â§Ã›Å’ Ã˜Â«Ã˜Â¨Ã˜Âª Ã™â€ Ã˜Â´Ã˜Â¯Ã™â€¡ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜â€º Ã™â€ Ã™â€¦Ã™Ë†Ã˜Â¯Ã˜Â§Ã˜Â± Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â±Ã˜Â¯ WHO Ã™â€¡Ã™â€¦Ãšâ€ Ã™â€ Ã˜Â§Ã™â€  Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã™â€ Ã™â€¦Ã˜Â§Ã›Å’Ã˜Â´ Ã˜Â¯Ã˜Â§Ã˜Â¯Ã™â€¡ Ã™â€¦Ã›Å’Ã¢â‚¬Å’Ã˜Â´Ã™Ë†Ã˜Â¯.
        </p>
        <p v-if="baby.sex === 'unknown'" class="rounded-xl bg-amber-50 p-2.5 text-[11px] leading-5 text-amber-800 ring-1 ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/25">
          Ã˜Â¬Ã™â€ Ã˜Â³Ã›Å’Ã˜Âª Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã˜Â¯Ã˜Â± Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã‚Â«Ã™â€ Ã˜Â§Ã™â€¦Ã˜Â´Ã˜Â®Ã˜ÂµÃ‚Â» Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜Â´Ã˜Â¯Ã™â€¡ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜â€º Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã˜Â¨Ã˜Â§ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â±Ã˜Â¯ Ã™Â¾Ã˜Â³Ã˜Â±Ã˜Â§Ã™â€  Ã˜Â§Ã™â€ Ã˜Â¬Ã˜Â§Ã™â€¦ Ã™â€¦Ã›Å’Ã¢â‚¬Å’Ã˜Â´Ã™Ë†Ã˜Â¯. Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã˜Â¯Ã™â€šÃ˜Âª Ã˜Â¨Ã›Å’Ã˜Â´Ã˜ÂªÃ˜Â± Ã˜Â¬Ã™â€ Ã˜Â³Ã›Å’Ã˜Âª Ã˜Â±Ã˜Â§ Ã˜Â¯Ã˜Â± Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã™Ë†Ã›Å’Ã˜Â±Ã˜Â§Ã›Å’Ã˜Â´ ÃšÂ©Ã™â€ Ã›Å’Ã˜Â¯.
        </p>

        <div v-if="evaluations.length > 0" class="flex flex-col gap-2">
          <h3 class="text-xs font-bold text-slate-700 dark:text-slate-200">Ã˜Â¢Ã˜Â®Ã˜Â±Ã›Å’Ã™â€  Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ ({{ toJalaliLabel(DateOnly.fromIsoString(latestForSelected!.dateIso)) }} Ã‚Â· {{ latestAgeLabel }})</h3>
          <div v-for="row in evaluations" :key="row.metric" class="flex flex-col gap-1.5 rounded-xl p-3 ring-1" :class="row.tone">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span class="inline-flex items-center gap-1.5">
                <AppIcon :name="row.inRange ? 'check' : 'warning'" size="sm" aria-hidden="true" />
                {{ GROWTH_METRIC_LABEL[row.metric] }}: {{ fa(row.value, 2) }}
              </span>
              <span class="rounded-full bg-white/60 px-2 py-0.5 text-[10px] dark:bg-black/20">{{ row.label }}</span>
            </div>
            <p class="text-xs leading-6">{{ row.message }}</p>
          </div>
        </div>
        <p v-else-if="latestForSelected && !isWithinGrowthAge(ageInMonthsAt(latestForSelected.dateIso))" class="rounded-xl bg-slate-50 p-3 text-xs leading-6 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
          Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â±Ã˜Â¯Ã™â€¡Ã˜Â§Ã›Å’ WHO Ã˜Â¯Ã˜Â± Ã˜Â§Ã›Å’Ã™â€  Ã˜Â¨Ã˜Â®Ã˜Â´ Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã›Â° Ã˜ÂªÃ˜Â§ Ã›Â²Ã›Â´ Ã™â€¦Ã˜Â§Ã™â€¡ÃšÂ¯Ã›Å’ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜â€º Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã˜Â³Ã™â€  Ã˜Â¨Ã˜Â§Ã™â€žÃ˜Â§Ã˜ÂªÃ˜Â± Ã˜Â¨Ã˜Â§ Ã™Â¾Ã˜Â²Ã˜Â´ÃšÂ© ÃšÂ©Ã™Ë†Ã˜Â¯ÃšÂ© Ã›Å’Ã˜Â§ Ã™â€¦Ã˜Â±ÃšÂ©Ã˜Â² Ã˜Â¨Ã™â€¡Ã˜Â¯Ã˜Â§Ã˜Â´Ã˜Âª Ã™â€¦Ã˜Â´Ã™Ë†Ã˜Â±Ã˜Âª ÃšÂ©Ã™â€ Ã›Å’Ã˜Â¯.
        </p>

        <p class="text-[11px] leading-5 text-slate-400 dark:text-slate-500">
          {{ GROWTH_DISCLAIMER }}
          <a :href="GROWTH_SOURCE_URL" target="_blank" rel="noopener noreferrer" class="underline hover:text-teal-600 dark:hover:text-teal-300">Ã™â€¦Ã™â€ Ã˜Â¨Ã˜Â¹ Ã˜Â³Ã˜Â§Ã˜Â²Ã™â€¦Ã˜Â§Ã™â€  Ã˜Â¬Ã™â€¡Ã˜Â§Ã™â€ Ã›Å’ Ã˜Â¨Ã™â€¡Ã˜Â¯Ã˜Â§Ã˜Â´Ã˜Âª</a>
        </p>
      </template>
    </section>

    <!-- History -->
    <section v-if="measurements.length > 0" class="flex flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="Ã˜ÂªÃ˜Â§Ã˜Â±Ã›Å’Ã˜Â®Ãšâ€ Ã™â€¡ Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’Ã¢â‚¬Å’Ã™â€¡Ã˜Â§">
      <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <AppIcon name="history" size="md" class="text-teal-500 dark:text-teal-300" aria-hidden="true" />
        Ã˜ÂªÃ˜Â§Ã˜Â±Ã›Å’Ã˜Â®Ãšâ€ Ã™â€¡ Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’Ã¢â‚¬Å’Ã™â€¡Ã˜Â§
      </h2>
      <ul class="flex flex-col gap-2">
        <li v-for="record in [...measurements].reverse()" :key="record.id" class="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <div class="flex min-w-0 flex-col gap-1">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-200">{{ toJalaliLabel(DateOnly.fromIsoString(record.dateIso)) }} <span class="font-normal text-slate-500 dark:text-slate-400">({{ fa(ageInMonthsAt(record.dateIso)) }} Ã™â€¦Ã˜Â§Ã™â€¡ÃšÂ¯Ã›Å’)</span></span>
            <div class="flex flex-wrap gap-1.5 text-[10px] text-slate-600 dark:text-slate-300">
              <span v-if="record.weightKg !== null" class="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">Ã™Ë†Ã˜Â²Ã™â€ : {{ fa(record.weightKg, 2) }} ÃšÂ©Ã›Å’Ã™â€žÃ™Ë†ÃšÂ¯Ã˜Â±Ã™â€¦</span>
              <span v-if="record.heightCm !== null" class="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">Ã™â€šÃ˜Â¯: {{ fa(record.heightCm) }} Ã˜Â³Ã˜Â§Ã™â€ Ã˜ÂªÃ›Å’Ã¢â‚¬Å’Ã™â€¦Ã˜ÂªÃ˜Â±</span>
              <span v-if="record.headCm !== null" class="rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">Ã˜Â¯Ã™Ë†Ã˜Â± Ã˜Â³Ã˜Â±: {{ fa(record.headCm) }} Ã˜Â³Ã˜Â§Ã™â€ Ã˜ÂªÃ›Å’Ã¢â‚¬Å’Ã™â€¦Ã˜ÂªÃ˜Â±</span>
            </div>
            <p v-if="record.note" class="text-[11px] leading-5 text-slate-500 dark:text-slate-400">{{ record.note }}</p>
          </div>
          <div class="flex shrink-0 gap-1">
            <button type="button" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-teal-600 dark:hover:bg-slate-700" aria-label="Ã™Ë†Ã›Å’Ã˜Â±Ã˜Â§Ã›Å’Ã˜Â´ Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’" @click="startEdit(record)">
              <AppIcon name="pencil" size="sm" aria-hidden="true" />
            </button>
            <button type="button" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label="Ã˜Â­Ã˜Â°Ã™Â Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’" @click="deleteId = record.id">
              <AppIcon name="x" size="sm" aria-hidden="true" />
            </button>
          </div>
        </li>
      </ul>
    </section>

    <ConfirmDialog
      :model-value="deleteId !== null"
      title="Ã˜Â­Ã˜Â°Ã™Â Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’"
      message="Ã˜Â§Ã›Å’Ã™â€  Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’ Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã™â€¡Ã™â€¦Ã›Å’Ã˜Â´Ã™â€¡ Ã˜Â­Ã˜Â°Ã™Â Ã™â€¦Ã›Å’Ã¢â‚¬Å’Ã˜Â´Ã™Ë†Ã˜Â¯."
      confirm-label="Ã˜Â­Ã˜Â°Ã™Â"
      danger
      @update:model-value="deleteId = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
