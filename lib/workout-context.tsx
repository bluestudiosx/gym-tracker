import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef } from "react";
import { AppStats, Medal, Workout } from "./types";
import {
  checkAndSavePersonalRecords,
  deleteWorkout,
  getMedals,
  getStats,
  getWeightUnit,
  getWorkouts,
  saveWorkout,
  setWeightUnit,
} from "./storage";
import { PersonalRecord } from "./types";
import { addToSyncQueue, workoutToCloudFormat } from "./cloud-sync";
import { trpc } from "./trpc";

// ─── State ────────────────────────────────────────────────────────────────────

interface WorkoutState {
  workouts: Workout[];
  stats: AppStats;
  medals: Medal[];
  weightUnit: "kg" | "lbs";
  loading: boolean;
  newlyEarnedMedals: Medal[];
  syncing: boolean;
}

const initialState: WorkoutState = {
  workouts: [],
  stats: {
    totalWorkouts: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalVolumeKg: 0,
    workoutsThisWeek: 0,
  },
  medals: [],
  weightUnit: "kg",
  loading: true,
  newlyEarnedMedals: [],
  syncing: false,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: "LOAD_DATA"; workouts: Workout[]; stats: AppStats; medals: Medal[]; weightUnit: "kg" | "lbs" }
  | { type: "SAVE_WORKOUT"; workout: Workout }
  | { type: "DELETE_WORKOUT"; id: string }
  | { type: "REFRESH_STATS"; stats: AppStats }
  | { type: "REFRESH_MEDALS"; medals: Medal[] }
  | { type: "SET_NEWLY_EARNED"; medals: Medal[] }
  | { type: "CLEAR_NEWLY_EARNED" }
  | { type: "SET_UNIT"; unit: "kg" | "lbs" }
  | { type: "SET_SYNCING"; syncing: boolean };

function reducer(state: WorkoutState, action: Action): WorkoutState {
  switch (action.type) {
    case "LOAD_DATA":
      return {
        ...state,
        workouts: action.workouts,
        stats: action.stats,
        medals: action.medals,
        weightUnit: action.weightUnit,
        loading: false,
      };
    case "SAVE_WORKOUT": {
      const idx = state.workouts.findIndex((w) => w.id === action.workout.id);
      const updated =
        idx >= 0
          ? state.workouts.map((w) => (w.id === action.workout.id ? action.workout : w))
          : [action.workout, ...state.workouts];
      return { ...state, workouts: updated };
    }
    case "DELETE_WORKOUT":
      return { ...state, workouts: state.workouts.filter((w) => w.id !== action.id) };
    case "REFRESH_STATS":
      return { ...state, stats: action.stats };
    case "REFRESH_MEDALS":
      return { ...state, medals: action.medals };
    case "SET_NEWLY_EARNED":
      return { ...state, newlyEarnedMedals: action.medals };
    case "CLEAR_NEWLY_EARNED":
      return { ...state, newlyEarnedMedals: [] };
    case "SET_UNIT":
      return { ...state, weightUnit: action.unit };
    case "SET_SYNCING":
      return { ...state, syncing: action.syncing };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface WorkoutContextValue extends WorkoutState {
  addOrUpdateWorkout: (workout: Workout) => Promise<PersonalRecord[]>;
  removeWorkout: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
  clearNewlyEarned: () => void;
  updateWeightUnit: (unit: "kg" | "lbs") => Promise<void>;
  syncToCloud: (workout: Workout) => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const loadedRef = useRef(false);

  const refreshData = useCallback(async () => {
    const [workouts, stats, medals, weightUnit] = await Promise.all([
      getWorkouts(),
      getStats(),
      getMedals(),
      getWeightUnit(),
    ]);
    dispatch({ type: "LOAD_DATA", workouts, stats, medals, weightUnit });
  }, []);

  useEffect(() => {
    if (!loadedRef.current) {
      loadedRef.current = true;
      refreshData();
    }
  }, [refreshData]);

  // Sync a single workout to cloud (fire-and-forget, non-blocking)
  const syncToCloud = useCallback(async (workout: Workout) => {
    try {
      dispatch({ type: "SET_SYNCING", syncing: true });
      const cloudData = workoutToCloudFormat(workout);
      // Use tRPC client directly for the mutation
      await (trpc as any).workouts.create.mutate(cloudData);
      console.log("[CloudSync] Workout synced:", workout.id);
    } catch (error) {
      console.warn("[CloudSync] Failed to sync workout, queuing for later:", error);
      // Queue for later sync
      await addToSyncQueue({
        type: "workout",
        action: "create",
        localId: workout.id,
        data: workoutToCloudFormat(workout),
      });
    } finally {
      dispatch({ type: "SET_SYNCING", syncing: false });
    }
  }, []);

  const addOrUpdateWorkout = useCallback(
    async (workout: Workout) => {
      dispatch({ type: "SAVE_WORKOUT", workout });

      // Get medals before save
      const medalsBefore = await getMedals();
      const earnedBefore = new Set(medalsBefore.filter((m) => m.earnedDate).map((m) => m.id));

      await saveWorkout(workout);

      const [stats, medals] = await Promise.all([getStats(), getMedals()]);
      dispatch({ type: "REFRESH_STATS", stats });
      dispatch({ type: "REFRESH_MEDALS", medals });

      // Detect newly earned medals
      const newlyEarned = medals.filter((m) => m.earnedDate && !earnedBefore.has(m.id));
      if (newlyEarned.length > 0) {
        dispatch({ type: "SET_NEWLY_EARNED", medals: newlyEarned });
      }

      // Check and save personal records
      const newPRs = await checkAndSavePersonalRecords(workout);

      // Sync to cloud in background (non-blocking)
      syncToCloud(workout).catch(() => {});

      return newPRs;
    },
    [syncToCloud]
  );

  const removeWorkout = useCallback(async (id: string) => {
    dispatch({ type: "DELETE_WORKOUT", id });
    await deleteWorkout(id);
    const [stats, medals] = await Promise.all([getStats(), getMedals()]);
    dispatch({ type: "REFRESH_STATS", stats });
    dispatch({ type: "REFRESH_MEDALS", medals });
  }, []);

  const clearNewlyEarned = useCallback(() => {
    dispatch({ type: "CLEAR_NEWLY_EARNED" });
  }, []);

  const updateWeightUnit = useCallback(async (unit: "kg" | "lbs") => {
    await setWeightUnit(unit);
    dispatch({ type: "SET_UNIT", unit });
  }, []);

  return (
    <WorkoutContext.Provider
      value={{
        ...state,
        addOrUpdateWorkout,
        removeWorkout,
        refreshData,
        clearNewlyEarned,
        updateWeightUnit,
        syncToCloud,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout(): WorkoutContextValue {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error("useWorkout must be used within WorkoutProvider");
  return ctx;
}
