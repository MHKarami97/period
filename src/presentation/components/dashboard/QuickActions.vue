<script setup lang="ts">
import { computed } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useCycleStore } from "@application/stores/cycleStore";
import { useAppModeStore } from "@application/stores/appModeStore";
import { useProfileStore } from "@application/stores/profileStore";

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
const appModeStore = useAppModeStore();
const profileStore = useProfileStore();

const primaryActionLabel = computed<string>(() => {
  const base = cycleStore.currentCycle?.isOngoing ? "ثبت پایان پریود" : "ثبت شروع پریود";
  if (appModeStore.isPartnerMode && profileStore.activeProfile) {
    return `${base} ${profileStore.activeProfile.name}`;
  }
  return base;
});

async function handlePrimaryAction(): Promise<void> {
  const current = cycleStore.currentCycle;
  if (!current || !current.isOngoing) {
    await cycleStore.startPeriod(DateOnly.today());
  } else {
    await cycleStore.endPeriod(current.id, DateOnly.today());
  }
}
</script>

<template>
  <div class="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
    <button
      type="button"
      class="w-full rounded-xl bg-rose-500/90 px-4 py-3 font-medium text-white transition hover:bg-rose-500 active:scale-[0.99]"
      @click="handlePrimaryAction"
    >
      {{ primaryActionLabel }}
    </button>
  </div>
</template>
