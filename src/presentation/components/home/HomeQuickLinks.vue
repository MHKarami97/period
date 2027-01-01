<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, type RouteLocationRaw } from "vue-router";
import AppIcon from "@presentation/components/common/AppIcon.vue";

const props = defineProps<{
  isPartnerMode: boolean;
  isPregnancyActive?: boolean;
}>();

interface QuickLink {
  readonly label: string;
  readonly icon: string;
  readonly to: RouteLocationRaw;
  readonly selfOnly?: boolean;
  readonly periodOnly?: boolean;
}

const LINKS: readonly QuickLink[] = [
  { label: "ثبت علائم", icon: "pencil", to: { name: "companion", query: { tab: "symptoms" } }, selfOnly: true, periodOnly: true },
  { label: "تقویم", icon: "calendar", to: { name: "companion", query: { tab: "calendar" } }, periodOnly: true },
  { label: "همگام", icon: "pregnancy", to: { name: "hamgam", query: { tab: "pregnancy" } } },
  { label: "نوزاد", icon: "baby", to: { name: "hamgam", query: { tab: "baby" } } },
  { label: "ثبت اشاره", icon: "lightbulb", to: { name: "hamdel-section", params: { section: "hints" } } },
  { label: "تاریخ‌های مهم", icon: "cake", to: { name: "hamdel-dates" } },
  { label: "چالش امروز", icon: "target", to: { name: "game-daily-challenges" } },
  { label: "بازی دونفره", icon: "dice", to: { name: "games" } },
  { label: "راهنمای زوجین", icon: "couple", to: { name: "hamyar", query: { tab: "couple" } } },
];

const links = computed(() =>
  LINKS.filter((link) => {
    if (link.selfOnly && props.isPartnerMode) return false;
    if (props.isPregnancyActive && link.periodOnly) return false;
    return true;
  }),
);
</script>

<template>
  <nav class="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="دسترسی سریع">
    <RouterLink
      v-for="link in links"
      :key="link.label"
      :to="link.to"
      class="flex min-w-[76px] shrink-0 snap-start flex-col items-center gap-1 rounded-2xl bg-white px-3 py-2.5 text-center shadow-xs ring-1 ring-slate-200 transition hover:ring-teal-400 active:scale-95 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-teal-500"
    >
      <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300" aria-hidden="true"><AppIcon :name="link.icon" size="md" /></span>
      <span class="text-[11px] font-semibold leading-tight text-slate-700 dark:text-slate-200">{{ link.label }}</span>
    </RouterLink>
  </nav>
</template>
