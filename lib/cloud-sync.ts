/**
 * Cloud Sync Service
 * Bridges local AsyncStorage data with the cloud backend.
 * - Syncs workouts to cloud on save
 * - Uploads photos to S3 via backend
 * - Maintains local-first approach with cloud backup
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Workout } from "./types";

const SYNC_KEYS = {
  LAST_SYNC: "gymtrack:lastSync",
  SYNC_QUEUE: "gymtrack:syncQueue",
  SYNCED_IDS: "gymtrack:syncedIds",
};

// ─── Sync Queue ──────────────────────────────────────────────────────────────

interface SyncItem {
  type: "workout" | "photo" | "measurement" | "medal";
  action: "create" | "update" | "delete";
  localId: string;
  data: any;
  timestamp: number;
  retries: number;
}

export async function addToSyncQueue(item: Omit<SyncItem, "timestamp" | "retries">) {
  try {
    const queue = await getSyncQueue();
    // Replace existing item with same localId and type
    const filtered = queue.filter(
      (q) => !(q.localId === item.localId && q.type === item.type)
    );
    filtered.push({ ...item, timestamp: Date.now(), retries: 0 });
    await AsyncStorage.setItem(SYNC_KEYS.SYNC_QUEUE, JSON.stringify(filtered));
  } catch (e) {
    console.error("[CloudSync] Failed to add to queue:", e);
  }
}

export async function getSyncQueue(): Promise<SyncItem[]> {
  try {
    const raw = await AsyncStorage.getItem(SYNC_KEYS.SYNC_QUEUE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function clearSyncQueue() {
  await AsyncStorage.setItem(SYNC_KEYS.SYNC_QUEUE, JSON.stringify([]));
}

export async function markAsSynced(localId: string) {
  try {
    const raw = await AsyncStorage.getItem(SYNC_KEYS.SYNCED_IDS);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    if (!ids.includes(localId)) {
      ids.push(localId);
      await AsyncStorage.setItem(SYNC_KEYS.SYNCED_IDS, JSON.stringify(ids));
    }
  } catch (e) {
    console.error("[CloudSync] Failed to mark synced:", e);
  }
}

export async function isSynced(localId: string): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(SYNC_KEYS.SYNCED_IDS);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    return ids.includes(localId);
  } catch {
    return false;
  }
}

// ─── Workout Sync Helpers ────────────────────────────────────────────────────

export function workoutToCloudFormat(workout: Workout) {
  return {
    localId: workout.id,
    name: workout.name,
    type: workout.type,
    date: workout.date,
    duration: workout.durationSeconds,
    notes: workout.notes || undefined,
    totalVolume: workout.totalVolumeKg || 0,
    totalSets: workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0),
    totalReps: workout.exercises.reduce(
      (sum, ex) => sum + ex.sets.reduce((s, set) => s + (set.completed ? set.reps : 0), 0),
      0
    ),
    distance: workout.distance,
    avgPace: workout.avgPace ? String(workout.avgPace) : undefined,
    calories: undefined,
    exercises: workout.exercises.map((ex, idx) => ({
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      orderIndex: idx,
      sets: ex.sets.map((set, setIdx) => ({
        weight: set.unit === "lbs" ? set.weight * 0.453592 : set.weight,
        reps: set.reps,
        isWarmup: false,
        completed: set.completed,
        orderIndex: setIdx,
      })),
    })),
  };
}

// ─── Sync Status ─────────────────────────────────────────────────────────────

export async function getLastSyncTime(): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(SYNC_KEYS.LAST_SYNC);
    return raw ? parseInt(raw, 10) : null;
  } catch {
    return null;
  }
}

export async function setLastSyncTime() {
  await AsyncStorage.setItem(SYNC_KEYS.LAST_SYNC, String(Date.now()));
}
