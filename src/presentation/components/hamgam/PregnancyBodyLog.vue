<script setup lang="ts">
import { computed, reactive, ref, shallowRef } from "vue";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { Mood } from "@domain/valueObjects/Mood";
import type { BodyLogRecord } from "@domain/hamgam/HamgamModels";
import { useHamgamStore } from "@application/stores/hamgamStore";
import { useToast } from "@presentation/composables/useToast";
import { useJalali } from "@presentation/composables/useJalali";
import JalaliDatePicker from "@presentation/components/shared/JalaliDatePicker.vue";
import ConfirmDialog from "@presentation/components/shared/ConfirmDialog.vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";

/**
 * PregnancyBodyLog - daily body/mood tracking for pregnancy: mood, common
 * symptoms, weight, sleep and note, with history.
 */
const hamgamStore = useHamgamStore();
const { showToast } = useToast();
const { toJalaliLabel } = useJalali();

interface MoodOption {
  readonly value: Mood;
  readonly label: string;
  readonly icon: string;
}

const MOOD_OPTIONS: readonly MoodOption[] = [
  { value: Mood.Happy, label: "شاد", icon: "mood-happy" },
  { value: Mood.Calm, label: "آرام", icon: "mood-calm" },
  { value: Mood.Sensitive, label: "حساس", icon: "mood-sensitive" },
  { value: Mood.Sad, label: "غمگین", icon: "mood-sad" },
  { value: Mood.Irritated, label: "زودرنج", icon: "mood-irritated" },
  { value: Mood.Anxious, label: "مضطرب", icon: "mood-anxious" },
];

const SYMPTOM_OPTIONS: readonly string[] = [
  "تهوع",
  "استفراغ",
  "خستگی",
  "خواب‌آلودگی",
  "سردرد خفیف",
  "کمردرد",
  "سوزش سر دل",
  "تورم پا",
  "یبوست",
  "تغییر اشتها",
  "بی‌خوابی",
  "حساسیت سینه",
];

// Keep DateOnly outside reactive() so Vue does not unwrap its private timestamp.
const formDate = shallowRef<DateOnly>(DateOnly.today());
const form = reactive({
  mood: Mood.Calm as Mood,
  symptoms: [] as string[],
  weightKg: "",
  sleepHours: "",
  note: "",
});
const editingId = ref<string | null>(null);
const formError = ref<string | null>(null);
const isSaving = ref(false);
const deleteId = ref<string | null>(null);

const logs = computed(() => hamgamStore.bodyLogs);
const fa = (value: number): string => value.toLocaleString("fa-IR");

function moodLabel(value: string): string {
  return MOOD_OPTIONS.find((item) => item.value === value)?.label ?? value;
}
function moodIcon(value: string): string {
  return MOOD_OPTIONS.find((item) => item.value === value)?.icon ?? "mood-calm";
}

function toggleSymptom(symptom: string): void {
  form.symptoms = form.symptoms.includes(symptom) ? form.symptoms.filter((item) => item !== symptom) : [...form.symptoms, symptom];
}

function resetForm(): void {
  formDate.value = DateOnly.today();
  form.mood = Mood.Calm;
  form.symptoms = [];
  form.weightKg = "";
  form.sleepHours = "";
  form.note = "";
  editingId.value = null;
  formError.value = null;
}

function startEdit(log: BodyLogRecord): void {
  editingId.value = log.id;
  formDate.value = DateOnly.fromIsoString(log.dateIso);
  form.mood = (Object.values(Mood) as string[]).includes(log.mood) ? (log.mood as Mood) : Mood.Calm;
  form.symptoms = [...log.symptoms];
  form.weightKg = log.weightKg === null ? "" : String(log.weightKg);
  form.sleepHours = log.sleepHours === null ? "" : String(log.sleepHours);
  form.note = log.note;
  formError.value = null;
}

async function submit(): Promise<void> {
  if (isSaving.value) return;
  isSaving.value = true;
  formError.value = null;
  try {
    await hamgamStore.saveBodyLog(
      {
        dateIso: formDate.value.toIsoString(),
        mood: form.mood,
        symptoms: form.symptoms,
        weightKg: form.weightKg,
        sleepHours: form.sleepHours,
        note: form.note,
      },
      editingId.value ?? undefined,
    );
    showToast(editingId.value ? "یادداشت حال شما به‌روزرسانی شد." : "حال امروز شما ثبت شد.");
    resetForm();
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "ثبت انجام نشد؛ دوباره تلاش کنید.";
  } finally {
    isSaving.value = false;
  }
}

