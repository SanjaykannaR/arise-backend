import { describe, it, expect } from 'vitest';
import { calculateUserTargets } from './calorieCalculationService';

describe('calorieCalculationService', () => {
  it('returns full calculation result for a typical user', () => {
    const result = calculateUserTargets({
      weight: 80,
      height: 180,
      age: 30,
      sex: 'male',
      activity_level: 'moderately_active',
      goal: 'lose_fat',
      units: 'metric',
    });

    expect(result.bmr).toBeGreaterThan(1500);
    expect(result.tdee).toBeGreaterThan(result.bmr);
    expect(result.daily_calorie_target).toBe(result.tdee - 500);
    expect(result.protein_target_g).toBeGreaterThan(0);
    expect(result.carb_target_g).toBeGreaterThan(0);
    expect(result.fat_target_g).toBeGreaterThan(0);
    expect(result.inputs.weight_kg).toBe(80);
    expect(result.inputs.height_cm).toBe(180);
  });
});
