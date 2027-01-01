<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useHamgamHome } from "@presentation/composables/useHamgamHome";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * HamgamLinkCard - the box on the Companion page directly below the people
 * section that leads to the pregnancy (Hamgam) page and shows a short status.
 */
const { pregnancyOverview } = useHamgamHome();
</script>

<template>
  <RouterLink
    :to="{ name: 'hamgam' }"
    class="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-500 to-fuchsia-600 p-4 text-white shadow-md ring-1 ring-rose-400/30 transition hover:shadow-lg active:scale-[0.99] dark:from-rose-700 dark:via-rose-700 dark:to-fuchsia-800"
    aria-label="رفتن به همگام؛ همراه بارداری"
  >
    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30" aria-hidden="true">
      <AppIcon name="pregnancy" size="lg" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="text-base font-extrabold">همگام</span>
      <span class="text-xs leading-5 text-white/90">همراه بارداری؛ رشد جنین، مراقبت‌ها، آزمایش‌ها و حال مادر</span>
      <span v-if="pregnancyOverview" class="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-white/95">
        <AppIcon name="heart" size="xs" aria-hidden="true" />
        {{ pregnancyOverview.weekLabel }} · {{ pregnancyOverview.daysLeftLabel }}
      </span>
    </span>
    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition group-hover:bg-white/25" aria-hidden="true">
      <AppIcon name="history" size="sm" class="rotate-180" />
    </span>
  </RouterLink>
</template>
