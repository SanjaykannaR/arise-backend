import { z } from 'zod';

export const activityLevelSchema = z.enum([
  'sedentary',
  'lightly_active',
  'moderately_active',
  'very_active',
]);

export const goalSchema = z.enum(['lose_fat', 'build_muscle', 'maintain']);
export const sexSchema = z.enum(['male', 'female']);
export const unitPreferenceSchema = z.enum(['metric', 'imperial']);

export const onboardingCalculateSchema = z.object({
  weight: z.number().positive(),
  height: z.number().positive(),
  age: z.number().int().min(13).max(120),
  sex: sexSchema,
  activity_level: activityLevelSchema,
  goal: goalSchema,
  units: unitPreferenceSchema.default('metric'),
});

export const onboardingCompleteSchema = onboardingCalculateSchema.extend({
  name: z.string().min(1).max(100).optional(),
  timezone: z.string().min(1).default('UTC'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  avatar_url: z.string().url().optional().nullable(),
  unit_preference: unitPreferenceSchema.optional(),
  timezone: z.string().min(1).optional(),
  weight_kg: z.number().positive().optional(),
  height_cm: z.number().positive().optional(),
  age: z.number().int().min(13).max(120).optional(),
  sex: sexSchema.optional(),
  activity_level: activityLevelSchema.optional(),
  goal: goalSchema.optional(),
});

export const updateGoalsSchema = z.object({
  daily_calorie_target: z.number().int().positive().optional(),
  protein_target_g: z.number().int().min(0).optional(),
  carb_target_g: z.number().int().min(0).optional(),
  fat_target_g: z.number().int().min(0).optional(),
});

export const upsertWorkoutPlanSchema = z.object({
  plan_name: z.string().min(1).max(100),
  is_rest_day: z.boolean().default(false),
});

export const createExerciseSchema = z.object({
  exercise_name: z.string().min(1).max(200),
  sets: z.number().int().positive().default(3),
  reps: z.number().int().positive().default(10),
  weight_kg: z.number().min(0).optional().nullable(),
  order_index: z.number().int().min(0).optional(),
});

export const updateExerciseSchema = createExerciseSchema.partial();

export const exerciseDoneSchema = z.object({
  exercise_id: z.string().uuid(),
  exercise_name: z.string(),
  sets_completed: z.number().int().min(0),
  reps_completed: z.number().int().min(0),
  weight_kg: z.array(z.number().min(0)),
});

export const completeWorkoutSessionSchema = z.object({
  workout_plan_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  exercises_done: z.array(exerciseDoneSchema),
});

export const createMealSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  meal_name: z.string().min(1).max(300),
  calories: z.number().min(0),
  protein_g: z.number().min(0),
  carb_g: z.number().min(0),
  fat_g: z.number().min(0),
  logged_via: z.enum(['text', 'image']).default('text'),
  image_url: z.string().url().optional().nullable(),
});

export const updateMealSchema = createMealSchema.partial().omit({ date: true });

export const estimateFromImageSchema = z.object({
  image_url: z.string().url(),
});

export const estimateFromTextSchema = z.object({
  description: z.string().min(1).max(1000),
});

export const upsertJournalSchema = z.object({
  content: z.string().max(10000),
});

export type OnboardingCalculateInput = z.infer<typeof onboardingCalculateSchema>;
export type OnboardingCompleteInput = z.infer<typeof onboardingCompleteSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateGoalsInput = z.infer<typeof updateGoalsSchema>;
export type CreateMealInput = z.infer<typeof createMealSchema>;
export type CompleteWorkoutSessionInput = z.infer<typeof completeWorkoutSessionSchema>;
