<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useHamgamHome } from "@presentation/composables/useHamgamHome";
import { useJalali } from "@presentation/composables/useJalali";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * HamgamLinkCard - the box on the Companion page directly below the people
 * section that leads to the Hamgam page and shows a short status.
 */
const hamgamStore = useHamgamStore();
const { pregnancyOverview } = useHamgamHome();
const { toJalaliLabel } = useJalali();

const babySummary = computed<string | null>(() => {
  const baby = hamgamStore.activeBaby;
  if (!baby) return null;
  try {
    return `${baby.name} · تولد ${toJalaliLabel(DateOnly.fromIsoString(baby.birthDateIso), "d MMMM yyyy")}`;
  } catch {
    return baby.name;
  }
});
</script>

<template>
  <RouterLink
    :to="{ name: 'hamgam', query: { tab: 'pregnancy' } }"
    class="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-500 to-fuchsia-600 p-4 text-white shadow-md ring-1 ring-rose-400/30 transition hover:shadow-lg active:scale-[0.99] dark:from-rose-700 dark:via-rose-700 dark:to-fuchsia-800"
    aria-label="رفتن به همگام؛ بارداری و مراقبت از نوزاد"
  >
    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30" aria-hidden="true">
      <AppIcon name="pregnancy" size="lg" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="text-base font-extrabold">همگام</span>
      <span class="text-xs leading-5 text-white/90">همراه بارداری و مراقبت از نوزاد؛ رشد، مراقبت‌ها، حال مادر و رشد نوزاد</span>
      <span v-if="pregnancyOverview" class="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-white/95">
        <AppIcon name="heart" size="xs" aria-hidden="true" />
        {{ pregnancyOverview.weekLabel }} · {{ pregnancyOverview.daysLeftLabel }}
      </span>
      <span v-else-if="babySummary" class="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-white/95">
        <AppIcon name="baby" size="xs" aria-hidden="true" />
        {{ babySummary }}
      </span>
    </span>
    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition group-hover:bg-white/25" aria-hidden="true">
      <AppIcon name="history" size="sm" class="rotate-180" />
    </span>
  </RouterLink>
</template>
