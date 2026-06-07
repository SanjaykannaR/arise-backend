import { describe, it, expect } from 'vitest';
import { calculateMacroTargets, sumMacros } from './macroCalculator';

describe('macroCalculator', () => {
  it('calculates macro targets from calorie goal', () => {
    const targets = calculateMacroTargets(2000);
    expect(targets.protein_target_g).toBe(150); // 30% of 2000 / 4
    expect(targets.carb_target_g).toBe(213); // 42.5% of 2000 / 4
    expect(targets.fat_target_g).toBe(61); // 27.5% of 2000 / 9
  });

  it('sums meal macros correctly', () => {
    const totals = sumMacros([
      { calories: 500, protein_g: 30, carb_g: 50, fat_g: 20 },
      { calories: 300, protein_g: 20, carb_g: 30, fat_g: 10 },
    ]);
    expect(totals).toEqual({
      calories: 800,
      protein_g: 50,
      carb_g: 80,
      fat_g: 30,
    });
  });
});
