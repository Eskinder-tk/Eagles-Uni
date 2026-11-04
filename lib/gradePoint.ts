export const gradePoints = {
  A: 4.0,
  "A-": 3.75,
  "B+": 3.5,
  B: 3.0,
  "B-": 2.75,
  "C+": 2.5,
  C: 2.0,
  "C-": 1.75,
  D: 1.0,
  F: 0.0,
} as const;

export type LetterGrade = keyof typeof gradePoints;

export function getGradePoint(grade: LetterGrade): number {
  return gradePoints[grade];
}