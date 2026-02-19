import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { storagePut } from "./storage";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
      await db.deleteUserAccount(ctx.user.id);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Profile ─────────────────────────────────────────────────────────────
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return db.getProfile(ctx.user.id);
    }),
    update: protectedProcedure
      .input(
        z.object({
          displayName: z.string().max(100).optional(),
          bio: z.string().max(500).optional(),
          country: z.string().max(100).optional(),
          state: z.string().max(100).optional(),
          city: z.string().max(100).optional(),
          heightCm: z.number().optional(),
          weightUnit: z.string().max(10).optional(),
          distanceUnit: z.string().max(10).optional(),
          onboardingCompleted: z.boolean().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        return db.upsertProfile(ctx.user.id, input);
      }),
    uploadAvatar: protectedProcedure
      .input(
        z.object({
          base64: z.string(),
          mimeType: z.string().default("image/jpeg"),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.base64, "base64");
        const ext = input.mimeType.split("/")[1] || "jpg";
        const key = `avatars/${ctx.user.id}-${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        await db.upsertProfile(ctx.user.id, { avatarUrl: url });
        return { url };
      }),
  }),

  // ─── Workouts ────────────────────────────────────────────────────────────
  workouts: router({
    list: protectedProcedure
      .input(
        z.object({
          type: z.enum(["gym", "running"]).optional(),
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        }).optional(),
      )
      .query(async ({ ctx, input }) => {
        return db.getUserWorkouts(ctx.user.id, input?.type, input?.limit, input?.offset);
      }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const workout = await db.getWorkoutById(input.id, ctx.user.id);
        if (!workout) return null;
        const exs = await db.getExercisesByWorkout(workout.id);
        const exercisesWithSets = await Promise.all(
          exs.map(async (ex) => ({
            ...ex,
            sets: await db.getSetsByExercise(ex.id),
          })),
        );
        const photos = await db.getPhotosByWorkout(workout.id);
        return { ...workout, exercises: exercisesWithSets, photos };
      }),
    create: protectedProcedure
      .input(
        z.object({
          localId: z.string(),
          name: z.string().min(1).max(255),
          type: z.enum(["gym", "running"]).default("gym"),
          date: z.string(),
          duration: z.number(),
          notes: z.string().optional(),
          totalVolume: z.number().optional(),
          totalSets: z.number().optional(),
          totalReps: z.number().optional(),
          distance: z.number().optional(),
          avgPace: z.string().optional(),
          calories: z.number().optional(),
          exercises: z
            .array(
              z.object({
                name: z.string(),
                muscleGroup: z.string().optional(),
                orderIndex: z.number().default(0),
                sets: z.array(
                  z.object({
                    weight: z.number().default(0),
                    reps: z.number().default(0),
                    isWarmup: z.boolean().default(false),
                    completed: z.boolean().default(false),
                    orderIndex: z.number().default(0),
                  }),
                ),
              }),
            )
            .optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const { exercises: exData, ...workoutData } = input;
        const result = await db.syncWorkoutWithExercises(
          ctx.user.id,
          { ...workoutData, userId: ctx.user.id, date: new Date(workoutData.date) },
          exData || [],
        );

        // Update leaderboard stats
        await updateLeaderboardAfterWorkout(ctx.user.id);

        return result;
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteWorkout(input.id, ctx.user.id);
        await updateLeaderboardAfterWorkout(ctx.user.id);
        return { success: true };
      }),
  }),

  // ─── Photos ──────────────────────────────────────────────────────────────
  photos: router({
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        }).optional(),
      )
      .query(async ({ ctx, input }) => {
        return db.getUserPhotos(ctx.user.id, input?.limit, input?.offset);
      }),
    upload: protectedProcedure
      .input(
        z.object({
          workoutId: z.number(),
          base64: z.string(),
          mimeType: z.string().default("image/jpeg"),
          localId: z.string().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.base64, "base64");
        const ext = input.mimeType.split("/")[1] || "jpg";
        const suffix = Math.random().toString(36).substring(2, 10);
        const key = `photos/${ctx.user.id}/${Date.now()}-${suffix}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        const photo = await db.createWorkoutPhoto({
          userId: ctx.user.id,
          workoutId: input.workoutId,
          localId: input.localId,
          storageKey: key,
          url,
          mimeType: input.mimeType,
        });
        return { id: photo.id, url, key };
      }),
  }),

  // ─── Measurements ────────────────────────────────────────────────────────
  measurements: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserMeasurements(ctx.user.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          date: z.string(),
          weight: z.number().optional(),
          bodyFat: z.number().optional(),
          chest: z.number().optional(),
          arms: z.number().optional(),
          waist: z.number().optional(),
          legs: z.number().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const { date, ...rest } = input;
        return db.createMeasurement({
          userId: ctx.user.id,
          date: new Date(date),
          ...rest,
        });
      }),
  }),

  // ─── Personal Records ────────────────────────────────────────────────────
  records: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserRecords(ctx.user.id);
    }),
    upsert: protectedProcedure
      .input(
        z.object({
          exerciseName: z.string(),
          type: z.enum(["weight", "distance", "pace"]),
          value: z.number(),
          unit: z.string().optional(),
          date: z.string(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        return db.upsertRecord({
          userId: ctx.user.id,
          exerciseName: input.exerciseName,
          type: input.type,
          value: input.value,
          unit: input.unit,
          date: new Date(input.date),
        });
      }),
  }),

  // ─── Medals ──────────────────────────────────────────────────────────────
  medals: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserMedals(ctx.user.id);
    }),
    award: protectedProcedure
      .input(z.object({ medalId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        return db.awardMedal(ctx.user.id, input.medalId);
      }),
  }),

  // ─── Leaderboard ─────────────────────────────────────────────────────────
  leaderboard: router({
    get: protectedProcedure
      .input(
        z.object({
          category: z.enum(["volume", "distance", "consistency", "exercise"]),
          country: z.string().optional(),
          state: z.string().optional(),
          city: z.string().optional(),
          exerciseName: z.string().optional(),
          limit: z.number().min(1).max(100).default(50),
        }),
      )
      .query(async ({ input }) => {
        const region: { country?: string; state?: string; city?: string } = {};
        if (input.country) region.country = input.country;
        if (input.state) region.state = input.state;
        if (input.city) region.city = input.city;
        return db.getLeaderboard(
          input.category,
          Object.keys(region).length > 0 ? region : undefined,
          input.exerciseName,
          input.limit,
        );
      }),
    myStats: protectedProcedure.query(async ({ ctx }) => {
      const dbInstance = await db.getDb();
      if (!dbInstance) return null;
      const { leaderboardStats } = await import("../drizzle/schema");
      const { eq } = await import("drizzle-orm");
      const result = await dbInstance
        .select()
        .from(leaderboardStats)
        .where(eq(leaderboardStats.userId, ctx.user.id))
        .limit(1);
      return result.length > 0 ? result[0] : null;
    }),
  }),

  // ─── Sync (bulk upload from local storage) ───────────────────────────────
  sync: router({
    uploadWorkouts: protectedProcedure
      .input(
        z.array(
          z.object({
            localId: z.string(),
            name: z.string(),
            type: z.enum(["gym", "running"]).default("gym"),
            date: z.string(),
            duration: z.number(),
            notes: z.string().optional(),
            totalVolume: z.number().optional(),
            totalSets: z.number().optional(),
            totalReps: z.number().optional(),
            distance: z.number().optional(),
            avgPace: z.string().optional(),
            calories: z.number().optional(),
            exercises: z.array(
              z.object({
                name: z.string(),
                muscleGroup: z.string().optional(),
                orderIndex: z.number().default(0),
                sets: z.array(
                  z.object({
                    weight: z.number().default(0),
                    reps: z.number().default(0),
                    isWarmup: z.boolean().default(false),
                    completed: z.boolean().default(false),
                    orderIndex: z.number().default(0),
                  }),
                ),
              }),
            ),
          }),
        ),
      )
      .mutation(async ({ ctx, input }) => {
        const results = [];
        for (const workout of input) {
          const { exercises: exData, ...workoutData } = workout;
          const result = await db.syncWorkoutWithExercises(
            ctx.user.id,
            { ...workoutData, userId: ctx.user.id, date: new Date(workoutData.date) },
            exData,
          );
          results.push(result);
        }
        await updateLeaderboardAfterWorkout(ctx.user.id);
        return { synced: results.length, results };
      }),
  }),
});

