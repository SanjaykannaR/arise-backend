export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active';

export type Goal = 'lose_fat' | 'build_muscle' | 'maintain';
export type Sex = 'male' | 'female';
export type UnitPreference = 'metric' | 'imperial';
export type LoggedVia = 'text' | 'image';
export type ActivityType = 'meal' | 'workout' | 'journal';

export interface ExerciseDone {
  exercise_id: string;
  exercise_name: string;
  sets_completed: number;
  reps_completed: number;
  weight_kg: number[];
}

export interface StreakMilestone {
  days: number;
  earned_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          name: string | null;
          avatar_url: string | null;
          weight_kg: number;
          height_cm: number;
          age: number;
          sex: Sex;
          activity_level: ActivityLevel;
          goal: Goal;
          unit_preference: UnitPreference;
          timezone: string;
          daily_calorie_target: number;
          protein_target_g: number;
          carb_target_g: number;
          fat_target_g: number;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          name?: string | null;
          avatar_url?: string | null;
          weight_kg: number;
          height_cm: number;
          age: number;
          sex: Sex;
          activity_level: ActivityLevel;
          goal: Goal;
          unit_preference?: UnitPreference;
          timezone?: string;
          daily_calorie_target: number;
          protein_target_g: number;
          carb_target_g: number;
          fat_target_g: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      workout_plans: {
        Row: {
          id: string;
          user_id: string;
          day_of_week: number;
          plan_name: string;
          is_rest_day: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          day_of_week: number;
          plan_name: string;
          is_rest_day?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workout_plans']['Insert']>;
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          workout_plan_id: string;
          exercise_name: string;
          sets: number;
          reps: number;
          weight_kg: number | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_plan_id: string;
          exercise_name: string;
          sets?: number;
          reps?: number;
          weight_kg?: number | null;
          order_index?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exercises']['Insert']>;
        Relationships: [];
      };
      workout_logs: {
        Row: {
          id: string;
          user_id: string;
          workout_plan_id: string | null;
          date: string;
          completed: boolean;
          exercises_done: ExerciseDone[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_plan_id?: string | null;
          date: string;
          completed?: boolean;
          exercises_done?: ExerciseDone[];
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workout_logs']['Insert']>;
        Relationships: [];
      };
      meals: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          meal_name: string;
          calories: number;
          protein_g: number;
          carb_g: number;
          fat_g: number;
          logged_via: LoggedVia;
          image_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          meal_name: string;
          calories: number;
          protein_g: number;
          carb_g: number;
          fat_g: number;
          logged_via: LoggedVia;
          image_url?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['meals']['Insert']>;
        Relationships: [];
      };
      journal_entries: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['journal_entries']['Insert']>;
        Relationships: [];
      };
      streaks: {
        Row: {
          id: string;
          user_id: string;
          current_streak: number;
          longest_streak: number;
          last_active_date: string | null;
          milestones: StreakMilestone[];
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          current_streak?: number;
          longest_streak?: number;
          last_active_date?: string | null;
          milestones?: StreakMilestone[];
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['streaks']['Insert']>;
        Relationships: [];
      };
      streak_events: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          activity_types: ActivityType[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          activity_types?: ActivityType[];
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['streak_events']['Insert']>;
        Relationships: [];
      };
      meal_estimation_usage: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          count: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          count?: number;
        };
        Update: Partial<Database['public']['Tables']['meal_estimation_usage']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type WorkoutPlan = Database['public']['Tables']['workout_plans']['Row'];
export type Exercise = Database['public']['Tables']['exercises']['Row'];
export type WorkoutLog = Database['public']['Tables']['workout_logs']['Row'];
export type Meal = Database['public']['Tables']['meals']['Row'];
export type JournalEntry = Database['public']['Tables']['journal_entries']['Row'];
export type Streak = Database['public']['Tables']['streaks']['Row'];
export type StreakEvent = Database['public']['Tables']['streak_events']['Row'];