async function confirmDelete(): Promise<void> {
  const id = deleteId.value;
  if (!id) return;
  try {
    await hamgamStore.removeBodyLog(id);
    if (editingId.value === id) resetForm();
    showToast("یادداشت حذف شد.");
  } catch {
    showToast("حذف انجام نشد؛ دوباره تلاش کنید.");
  } finally {
    deleteId.value = null;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <section class="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="ثبت حال و خلق">
      <div class="flex items-center justify-between gap-2">
        <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <AppIcon name="heart" size="md" class="text-rose-500 dark:text-rose-300" aria-hidden="true" />
          {{ editingId ? "ویرایش یادداشت حال" : "حال و خلق امروزت چطور است؟" }}
        </h2>
        <button v-if="editingId" type="button" class="text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400" @click="resetForm">انصراف از ویرایش</button>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-600 dark:text-slate-300">تاریخ</span>
          <JalaliDatePicker v-model="formDate" />
        </div>
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-600 dark:text-slate-300">خلق و حال</span>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="option in MOOD_OPTIONS"
              :key="option.value"
              type="button"
              class="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition"
              :class="form.mood === option.value ? 'bg-rose-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-rose-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'"
              :aria-pressed="form.mood === option.value"
              @click="form.mood = option.value"
            >
              <AppIcon :name="option.icon" size="sm" aria-hidden="true" /> {{ option.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-600 dark:text-slate-300">علائم شایع (چند مورد را می‌توانید انتخاب کنید)</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="symptom in SYMPTOM_OPTIONS"
            :key="symptom"
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-medium transition"
            :class="form.symptoms.includes(symptom) ? 'bg-teal-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-teal-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'"
            :aria-pressed="form.symptoms.includes(symptom)"
            @click="toggleSymptom(symptom)"
          >
            {{ symptom }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          وزن (کیلوگرم، اختیاری)
          <input v-model="form.weightKg" type="number" inputmode="decimal" step="0.1" min="30" max="250" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="مثلاً ۶۲٫۵" />
        </label>
        <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          خواب شبانه (ساعت، اختیاری)
          <input v-model="form.sleepHours" type="number" inputmode="decimal" step="0.5" min="0" max="24" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="مثلاً ۷" />
        </label>
      </div>

      <label class="flex flex-col gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
        یادداشت (اختیاری)
        <textarea v-model="form.note" rows="2" maxlength="500" class="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100" placeholder="هر چیزی که دوست داری ثبت کنی؛ مثلاً حال بعد از پیاده‌روی یا خواب"></textarea>
      </label>

      <p v-if="formError" class="text-xs text-rose-600 dark:text-rose-300">{{ formError }}</p>

      <button type="button" :disabled="isSaving" class="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 active:scale-[0.99] disabled:opacity-60" @click="submit">
        <AppIcon :name="editingId ? 'save' : 'plus'" size="sm" aria-hidden="true" />
        {{ editingId ? "ذخیره تغییرات" : "ثبت حال امروز" }}
      </button>
    </section>

    <!-- History -->
    <section class="flex flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" aria-label="تاریخچه حال و خلق">
      <h2 class="inline-flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <AppIcon name="history" size="md" class="text-teal-500 dark:text-teal-300" aria-hidden="true" />
        تاریخچه حال و خلق
        <span v-if="logs.length > 0" class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">{{ fa(logs.length) }}</span>
      </h2>

      <p v-if="logs.length === 0" class="rounded-xl bg-slate-50 p-4 text-center text-xs leading-6 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
        هنوز یادداشتی ثبت نشده است. ثبت روزانه حال و خلق به تو کمک می‌کند الگوهای بارداری را بهتر بشناسی.
      </p>

      <ul v-else class="flex flex-col gap-2">
        <li v-for="log in logs" :key="log.id" class="flex flex-col gap-1.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <div class="flex items-start justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="font-bold text-slate-700 dark:text-slate-200">{{ toJalaliLabel(DateOnly.fromIsoString(log.dateIso)) }}</span>
              <span v-if="log.mood" class="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-200">
                <AppIcon :name="moodIcon(log.mood)" size="xs" aria-hidden="true" /> {{ moodLabel(log.mood) }}
              </span>
              <span v-if="log.weightKg !== null" class="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">وزن: {{ fa(log.weightKg) }} کیلوگرم</span>
              <span v-if="log.sleepHours !== null" class="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">خواب: {{ fa(log.sleepHours) }} ساعت</span>
            </div>
            <div class="flex shrink-0 gap-1">
              <button type="button" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-teal-600 dark:hover:bg-slate-700" aria-label="ویرایش یادداشت" @click="startEdit(log)">
                <AppIcon name="pencil" size="sm" aria-hidden="true" />
              </button>
              <button type="button" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label="حذف یادداشت" @click="deleteId = log.id">
                <AppIcon name="x" size="sm" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div v-if="log.symptoms.length > 0" class="flex flex-wrap gap-1">
            <span v-for="symptom in log.symptoms" :key="symptom" class="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-200">{{ symptom }}</span>
          </div>
          <p v-if="log.note" class="text-xs leading-6 text-slate-600 dark:text-slate-300">{{ log.note }}</p>
        </li>
      </ul>
    </section>

    <ConfirmDialog
      :model-value="deleteId !== null"
      title="حذف یادداشت"
      message="این یادداشت حال و خلق برای همیشه حذف می‌شود."
      confirm-label="حذف"
      danger
      @update:model-value="deleteId = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
