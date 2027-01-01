<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import type { PregnancyRecord } from "@domain/hamgam/HamgamModels";
import type { PregnancyOverview } from "@domain/hamgam/pregnancyOverview";
import { fetalInfoForWeek, TRIMESTER_SHORT_LABELS } from "@domain/hamgam/pregnancyWeeks";
import { dailyGuideFor, type DailyGuideAudience } from "@domain/hamgam/dailyTips";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * PregnancyOverviewHero - the current-week hero card (countdown, progress,
 * fetal size and changes, mother changes, daily guide) for the active pregnancy.
 */
const props = defineProps<{
  overview: PregnancyOverview;
  pregnancy: PregnancyRecord;
}>();

const emit = defineEmits<{
  (event: "edit"): void;
  (event: "end"): void;
}>();

const audience = ref<DailyGuideAudience>("mother");

const progress = computed(() => props.overview.progress);
const fetalInfo = computed(() => fetalInfoForWeek(progress.value.weeks));
const trimesterLabel = computed(() => TRIMESTER_SHORT_LABELS[progress.value.trimester]);
const dailyGuide = computed(() => dailyGuideFor(progress.value.trimester, audience.value, props.overview.elapsedDays));

const fa = (value: number): string => value.toLocaleString("fa-IR");
const weekNumberLabel = computed(() => fa(progress.value.weeks));
const dayNumberLabel = computed(() => fa(progress.value.extraDays));
</script>

