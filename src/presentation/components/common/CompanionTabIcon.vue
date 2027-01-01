<script setup lang="ts">
type CompanionTabIconName = "overview" | "history" | "calendar" | "symptoms" | "stats" | "health" | "pregnancy";

withDefaults(
  defineProps<{
    name: CompanionTabIconName;
    active?: boolean;
  }>(),
  {
    active: false,
  },
);
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="active ? 2.1 : 1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="h-4 w-4 shrink-0 transition-transform duration-200 sm:h-[18px] sm:w-[18px]"
    :class="active ? 'scale-105' : 'group-hover:-translate-y-px'"
    aria-hidden="true"
  >
    <!-- Status: droplet -->
    <g v-if="name === 'overview'">
      <path
        d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"
        :fill="active ? 'currentColor' : 'none'"
        :fill-opacity="active ? 0.18 : 0"
      />
      <path d="M9.2 12.4a2.9 2.9 0 002.4 3.4" :opacity="active ? 0.75 : 0.5" />
    </g>

    <!-- History: clock rewind -->
    <g v-else-if="name === 'history'">
      <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 3" />
    </g>

    <!-- Calendar: month grid -->
    <g v-else-if="name === 'calendar'">
      <rect x="3" y="4" width="18" height="17" rx="3" />
      <path d="M16 2v4M8 2v4M3 9.5h18" />
      <circle cx="8" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="8" cy="18" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
    </g>

    <!-- Symptoms: bandage -->
    <g v-else-if="name === 'symptoms'">
      <path d="M10.5 20.5l10-10a4.95 4.95 0 10-7-7l-10 10a4.95 4.95 0 107 7z" />
      <path d="M8.5 8.5l7 7" />
    </g>

    <!-- Stats: bar chart -->
    <g v-else-if="name === 'stats'">
      <path d="M3 3v16a2 2 0 002 2h16" />
      <path
        d="M8 16v-5M13 16V7M18 16v-3"
        :fill="active ? 'currentColor' : 'none'"
        :fill-opacity="active ? 0.18 : 0"
      />
    </g>

    <!-- Health: heart pulse -->
    <g v-else-if="name === 'health'">
      <path
        d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
        :fill="active ? 'currentColor' : 'none'"
        :fill-opacity="active ? 0.18 : 0"
      />
      <path d="M7.5 12h2.2l1.3-2.6 1.8 4.2 1.2-1.6h2.5" />
    </g>

    <!-- Pregnancy: baby stroller -->
    <g v-else>
      <circle cx="8" cy="19" r="2" />
      <circle cx="18" cy="19" r="2" />
      <path d="M3 5h3l2.5 9h9.5a2 2 0 002-1.5l1.5-6.5H7.5" />
      <path d="M12 8a2.5 2.5 0 012.5 2.5" />
    </g>
  </svg>
</template>