// Helper: recalculate leaderboard stats after workout changes
async function updateLeaderboardAfterWorkout(userId: number) {
  try {
    const allWorkouts = await db.getUserWorkouts(userId, undefined, 10000, 0);
    const gymWorkouts = allWorkouts.filter((w) => w.type === "gym");
    const runWorkouts = allWorkouts.filter((w) => w.type === "running");

    const totalVolume = gymWorkouts.reduce((sum, w) => sum + (w.totalVolume || 0), 0);
    const totalDistance = runWorkouts.reduce((sum, w) => sum + (w.distance || 0), 0);

    // Calculate streak
    const sortedDates = allWorkouts
      .map((w) => new Date(w.date).toISOString().split("T")[0])
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort()
      .reverse();

    let currentStreak = 0;
    let longestStreak = 0;
    if (sortedDates.length > 0) {
      let streak = 1;
      const today = new Date().toISOString().split("T")[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      if (sortedDates[0] === today || sortedDates[0] === yesterday) {
        currentStreak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const d1 = new Date(sortedDates[i - 1]);
          const d2 = new Date(sortedDates[i]);
          const diff = (d1.getTime() - d2.getTime()) / 86400000;
          if (diff <= 1.5) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
      // Longest streak
      streak = 1;
      longestStreak = 1;
      for (let i = 1; i < sortedDates.length; i++) {
        const d1 = new Date(sortedDates[i - 1]);
        const d2 = new Date(sortedDates[i]);
        const diff = (d1.getTime() - d2.getTime()) / 86400000;
        if (diff <= 1.5) {
          streak++;
          longestStreak = Math.max(longestStreak, streak);
        } else {
          streak = 1;
        }
      }
    }

    await db.upsertLeaderboardStats(userId, {
      totalVolume,
      totalGymWorkouts: gymWorkouts.length,
      totalSets: gymWorkouts.reduce((sum, w) => sum + (w.totalSets || 0), 0),
      totalReps: gymWorkouts.reduce((sum, w) => sum + (w.totalReps || 0), 0),
      totalDistance,
      totalRunWorkouts: runWorkouts.length,
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      totalWorkouts: allWorkouts.length,
    });
  } catch (error) {
    console.error("[Leaderboard] Failed to update stats:", error);
  }
}

export type AppRouter = typeof appRouter;
