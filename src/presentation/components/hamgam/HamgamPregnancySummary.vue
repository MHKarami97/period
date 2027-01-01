<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import { useCycleStore, PeriodTrackingLockedError } from "@application/stores/cycleStore";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useHamgamHome } from "@presentation/composables/useHamgamHome";
import { useToast } from "@presentation/composables/useToast";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * HamgamPregnancySummary - shown on the Companion overview while a pregnancy
 * is active instead of the cycle chart; period tracking is locked.
 */
const hamgamStore = useHamgamStore();
const cycleStore = useCycleStore();
const { pregnancyOverview, fetalInfo, dailyGuide } = useHamgamHome();
const { showToast } = useToast();

const confirmMode = ref<"endOnly" | "endAndStartPeriod" | null>(null);
const isWorking = ref(false);
const errorMessage = ref<string | null>(null);

const fa = (value: number): string => value.toLocaleString("fa-IR");
const guideText = computed(() => dailyGuide.value?.text ?? "");
const guideTitle = computed(() => dailyGuide.value?.title ?? "");
const guideIcon = computed(() => dailyGuide.value?.icon ?? "sparkles");
const confirmTitle = computed(() => (confirmMode.value === "endAndStartPeriod" ? "پایان بارداری و شروع پریود" : "پایان بارداری"));
const confirmMessage = computed(() =>
  confirmMode.value === "endAndStartPeriod"
    ? "با تایید، بارداری فعال به پایان می‌رسد و امروز به عنوان اولین روز پریود جدید ثبت می‌شود. ردیاب پریود دوباره فعال می‌شود."
    : "با تایید، بارداری فعال به پایان می‌رسد و ردیاب پریود دوباره فعال می‌شود. اگر پریود جدید شروع نشده، می‌توانید بعداً از صفحه همراه شروع پریود را ثبت کنید.",
);

async function confirmAction(): Promise<void> {
  if (isWorking.value || !confirmMode.value) return;
  const mode = confirmMode.value;
  confirmMode.value = null;
  isWorking.value = true;
  errorMessage.value = null;
  try {
    await hamgamStore.ensureLoaded();
    await hamgamStore.endActivePregnancy();
    if (mode === "endAndStartPeriod") {
      await cycleStore.startPeriod(DateOnly.today());
      showToast("بارداری پایان یافت و پریود جدید ثبت شد");
    } else {
      showToast("بارداری به پایان رسید. ردیاب پریود دوباره فعال است.");
    }
  } catch (error) {
    errorMessage.value = error instanceof PeriodTrackingLockedError ? "در زمان بارداری فعال، ثبت پریود غیرفعال است." : "ثبت انجام نشد؛ دوباره تلاش کنید.";
  } finally {
    isWorking.value = false;
  }
}
</script>

<template>
  <section
    v-if="pregnancyOverview"
    class="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-rose-500 via-rose-500 to-fuchsia-600 p-5 text-white shadow-lg dark:from-rose-700 dark:via-rose-700 dark:to-fuchsia-800"
    aria-label="خلاصه بارداری فعال"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">{{ pregnancyOverview.trimesterLabel }}</span>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-xs font-semibold">
        <AppIcon name="lock" size="xs" aria-hidden="true" /> ردیاب پریود موقتاً غیرفعال
      </span>
    </div>

    <div class="flex flex-col gap-1">
      <h2 class="text-2xl font-extrabold">{{ pregnancyOverview.weekLabel }}</h2>
      <p class="text-sm text-white/90">
        {{ pregnancyOverview.daysLeftLabel }} · تاریخ تقریبی زایمان: {{ pregnancyOverview.dueDateLabel }}
      </p>
    </div>

    <div class="flex flex-col gap-1.5">
      <div class="h-2 overflow-hidden rounded-full bg-black/20" role="progressbar" :aria-valuenow="pregnancyOverview.progress.percent" aria-valuemin="0" aria-valuemax="100">
        <div class="h-full rounded-full bg-white/90" :style="{ width: `${pregnancyOverview.progress.percent}%` }"></div>
      </div>
      <p class="text-[11px] text-white/80">هفته {{ fa(pregnancyOverview.progress.weeks) }} از ۴۰ · {{ fa(pregnancyOverview.progress.percent) }}٪ گذشته</p>
    </div>

    <div v-if="fetalInfo" class="flex items-start gap-3 rounded-2xl bg-black/15 p-3.5 backdrop-blur-sm">
      <AppIcon name="baby" size="md" class="mt-0.5 shrink-0" aria-hidden="true" />
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="text-xs font-bold text-white/80">جنین در هفته {{ fa(fetalInfo.week) }} · به اندازه {{ fetalInfo.fruit }}</span>
        <p class="text-sm leading-6">{{ fetalInfo.baby[0] }}</p>
      </div>
    </div>

    <div v-if="dailyGuide" class="flex items-start gap-3 rounded-2xl bg-white/15 p-3.5 backdrop-blur-sm">
      <AppIcon :name="guideIcon" size="md" class="mt-0.5 shrink-0" aria-hidden="true" />
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="text-xs font-bold text-white/80">راهنمای امروز: {{ guideTitle }}</span>
        <p class="text-sm leading-6">{{ guideText }}</p>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <RouterLink :to="{ name: 'hamgam', query: { tab: 'pregnancy' } }" class="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-rose-700 shadow-sm transition hover:bg-white/90 active:scale-95">
        <AppIcon name="pregnancy" size="sm" aria-hidden="true" /> رفتن به همگام
      </RouterLink>
      <button type="button" :disabled="isWorking" class="inline-flex items-center gap-2 rounded-2xl bg-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/30 active:scale-95 disabled:opacity-60" @click="confirmMode = 'endAndStartPeriod'">
        <AppIcon name="flag-finish" size="sm" aria-hidden="true" /> پایان بارداری و شروع پریود
      </button>
      <button type="button" :disabled="isWorking" class="self-center text-[11px] font-medium text-white/80 underline decoration-white/40 underline-offset-2 transition hover:text-white disabled:opacity-60" @click="confirmMode = 'endOnly'">
        فقط پایان بارداری (بدون ثبت پریود)
      </button>
    </div>
    <p v-if="errorMessage" class="text-xs text-white/90">{{ errorMessage }}</p>

    <ConfirmDialog
      :model-value="confirmMode !== null"
      :title="confirmTitle"
      :message="confirmMessage"
      :confirm-label="confirmMode === 'endAndStartPeriod' ? 'تایید و شروع پریود' : 'پایان بارداری'"
      @update:model-value="confirmMode = null"
      @confirm="confirmAction"
    />
  </section>
</template>
