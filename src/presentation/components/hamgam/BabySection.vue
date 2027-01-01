<script setup lang="ts">
import { computed, reactive, ref, watch, shallowRef } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import type { BabyProfileRecord } from "@domain/hamgam/HamgamModels";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { useToast } from "@presentation/composables/useToast";
import { useJalali } from "@presentation/composables/useJalali";
import JalaliDatePicker from "@presentation/components/shared/JalaliDatePicker.vue";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import BabyGrowth from "./BabyGrowth.vue";
import BabyMilestones from "./BabyMilestones.vue";
import BabyVaccines from "./BabyVaccines.vue";

/**
 * BabySection - Hamgam's newborn care tab: baby profile, growth chart,
 * milestones/play, and vaccines. Uses tabs for its sub-sections.
 */
const hamgamStore = useHamgamStore();
const { showToast } = useToast();
const { toJalaliLabel } = useJalali();

type BabyTab = "growth" | "milestones" | "vaccines";

const activeSubTab = ref<BabyTab>("growth");
const isEditingProfile = ref(false);
const isCreating = ref(false);
const isSaving = ref(false);
const formError = ref<string | null>(null);
const confirmDeleteOpen = ref(false);

const SUB_TABS: readonly { id: BabyTab; label: string; icon: string }[] = [
  { id: "growth", label: "Ã˜Â±Ã˜Â´Ã˜Â¯ Ã™Ë† Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’", icon: "chart" },
  { id: "milestones", label: "Ã™â€¦Ã™â€¡Ã˜Â§Ã˜Â±Ã˜ÂªÃ¢â‚¬Å’Ã™â€¡Ã˜Â§ Ã™Ë† Ã˜Â¨Ã˜Â§Ã˜Â²Ã›Å’", icon: "sprout" },
  { id: "vaccines", label: "Ã™Ë†Ã˜Â§ÃšÂ©Ã˜Â³Ã™â€ Ã¢â‚¬Å’Ã™â€¡Ã˜Â§", icon: "shield" },
];

const baby = computed<BabyProfileRecord | null>(() => hamgamStore.activeBaby);

// Keep DateOnly outside reactive() so Vue does not unwrap its private timestamp.
const formBirthDate = shallowRef<DateOnly>(DateOnly.today());
const form = reactive({
  name: "",
  sex: "unknown" as "boy" | "girl" | "unknown",
  birthWeightKg: "",
  birthHeightCm: "",
  note: "",
});

function resetForm(): void {
  form.name = "";
  formBirthDate.value = DateOnly.today();
  form.sex = "unknown";
  form.birthWeightKg = "";
  form.birthHeightCm = "";
  form.note = "";
  formError.value = null;
}

function beginCreate(): void {
  resetForm();
  isCreating.value = true;
  isEditingProfile.value = false;
}

function beginEdit(record: BabyProfileRecord): void {
  form.name = record.name;
  formBirthDate.value = DateOnly.fromIsoString(record.birthDateIso);
  form.sex = record.sex;
  form.birthWeightKg = record.birthWeightKg === null ? "" : String(record.birthWeightKg);
  form.birthHeightCm = record.birthHeightCm === null ? "" : String(record.birthHeightCm);
  form.note = record.note;
  isEditingProfile.value = true;
  isCreating.value = false;
  formError.value = null;
}

function cancelForm(): void {
  isCreating.value = false;
  isEditingProfile.value = false;
  formError.value = null;
}

async function submitBaby(): Promise<void> {
  if (isSaving.value) return;
  isSaving.value = true;
  formError.value = null;
  try {
    const saved = await hamgamStore.saveBaby(
      {
        name: form.name,
        birthDateIso: formBirthDate.value.toIsoString(),
        sex: form.sex,
        birthWeightKg: form.birthWeightKg,
        birthHeightCm: form.birthHeightCm,
        note: form.note,
      },
      isEditingProfile.value && baby.value ? baby.value.id : undefined,
    );
    showToast(isEditingProfile.value ? "Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã˜Â¨Ã™â€¡Ã¢â‚¬Å’Ã˜Â±Ã™Ë†Ã˜Â²Ã˜Â±Ã˜Â³Ã˜Â§Ã™â€ Ã›Å’ Ã˜Â´Ã˜Â¯." : `Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž ${saved.name} Ã˜Â³Ã˜Â§Ã˜Â®Ã˜ÂªÃ™â€¡ Ã˜Â´Ã˜Â¯.`);
    cancelForm();
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Ã˜Â°Ã˜Â®Ã›Å’Ã˜Â±Ã™â€¡ Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã˜Â§Ã™â€ Ã˜Â¬Ã˜Â§Ã™â€¦ Ã™â€ Ã˜Â´Ã˜Â¯.";
  } finally {
    isSaving.value = false;
  }
}

