/**
 * Shared types for all curricula (Math, Physics, etc.)
 */

export type Topic = {
  id: string;
  label: string;
  gradeLevel: 8 | 9 | 10 | 11;
  prerequisites: string[];
  masteryThreshold: number; // 0–1
};
