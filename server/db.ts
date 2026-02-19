import { eq, and, desc, sql, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  userProfiles,
  InsertUserProfile,
  workouts,
  InsertWorkout,
  exercises,
  InsertExercise,
  sets,
  InsertSet,
  workoutPhotos,
  InsertWorkoutPhoto,
  measurements,
  InsertMeasurement,
  personalRecords,
  InsertPersonalRecord,
  earnedMedals,
  InsertEarnedMedal,
  leaderboardStats,
  InsertLeaderboardStat,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function deleteUserAccount(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete all user data in order
  await db.delete(sets).where(eq(sets.userId, userId));
  await db.delete(exercises).where(eq(exercises.userId, userId));
  await db.delete(workoutPhotos).where(eq(workoutPhotos.userId, userId));
  await db.delete(workouts).where(eq(workouts.userId, userId));
  await db.delete(measurements).where(eq(measurements.userId, userId));
  await db.delete(personalRecords).where(eq(personalRecords.userId, userId));
  await db.delete(earnedMedals).where(eq(earnedMedals.userId, userId));
  await db.delete(leaderboardStats).where(eq(leaderboardStats.userId, userId));
  await db.delete(userProfiles).where(eq(userProfiles.userId, userId));
  await db.delete(users).where(eq(users.id, userId));
}

// ─── User Profiles ───────────────────────────────────────────────────────────

export async function getProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function upsertProfile(userId: number, data: Partial<InsertUserProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getProfile(userId);
  if (existing) {
    await db.update(userProfiles).set(data).where(eq(userProfiles.userId, userId));
  } else {
    await db.insert(userProfiles).values({ userId, ...data });
  }
  return getProfile(userId);
}

// ─── Workouts ────────────────────────────────────────────────────────────────

export async function getUserWorkouts(userId: number, type?: "gym" | "running", limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  const conditions = type
    ? and(eq(workouts.userId, userId), eq(workouts.type, type))
    : eq(workouts.userId, userId);
  return db.select().from(workouts).where(conditions).orderBy(desc(workouts.date)).limit(limit).offset(offset);
}

export async function createWorkout(data: InsertWorkout) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(workouts).values(data);
  return { id: Number(result[0].insertId) };
}

export async function getWorkoutById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(workouts).where(and(eq(workouts.id, id), eq(workouts.userId, userId))).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function deleteWorkout(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete related data first
  const exs = await db.select({ id: exercises.id }).from(exercises).where(eq(exercises.workoutId, id));
  for (const ex of exs) {
    await db.delete(sets).where(eq(sets.exerciseId, ex.id));
  }
  await db.delete(exercises).where(eq(exercises.workoutId, id));
  await db.delete(workoutPhotos).where(eq(workoutPhotos.workoutId, id));
  await db.delete(workouts).where(and(eq(workouts.id, id), eq(workouts.userId, userId)));
}

// ─── Exercises & Sets ────────────────────────────────────────────────────────

export async function createExercise(data: InsertExercise) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(exercises).values(data);
  return { id: Number(result[0].insertId) };
}

export async function getExercisesByWorkout(workoutId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(exercises).where(eq(exercises.workoutId, workoutId)).orderBy(asc(exercises.orderIndex));
}

export async function createSet(data: InsertSet) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sets).values(data);
  return { id: Number(result[0].insertId) };
}

export async function getSetsByExercise(exerciseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sets).where(eq(sets.exerciseId, exerciseId)).orderBy(asc(sets.orderIndex));
}

// ─── Workout Photos ──────────────────────────────────────────────────────────

export async function createWorkoutPhoto(data: InsertWorkoutPhoto) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(workoutPhotos).values(data);
  return { id: Number(result[0].insertId) };
}

export async function getUserPhotos(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workoutPhotos).where(eq(workoutPhotos.userId, userId)).orderBy(desc(workoutPhotos.createdAt)).limit(limit).offset(offset);
}

export async function getPhotosByWorkout(workoutId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workoutPhotos).where(eq(workoutPhotos.workoutId, workoutId));
}

// ─── Body Measurements ───────────────────────────────────────────────────────

export async function getUserMeasurements(userId: number, limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(measurements).where(eq(measurements.userId, userId)).orderBy(desc(measurements.date)).limit(limit);
}

export async function createMeasurement(data: InsertMeasurement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(measurements).values(data);
  return { id: Number(result[0].insertId) };
}

// ─── Personal Records ────────────────────────────────────────────────────────

export async function getUserRecords(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(personalRecords).where(eq(personalRecords.userId, userId)).orderBy(desc(personalRecords.date));
}

export async function upsertRecord(data: InsertPersonalRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Check if a record for this exercise+type already exists
  const existing = await db.select().from(personalRecords)
    .where(and(
      eq(personalRecords.userId, data.userId),
      eq(personalRecords.exerciseName, data.exerciseName),
      eq(personalRecords.type, data.type),
    )).limit(1);
  if (existing.length > 0 && data.value > existing[0].value) {
    await db.update(personalRecords).set({ value: data.value, date: data.date }).where(eq(personalRecords.id, existing[0].id));
    return { id: existing[0].id, isNew: false };
  } else if (existing.length === 0) {
    const result = await db.insert(personalRecords).values(data);
    return { id: Number(result[0].insertId), isNew: true };
  }
  return { id: existing[0].id, isNew: false };
}

