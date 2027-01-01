import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";
import {
  toBabyProfileRecord,
  toBodyLogRecord,
  toCheckoffRecord,
  toMeasurementRecord,
  toPregnancyRecord,
  type BabyProfileRecord,
  type BodyLogRecord,
  type CheckoffRecord,
  type HamgamNewRecord,
  type HamgamRecordData,
  type MeasurementRecord,
  type PregnancyRecord,
} from "@domain/hamgam/HamgamModels";
import { DateOnly } from "@domain/valueObjects/DateOnly";
import { DEFAULT_PROFILE_ID } from "@infrastructure/database/AppDatabase";
import { DexieHamgamRepository } from "@infrastructure/repositories/DexieHamgamRepository";
import { useHamdelStore } from "./hamdelStore";
import { useProfileStore } from "./profileStore";

const repository = new DexieHamgamRepository();
const DEFAULT_PREGNANCY_DAYS = 280;
const BODY_WEIGHT_MIN = 30;
const BODY_WEIGHT_MAX = 250;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDateOrThrow(value: string): void {
  if (!ISO_DATE_PATTERN.test(value)) {
    throw new Error("تاریخ واردشده نامعتبر است.");
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error("تاریخ واردشده نامعتبر است.");
  }
  if (DateOnly.fromIsoString(value).isAfter(DateOnly.today())) {
    throw new Error("تاریخ آینده مجاز نیست.");
  }
}

/** Accepts an empty string or a finite number within [min, max]. */
function normalizeMetric(raw: string, label: string, min: number, max: number): string {
  const text = raw.trim();
  if (text === "") return "";
  const value = Number(text);
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`مقدار «${label}» باید بین ${min.toLocaleString("fa-IR")} و ${max.toLocaleString("fa-IR")} باشد.`);
  }
  return String(value);
}

function isUsableStoredLmp(lmpIso: string): boolean {
  if (!ISO_DATE_PATTERN.test(lmpIso)) return false;
  try {
    return !DateOnly.fromIsoString(lmpIso).isAfter(DateOnly.today());
  } catch {
    return false;
  }
}

function buildMeasurementValues(input: { babyId: string | null; dateIso: string; weightKg: string; heightCm: string; headCm: string; note: string }): Record<string, string> {
  const weightKg = normalizeMetric(input.weightKg, "وزن", 0.5, 60);
  const heightCm = normalizeMetric(input.heightCm, "قد", 20, 150);
  const headCm = normalizeMetric(input.headCm, "دور سر", 15, 70);
  if (!weightKg && !heightCm && !headCm) {
    throw new Error("حداقل یکی از اندازه‌ها (وزن، قد یا دور سر) را وارد کنید.");
  }
  return {
    babyId: input.babyId ?? "",
    date: input.dateIso,
    weightKg,
    heightCm,
    headCm,
    note: input.note.trim().slice(0, 500),
  };
}

/**
 * hamgamStore - Application Service for "Hamgam" (pregnancy & newborn care),
 * scoped to the active profile like hamdelStore. All personal values live in
 * codec-encoded payloads; records are immutable objects held in shallowRef.
 */
