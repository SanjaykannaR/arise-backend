export interface MacroTargets {
  protein_target_g: number;
  carb_target_g: number;
  fat_target_g: number;
}

/** Default split: P 30%, C 42.5%, F 27.5%. Protein/carbs = 4 kcal/g, fat = 9 kcal/g. */
export function calculateMacroTargets(
  dailyCalories: number,
  proteinPct = 0.3,
  carbPct = 0.425,
  fatPct = 0.275,
): MacroTargets {
  return {
    protein_target_g: Math.round((dailyCalories * proteinPct) / 4),
    carb_target_g: Math.round((dailyCalories * carbPct) / 4),
    fat_target_g: Math.round((dailyCalories * fatPct) / 9),
  };
}

export function sumMacros(meals: { protein_g: number; carb_g: number; fat_g: number; calories: number }[]): {
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
} {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + Number(m.calories),
      protein_g: acc.protein_g + Number(m.protein_g),
      carb_g: acc.carb_g + Number(m.carb_g),
      fat_g: acc.fat_g + Number(m.fat_g),
    }),
    { calories: 0, protein_g: 0, carb_g: 0, fat_g: 0 },
  );
}
