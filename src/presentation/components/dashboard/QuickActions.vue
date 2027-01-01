<script setup lang="ts">
import { computed, ref } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useCycleStore, PeriodTrackingLockedError } from "@application/stores/cycleStore";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { useAppModeStore } from "@application/stores/appModeStore";
import { useProfileStore } from "@application/stores/profileStore";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import { useToast } from "@presentation/composables/useToast";
import { RouterLink } from "vue-router";

/**
 * QuickActions - "start/end period" primary action.
 *
 * Available in BOTH self and partner mode: a partner needs to be able to
 * log when the person they track started her period, not just view a
 * prediction. Only the button label changes - it includes the active
 * profile's name in partner mode ("ثبت شروع پریود همسر") so it is always
 * clear whose period is being recorded when several profiles exist.
 */
const cycleStore = useCycleStore();
const hamgamStore = useHamgamStore();
const appModeStore = useAppModeStore();
const profileStore = useProfileStore();
const { showToast } = useToast();

const isPregnancyActive = computed(() => hamgamStore.hasActivePregnancy);
const confirmEndPregnancyOpen = ref(false);
const isWorking = ref(false);
const errorMessage = ref<string | null>(null);

const primaryActionLabel = computed<string>(() => {
  const base = cycleStore.currentCycle?.isOngoing ? "ثبت پایان پریود" : "ثبت شروع پریود";
  if (appModeStore.isPartnerMode && profileStore.activeProfile) {
    return `${base} ${profileStore.activeProfile.name}`;
  }
  return base;
});

async function handlePrimaryAction(): Promise<void> {
  errorMessage.value = null;
  if (isPregnancyActive.value) {
    confirmEndPregnancyOpen.value = true;
    return;
  }
  const current = cycleStore.currentCycle;
  if (!current || !current.isOngoing) {
    try {
      await cycleStore.startPeriod(DateOnly.today());
    } catch (error) {
      if (error instanceof PeriodTrackingLockedError) {
        errorMessage.value = "در زمان بارداری فعال، ثبت پریود غیرفعال است.";
      } else {
        errorMessage.value = "ثبت پریود انجام نشد؛ دوباره تلاش کنید.";
      }
    }
  } else {
    await cycleStore.endPeriod(current.id, DateOnly.today());
  }
}

async function confirmEndPregnancyAndStartPeriod(): Promise<void> {
  if (isWorking.value) return;
  isWorking.value = true;
  errorMessage.value = null;
  try {
    await hamgamStore.ensureLoaded();
    await hamgamStore.endActivePregnancy();
    await cycleStore.startPeriod(DateOnly.today());
    showToast("بارداری پایان یافت و پریود جدید ثبت شد");
  } catch (error) {
    errorMessage.value = error instanceof PeriodTrackingLockedError ? "در زمان بارداری فعال، ثبت پریود غیرفعال است." : "ثبت انجام نشد؛ دوباره تلاش کنید.";
  } finally {
    isWorking.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
    <div v-if="isPregnancyActive" class="flex flex-col gap-2 rounded-xl bg-rose-50 p-3 text-rose-900 ring-1 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-100 dark:ring-rose-500/25">
      <p class="inline-flex items-center gap-1.5 text-xs font-bold"><AppIcon name="lock" size="sm" aria-hidden="true" /> ردیاب پریود در بارداری فعال غیرفعال است</p>
      <p class="text-xs leading-5">برای فعال شدن دوباره، پایان بارداری و شروع پریود را ثبت کنید.</p>
      <RouterLink :to="{ name: 'hamgam', query: { tab: 'pregnancy' } }" class="inline-flex items-center gap-1.5 self-start rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-600">
        <AppIcon name="pregnancy" size="xs" aria-hidden="true" /> رفتن به همگام
      </RouterLink>
    </div>
    <button
      type="button"
      class="w-full rounded-xl px-4 py-3 font-medium text-white transition active:scale-[0.99] disabled:opacity-60"
      :class="isPregnancyActive ? 'bg-slate-500 hover:bg-slate-600' : 'bg-rose-500/90 hover:bg-rose-500'"
      :disabled="isWorking"
      @click="handlePrimaryAction"
    >
      {{ isPregnancyActive ? "پایان بارداری و شروع پریود" : primaryActionLabel }}
    </button>
    <p v-if="errorMessage" class="text-xs text-rose-600 dark:text-rose-300">{{ errorMessage }}</p>

    <ConfirmDialog
      :model-value="confirmEndPregnancyOpen"
      title="پایان بارداری و شروع پریود"
      message="با تایید، بارداری فعال به پایان می‌رسد و امروز به عنوان اولین روز پریود جدید ثبت می‌شود. در صورت نیاز می‌توانید بعداً تاریخ‌ها را در تاریخچه اصلاح کنید."
      confirm-label="تایید و شروع پریود"
      danger
      @update:model-value="confirmEndPregnancyOpen = false"
      @confirm="confirmEndPregnancyAndStartPeriod"
    />
  </div>
</template>
