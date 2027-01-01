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
    showToast("بارداری ثبت شد؛ ردیاب پریود تا پایان بارداری غیرفعال است.");
    resetForm();
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "ثبت بارداری انجام نشد.";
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
    showToast("تاریخ بارداری به‌روزرسانی شد.");
    isEditing.value = false;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "به‌روزرسانی انجام نشد.";
  } finally {
    isSaving.value = false;
  }
}

async function confirmEndPregnancy(): Promise<void> {
  try {
    await hamgamStore.endActivePregnancy();
    showToast("بارداری به پایان رسید. ردیاب پریود دوباره فعال است.");
  } catch {
    showToast("پایان بارداری ثبت نشد؛ دوباره تلاش کنید.");
  }
}

async function confirmDeletePast(): Promise<void> {
  const id = confirmDeleteId.value;
  if (!id) return;
  try {
    await hamgamStore.deletePregnancy(id);
    showToast("بارداری حذف شد.");
  } catch {
    showToast("حذف انجام نشد؛ دوباره تلاش کنید.");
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
        aria-label="ویرایش تاریخ بارداری"
      >
        <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">ویرایش تاریخ بارداری</h2>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            اولین روز آخرین پریود (LMP)
            <JalaliDatePicker v-model="lmpDate" />
          </label>
          <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            یادداشت (اختیاری)
            <input v-model="lmpNote" type="text" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="مثلاً تاریخ سونوگرافی اول" />
          </label>
        </div>
        <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" :disabled="isSaving" class="rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60" @click="submitEdit">ذخیره تغییرات</button>
          <button type="button" class="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" @click="isEditing = false">انصراف</button>
        </div>
      </section>

      <PregnancyWeeklyTimeline :current-week="pregnancyOverview.progress.weeks" />
    </template>

    <!-- No active pregnancy: start form -->
    <section
      v-else
      class="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
      aria-label="شروع بارداری"
    >
      <div class="flex items-start gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300" aria-hidden="true">
          <AppIcon name="pregnancy" size="lg" />
        </span>
        <div class="flex min-w-0 flex-col gap-1">
          <h2 class="text-base font-extrabold text-slate-900 dark:text-slate-100">بارداری فعالی ثبت نشده است</h2>
          <p class="text-xs leading-6 text-slate-600 dark:text-slate-400">
            با ثبت تاریخ اولین روز آخرین پریود (LMP)، سن بارداری، تاریخ تقریبی زایمان، مراحل رشد جنین و راهنمای روزانه فعال می‌شود. در طول بارداری ثبت پریود غیرفعال می‌ماند.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          اولین روز آخرین پریود (LMP)
          <JalaliDatePicker v-model="lmpDate" />
        </label>
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          یادداشت (اختیاری)
          <input v-model="lmpNote" type="text" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="مثلاً تاریخ سونوگرافی اول" />
        </label>
      </div>
      <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" :disabled="isSaving" class="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 active:scale-[0.99] disabled:opacity-60" @click="submitStart">
          <AppIcon name="plus" size="sm" aria-hidden="true" /> ثبت شروع بارداری
        </button>
        <span class="text-[11px] text-slate-500 dark:text-slate-400">تاریخ زایمان با قاعده ۲۸۰ روزه (قاعده نِگِله) تقریبی است.</span>
      </div>
    </section>

    <!-- History -->
    <section
      v-if="pastPregnancies.length > 0"
      class="flex flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
      aria-label="بارداری‌های قبلی"
    >
      <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">بارداری‌های قبلی</h2>
      <ul class="flex flex-col gap-2">
        <li
          v-for="item in pastPregnancies"
          :key="item.id"
          class="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-800/60"
        >
          <span class="text-slate-700 dark:text-slate-200">
            LMP: {{ item.lmpIso }} · پایان: {{ item.endedAtIso ?? "—" }}
            <span v-if="item.note" class="text-slate-500 dark:text-slate-400"> · {{ item.note }}</span>
          </span>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label="حذف بارداری قبلی" @click="confirmDeleteId = item.id">
            <AppIcon name="x" size="sm" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </section>

    <ConfirmDialog
      :model-value="confirmEndOpen"
      title="پایان بارداری"
      message="با تایید، بارداری فعال به پایان می‌رسد و اطلاعات آن در بخش بارداری‌های قبلی می‌ماند. ردیاب پریود از این پس دوباره فعال است؛ برای ثبت شروع پریود به صفحه همراه بروید."
      confirm-label="پایان بارداری"
      @update:model-value="confirmEndOpen = false"
      @confirm="confirmEndPregnancy"
    />
    <ConfirmDialog
      :model-value="confirmDeleteId !== null"
      title="حذف بارداری"
      message="این رکورد بارداری قبلی برای همیشه حذف می‌شود."
      confirm-label="حذف"
      danger
      @update:model-value="confirmDeleteId = null"
      @confirm="confirmDeletePast"
    />
  </div>
</template>
