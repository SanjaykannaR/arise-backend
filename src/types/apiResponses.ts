import type {
  ActivityLevel,
  Exercise,
  ExerciseDone,
  Goal,
  JournalEntry,
  Meal,
  Profile,
  Sex,
  Streak,
  StreakEvent,
  StreakMilestone,
  WorkoutLog,
  WorkoutPlan,
} from './database';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface CalorieCalculationResult {
  bmr: number;
  tdee: number;
  daily_calorie_target: number;
  protein_target_g: number;
  carb_target_g: number;
  fat_target_g: number;
  inputs: {
    weight_kg: number;
    height_cm: number;
    age: number;
    sex: Sex;
    activity_level: ActivityLevel;
    goal: Goal;
  };
}

export interface MealEstimationResult {
  meal_name: string;
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
  confidence: 'high' | 'medium' | 'low';
  source: 'gemini' | 'calorieninjas';
}

export interface DailyTotals {
  date: string;
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
  meal_count: number;
  goals: {
    daily_calorie_target: number;
    protein_target_g: number;
    carb_target_g: number;
    fat_target_g: number;
  };
}

export interface StreakCalendarDay {
  date: string;
  active: boolean;
  activity_types: string[];
}

export interface DashboardSummary {
  date: string;
  diet: DailyTotals;
  workout: {
    planned: boolean;
    completed: boolean;
    plan_name: string | null;
    is_rest_day: boolean;
  };
  streak: {
    current: number;
    longest: number;
  };
  journal: {
    has_entry: boolean;
    preview: string | null;
  };
}

export type {
  Profile,
  WorkoutPlan,
  Exercise,
  WorkoutLog,
  Meal,
  JournalEntry,
  Streak,
  StreakEvent,
  StreakMilestone,
  ExerciseDone,
};

export interface WorkoutPlanWithExercises extends WorkoutPlan {
  exercises: Exercise[];
}
