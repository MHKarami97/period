<script setup lang="ts">
import { computed, ref } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import {
  BABY_STAGE_SOURCE_NOTE,
  BABY_STAGES,
  previousStage,
  stageForAgeMonths,
} from "@domain/hamgam/babyMilestones";
import { ageInMonthsFromDays } from "@domain/hamgam/growthStandards";
import type { BabyProfileRecord } from "@domain/hamgam/HamgamModels";
import { useHamgamStore } from "@application/stores/hamgamStore";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * BabyMilestones - age-based developmental milestone checklist, play ideas
 * and red flags aligned with CDC "Learn the Signs. Act Early.".
 */
const props = defineProps<{ baby: BabyProfileRecord }>();

const hamgamStore = useHamgamStore();
const showAllStages = ref(false);

const ageMonths = computed<number>(() => {
  try {
    const days = DateOnly.today().diffInDays(DateOnly.fromIsoString(props.baby.birthDateIso));
    return Math.max(0, ageInMonthsFromDays(days));
  } catch {
    return 0;
  }
});

const currentStage = computed(() => stageForAgeMonths(ageMonths.value));
const earlierStage = computed(() => previousStage(ageMonths.value));
const visibleStages = computed(() => {
  if (showAllStages.value) return BABY_STAGES;
  const stages = [currentStage.value];
  if (earlierStage.value && !hamgamStore.isChecked(earlierStage.value.milestones[0]?.id ?? "", "milestone", props.baby.id)) {
    stages.unshift(earlierStage.value);
  }
  return stages;
});

const ageLabel = computed(() => {
  const months = Math.floor(ageMonths.value);
  return `${months.toLocaleString("fa-IR")} ماه`;
});

function stageProgress(stage: (typeof BABY_STAGES)[number]): { done: number; total: number } {
  const done = stage.milestones.filter((item) => hamgamStore.isChecked(item.id, "milestone", props.baby.id)).length;
  return { done, total: stage.milestones.length };
}

function isDone(stage: (typeof BABY_STAGES)[number]): boolean {
  return stage === currentStage.value;
}

async function toggleMilestone(itemId: string, done: boolean): Promise<void> {
  await hamgamStore.setCheckoff(itemId, "milestone", done, props.baby.id);
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="نقاط عطف رشد نوزاد">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-col gap-0.5">
          <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <AppIcon name="sprout" size="md" class="text-emerald-500 dark:text-emerald-300" aria-hidden="true" />
            نقاط عطف و مهارت‌ها
          </h2>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">سن فعلی {{ baby.name }}: {{ ageLabel }} · مرحله {{ currentStage.label }}</p>
        </div>
        <button type="button" class="rounded-lg px-2 py-1 text-xs font-bold text-teal-600 transition hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-500/10" @click="showAllStages = !showAllStages">
          {{ showAllStages ? "نمایش مرحله فعلی" : "نمایش همه مراحل" }}
        </button>
      </div>

      <div v-if="ageMonths > 36" class="rounded-xl bg-slate-50 p-3 text-xs leading-6 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
        این بخش مراحل رشد را تا ۳۶ ماهگی پوشش می‌دهد؛ برای سن بالاتر با پزشک کودک درباره تکامل صحبت کنید.
      </div>

      <div v-for="stage in visibleStages" :key="stage.month" class="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-col gap-0.5">
            <h3 class="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              {{ stage.label }}
              <span v-if="isDone(stage)" class="mr-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-300">مرحله فعلی</span>
            </h3>
            <p class="text-[11px] leading-5 text-slate-500 dark:text-slate-400">{{ stage.subtitle }}</p>
          </div>
          <span class="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
            {{ stageProgress(stage).done.toLocaleString("fa-IR") }} از {{ stageProgress(stage).total.toLocaleString("fa-IR") }}
          </span>
        </div>

        <div class="flex flex-col gap-2">
          <h4 class="text-xs font-bold text-slate-700 dark:text-slate-200">مهارت‌ها و رفتارها</h4>
          <ul class="flex flex-col gap-1.5">
            <li v-for="item in stage.milestones" :key="item.id">
              <label class="flex cursor-pointer items-start gap-2.5 rounded-xl bg-white p-2.5 ring-1 ring-slate-200/80 transition hover:ring-teal-300 dark:bg-slate-900 dark:ring-slate-700 dark:hover:ring-teal-500/50">
                <input
                  type="checkbox"
                  class="mt-0.5 h-4 w-4 shrink-0 accent-teal-600"
                  :checked="hamgamStore.isChecked(item.id, 'milestone', baby.id)"
                  @change="toggleMilestone(item.id, ($event.target as HTMLInputElement).checked)"
                />
                <span class="text-xs leading-6" :class="hamgamStore.isChecked(item.id, 'milestone', baby.id) ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'">{{ item.text }}</span>
              </label>
            </li>
          </ul>
        </div>

        <div class="flex flex-col gap-2">
          <h4 class="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-200">
            <AppIcon name="puzzle" size="sm" aria-hidden="true" /> ایده‌های بازی و تحریک رشد
          </h4>
          <ul class="flex flex-col gap-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
            <li v-for="(idea, index) in stage.playIdeas" :key="index" class="flex gap-2">
              <span class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" aria-hidden="true"></span>{{ idea }}
            </li>
          </ul>
        </div>

        <div class="flex flex-col gap-2 rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200/70 dark:bg-rose-500/10 dark:ring-rose-500/25">
          <h4 class="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-200">
            <AppIcon name="flag" size="sm" aria-hidden="true" /> چه زمانی با پزشک مشورت کنیم؟
          </h4>
          <ul class="flex flex-col gap-1.5 text-xs leading-6 text-rose-900/85 dark:text-rose-100/85">
            <li v-for="(flag, index) in stage.redFlags" :key="index" class="flex gap-2">
              <span class="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-rose-500" aria-hidden="true"></span>{{ flag }}
            </li>
          </ul>
        </div>
      </div>

      <p class="text-[11px] leading-5 text-slate-400 dark:text-slate-500">{{ BABY_STAGE_SOURCE_NOTE }}</p>
    </section>

    <!-- Play ideas overview -->
    <section v-if="showAllStages" class="flex flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="راهنمای بازی با نوزاد">
      <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <AppIcon name="puzzle" size="md" class="text-amber-500 dark:text-amber-300" aria-hidden="true" /> بازی با نوزاد در هر مرحله
      </h2>
      <div v-for="stage in BABY_STAGES" :key="`play-${stage.month}`" class="flex flex-col gap-1.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
        <h3 class="text-xs font-bold text-slate-700 dark:text-slate-200">{{ stage.label }}</h3>
        <ul class="flex flex-col gap-1 text-[11px] leading-6 text-slate-600 dark:text-slate-300">
          <li v-for="(idea, index) in stage.playIdeas" :key="index">• {{ idea }}</li>
        </ul>
      </div>
    </section>
  </div>
</template>
