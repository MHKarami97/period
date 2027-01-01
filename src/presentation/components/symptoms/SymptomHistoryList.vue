<script setup lang="ts">
import { computed } from "vue";
import { useSymptomStore } from "@application/stores/symptomStore";
import { useJalali } from "@presentation/composables/useJalali";
import { Mood } from "@domain/valueObjects/Mood";
import { FlowLevel } from "@domain/valueObjects/FlowLevel";
import { tagLabel } from "@domain/insights/SymptomTags";
import AppIcon from "@presentation/components/common/AppIcon.vue";

const symptomStore = useSymptomStore();
const { toJalaliLabel } = useJalali();

const MOOD_ICONS: Record<Mood, string> = {
  [Mood.Happy]: "mood-happy",
  [Mood.Calm]: "mood-calm",
  [Mood.Sensitive]: "mood-sensitive",
  [Mood.Sad]: "mood-sad",
  [Mood.Irritated]: "mood-irritated",
  [Mood.Anxious]: "mood-anxious",
};

const FLOW_LABEL: Record<FlowLevel, string> = {
  [FlowLevel.None]: "بدون خونریزی",
  [FlowLevel.Spotting]: "لکه‌بینی",
  [FlowLevel.Light]: "کم",
  [FlowLevel.Medium]: "متوسط",
  [FlowLevel.Heavy]: "شدید",
};

const sortedSymptoms = computed(() =>
  [...symptomStore.symptoms].sort((a, b) => b.date.diffInDays(a.date)),
);
</script>

<template>
  <div class="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
    <h2 class="text-base font-medium text-slate-900 dark:text-slate-100">سوابق ثبت‌شده</h2>

    <p v-if="sortedSymptoms.length === 0" class="text-sm text-slate-500 dark:text-slate-400">
      هنوز علائمی ثبت نشده است.
    </p>

    <ul v-else class="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
<li v-for="symptom in sortedSymptoms" :key="symptom.id" class="flex flex-col gap-1 py-2.5 text-sm">
  <div class="flex items-center justify-between gap-3">
    <span class="text-slate-500 dark:text-slate-400">{{ toJalaliLabel(symptom.date) }}</span>
    <span class="flex items-center gap-2 text-slate-700 dark:text-slate-200">
      <AppIcon v-if="symptom.mood" :name="MOOD_ICONS[symptom.mood]" size="sm" aria-hidden="true" />
      <span>درد {{ symptom.painLevel }}/۴</span>
      <span class="text-xs text-slate-500 dark:text-slate-400">{{ FLOW_LABEL[symptom.flowLevel] }}</span>
    </span>
  </div>
  <p v-if="symptom.tags.length > 0" class="flex flex-wrap gap-1">
    <span v-for="tag in symptom.tags" :key="tag" class="rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] text-rose-600 dark:bg-rose-500/20 dark:text-rose-200">{{ tagLabel(tag) }}</span>
  </p>
  <p v-if="symptom.sleepHours !== null || symptom.temperatureC !== null || symptom.hadIntimacy" class="flex flex-wrap items-center gap-x-1 text-[11px] text-slate-500 dark:text-slate-400">
    <span v-if="symptom.sleepHours !== null" class="inline-flex items-center gap-1"><AppIcon name="moon" size="xs" aria-hidden="true" /> {{ symptom.sleepHours.toLocaleString("fa-IR") }} ساعت خواب <span aria-hidden="true">·</span></span>
    <span v-if="symptom.temperatureC !== null" class="inline-flex items-center gap-1"><AppIcon name="thermometer" size="xs" aria-hidden="true" /> {{ symptom.temperatureC.toLocaleString("fa-IR") }}° <span aria-hidden="true">·</span></span>
    <span v-if="symptom.hadIntimacy" class="inline-flex items-center gap-1"><AppIcon name="heart" size="xs" aria-hidden="true" /> رابطه</span>
  </p>
  <p v-if="symptom.note" class="text-xs text-slate-500 dark:text-slate-400">{{ symptom.note }}</p>
</li>
    </ul>
  </div>
</template>