// ─── Medals ──────────────────────────────────────────────────────────────────

export async function getUserMedals(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(earnedMedals).where(eq(earnedMedals.userId, userId));
}

export async function awardMedal(userId: number, medalId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(earnedMedals)
    .where(and(eq(earnedMedals.userId, userId), eq(earnedMedals.medalId, medalId))).limit(1);
  if (existing.length > 0) return { id: existing[0].id, alreadyEarned: true };
  const result = await db.insert(earnedMedals).values({ userId, medalId });
  return { id: Number(result[0].insertId), alreadyEarned: false };
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export async function upsertLeaderboardStats(userId: number, stats: Partial<InsertLeaderboardStat>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(leaderboardStats).where(eq(leaderboardStats.userId, userId)).limit(1);
  if (existing.length > 0) {
    await db.update(leaderboardStats).set(stats).where(eq(leaderboardStats.userId, userId));
  } else {
    await db.insert(leaderboardStats).values({ userId, ...stats });
  }
}

export async function getLeaderboard(
  category: "volume" | "distance" | "consistency" | "exercise",
  region?: { country?: string; state?: string; city?: string },
  exerciseName?: string,
  limit = 50,
) {
  const db = await getDb();
  if (!db) return [];

  // Build the query with joins to get user profile info
  let orderColumn;
  switch (category) {
    case "volume":
      orderColumn = leaderboardStats.totalVolume;
      break;
    case "distance":
      orderColumn = leaderboardStats.totalDistance;
      break;
    case "consistency":
      orderColumn = leaderboardStats.longestStreak;
      break;
    case "exercise":
      orderColumn = leaderboardStats.totalVolume; // Will be filtered by exercise bests
      break;
    default:
      orderColumn = leaderboardStats.totalVolume;
  }

  // Raw SQL for complex join with region filtering
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (region?.country) {
    conditions.push("up.country = ?");
    params.push(region.country);
  }
  if (region?.state) {
    conditions.push("up.state = ?");
    params.push(region.state);
  }
  if (region?.city) {
    conditions.push("up.city = ?");
    params.push(region.city);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy: string;
  switch (category) {
    case "volume":
      orderBy = "ls.totalVolume DESC";
      break;
    case "distance":
      orderBy = "ls.totalDistance DESC";
      break;
    case "consistency":
      orderBy = "ls.longestStreak DESC";
      break;
    default:
      orderBy = "ls.totalVolume DESC";
  }

  const rawResult = await db.execute(sql.raw(`
    SELECT 
      u.id as userId,
      u.name as userName,
      up.displayName,
      up.avatarUrl,
      up.country,
      up.state,
      up.city,
      ls.totalVolume,
      ls.totalDistance,
      ls.totalGymWorkouts,
      ls.totalRunWorkouts,
      ls.totalWorkouts,
      ls.currentStreak,
      ls.longestStreak,
      ls.bestPaceSeconds,
      ls.exerciseBests
    FROM leaderboard_stats ls
    JOIN users u ON u.id = ls.userId
    LEFT JOIN user_profiles up ON up.userId = ls.userId
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT ${limit}
  `));

  return (rawResult as any)[0] as any[];
}

// ─── Sync: Bulk operations for syncing local data to cloud ───────────────────

export async function syncWorkoutWithExercises(
  userId: number,
  workoutData: InsertWorkout,
  exercisesData: { name: string; muscleGroup?: string; orderIndex: number; sets: Omit<InsertSet, "exerciseId" | "userId">[] }[],
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if workout already exists by localId
  const existing = await db.select().from(workouts)
    .where(and(eq(workouts.userId, userId), eq(workouts.localId, workoutData.localId))).limit(1);

  let workoutId: number;
  if (existing.length > 0) {
    workoutId = existing[0].id;
    await db.update(workouts).set(workoutData).where(eq(workouts.id, workoutId));
  } else {
    const result = await db.insert(workouts).values({ ...workoutData, userId });
    workoutId = Number(result[0].insertId);
  }

  // Delete existing exercises and sets for this workout, then re-insert
  const existingExs = await db.select({ id: exercises.id }).from(exercises).where(eq(exercises.workoutId, workoutId));
  for (const ex of existingExs) {
    await db.delete(sets).where(eq(sets.exerciseId, ex.id));
  }
  await db.delete(exercises).where(eq(exercises.workoutId, workoutId));

  // Insert exercises and sets
  for (const exData of exercisesData) {
    const exResult = await db.insert(exercises).values({
      workoutId,
      userId,
      name: exData.name,
      muscleGroup: exData.muscleGroup,
      orderIndex: exData.orderIndex,
    });
    const exerciseId = Number(exResult[0].insertId);
    for (const setData of exData.sets) {
      await db.insert(sets).values({ ...setData, exerciseId, userId });
    }
  }

  return { workoutId };
}
