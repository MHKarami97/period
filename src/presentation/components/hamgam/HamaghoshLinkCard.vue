<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useJalali } from "@presentation/composables/useJalali";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * HamaghoshLinkCard - Companion shortcut to the baby/child page, placed below
 * the pregnancy (Hamgam) shortcut.
 */
const hamgamStore = useHamgamStore();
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
    :to="{ name: 'hamaghosh' }"
    class="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-teal-500 via-teal-500 to-emerald-600 p-4 text-white shadow-md ring-1 ring-teal-400/30 transition hover:shadow-lg active:scale-[0.99] dark:from-teal-700 dark:via-teal-700 dark:to-emerald-800"
    aria-label="رفتن به هم آغوش؛ مراقبت و رشد نوزاد و کودک"
  >
    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30" aria-hidden="true">
      <AppIcon name="baby" size="lg" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="text-base font-extrabold">هم آغوش</span>
      <span class="text-xs leading-5 text-white/90">همراه نوزاد و کودک؛ رشد و اندازه‌گیری، مهارت‌ها و بازی، واکسن‌ها</span>
      <span v-if="babySummary" class="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-white/95">
        <AppIcon name="baby" size="xs" aria-hidden="true" />
        {{ babySummary }}
      </span>
    </span>
    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition group-hover:bg-white/25" aria-hidden="true">
      <AppIcon name="history" size="sm" class="rotate-180" />
    </span>
  </RouterLink>
</template>
