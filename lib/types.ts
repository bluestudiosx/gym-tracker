// ─── Core Data Types ─────────────────────────────────────────────────────────

export type WorkoutType = 'gym' | 'running' | 'swimming' | 'cycling';

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  unit: "kg" | "lbs";
  completed: boolean;
  isWarmup?: boolean;
  isDropSet?: boolean;
  setNote?: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  sets: WorkoutSet[];
  notes?: string;
  personalRecord?: number;
  supersetGroupId?: string; // Group exercises into supersets
}

export interface Workout {
  id: string;
  name: string;
  date: string; // ISO date string
  durationSeconds: number;
  exercises: Exercise[];
  notes: string;
  photoUris: string[];
  totalVolumeKg: number;
  type: WorkoutType;
  rating?: number; // 1-5 stars
  // Running fields
  distance?: number; // km
  avgPace?: number; // min/km
  avgHeartRate?: number;
  paceZone?: 'easy' | 'tempo' | 'threshold' | 'interval' | 'sprint';
  splits?: number[]; // per-km split times in seconds
  elevationGain?: number; // meters
  // Swimming fields
  laps?: number;
  poolLength?: number; // meters (25 or 50)
  strokeType?: 'freestyle' | 'backstroke' | 'breaststroke' | 'butterfly' | 'medley';
  swimDistance?: number; // meters
  avgPacePer100m?: number; // seconds per 100m
  // Cycling fields
  cyclingDistance?: number; // km
  avgSpeed?: number; // km/h
  maxSpeed?: number; // km/h
  cyclingElevation?: number; // meters
  cadence?: number; // rpm
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weight: number; // kg
  height?: number; // cm (for BMI)
  bodyFat?: number; // %
  chest?: number; // cm
  arms?: number; // cm
  waist?: number; // cm
  legs?: number; // cm
  notes?: string;
}

export interface PersonalRecord {
  id: string;
  exerciseName: string;
  workoutType: WorkoutType;
  value: number;
  unit: 'kg' | 'km/h' | 'min/km' | 'sec/100m' | 'laps';
  date: string;
  workoutId: string;
}

export interface Medal {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji
  category: "consistency" | "volume" | "frequency" | "swimming" | "cycling";
  tier: "bronze" | "silver" | "gold" | "platinum";
  criteria: MedalCriteria;
  earnedDate?: string; // ISO date string if earned
}

export interface MedalCriteria {
  type: "streak" | "total_workouts" | "weekly_workouts" | "total_volume" | "exercises_logged" | "total_distance" | "total_laps" | "total_rides";
  target: number;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  type: WorkoutType;
  exercises: { name: string; muscleGroup: string; setCount: number }[];
  createdDate: string;
}

export interface AppStats {
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  totalVolumeKg: number;
  workoutsThisWeek: number;
  lastWorkoutDate?: string;
  totalSwimDistance?: number; // meters
  totalCyclingDistance?: number; // km
  totalRunDistance?: number; // km
}

// ─── Health Tracking Types ───────────────────────────────────────────────────

export interface WaterIntake {
  id: string;
  date: string; // YYYY-MM-DD
  glasses: number; // number of glasses (250ml each)
  target: number; // daily target
}

export interface SleepEntry {
  id: string;
  date: string; // YYYY-MM-DD
  hours: number;
  quality?: 'poor' | 'fair' | 'good' | 'excellent';
  notes?: string;
}

export interface WeightGoal {
  targetWeight: number; // kg
  startWeight: number; // kg
  startDate: string;
  targetDate?: string;
}

// ─── Notification Types ──────────────────────────────────────────────────────

export interface NotificationSettings {
  workoutReminders: boolean;
  reminderDays: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  reminderTime: string; // HH:mm
  streakAlerts: boolean;
  medalAlerts: boolean;
  prAlerts: boolean;
  weeklySummary: boolean;
  restDayReminders: boolean;
}

// ─── Social Types ────────────────────────────────────────────────────────────

export interface Challenge {
  id: string;
  name: string;
  description: string;
  type: 'volume' | 'distance' | 'workouts' | 'streak';
  target: number;
  startDate: string;
  endDate: string;
  participants: number;
  myProgress?: number;
}