export const useHamgamStore = defineStore("hamgam", () => {
  const records = shallowRef<readonly HamgamRecordData[]>([]);
  const loadedProfileId = ref<string | null>(null);
  const isLoading = ref(false);
  let migrationCheckedForProfile: string | null = null;

  function activeProfileId(): string {
    return useProfileStore().activeProfileId ?? DEFAULT_PROFILE_ID;
  }

  const pregnancyRecords = computed<readonly PregnancyRecord[]>(() =>
    records.value
      .filter((record) => record.kind === "pregnancy")
      .map(toPregnancyRecord)
      .sort((a, b) => (a.startedAtIso < b.startedAtIso ? 1 : a.startedAtIso > b.startedAtIso ? -1 : 0)),
  );

  const activePregnancy = computed<PregnancyRecord | null>(() => {
    const active = pregnancyRecords.value.find((item) => item.status === "active");
    return active && isUsableStoredLmp(active.lmpIso) ? active : null;
  });

  const hasActivePregnancy = computed<boolean>(() => activePregnancy.value !== null);
  const finishedPregnancies = computed<readonly PregnancyRecord[]>(() => pregnancyRecords.value.filter((item) => item.status === "finished"));

  const bodyLogs = computed<readonly BodyLogRecord[]>(() =>
    records.value
      .filter((record) => record.kind === "bodyLog")
      .map(toBodyLogRecord)
      .sort((a, b) => (a.dateIso === b.dateIso ? (a.createdAtIso < b.createdAtIso ? 1 : -1) : a.dateIso < b.dateIso ? 1 : -1)),
  );

  const checkoffs = computed<readonly CheckoffRecord[]>(() => records.value.filter((record) => record.kind === "checkoff").map(toCheckoffRecord));

  const babies = computed<readonly BabyProfileRecord[]>(() =>
    records.value
      .filter((record) => record.kind === "baby")
      .map(toBabyProfileRecord)
      .sort((a, b) => (a.birthDateIso < b.birthDateIso ? 1 : a.birthDateIso > b.birthDateIso ? -1 : 0)),
  );

  const activeBaby = computed<BabyProfileRecord | null>(() => babies.value[0] ?? null);

  const measurements = computed<readonly MeasurementRecord[]>(() =>
    records.value
      .filter((record) => record.kind === "measurement")
      .map(toMeasurementRecord)
      .sort((a, b) => (a.dateIso < b.dateIso ? -1 : a.dateIso > b.dateIso ? 1 : 0)),
  );

  function measurementsForBaby(babyId: string | null): readonly MeasurementRecord[] {
    return measurements.value.filter((item) => item.babyId === babyId);
  }

  function isChecked(itemId: string, group: CheckoffRecord["group"], babyId: string | null = null): boolean {
    return checkoffs.value.some((item) => item.itemId === itemId && item.group === group && (item.babyId ?? null) === (babyId ?? null));
  }

  async function load(): Promise<void> {
    const profileId = activeProfileId();
    isLoading.value = true;
    try {
      records.value = await repository.listByProfile(profileId);
      loadedProfileId.value = profileId;
      if (migrationCheckedForProfile !== profileId) {
        migrationCheckedForProfile = profileId;
        const migrated = await migrateLegacyHamdelPregnancy(profileId);
        if (migrated) {
          records.value = await repository.listByProfile(profileId);
        }
      }
    } finally {
      isLoading.value = false;
    }
  }

  /** Drops decrypted data from memory (called when the app locks). */
  function clear(): void {
    records.value = [];
    loadedProfileId.value = null;
    migrationCheckedForProfile = null;
  }

  async function ensureLoaded(): Promise<void> {
    if (loadedProfileId.value !== activeProfileId()) {
      await load();
    }
  }

  async function migrateLegacyHamdelPregnancy(profileId: string): Promise<boolean> {
    if (records.value.some((record) => record.kind === "pregnancy")) return false;
    const hamdelStore = useHamdelStore();
    await hamdelStore.ensureLoaded();
    const legacy = hamdelStore
      .entriesOf("pregnancy")
      .find((entry) => entry.valueOf("status") === "active" && entry.valueOf("kind") === "pregnant" && entry.valueOf("lmp"));
    if (!legacy) return false;
    const lmpIso = legacy.valueOf("lmp");
    if (!isUsableStoredLmp(lmpIso)) return false;
    const dueDate = DateOnly.fromIsoString(lmpIso).addDays(DEFAULT_PREGNANCY_DAYS).toIsoString();
    await repository.save(profileId, {
      kind: "pregnancy",
      dateIso: lmpIso,
      values: { lmp: lmpIso, dueDate, status: "active", startedAtIso: legacy.createdAtIso },
    });
    return true;
  }

  function appendRecord(record: HamgamRecordData): void {
    records.value = [...records.value, record];
  }

  function replaceRecord(record: HamgamRecordData): void {
    records.value = records.value.map((item) => (item.id === record.id ? record : item));
  }

  function removeRecord(id: string): void {
    records.value = records.value.filter((item) => item.id !== id);
  }

  async function saveRecord(input: HamgamNewRecord, existingId?: string): Promise<HamgamRecordData> {
    const profileId = activeProfileId();
    const saved = await repository.save(profileId, input, existingId);
    if (existingId) replaceRecord(saved);
    else appendRecord(saved);
    return saved;
  }

  // ----- Pregnancy -----
  async function startPregnancy(lmpIso: string, note = ""): Promise<PregnancyRecord> {
    isValidIsoDateOrThrow(lmpIso);
    const existingActive = activePregnancy.value;
    if (existingActive) {
      await endPregnancy(existingActive.id);
    }
    const dueDate = DateOnly.fromIsoString(lmpIso).addDays(DEFAULT_PREGNANCY_DAYS).toIsoString();
    const saved = await saveRecord({
      kind: "pregnancy",
      dateIso: lmpIso,
      values: { lmp: lmpIso, dueDate, status: "active", startedAtIso: new Date().toISOString(), note: note.trim().slice(0, 500) },
    });
    return toPregnancyRecord(saved);
  }

  async function updatePregnancy(id: string, input: { lmpIso?: string; note?: string }): Promise<void> {
    const current = records.value.find((item) => item.id === id && item.kind === "pregnancy");
    if (!current) return;
    const currentData = toPregnancyRecord(current);
    const lmpIso = input.lmpIso ?? currentData.lmpIso;
    isValidIsoDateOrThrow(lmpIso);
    const dueDate = DateOnly.fromIsoString(lmpIso).addDays(DEFAULT_PREGNANCY_DAYS).toIsoString();
    await saveRecord(
      {
        kind: "pregnancy",
        dateIso: lmpIso,
        values: { ...current.values, lmp: lmpIso, dueDate, note: (input.note ?? currentData.note).trim().slice(0, 500) },
      },
      id,
    );
  }

  async function endPregnancy(id: string): Promise<void> {
    const current = records.value.find((item) => item.id === id && item.kind === "pregnancy");
    if (!current) return;
    await saveRecord(
      {
        kind: "pregnancy",
        dateIso: current.dateIso,
        values: { ...current.values, status: "finished", endedAtIso: DateOnly.today().toIsoString() },
      },
      id,
    );
  }

  /**
   * Marks the active Hamgam pregnancy (and any legacy Hamdel pregnancy entry)
   * as finished. The caller then starts a new period; cycleStore.startPeriod
   * stays locked only while an active pregnancy exists.
   */
  async function endActivePregnancy(): Promise<boolean> {
    const active = activePregnancy.value;
    if (!active) return false;
    await endPregnancy(active.id);
    const hamdelStore = useHamdelStore();
    const legacy = hamdelStore.entriesOf("pregnancy").filter((entry) => entry.valueOf("status") === "active" && entry.valueOf("kind") === "pregnant");
    for (const entry of legacy) {
      await hamdelStore.update(entry.id, { ...entry.values, status: "finished" });
    }
    return true;
  }

  async function deletePregnancy(id: string): Promise<void> {
    await repository.delete(id);
    removeRecord(id);
  }

  // ----- Body & mood logs -----
  async function saveBodyLog(input: { dateIso: string; mood: string; symptoms: readonly string[]; weightKg: string; sleepHours: string; note: string }, existingId?: string): Promise<void> {
    isValidIsoDateOrThrow(input.dateIso);
    const weightKg = normalizeMetric(input.weightKg, "وزن", BODY_WEIGHT_MIN, BODY_WEIGHT_MAX);
    const sleepHours = normalizeMetric(input.sleepHours, "خواب", 0, 24);
    await saveRecord(
      {
        kind: "bodyLog",
        dateIso: input.dateIso,
        values: {
          date: input.dateIso,
          mood: input.mood,
          symptoms: input.symptoms.join(","),
          weightKg,
          sleepHours,
          note: input.note.trim().slice(0, 500),
        },
      },
      existingId,
    );
  }

  async function removeBodyLog(id: string): Promise<void> {
    await repository.delete(id);
    removeRecord(id);
  }

  // ----- Checkoffs -----
  async function setCheckoff(itemId: string, group: CheckoffRecord["group"], done: boolean, babyId: string | null = null): Promise<void> {
    if (!itemId) return;
    const existing = records.value.find(
      (record) =>
        record.kind === "checkoff" &&
        (record.values.itemId ?? "") === itemId &&
        (record.values.group ?? "prenatal") === group &&
        (record.values.babyId || null) === (babyId ?? null),
    );
    if (done) {
      if (existing) return;
      await saveRecord({
        kind: "checkoff",
        dateIso: null,
        values: { itemId, group, babyId: babyId ?? "", checkedAtIso: new Date().toISOString() },
      });
    } else if (existing) {
      await repository.delete(existing.id);
      removeRecord(existing.id);
    }
  }

  // ----- Baby -----
  async function saveBaby(
    input: { name: string; birthDateIso: string; sex: "boy" | "girl" | "unknown"; birthWeightKg: string; birthHeightCm: string; note: string },
    existingId?: string,
  ): Promise<BabyProfileRecord> {
    const name = input.name.trim();
    if (!name) throw new Error("نام نوزاد را وارد کنید.");
    if (name.length > 60) throw new Error("نام نوزاد حداکثر ۶۰ نویسه می‌تواند باشد.");
    isValidIsoDateOrThrow(input.birthDateIso);
    const birthWeightKg = normalizeMetric(input.birthWeightKg, "وزن تولد", 0.5, 8);
    const birthHeightCm = normalizeMetric(input.birthHeightCm, "قد تولد", 25, 70);
    const saved = await saveRecord(
      {
        kind: "baby",
        dateIso: input.birthDateIso,
        values: {
          name,
          birthDate: input.birthDateIso,
          sex: input.sex,
          birthWeightKg,
          birthHeightCm,
          note: input.note.trim().slice(0, 500),
        },
      },
      existingId,
    );
    return toBabyProfileRecord(saved);
  }

  async function deleteBaby(id: string): Promise<void> {
    const related = records.value.filter((record) => (record.kind === "measurement" || record.kind === "checkoff") && record.values.babyId === id);
    for (const record of related) {
      await repository.delete(record.id);
      removeRecord(record.id);
    }
    await repository.delete(id);
    removeRecord(id);
  }

  // ----- Measurements -----
  async function saveMeasurement(
    input: { babyId: string | null; dateIso: string; weightKg: string; heightCm: string; headCm: string; note: string },
    existingId?: string,
  ): Promise<void> {
    isValidIsoDateOrThrow(input.dateIso);
    await saveRecord({ kind: "measurement", dateIso: input.dateIso, values: buildMeasurementValues(input) }, existingId);
  }

  async function removeMeasurement(id: string): Promise<void> {
    await repository.delete(id);
    removeRecord(id);
  }

  return {
    records,
    isLoading,
    activePregnancy,
    hasActivePregnancy,
    pregnancyRecords,
    finishedPregnancies,
    bodyLogs,
    checkoffs,
    babies,
    activeBaby,
    measurements,
    measurementsForBaby,
    isChecked,
    load,
    clear,
    ensureLoaded,
    startPregnancy,
    updatePregnancy,
    endPregnancy,
    endActivePregnancy,
    deletePregnancy,
    saveBodyLog,
    removeBodyLog,
    setCheckoff,
    saveBaby,
    deleteBaby,
    saveMeasurement,
    removeMeasurement,
  };
});


export type { BodyLogRecord };

