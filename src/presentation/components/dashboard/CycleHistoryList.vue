<script setup lang="ts">
import { onMounted, shallowRef } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { useCycleStore, CycleDateError } from "@application/stores/cycleStore";
import { useJalali } from "@presentation/composables/useJalali";
import { useToast } from "@presentation/composables/useToast";
import JalaliDatePicker from "@presentation/components/shared/JalaliDatePicker.vue";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";

/**
 * CycleHistoryList - previously recorded cycles (newest first) with
 * inline start/end date editing and deletion.
 */
const cycleStore = useCycleStore();
const { toJalaliLabel } = useJalali();
const { showToast } = useToast();

onMounted(() => {
  void cycleStore.initialize();
});

const editingId = shallowRef<string | null>(null);
const draftStart = shallowRef(DateOnly.today());
const draftEnd = shallowRef<DateOnly | null>(null);
const pendingDeleteId = shallowRef<string | null>(null);
const isDeleteOpen = shallowRef(false);

function startEdit(id: string, start: DateOnly, end: DateOnly | null): void {
  editingId.value = id;
  draftStart.value = start;
  draftEnd.value = end;
}

function toggleEnd(): void {
  draftEnd.value = draftEnd.value ? null : draftStart.value;
}

async function saveEdit(): Promise<void> {
  if (!editingId.value) return;
  try {
    await cycleStore.updateCycleDates(editingId.value, draftStart.value, draftEnd.value);
    editingId.value = null;
    showToast("تاریخ‌ها ذخیره شد", 2000);
  } catch (error) {
    if (error instanceof CycleDateError) {
      showToast(
        error.code === "END_BEFORE_START"
          ? "تاریخ پایان نمی‌تواند قبل از شروع باشد."
          : "این بازه با دوره دیگری همپوشانی دارد.",
        3000,
      );
      return;
    }
    showToast("ذخیره انجام نشد.", 3000);
  }
}

function askDelete(id: string): void {
  pendingDeleteId.value = id;
  isDeleteOpen.value = true;
}

async function confirmDelete(): Promise<void> {
  const id = pendingDeleteId.value;
  if (!id) return;
  try {
    await cycleStore.deleteCycle(id);
    if (editingId.value === id) editingId.value = null;
    showToast("دوره حذف شد", 2000);
  } catch {
    showToast("حذف انجام نشد.", 3000);
  }
}
</script>

<template>
  <section class="rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-labelledby="cycle-history-title">
    <h2 id="cycle-history-title" class="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">تاریخچه دوره‌ها</h2>

    <p v-if="cycleStore.isLoading" class="py-6 text-center text-sm text-slate-500 dark:text-slate-400">در حال بارگذاری…</p>
    <p v-else-if="!cycleStore.hasHistory" class="py-6 text-center text-sm text-slate-500 dark:text-slate-400">هنوز دوره‌ای ثبت نشده است.</p>

    <ul v-else class="flex flex-col gap-2">
      <li
        v-for="cycle in [...cycleStore.sortedCycles].reverse()"
        :key="cycle.id"
        class="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700"
      >
        <template v-if="editingId === cycle.id">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label class="flex flex-col gap-1 text-xs text-slate-500 dark:text-slate-400">
              تاریخ شروع
              <JalaliDatePicker v-model="draftStart" />
            </label>
            <div class="flex flex-col gap-1 text-xs text-slate-500 dark:text-slate-400">
              <span>تاریخ پایان</span>
              <JalaliDatePicker v-if="draftEnd" v-model="draftEnd" />
              <span v-else class="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-500 dark:bg-slate-800">در جریان</span>
              <button type="button" class="self-start text-xs text-teal-600 underline dark:text-teal-400" @click="toggleEnd">
                {{ draftEnd ? "بدون تاریخ پایان (در جریان)" : "ثبت تاریخ پایان" }}
              </button>
            </div>
          </div>
          <div class="mt-3 flex justify-end gap-2">
            <button type="button" class="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700" @click="editingId = null">
              انصراف
            </button>
            <button type="button" class="rounded-lg bg-teal-500/90 px-3 py-2 text-sm font-medium text-white hover:bg-teal-500" @click="saveEdit">ذخیره</button>
          </div>
        </template>

        <template v-else>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-sm text-slate-800 dark:text-slate-100">
              <span class="font-medium">{{ toJalaliLabel(cycle.startDate) }}</span>
              <span class="mx-1 text-slate-400" aria-hidden="true">←</span>
              <span class="font-medium">{{ cycle.endDate ? toJalaliLabel(cycle.endDate) : "در جریان" }}</span>
              <span v-if="cycle.periodLengthInDays" class="mr-2 text-xs text-slate-500 dark:text-slate-400">({{ cycle.periodLengthInDays }} روز)</span>
            </div>
            <div class="flex gap-1">
              <button
                type="button"
                class="rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700"
                @click="startEdit(cycle.id, cycle.startDate, cycle.endDate)"
              >
                ویرایش
              </button>
              <button type="button" class="rounded-lg px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10" @click="askDelete(cycle.id)">
                حذف
              </button>
            </div>
          </div>
        </template>
      </li>
    </ul>

    <ConfirmDialog
      v-model="isDeleteOpen"
      title="حذف دوره"
      message="این دوره برای همیشه حذف می‌شود و پیش‌بینی‌ها دوباره محاسبه می‌شوند. ادامه می‌دهید؟"
      confirm-label="حذف"
      danger
      @confirm="confirmDelete"
    />
  </section>
</template>
