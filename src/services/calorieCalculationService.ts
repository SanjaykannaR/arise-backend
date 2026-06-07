import type { OnboardingCalculateInput } from '../types/apiRequests';
import type { CalorieCalculationResult } from '../types/apiResponses';
import {
  adjustCaloriesForGoal,
  calculateBmr,
  calculateTdee,
} from '../utils/calorieFormulas';
import { calculateMacroTargets } from '../utils/macroCalculator';
import { normalizeToMetric } from '../utils/unitConverters';

export function calculateUserTargets(input: OnboardingCalculateInput): CalorieCalculationResult {
  const { weight_kg, height_cm } = normalizeToMetric(input.weight, input.height, input.units);

  const bmr = Math.round(calculateBmr(weight_kg, height_cm, input.age, input.sex));
  const tdee = calculateTdee(bmr, input.activity_level);
  const daily_calorie_target = adjustCaloriesForGoal(tdee, input.goal);
  const macros = calculateMacroTargets(daily_calorie_target);

  return {
    bmr,
    tdee,
    daily_calorie_target,
    ...macros,
    inputs: {
      weight_kg,
      height_cm,
      age: input.age,
      sex: input.sex,
      activity_level: input.activity_level,
      goal: input.goal,
    },
  };
}
