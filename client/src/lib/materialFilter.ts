// The study-material category list shown on the /materials sidebar.
export const MATERIAL_CATEGORY_IDS = [
  "ieltsReading",
  "ieltsWriting",
  "satMath",
  "satVerbal",
  "grammar",
  "vocabulary",
] as const;
export type MaterialCategoryId = (typeof MATERIAL_CATEGORY_IDS)[number];

/**
 * Maps each sidebar category to the exact `material.type` value stored in
 * the database (see server/seed.ts). These must stay in sync with the
 * seeded data, not with translated sidebar labels: comparing a material
 * against a translated label breaks filtering for any UI language whose
 * translation doesn't happen to match the English string stored in the DB.
 */
const MATERIAL_CATEGORY_VALUES: Record<MaterialCategoryId, string> = {
  ieltsReading: "IELTS Reading",
  ieltsWriting: "IELTS Writing",
  satMath: "SAT Math",
  satVerbal: "SAT Verbal",
  grammar: "Grammar",
  vocabulary: "Vocabulary",
};

export function materialMatchesCategoryFilter(
  materialType: string,
  categoryId: MaterialCategoryId
): boolean {
  return MATERIAL_CATEGORY_VALUES[categoryId] === materialType;
}
