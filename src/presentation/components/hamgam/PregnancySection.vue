<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { useHamgamHome } from "@presentation/composables/useHamgamHome";
import { useToast } from "@presentation/composables/useToast";
import JalaliDatePicker from "@presentation/components/shared/JalaliDatePicker.vue";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import PregnancyOverviewHero from "./PregnancyOverviewHero.vue";

/**
 * PregnancySection - Hamgam's pregnancy tab: setup/edit, overview hero,
 * weekly fetal development, daily guide, and pregnancy history.
 */
const hamgamStore = useHamgamStore();
const { pregnancyOverview, activePregnancy } = useHamgamHome();
const { showToast } = useToast();

const lmpDate = shallowRef<DateOnly>(DateOnly.today());
const lmpNote = ref("");
const isEditing = ref(false);
const formError = ref<string | null>(null);
const isSaving = ref(false);
const confirmEndOpen = ref(false);
const confirmDeleteId = ref<string | null>(null);

const pastPregnancies = computed(() => hamgamStore.finishedPregnancies);

function resetForm(): void {
  lmpDate.value = DateOnly.today();
  lmpNote.value = "";
  formError.value = null;
}

function beginEdit(): void {
  const active = activePregnancy.value;
  if (!active) return;
  lmpDate.value = DateOnly.fromIsoString(active.lmpIso);
  lmpNote.value = active.note;
  isEditing.value = true;
  formError.value = null;
}

async function submitStart(): Promise<void> {
  if (isSaving.value) return;
  isSaving.value = true;
  formError.value = null;
  try {
    await hamgamStore.startPregnancy(lmpDate.value.toIsoString(), lmpNote.value);
    showToast("Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø«Ø¨Øª Ø´Ø¯Ø› Ø±Ø¯ÛŒØ§Ø¨ Ù¾Ø±ÛŒÙˆØ¯ ØªØ§ Ù¾Ø§ÛŒØ§Ù† Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ ØºÛŒØ±ÙØ¹Ø§Ù„ Ø§Ø³Øª.");
    resetForm();
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Ø«Ø¨Øª Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø§Ù†Ø¬Ø§Ù… Ù†Ø´Ø¯.";
  } finally {
    isSaving.value = false;
  }
}

async function submitEdit(): Promise<void> {
  const active = activePregnancy.value;
  if (!active || isSaving.value) return;
  isSaving.value = true;
  formError.value = null;
  try {
    await hamgamStore.updatePregnancy(active.id, { lmpIso: lmpDate.value.toIsoString(), note: lmpNote.value });
    showToast("ØªØ§Ø±ÛŒØ® Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø´Ø¯.");
    isEditing.value = false;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø§Ù†Ø¬Ø§Ù… Ù†Ø´Ø¯.";
  } finally {
    isSaving.value = false;
  }
}

async function confirmEndPregnancy(): Promise<void> {
  try {
    await hamgamStore.endActivePregnancy();
    showToast("Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø¨Ù‡ Ù¾Ø§ÛŒØ§Ù† Ø±Ø³ÛŒØ¯. Ø±Ø¯ÛŒØ§Ø¨ Ù¾Ø±ÛŒÙˆØ¯ Ø¯ÙˆØ¨Ø§Ø±Ù‡ ÙØ¹Ø§Ù„ Ø§Ø³Øª.");
  } catch {
    showToast("Ù¾Ø§ÛŒØ§Ù† Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø«Ø¨Øª Ù†Ø´Ø¯Ø› Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.");
  }
}

