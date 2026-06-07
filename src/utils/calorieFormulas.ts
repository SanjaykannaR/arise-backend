import type { ActivityLevel } from '../types/database';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

/** Mifflin-St Jeor BMR formula (kcal/day). Weight kg, height cm. */
export function calculateBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: 'male' | 'female',
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = sex === 'male' ? base + 5 : base - 161;
  return Math.round(bmr);
}

export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function adjustCaloriesForGoal(tdee: number, goal: 'lose_fat' | 'build_muscle' | 'maintain'): number {
  switch (goal) {
    case 'lose_fat':
      return Math.max(1200, tdee - 500);
    case 'build_muscle':
      return tdee + 275;
    case 'maintain':
      return tdee;
  }
}

export { ACTIVITY_MULTIPLIERS };
