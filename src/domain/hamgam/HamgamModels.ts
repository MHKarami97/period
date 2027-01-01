export type HamgamRecordKind = "pregnancy" | "bodyLog" | "checkoff" | "baby" | "measurement";

export const HAMGAM_RECORD_KINDS: readonly HamgamRecordKind[] = ["pregnancy", "bodyLog", "checkoff", "baby", "measurement"];

/** A persisted Hamgam record with codec-decoded string values. */
export interface HamgamRecordData {
  readonly id: string;
  readonly profileId: string;
  readonly kind: HamgamRecordKind;
  readonly dateIso: string | null;
  readonly values: Readonly<Record<string, string>>;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
}

export interface HamgamNewRecord {
  readonly kind: HamgamRecordKind;
  readonly dateIso: string | null;
  readonly values: Readonly<Record<string, string>>;
}

export interface PregnancyRecord {
  readonly id: string;
  readonly lmpIso: string;
  readonly dueDateIso: string;
  readonly status: "active" | "finished";
  readonly startedAtIso: string;
  readonly endedAtIso: string | null;
  readonly note: string;
}

export interface BodyLogRecord {
  readonly id: string;
  readonly dateIso: string;
  readonly mood: string;
  readonly symptoms: readonly string[];
  readonly weightKg: number | null;
  readonly sleepHours: number | null;
  readonly note: string;
  readonly createdAtIso: string;
}

export interface CheckoffRecord {
  readonly id: string;
  readonly itemId: string;
  readonly group: "prenatal" | "milestone" | "vaccine";
  readonly babyId: string | null;
  readonly checkedAtIso: string;
}

export interface BabyProfileRecord {
  readonly id: string;
  readonly name: string;
  readonly birthDateIso: string;
  readonly sex: "boy" | "girl" | "unknown";
  readonly birthWeightKg: number | null;
  readonly birthHeightCm: number | null;
  readonly note: string;
  readonly createdAtIso: string;
}

export interface MeasurementRecord {
  readonly id: string;
  readonly babyId: string | null;
  readonly dateIso: string;
  readonly weightKg: number | null;
  readonly heightCm: number | null;
  readonly headCm: number | null;
  readonly note: string;
  readonly createdAtIso: string;
}

export function parseOptionalNumber(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function parseSymptoms(raw: string | undefined): readonly string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function toPregnancyRecord(data: HamgamRecordData): PregnancyRecord {
  const values = data.values;
  return {
    id: data.id,
    lmpIso: values.lmp ?? data.dateIso ?? "",
    dueDateIso: values.dueDate ?? "",
    status: values.status === "finished" ? "finished" : "active",
    startedAtIso: values.startedAtIso ?? data.createdAtIso,
    endedAtIso: values.endedAtIso || null,
    note: values.note ?? "",
  };
}

export function toBodyLogRecord(data: HamgamRecordData): BodyLogRecord {
  const values = data.values;
  return {
    id: data.id,
    dateIso: values.date ?? data.dateIso ?? "",
    mood: values.mood ?? "",
    symptoms: parseSymptoms(values.symptoms),
    weightKg: parseOptionalNumber(values.weightKg),
    sleepHours: parseOptionalNumber(values.sleepHours),
    note: values.note ?? "",
    createdAtIso: data.createdAtIso,
  };
}

export function toCheckoffRecord(data: HamgamRecordData): CheckoffRecord {
  const values = data.values;
  const group = values.group === "milestone" || values.group === "vaccine" ? values.group : "prenatal";
  return {
    id: data.id,
    itemId: values.itemId ?? "",
    group,
    babyId: values.babyId || null,
    checkedAtIso: values.checkedAtIso ?? data.createdAtIso,
  };
}

export function toBabyProfileRecord(data: HamgamRecordData): BabyProfileRecord {
  const values = data.values;
  const sex = values.sex === "boy" || values.sex === "girl" ? values.sex : "unknown";
  return {
    id: data.id,
    name: values.name ?? "",
    birthDateIso: values.birthDate ?? data.dateIso ?? "",
    sex,
    birthWeightKg: parseOptionalNumber(values.birthWeightKg),
    birthHeightCm: parseOptionalNumber(values.birthHeightCm),
    note: values.note ?? "",
    createdAtIso: data.createdAtIso,
  };
}

export function toMeasurementRecord(data: HamgamRecordData): MeasurementRecord {
  const values = data.values;
  return {
    id: data.id,
    babyId: values.babyId || null,
    dateIso: values.date ?? data.dateIso ?? "",
    weightKg: parseOptionalNumber(values.weightKg),
    heightCm: parseOptionalNumber(values.heightCm),
    headCm: parseOptionalNumber(values.headCm),
    note: values.note ?? "",
    createdAtIso: data.createdAtIso,
  };
}

/** Whether the values map belongs to the given kind and has the minimum required fields. */
export function isValidHamgamValues(kind: HamgamRecordKind, values: Readonly<Record<string, string>>): boolean {
  switch (kind) {
    case "pregnancy":
      return Boolean(values.lmp);
    case "bodyLog":
      return Boolean(values.date);
    case "checkoff":
      return Boolean(values.itemId);
    case "baby":
      return Boolean(values.name) && Boolean(values.birthDate);
    case "measurement":
      return Boolean(values.date) && (values.weightKg !== undefined || values.heightCm !== undefined || values.headCm !== undefined);
  }
}

export function inferHamgamKind(raw: string): HamgamRecordKind | null {
  return (HAMGAM_RECORD_KINDS as readonly string[]).includes(raw) ? (raw as HamgamRecordKind) : null;
}