async function confirmDeletePast(): Promise<void> {
  const id = confirmDeleteId.value;
  if (!id) return;
  try {
    await hamgamStore.deletePregnancy(id);
    showToast("Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø­Ø°Ù Ø´Ø¯.");
  } catch {
    showToast("Ø­Ø°Ù Ø§Ù†Ø¬Ø§Ù… Ù†Ø´Ø¯Ø› Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.");
  } finally {
    confirmDeleteId.value = null;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Active pregnancy -->
    <template v-if="pregnancyOverview && activePregnancy">
      <PregnancyOverviewHero :overview="pregnancyOverview" :pregnancy="activePregnancy" @edit="beginEdit" @end="confirmEndOpen = true" />

      <section
        v-if="isEditing"
        class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
        aria-label="ÙˆÛŒØ±Ø§ÛŒØ´ ØªØ§Ø±ÛŒØ® Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ"
      >
        <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">ÙˆÛŒØ±Ø§ÛŒØ´ ØªØ§Ø±ÛŒØ® Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ</h2>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            Ø§ÙˆÙ„ÛŒÙ† Ø±ÙˆØ² Ø¢Ø®Ø±ÛŒÙ† Ù¾Ø±ÛŒÙˆØ¯ (LMP)
            <JalaliDatePicker v-model="lmpDate" />
          </label>
          <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            ÛŒØ§Ø¯Ø¯Ø§Ø´Øª (Ø§Ø®ØªÛŒØ§Ø±ÛŒ)
            <input v-model="lmpNote" type="text" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ù…Ø«Ù„Ø§Ù‹ ØªØ§Ø±ÛŒØ® Ø³ÙˆÙ†ÙˆÚ¯Ø±Ø§ÙÛŒ Ø§ÙˆÙ„" />
          </label>
        </div>
        <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" :disabled="isSaving" class="rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60" @click="submitEdit">Ø°Ø®ÛŒØ±Ù‡ ØªØºÛŒÛŒØ±Ø§Øª</button>
          <button type="button" class="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" @click="isEditing = false">Ø§Ù†ØµØ±Ø§Ù</button>
        </div>
      </section>

      <PregnancyWeeklyTimeline :current-week="pregnancyOverview.progress.weeks" />
    </template>

    <!-- No active pregnancy: start form -->
    <section
      v-else
      class="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
      aria-label="Ø´Ø±ÙˆØ¹ Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ"
    >
      <div class="flex items-start gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300" aria-hidden="true">
          <AppIcon name="pregnancy" size="lg" />
        </span>
        <div class="flex min-w-0 flex-col gap-1">
          <h2 class="text-base font-extrabold text-slate-900 dark:text-slate-100">Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ ÙØ¹Ø§Ù„ÛŒ Ø«Ø¨Øª Ù†Ø´Ø¯Ù‡ Ø§Ø³Øª</h2>
          <p class="text-xs leading-6 text-slate-600 dark:text-slate-400">
            Ø¨Ø§ Ø«Ø¨Øª ØªØ§Ø±ÛŒØ® Ø§ÙˆÙ„ÛŒÙ† Ø±ÙˆØ² Ø¢Ø®Ø±ÛŒÙ† Ù¾Ø±ÛŒÙˆØ¯ (LMP)ØŒ Ø³Ù† Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒØŒ ØªØ§Ø±ÛŒØ® ØªÙ‚Ø±ÛŒØ¨ÛŒ Ø²Ø§ÛŒÙ…Ø§Ù†ØŒ Ù…Ø±Ø§Ø­Ù„ Ø±Ø´Ø¯ Ø¬Ù†ÛŒÙ† Ùˆ Ø±Ø§Ù‡Ù†Ù…Ø§ÛŒ Ø±ÙˆØ²Ø§Ù†Ù‡ ÙØ¹Ø§Ù„ Ù…ÛŒâ€ŒØ´ÙˆØ¯. Ø¯Ø± Ø·ÙˆÙ„ Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ø«Ø¨Øª Ù¾Ø±ÛŒÙˆØ¯ ØºÛŒØ±ÙØ¹Ø§Ù„ Ù…ÛŒâ€ŒÙ…Ø§Ù†Ø¯.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          Ø§ÙˆÙ„ÛŒÙ† Ø±ÙˆØ² Ø¢Ø®Ø±ÛŒÙ† Ù¾Ø±ÛŒÙˆØ¯ (LMP)
          <JalaliDatePicker v-model="lmpDate" />
        </label>
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          ÛŒØ§Ø¯Ø¯Ø§Ø´Øª (Ø§Ø®ØªÛŒØ§Ø±ÛŒ)
          <input v-model="lmpNote" type="text" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="Ù…Ø«Ù„Ø§Ù‹ ØªØ§Ø±ÛŒØ® Ø³ÙˆÙ†ÙˆÚ¯Ø±Ø§ÙÛŒ Ø§ÙˆÙ„" />
        </label>
      </div>
      <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" :disabled="isSaving" class="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 active:scale-[0.99] disabled:opacity-60" @click="submitStart">
          <AppIcon name="plus" size="sm" aria-hidden="true" /> Ø«Ø¨Øª Ø´Ø±ÙˆØ¹ Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ
        </button>
        <span class="text-[11px] text-slate-500 dark:text-slate-400">ØªØ§Ø±ÛŒØ® Ø²Ø§ÛŒÙ…Ø§Ù† Ø¨Ø§ Ù‚Ø§Ø¹Ø¯Ù‡ Û²Û¸Û° Ø±ÙˆØ²Ù‡ (Ù‚Ø§Ø¹Ø¯Ù‡ Ù†ÙÚ¯ÙÙ„Ù‡) ØªÙ‚Ø±ÛŒØ¨ÛŒ Ø§Ø³Øª.</span>
      </div>
    </section>

    <!-- History -->
    <section
      v-if="pastPregnancies.length > 0"
      class="flex flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
      aria-label="Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒâ€ŒÙ‡Ø§ÛŒ Ù‚Ø¨Ù„ÛŒ"
    >
      <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒâ€ŒÙ‡Ø§ÛŒ Ù‚Ø¨Ù„ÛŒ</h2>
      <ul class="flex flex-col gap-2">
        <li
          v-for="item in pastPregnancies"
          :key="item.id"
          class="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-800/60"
        >
          <span class="text-slate-700 dark:text-slate-200">
            LMP: {{ item.lmpIso }} Â· Ù¾Ø§ÛŒØ§Ù†: {{ item.endedAtIso ?? "â€”" }}
            <span v-if="item.note" class="text-slate-500 dark:text-slate-400"> Â· {{ item.note }}</span>
          </span>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label="Ø­Ø°Ù Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ù‚Ø¨Ù„ÛŒ" @click="confirmDeleteId = item.id">
            <AppIcon name="x" size="sm" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </section>

    <ConfirmDialog
      :model-value="confirmEndOpen"
      title="Ù¾Ø§ÛŒØ§Ù† Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ"
      message="Ø¨Ø§ ØªØ§ÛŒÛŒØ¯ØŒ Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ ÙØ¹Ø§Ù„ Ø¨Ù‡ Ù¾Ø§ÛŒØ§Ù† Ù…ÛŒâ€ŒØ±Ø³Ø¯ Ùˆ Ø§Ø·Ù„Ø§Ø¹Ø§Øª Ø¢Ù† Ø¯Ø± Ø¨Ø®Ø´ Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒâ€ŒÙ‡Ø§ÛŒ Ù‚Ø¨Ù„ÛŒ Ù…ÛŒâ€ŒÙ…Ø§Ù†Ø¯. Ø±Ø¯ÛŒØ§Ø¨ Ù¾Ø±ÛŒÙˆØ¯ Ø§Ø² Ø§ÛŒÙ† Ù¾Ø³ Ø¯ÙˆØ¨Ø§Ø±Ù‡ ÙØ¹Ø§Ù„ Ø§Ø³ØªØ› Ø¨Ø±Ø§ÛŒ Ø«Ø¨Øª Ø´Ø±ÙˆØ¹ Ù¾Ø±ÛŒÙˆØ¯ Ø¨Ù‡ ØµÙØ­Ù‡ Ù‡Ù…Ø±Ø§Ù‡ Ø¨Ø±ÙˆÛŒØ¯."
      confirm-label="Ù¾Ø§ÛŒØ§Ù† Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ"
      @update:model-value="confirmEndOpen = false"
      @confirm="confirmEndPregnancy"
    />
    <ConfirmDialog
      :model-value="confirmDeleteId !== null"
      title="Ø­Ø°Ù Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ"
      message="Ø§ÛŒÙ† Ø±Ú©ÙˆØ±Ø¯ Ø¨Ø§Ø±Ø¯Ø§Ø±ÛŒ Ù‚Ø¨Ù„ÛŒ Ø¨Ø±Ø§ÛŒ Ù‡Ù…ÛŒØ´Ù‡ Ø­Ø°Ù Ù…ÛŒâ€ŒØ´ÙˆØ¯."
      confirm-label="Ø­Ø°Ù"
      danger
      @update:model-value="confirmDeleteId = null"
      @confirm="confirmDeletePast"
    />
  </div>
</template>
