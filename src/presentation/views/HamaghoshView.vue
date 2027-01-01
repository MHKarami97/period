<script setup lang="ts">
import AppIcon from "@presentation/components/common/AppIcon.vue";
import BabySection from "@presentation/components/hamgam/BabySection.vue";

/**
 * HamaghoshView - dedicated page for newborn/child care: growth measurements
 * with WHO chart, milestones/play ideas and vaccine schedule.
 */
</script>

<template>
  <div class="mx-auto flex w-full max-w-5xl flex-col gap-4">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 ring-1 ring-teal-500/20 dark:bg-teal-500/20 dark:text-teal-300" aria-hidden="true">
          <AppIcon name="baby" size="lg" />
        </span>
        <div class="flex flex-col gap-0.5">
          <h1 class="text-xl font-extrabold text-slate-900 dark:text-slate-100">هم آغوش</h1>
          <p class="text-xs leading-5 text-slate-500 dark:text-slate-400">همراه نوزاد و کودک؛ رشد و اندازه‌گیری، مهارت‌ها و بازی، و واکسن‌ها</p>
        </div>
      </div>
    </header>

    <BabySection />
  </div>
</template>