// ─── Report Types ────────────────────────────────────────────────────────────

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  workoutsCompleted: number;
  totalVolume: number;
  totalDistance: number;
  totalSwimDistance: number;
  totalCyclingDistance: number;
  prsHit: number;
  currentStreak: number;
  caloriesBurned: number;
}

// ─── Exercise Tutorial ───────────────────────────────────────────────────────

export interface ExerciseTutorial {
  exerciseName: string;
  muscleGroup: string;
  description: string;
  formTips: string[];
  commonMistakes: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

// ─── Rest Day ────────────────────────────────────────────────────────────────

export interface RestDay {
  id: string;
  date: string; // YYYY-MM-DD
  reason?: string; // "Active recovery", "Feeling sore", etc.
}

// ─── Common Exercise Templates ────────────────────────────────────────────────

export const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Legs",
  "Glutes",
  "Core",
  "Cardio",
  "Full Body",
] as const;

export const STROKE_TYPES = [
  "freestyle",
  "backstroke",
  "breaststroke",
  "butterfly",
  "medley",
] as const;

export const PACE_ZONES = [
  { id: "easy", label: "Easy", color: "#22C55E" },
  { id: "tempo", label: "Tempo", color: "#F59E0B" },
  { id: "threshold", label: "Threshold", color: "#EF4444" },
  { id: "interval", label: "Interval", color: "#8B5CF6" },
  { id: "sprint", label: "Sprint", color: "#EC4899" },
] as const;

export const EXERCISE_TEMPLATES: { name: string; muscleGroup: string }[] = [
  { name: "Bench Press", muscleGroup: "Chest" },
  { name: "Incline Dumbbell Press", muscleGroup: "Chest" },
  { name: "Push-ups", muscleGroup: "Chest" },
  { name: "Cable Fly", muscleGroup: "Chest" },
  { name: "Pull-ups", muscleGroup: "Back" },
  { name: "Barbell Row", muscleGroup: "Back" },
  { name: "Lat Pulldown", muscleGroup: "Back" },
  { name: "Seated Cable Row", muscleGroup: "Back" },
  { name: "Deadlift", muscleGroup: "Back" },
  { name: "Overhead Press", muscleGroup: "Shoulders" },
  { name: "Lateral Raises", muscleGroup: "Shoulders" },
  { name: "Front Raises", muscleGroup: "Shoulders" },
  { name: "Barbell Curl", muscleGroup: "Biceps" },
  { name: "Dumbbell Curl", muscleGroup: "Biceps" },
  { name: "Hammer Curl", muscleGroup: "Biceps" },
  { name: "Tricep Pushdown", muscleGroup: "Triceps" },
  { name: "Skull Crushers", muscleGroup: "Triceps" },
  { name: "Dips", muscleGroup: "Triceps" },
  { name: "Squat", muscleGroup: "Legs" },
  { name: "Leg Press", muscleGroup: "Legs" },
  { name: "Lunges", muscleGroup: "Legs" },
  { name: "Leg Curl", muscleGroup: "Legs" },
  { name: "Leg Extension", muscleGroup: "Legs" },
  { name: "Romanian Deadlift", muscleGroup: "Glutes" },
  { name: "Hip Thrust", muscleGroup: "Glutes" },
  { name: "Glute Bridge", muscleGroup: "Glutes" },
  { name: "Plank", muscleGroup: "Core" },
  { name: "Crunches", muscleGroup: "Core" },
  { name: "Russian Twists", muscleGroup: "Core" },
  { name: "Running", muscleGroup: "Cardio" },
  { name: "Cycling", muscleGroup: "Cardio" },
  { name: "Jump Rope", muscleGroup: "Cardio" },
];

export const WORKOUT_TEMPLATES = [
  "Push Day",
  "Pull Day",
  "Leg Day",
  "Upper Body",
  "Lower Body",
  "Full Body",
  "Chest & Triceps",
  "Back & Biceps",
  "Shoulders & Arms",
  "Cardio Session",
  "Core Workout",
  "HIIT",
];
