// The course type tabs shown on the /courses page.
export const COURSE_TYPE_IDS = ["all", "ielts", "sat", "general"] as const;
export type CourseTypeId = (typeof COURSE_TYPE_IDS)[number];

/**
 * Maps each filter tab to the exact `course.type` value(s) stored in the
 * database (see server/seed.ts). These must stay in sync with the seeded
 * data, not with the translated tab labels in client/public/locales/*: those
 * labels change per language, while `course.type` never does, so comparing
 * a course against a translated label breaks filtering for any UI language
 * whose translation doesn't happen to match the English string.
 */
const COURSE_TYPE_VALUES: Record<Exclude<CourseTypeId, "all">, readonly string[]> = {
  ielts: ["IELTS"],
  sat: ["SAT"],
  general: ["General English"],
};

export function courseMatchesTypeFilter(courseType: string, typeId: CourseTypeId): boolean {
  if (typeId === "all") {
    return true;
  }
  return COURSE_TYPE_VALUES[typeId].includes(courseType);
}
