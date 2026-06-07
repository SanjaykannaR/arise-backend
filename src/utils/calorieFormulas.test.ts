import { describe, it, expect } from 'vitest';
import {
  calculateBmr,
  calculateTdee,
  adjustCaloriesForGoal,
  ACTIVITY_MULTIPLIERS,
} from './calorieFormulas';

describe('calorieFormulas', () => {
  it('calculates BMR for male using Mifflin-St Jeor', () => {
    const bmr = calculateBmr(80, 180, 30, 'male');
    expect(bmr).toBe(Math.round(10 * 80 + 6.25 * 180 - 5 * 30 + 5));
  });

  it('calculates BMR for female', () => {
    const bmr = calculateBmr(65, 165, 28, 'female');
    expect(bmr).toBe(Math.round(10 * 65 + 6.25 * 165 - 5 * 28 - 161));
  });

  it('calculates TDEE with activity multiplier', () => {
    const bmr = 1700;
    const tdee = calculateTdee(bmr, 'moderately_active');
    expect(tdee).toBe(Math.round(bmr * ACTIVITY_MULTIPLIERS.moderately_active));
  });

  it('adjusts calories for lose fat goal', () => {
    expect(adjustCaloriesForGoal(2500, 'lose_fat')).toBe(2000);
  });

  it('adjusts calories for build muscle goal', () => {
    expect(adjustCaloriesForGoal(2500, 'build_muscle')).toBe(2775);
  });

  it('maintains TDEE for maintain goal', () => {
    expect(adjustCaloriesForGoal(2500, 'maintain')).toBe(2500);
  });

  it('floors lose fat at 1200 kcal minimum', () => {
    expect(adjustCaloriesForGoal(1400, 'lose_fat')).toBe(1200);
  });
});