async function confirmDeleteBaby(): Promise<void> {
  const current = baby.value;
  if (!current) return;
  try {
    await hamgamStore.deleteBaby(current.id);
    confirmDeleteOpen.value = false;
    showToast("Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã™Ë† Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’Ã¢â‚¬Å’Ã™â€¡Ã˜Â§Ã›Å’ Ã˜Â¢Ã™â€  Ã˜Â­Ã˜Â°Ã™Â Ã˜Â´Ã˜Â¯.");
  } catch {
    showToast("Ã˜Â­Ã˜Â°Ã™Â Ã˜Â§Ã™â€ Ã˜Â¬Ã˜Â§Ã™â€¦ Ã™â€ Ã˜Â´Ã˜Â¯Ã˜â€º Ã˜Â¯Ã™Ë†Ã˜Â¨Ã˜Â§Ã˜Â±Ã™â€¡ Ã˜ÂªÃ™â€žÃ˜Â§Ã˜Â´ ÃšÂ©Ã™â€ Ã›Å’Ã˜Â¯.");
  }
}

const sexLabel: Record<BabyProfileRecord["sex"], string> = {
  boy: "Ã™Â¾Ã˜Â³Ã˜Â±",
  girl: "Ã˜Â¯Ã˜Â®Ã˜ÂªÃ˜Â±",
  unknown: "Ã™â€ Ã˜Â§Ã™â€¦Ã˜Â´Ã˜Â®Ã˜Âµ",
};

function babyAgeLabel(record: BabyProfileRecord): string {
  try {
    const days = Math.max(0, DateOnly.today().diffInDays(DateOnly.fromIsoString(record.birthDateIso)));
    if (days < 60) return `${days.toLocaleString("fa-IR")} Ã˜Â±Ã™Ë†Ã˜Â²`;
    const months = Math.floor(days / 30.4375);
    return `${months.toLocaleString("fa-IR")} Ã™â€¦Ã˜Â§Ã™â€¡`;
  } catch {
    return "Ã¢â‚¬â€";
  }
}

