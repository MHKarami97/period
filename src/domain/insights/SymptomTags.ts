export interface SymptomTag {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

/** Predefined tags for the symptom logger; ids are stored, so never rename an existing id. */
export const SYMPTOM_TAGS: readonly SymptomTag[] = [
  { id: "cramps", label: "گرفتگی شکم", icon: "bolt" },
  { id: "headache", label: "سردرد", icon: "headache" },
  { id: "bloating", label: "نفخ", icon: "balloon" },
  { id: "breast-tenderness", label: "حساسیت سینه", icon: "heart" },
  { id: "backache", label: "کمردرد", icon: "bone" },
  { id: "acne", label: "جوش", icon: "dot" },
  { id: "nausea", label: "تهوع", icon: "nausea" },
  { id: "fatigue", label: "خستگی", icon: "bed" },
  { id: "cravings", label: "هوس غذایی", icon: "candy" },
  { id: "insomnia", label: "بی‌خوابی", icon: "moon" },
  { id: "dizziness", label: "سرگیجه", icon: "dizzy" },
  { id: "low-mood", label: "دلتنگی و غم", icon: "cloud" },
];

export function tagLabel(id: string): string {
  return SYMPTOM_TAGS.find((tag) => tag.id === id)?.label ?? id;
}
