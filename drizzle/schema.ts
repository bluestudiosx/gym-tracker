import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  float,
  boolean,
  json,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── User Profiles (location, avatar, bio) ───────────────────────────────────
export const userProfiles = mysqlTable("user_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  displayName: varchar("displayName", { length: 100 }),
  avatarUrl: text("avatarUrl"),
  bio: text("bio"),
  country: varchar("country", { length: 100 }),
  state: varchar("state", { length: 100 }),
  city: varchar("city", { length: 100 }),
  heightCm: float("heightCm"),
  weightUnit: varchar("weightUnit", { length: 10 }).default("lbs"),
  distanceUnit: varchar("distanceUnit", { length: 10 }).default("mi"),
  onboardingCompleted: boolean("onboardingCompleted").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

// ─── Workouts ────────────────────────────────────────────────────────────────
export const workouts = mysqlTable("workouts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  localId: varchar("localId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["gym", "running"]).default("gym").notNull(),
  date: timestamp("date").notNull(),
  duration: int("duration").notNull(), // seconds
  notes: text("notes"),
  totalVolume: float("totalVolume").default(0),
  totalSets: int("totalSets").default(0),
  totalReps: int("totalReps").default(0),
  // Running-specific
  distance: float("distance"),
  avgPace: varchar("avgPace", { length: 20 }),
  calories: float("calories"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = typeof workouts.$inferInsert;

// ─── Exercises (per workout) ─────────────────────────────────────────────────
export const exercises = mysqlTable("exercises", {
  id: int("id").autoincrement().primaryKey(),
  workoutId: int("workoutId").notNull(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  muscleGroup: varchar("muscleGroup", { length: 100 }),
  orderIndex: int("orderIndex").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = typeof exercises.$inferInsert;

// ─── Sets (per exercise) ─────────────────────────────────────────────────────
export const sets = mysqlTable("sets", {
  id: int("id").autoincrement().primaryKey(),
  exerciseId: int("exerciseId").notNull(),
  userId: int("userId").notNull(),
  weight: float("weight").default(0),
  reps: int("reps").default(0),
  isWarmup: boolean("isWarmup").default(false),
  completed: boolean("completed").default(false),
  orderIndex: int("orderIndex").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WorkoutSet = typeof sets.$inferSelect;
export type InsertSet = typeof sets.$inferInsert;

// ─── Workout Photos ──────────────────────────────────────────────────────────
export const workoutPhotos = mysqlTable("workout_photos", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  workoutId: int("workoutId").notNull(),
  localId: varchar("localId", { length: 64 }),
  storageKey: varchar("storageKey", { length: 500 }).notNull(),
  url: text("url").notNull(),
  mimeType: varchar("mimeType", { length: 50 }).default("image/jpeg"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WorkoutPhoto = typeof workoutPhotos.$inferSelect;
export type InsertWorkoutPhoto = typeof workoutPhotos.$inferInsert;

// ─── Body Measurements ───────────────────────────────────────────────────────
export const measurements = mysqlTable("measurements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  date: timestamp("date").notNull(),
  weight: float("weight"),
  bodyFat: float("bodyFat"),
  chest: float("chest"),
  arms: float("arms"),
  waist: float("waist"),
  legs: float("legs"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Measurement = typeof measurements.$inferSelect;
export type InsertMeasurement = typeof measurements.$inferInsert;

// ─── Personal Records ────────────────────────────────────────────────────────
export const personalRecords = mysqlTable("personal_records", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  exerciseName: varchar("exerciseName", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["weight", "distance", "pace"]).notNull(),
  value: float("value").notNull(),
  unit: varchar("unit", { length: 20 }),
  date: timestamp("date").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PersonalRecord = typeof personalRecords.$inferSelect;
export type InsertPersonalRecord = typeof personalRecords.$inferInsert;

// ─── Medals (earned by user) ─────────────────────────────────────────────────
export const earnedMedals = mysqlTable("earned_medals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  medalId: varchar("medalId", { length: 100 }).notNull(),
  earnedAt: timestamp("earnedAt").defaultNow().notNull(),
});

export type EarnedMedal = typeof earnedMedals.$inferSelect;
export type InsertEarnedMedal = typeof earnedMedals.$inferInsert;

// ─── Leaderboard Stats (aggregated, updated on workout save) ─────────────────
export const leaderboardStats = mysqlTable("leaderboard_stats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // Gym stats
  totalVolume: float("totalVolume").default(0),
  totalGymWorkouts: int("totalGymWorkouts").default(0),
  totalSets: int("totalSets").default(0),
  totalReps: int("totalReps").default(0),
  // Running stats
  totalDistance: float("totalDistance").default(0),
  totalRunWorkouts: int("totalRunWorkouts").default(0),
  bestPaceSeconds: int("bestPaceSeconds"), // seconds per mile
  // Consistency
  currentStreak: int("currentStreak").default(0),
  longestStreak: int("longestStreak").default(0),
  totalWorkouts: int("totalWorkouts").default(0),
  // Per-exercise bests (JSON map: { "Bench Press": 225, "Squat": 315 })
  exerciseBests: json("exerciseBests"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LeaderboardStat = typeof leaderboardStats.$inferSelect;
export type InsertLeaderboardStat = typeof leaderboardStats.$inferInsert;