watch(
  () => baby.value?.id ?? null,
  () => {
    if (!isEditingProfile.value) cancelForm();
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Baby profile form (create/edit) -->
    <section
      v-if="!baby || isCreating || isEditingProfile"
      class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
      aria-label="Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯"
    >
      <div class="flex items-start gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300" aria-hidden="true">
          <AppIcon name="baby" size="lg" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 class="text-sm font-extrabold text-slate-900 dark:text-slate-100">{{ isEditingProfile ? "Ã™Ë†Ã›Å’Ã˜Â±Ã˜Â§Ã›Å’Ã˜Â´ Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯" : "Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯" }}</h2>
          <p class="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            Ã˜Â¨Ã˜Â§ Ã˜Â«Ã˜Â¨Ã˜Âª Ã˜ÂªÃ˜Â§Ã˜Â±Ã›Å’Ã˜Â® Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯ Ã™Ë† Ã˜Â¬Ã™â€ Ã˜Â³Ã›Å’Ã˜ÂªÃ˜Å’ Ã˜Â³Ã™â€  Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯Ã˜Å’ Ã™â€ Ã™â€šÃ˜Â§Ã˜Â· Ã˜Â¹Ã˜Â·Ã™ÂÃ˜Å’ Ã™Ë†Ã˜Â§ÃšÂ©Ã˜Â³Ã™â€ Ã¢â‚¬Å’Ã™â€¡Ã˜Â§ Ã™Ë† Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã˜Â±Ã˜Â´Ã˜Â¯ Ã˜Â¨Ã˜Â§ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â±Ã˜Â¯ WHO Ã™â€¦Ã˜Â­Ã˜Â§Ã˜Â³Ã˜Â¨Ã™â€¡ Ã™â€¦Ã›Å’Ã¢â‚¬Å’Ã˜Â´Ã™Ë†Ã˜Â¯.
          </p>
        </div>
        <button v-if="isCreating || isEditingProfile" type="button" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800" aria-label="Ã˜Â§Ã™â€ Ã˜ÂµÃ˜Â±Ã˜Â§Ã™Â" @click="cancelForm">
          <AppIcon name="x" size="sm" aria-hidden="true" />
        </button>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ã™â€ Ã˜Â§Ã™â€¦ Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯
          <input v-model="form.name" type="text" maxlength="60" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã˜Â¢Ã™Ë†Ã˜Â§" />
        </label>
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-600 dark:text-slate-300">Ã˜ÂªÃ˜Â§Ã˜Â±Ã›Å’Ã˜Â® Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯</span>
          <JalaliDatePicker v-model="formBirthDate" />
        </div>
      </div>

      <div class="flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-600 dark:text-slate-300">Ã˜Â¬Ã™â€ Ã˜Â³Ã›Å’Ã˜Âª (Ã˜Â¨Ã˜Â±Ã˜Â§Ã›Å’ Ã™â€¦Ã™â€šÃ˜Â§Ã›Å’Ã˜Â³Ã™â€¡ Ã˜Â¯Ã™â€šÃ›Å’Ã™â€šÃ¢â‚¬Å’Ã˜ÂªÃ˜Â± Ã˜Â¨Ã˜Â§ Ã˜Â§Ã˜Â³Ã˜ÂªÃ˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â±Ã˜Â¯ Ã˜Â±Ã˜Â´Ã˜Â¯)</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="option in (['boy', 'girl', 'unknown'] as const)"
            :key="option"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition"
            :class="form.sex === option ? 'bg-rose-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-rose-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'"
            :aria-pressed="form.sex === option"
            @click="form.sex = option"
          >
            <AppIcon :name="option === 'boy' ? 'male' : option === 'girl' ? 'female' : 'circle'" size="sm" aria-hidden="true" />
            {{ sexLabel[option] }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ã™Ë†Ã˜Â²Ã™â€  Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯ (ÃšÂ©Ã›Å’Ã™â€žÃ™Ë†ÃšÂ¯Ã˜Â±Ã™â€¦Ã˜Å’ Ã˜Â§Ã˜Â®Ã˜ÂªÃ›Å’Ã˜Â§Ã˜Â±Ã›Å’)
          <input v-model="form.birthWeightKg" type="number" inputmode="decimal" step="0.01" min="0.5" max="8" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã›Â³Ã™Â«Ã›Â²" />
        </label>
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ã™â€šÃ˜Â¯ Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯ (Ã˜Â³Ã˜Â§Ã™â€ Ã˜ÂªÃ›Å’Ã¢â‚¬Å’Ã™â€¦Ã˜ÂªÃ˜Â±Ã˜Å’ Ã˜Â§Ã˜Â®Ã˜ÂªÃ›Å’Ã˜Â§Ã˜Â±Ã›Å’)
          <input v-model="form.birthHeightCm" type="number" inputmode="decimal" step="0.1" min="25" max="70" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¦Ã˜Â«Ã™â€žÃ˜Â§Ã™â€¹ Ã›ÂµÃ›Â°" />
        </label>
      </div>

      <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
        Ã›Å’Ã˜Â§Ã˜Â¯Ã˜Â¯Ã˜Â§Ã˜Â´Ã˜Âª (Ã˜Â§Ã˜Â®Ã˜ÂªÃ›Å’Ã˜Â§Ã˜Â±Ã›Å’)
        <input v-model="form.note" type="text" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ã™â€¡Ã˜Â± Ã™â€ ÃšÂ©Ã˜ÂªÃ™â€¡Ã¢â‚¬Å’Ã˜Â§Ã›Å’ Ã˜Â¯Ã˜Â±Ã˜Â¨Ã˜Â§Ã˜Â±Ã™â€¡ Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯ Ã›Å’Ã˜Â§ Ã™â€¦Ã˜Â±Ã˜Â§Ã™â€šÃ˜Â¨Ã˜ÂªÃ¢â‚¬Å’Ã™â€¡Ã˜Â§" />
      </label>

      <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>

      <div class="flex flex-wrap gap-2">
        <button type="button" :disabled="isSaving" class="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 active:scale-[0.99] disabled:opacity-60" @click="submitBaby">
          <AppIcon name="save" size="sm" aria-hidden="true" /> {{ isEditingProfile ? "Ã˜Â°Ã˜Â®Ã›Å’Ã˜Â±Ã™â€¡ Ã˜ÂªÃ˜ÂºÃ›Å’Ã›Å’Ã˜Â±Ã˜Â§Ã˜Âª" : "Ã˜Â³Ã˜Â§Ã˜Â®Ã˜Âª Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯" }}
        </button>
        <button v-if="isCreating || isEditingProfile" type="button" class="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" @click="cancelForm">Ã˜Â§Ã™â€ Ã˜ÂµÃ˜Â±Ã˜Â§Ã™Â</button>
      </div>
    </section>

    <!-- Active baby dashboard -->
    <template v-if="baby && !isCreating && !isEditingProfile">
      <section class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-rose-500 to-fuchsia-600 p-4 text-white shadow-md dark:from-rose-700 dark:to-fuchsia-800">
        <div class="flex items-center gap-3">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30" aria-hidden="true">
            <AppIcon :name="baby.sex === 'girl' ? 'female' : 'baby'" size="lg" />
          </span>
          <div class="flex flex-col gap-0.5">
            <h2 class="text-lg font-extrabold">{{ baby.name }}</h2>
            <p class="text-xs text-white/90">
              {{ babyAgeLabel(baby) }} Ã‚Â· {{ sexLabel[baby.sex] }} Ã‚Â· Ã˜ÂªÃ™Ë†Ã™â€žÃ˜Â¯ {{ toJalaliLabel(DateOnly.fromIsoString(baby.birthDateIso), "d MMMM yyyy") }}
            </p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/25" @click="beginCreate">
            <AppIcon name="plus" size="xs" aria-hidden="true" /> Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã˜Â¬Ã˜Â¯Ã›Å’Ã˜Â¯
          </button>
          <button type="button" class="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/30" @click="beginEdit(baby)">
            <AppIcon name="pencil" size="xs" aria-hidden="true" /> Ã™Ë†Ã›Å’Ã˜Â±Ã˜Â§Ã›Å’Ã˜Â´
          </button>
          <button type="button" class="rounded-full bg-black/15 p-1.5 transition hover:bg-black/25" aria-label="Ã˜Â­Ã˜Â°Ã™Â Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯" @click="confirmDeleteOpen = true">
            <AppIcon name="x" size="xs" aria-hidden="true" />
          </button>
        </div>
      </section>

      <!-- Sub tabs -->
      <div class="flex gap-1.5 overflow-x-auto rounded-2xl bg-slate-100 p-1.5 ring-1 ring-slate-200/80 [scrollbar-width:none] dark:bg-slate-900 dark:ring-slate-800 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Ã˜Â¨Ã˜Â®Ã˜Â´Ã¢â‚¬Å’Ã™â€¡Ã˜Â§Ã›Å’ Ã™â€¦Ã˜Â±Ã˜Â§Ã™â€šÃ˜Â¨Ã˜Âª Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯">
        <button
          v-for="tab in SUB_TABS"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeSubTab === tab.id"
          class="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition"
          :class="activeSubTab === tab.id ? 'bg-white text-rose-600 shadow-sm ring-1 ring-rose-200/70 dark:bg-slate-800 dark:text-rose-300 dark:ring-rose-500/30' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'"
          @click="activeSubTab = tab.id"
        >
          <AppIcon :name="tab.icon" size="sm" aria-hidden="true" /> {{ tab.label }}
        </button>
      </div>

      <BabyGrowth v-if="activeSubTab === 'growth'" :baby="baby" />
      <BabyMilestones v-else-if="activeSubTab === 'milestones'" :baby="baby" />
      <BabyVaccines v-else :baby="baby" />
    </template>

    <ConfirmDialog
      :model-value="confirmDeleteOpen"
      title="Ã˜Â­Ã˜Â°Ã™Â Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯"
      message="Ã˜Â¨Ã˜Â§ Ã˜ÂªÃ˜Â§Ã›Å’Ã›Å’Ã˜Â¯Ã˜Å’ Ã™Â¾Ã˜Â±Ã™Ë†Ã™ÂÃ˜Â§Ã›Å’Ã™â€ž Ã™â€ Ã™Ë†Ã˜Â²Ã˜Â§Ã˜Â¯ Ã™â€¡Ã™â€¦Ã˜Â±Ã˜Â§Ã™â€¡ Ã˜Â¨Ã˜Â§ Ã™â€¡Ã™â€¦Ã™â€¡ Ã˜Â§Ã™â€ Ã˜Â¯Ã˜Â§Ã˜Â²Ã™â€¡Ã¢â‚¬Å’ÃšÂ¯Ã›Å’Ã˜Â±Ã›Å’Ã¢â‚¬Å’Ã™â€¡Ã˜Â§ Ã™Ë† Ã˜ÂªÃ›Å’ÃšÂ©Ã¢â‚¬Å’Ã™â€¡Ã˜Â§Ã›Å’ Ã™â€¦Ã™â€¡Ã˜Â§Ã˜Â±Ã˜ÂªÃ¢â‚¬Å’Ã™â€¡Ã˜Â§ Ã™Ë† Ã™Ë†Ã˜Â§ÃšÂ©Ã˜Â³Ã™â€ Ã¢â‚¬Å’Ã™â€¡Ã˜Â§Ã›Å’ Ã˜Â§Ã™Ë† Ã˜Â­Ã˜Â°Ã™Â Ã™â€¦Ã›Å’Ã¢â‚¬Å’Ã˜Â´Ã™Ë†Ã˜Â¯."
      confirm-label="Ã˜Â­Ã˜Â°Ã™Â"
      danger
      @update:model-value="confirmDeleteOpen = false"
      @confirm="confirmDeleteBaby"
    />
  </div>
</template>