<template>
  <section class="flex flex-col gap-4" aria-label="وضعیت فعلی بارداری">
    <div class="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-rose-500 via-rose-500 to-fuchsia-600 p-5 text-white shadow-lg dark:from-rose-700 dark:via-rose-700 dark:to-fuchsia-800">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">{{ trimesterLabel }}</span>
        <div class="flex gap-2">
          <button type="button" class="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/30" @click="emit('edit')">
            <AppIcon name="pencil" size="xs" aria-hidden="true" /> ویرایش
          </button>
          <button type="button" class="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1.5 text-xs font-semibold transition hover:bg-black/25" @click="emit('end')">
            <AppIcon name="flag-finish" size="xs" aria-hidden="true" /> پایان بارداری
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <h2 class="text-2xl font-extrabold sm:text-3xl">هفته {{ weekNumberLabel }} و {{ dayNumberLabel }} روز</h2>
        <p class="text-sm text-white/90">{{ overview.daysLeftLabel }} · تاریخ تقریبی زایمان: {{ overview.dueDateLabel }}</p>
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="h-2.5 overflow-hidden rounded-full bg-black/20" role="progressbar" :aria-valuenow="progress.percent" aria-valuemin="0" aria-valuemax="100">
          <div class="h-full rounded-full bg-white/90 transition-[width] duration-500" :style="{ width: `${progress.percent}%` }"></div>
        </div>
        <div class="flex justify-between text-[11px] text-white/85">
          <span>{{ fa(progress.percent) }}٪ از ۴۰ هفته گذشته</span>
          <span>روز {{ fa(Math.max(0, overview.elapsedDays)) }} از ۲۸۰</span>
        </div>
      </div>

      <div v-if="progress.isOverdue" class="rounded-xl bg-white/20 p-3 text-xs leading-5 backdrop-blur-sm">
        از تاریخ تقریبی زایمان گذشته است؛ در صورتی که زایمان هنوز شروع نشده با پزشک یا ماما تماس بگیرید و وضعیت خود را بررسی کنید.
      </div>

      <dl class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div class="flex flex-col gap-0.5 rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
          <dt class="text-[11px] text-white/80">میوه این هفته</dt>
          <dd class="text-sm font-bold">{{ fetalInfo.fruit }}</dd>
        </div>
        <div class="flex flex-col gap-0.5 rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
          <dt class="text-[11px] text-white/80">طول تقریبی</dt>
          <dd class="text-sm font-bold">{{ fetalInfo.lengthCm }} سانتی‌متر</dd>
        </div>
        <div class="flex flex-col gap-0.5 rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
          <dt class="text-[11px] text-white/80">وزن تقریبی</dt>
          <dd class="text-sm font-bold">{{ fetalInfo.weightG }} گرم</dd>
        </div>
        <div class="flex flex-col gap-0.5 rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
          <dt class="text-[11px] text-white/80">روزهای باقی‌مانده</dt>
          <dd class="text-sm font-bold">{{ progress.isOverdue ? "گذشته از موعد" : `${fa(progress.daysLeft)} روز` }}</dd>
        </div>
      </dl>
    </div>

    <!-- Daily guide -->
    <div class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon :name="dailyGuide.icon" size="md" class="text-rose-500 dark:text-rose-300" aria-hidden="true" />
          راهنمای امروز
        </h3>
        <div class="flex rounded-lg bg-slate-100 p-0.5 text-[11px] dark:bg-slate-800" role="group" aria-label="مخاطب راهنما">
          <button type="button" class="rounded-md px-3 py-1 font-semibold transition" :class="audience === 'mother' ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'" @click="audience = 'mother'">برای مادر</button>
          <button type="button" class="rounded-md px-3 py-1 font-semibold transition" :class="audience === 'partner' ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'" @click="audience = 'partner'">برای همسر / همراه</button>
        </div>
      </div>
      <p class="text-sm font-bold text-slate-900 dark:text-slate-100">{{ dailyGuide.title }}</p>
      <p class="text-sm leading-7 text-slate-600 dark:text-slate-300">{{ dailyGuide.text }}</p>
    </div>

    <!-- This week details -->
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <article class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h3 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="baby" size="md" class="text-rose-500 dark:text-rose-300" aria-hidden="true" />
          رشد جنین در هفته {{ weekNumberLabel }}
        </h3>
        <ul class="flex flex-col gap-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <li v-for="(item, index) in fetalInfo.baby" :key="index" class="flex gap-2">
            <span class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" aria-hidden="true"></span>
            <span>{{ item }}</span>
          </li>
        </ul>
        <div class="mt-1 flex flex-col gap-2 rounded-xl bg-rose-50/70 p-3 dark:bg-rose-500/10">
          <h4 class="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-200">
            <AppIcon name="sparkles" size="sm" aria-hidden="true" /> مراقبت‌های این هفته
          </h4>
          <ul class="flex flex-col gap-1.5 text-xs leading-6 text-rose-900/80 dark:text-rose-100/80">
            <li v-for="(item, index) in fetalInfo.care" :key="index">• {{ item }}</li>
          </ul>
        </div>
      </article>

      <article class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h3 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="heart" size="md" class="text-teal-500 dark:text-teal-300" aria-hidden="true" />
          حال مادر در هفته {{ weekNumberLabel }}
        </h3>
        <ul class="flex flex-col gap-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <li v-for="(item, index) in fetalInfo.mother" :key="index" class="flex gap-2">
            <span class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" aria-hidden="true"></span>
            <span>{{ item }}</span>
          </li>
        </ul>
        <div class="mt-auto flex flex-wrap gap-2">
          <RouterLink :to="{ name: 'hamdel-section', params: { section: 'fetalMovement' } }" class="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-100 dark:bg-teal-500/15 dark:text-teal-200 dark:hover:bg-teal-500/25">
            <AppIcon name="baby" size="sm" aria-hidden="true" /> ثبت حرکات جنین
          </RouterLink>
          <RouterLink :to="{ name: 'hamyar-guide', params: { guideId: 'motherhood' } }" class="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25">
            <AppIcon name="book" size="sm" aria-hidden="true" /> راهنمای مادرشدن
          </RouterLink>
        </div>
      </article>
    </div>

    <p class="text-[11px] leading-5 text-slate-400 dark:text-slate-500">
      اندازه‌ها و توضیحات رشد جنین تقریبی و آموزشی است؛ تشخیص و تصمیم‌گیری درباره مراقبت‌های بارداری با پزشک یا ماما است.
    </p>
  </section>
</template>
