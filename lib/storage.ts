import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppStats, BodyMeasurement, Medal, PersonalRecord, Workout } from "./types";
import { ALL_MEDALS } from "./medals";

const KEYS = {
  WORKOUTS: "gymtrack:workouts",
  STATS: "gymtrack:stats",
  MEDALS: "gymtrack:medals",
  UNIT: "gymtrack:unit",
  MEASUREMENTS: "gymtrack:measurements",
  PERSONAL_RECORDS: "gymtrack:prs",
  TEMPLATES: "gymtrack:templates",
};

// ─── Workouts ─────────────────────────────────────────────────────────────────

export async function getWorkouts(): Promise<Workout[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.WORKOUTS);
    if (!raw) return [];
    return JSON.parse(raw) as Workout[];
  } catch {
    return [];
  }
}

export async function saveWorkout(workout: Workout): Promise<void> {
  const workouts = await getWorkouts();
  const idx = workouts.findIndex((w) => w.id === workout.id);
  if (idx >= 0) {
    workouts[idx] = workout;
  } else {
    workouts.unshift(workout);
  }
  await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
  await recalcStats(workouts);
  await checkMedals(workouts);
}

export async function deleteWorkout(id: string): Promise<void> {
  const workouts = await getWorkouts();
  const filtered = workouts.filter((w) => w.id !== id);
  await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(filtered));
  await recalcStats(filtered);
  await checkMedals(filtered);
}

export async function getWorkoutById(id: string): Promise<Workout | null> {
  const workouts = await getWorkouts();
  return workouts.find((w) => w.id === id) ?? null;
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export async function getStats(): Promise<AppStats> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STATS);
    if (!raw)
      return {
        totalWorkouts: 0,
        currentStreak: 0,
        longestStreak: 0,
        totalVolumeKg: 0,
        workoutsThisWeek: 0,
      };
    return JSON.parse(raw) as AppStats;
  } catch {
    return {
      totalWorkouts: 0,
      currentStreak: 0,
      longestStreak: 0,
      totalVolumeKg: 0,
      workoutsThisWeek: 0,
    };
  }
}

async function recalcStats(workouts: Workout[]): Promise<void> {
  const totalWorkouts = workouts.length;
  const totalVolumeKg = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);

  // Workouts this week
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const workoutsThisWeek = workouts.filter((w) => new Date(w.date) >= startOfWeek).length;

  // Streak calculation
  const sortedDates = workouts
    .map((w) => {
      const d = new Date(w.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    })
    .sort((a, b) => b - a);

  const uniqueDates = [...new Set(sortedDates)];

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTime = today.getTime();
  const dayMs = 86400000;

  for (let i = 0; i < uniqueDates.length; i++) {
    if (i === 0) {
      // First date must be today or yesterday to count as current streak
      const diff = todayTime - uniqueDates[0];
      if (diff <= dayMs) {
        streak = 1;
      } else {
        streak = 0;
      }
    } else {
      const diff = uniqueDates[i - 1] - uniqueDates[i];
      if (diff === dayMs) {
        streak++;
      } else {
        if (streak > longestStreak) longestStreak = streak;
        streak = 1;
      }
    }
    if (i === 0) currentStreak = streak;
  }
  if (streak > longestStreak) longestStreak = streak;
  if (currentStreak === 0 && uniqueDates.length > 0) {
    // Recalculate: if first date is today or yesterday, streak is at least 1
    const diff = todayTime - uniqueDates[0];
    if (diff <= dayMs) currentStreak = 1;
  }

  const lastWorkoutDate = workouts.length > 0 ? workouts[0].date : undefined;

  const stats: AppStats = {
    totalWorkouts,
    currentStreak,
    longestStreak,
    totalVolumeKg,
    workoutsThisWeek,
    lastWorkoutDate,
  };

  await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(stats));
}

// ─── Medals ───────────────────────────────────────────────────────────────────

export async function getMedals(): Promise<Medal[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.MEDALS);
    if (!raw) return ALL_MEDALS.map((m) => ({ ...m }));
    const saved = JSON.parse(raw) as Medal[];
    // Merge saved earned dates with the full medal list
    return ALL_MEDALS.map((medal) => {
      const savedMedal = saved.find((s) => s.id === medal.id);
      return savedMedal ? { ...medal, earnedDate: savedMedal.earnedDate } : { ...medal };
    });
  } catch {
    return ALL_MEDALS.map((m) => ({ ...m }));
  }
}

async function checkMedals(workouts: Workout[]): Promise<string[]> {
  const stats = await getStats();
  const medals = await getMedals();
  const newlyEarned: string[] = [];

  const totalVolumeKg = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
  const totalExercises = workouts.reduce((sum, w) => sum + w.exercises.length, 0);

  for (const medal of medals) {
    if (medal.earnedDate) continue; // already earned

    let earned = false;
    const { type, target } = medal.criteria;

    switch (type) {
      case "streak":
        earned = stats.currentStreak >= target;
        break;
      case "total_workouts":
        earned = workouts.length >= target;
        break;
      case "weekly_workouts":
        earned = stats.workoutsThisWeek >= target;
        break;
      case "total_volume":
        earned = totalVolumeKg >= target;
        break;
      case "exercises_logged":
        earned = totalExercises >= target;
        break;
    }

    if (earned) {
      medal.earnedDate = new Date().toISOString();
      newlyEarned.push(medal.id);
    }
  }

  await AsyncStorage.setItem(KEYS.MEDALS, JSON.stringify(medals));
  return newlyEarned;
}

export async function checkAndGetNewMedals(workouts: Workout[]): Promise<Medal[]> {
  const stats = await getStats();
  const medals = await getMedals();
  const newlyEarned: Medal[] = [];

  const totalVolumeKg = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
  const totalExercises = workouts.reduce((sum, w) => sum + w.exercises.length, 0);

  for (const medal of medals) {
    if (medal.earnedDate) continue;

    let earned = false;
    const { type, target } = medal.criteria;

    switch (type) {
      case "streak":
        earned = stats.currentStreak >= target;
        break;
      case "total_workouts":
        earned = workouts.length >= target;
        break;
      case "weekly_workouts":
        earned = stats.workoutsThisWeek >= target;
        break;
      case "total_volume":
        earned = totalVolumeKg >= target;
        break;
      case "exercises_logged":
        earned = totalExercises >= target;
        break;
    }

    if (earned) {
      medal.earnedDate = new Date().toISOString();
      newlyEarned.push(medal);
    }
  }

  if (newlyEarned.length > 0) {
    await AsyncStorage.setItem(KEYS.MEDALS, JSON.stringify(medals));
  }

  return newlyEarned;
}

// ─── Unit Preference ──────────────────────────────────────────────────────────

export async function getWeightUnit(): Promise<"kg" | "lbs"> {
  try {
    const unit = await AsyncStorage.getItem(KEYS.UNIT);
    return (unit as "kg" | "lbs") ?? "kg";
  } catch {
    return "kg";
  }
}

export async function setWeightUnit(unit: "kg" | "lbs"): Promise<void> {
  await AsyncStorage.setItem(KEYS.UNIT, unit);
}

// ─── Body Measurements ───────────────────────────────────────────────────────

export async function getMeasurements(): Promise<BodyMeasurement[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.MEASUREMENTS);
    if (!raw) return [];
    return JSON.parse(raw) as BodyMeasurement[];
  } catch {
    return [];
  }
}

export async function saveMeasurement(measurement: BodyMeasurement): Promise<void> {
  const measurements = await getMeasurements();
  const idx = measurements.findIndex((m) => m.id === measurement.id);
  if (idx >= 0) {
    measurements[idx] = measurement;
  } else {
    measurements.unshift(measurement);
  }
  await AsyncStorage.setItem(KEYS.MEASUREMENTS, JSON.stringify(measurements));
}

export async function deleteMeasurement(id: string): Promise<void> {
  const measurements = await getMeasurements();
  const filtered = measurements.filter((m) => m.id !== id);
  await AsyncStorage.setItem(KEYS.MEASUREMENTS, JSON.stringify(filtered));
}

// ─── Personal Records ────────────────────────────────────────────────────────

export async function getPersonalRecords(): Promise<PersonalRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PERSONAL_RECORDS);
    if (!raw) return [];
    return JSON.parse(raw) as PersonalRecord[];
  } catch {
    return [];
  }
}

export async function checkAndSavePersonalRecords(workout: Workout): Promise<PersonalRecord[]> {
  const prs = await getPersonalRecords();
  const newPRs: PersonalRecord[] = [];

  if (workout.type === "gym") {
    for (const exercise of workout.exercises) {
      const maxWeight = Math.max(...exercise.sets.filter((s) => s.completed).map((s) => s.weight), 0);
      if (maxWeight <= 0) continue;

      const existingPR = prs.find(
        (pr) => pr.exerciseName === exercise.name && pr.workoutType === "gym"
      );

      if (!existingPR || maxWeight > existingPR.value) {
        const newPR: PersonalRecord = {
          id: `pr_${exercise.name}_gym`,
          exerciseName: exercise.name,
          workoutType: "gym",
          value: maxWeight,
          unit: "kg",
          date: workout.date,
          workoutId: workout.id,
        };

        if (existingPR) {
          const idx = prs.findIndex((pr) => pr.id === existingPR.id);
          prs[idx] = newPR;
        } else {
          prs.push(newPR);
        }
        newPRs.push(newPR);
      }
    }
  } else if (workout.type === "running" && workout.distance && workout.distance > 0) {
    const existingPR = prs.find(
      (pr) => pr.exerciseName === "Longest Run" && pr.workoutType === "running"
    );

    if (!existingPR || workout.distance > existingPR.value) {
      const newPR: PersonalRecord = {
        id: "pr_longest_run",
        exerciseName: "Longest Run",
        workoutType: "running",
        value: workout.distance,
        unit: "km/h",
        date: workout.date,
        workoutId: workout.id,
      };
      if (existingPR) {
        const idx = prs.findIndex((pr) => pr.id === existingPR.id);
        prs[idx] = newPR;
      } else {
        prs.push(newPR);
      }
      newPRs.push(newPR);
    }

    if (workout.avgPace && workout.avgPace > 0) {
      const existingPacePR = prs.find(
        (pr) => pr.exerciseName === "Fastest Pace" && pr.workoutType === "running"
      );
      if (!existingPacePR || workout.avgPace < existingPacePR.value) {
        const newPR: PersonalRecord = {
          id: "pr_fastest_pace",
          exerciseName: "Fastest Pace",
          workoutType: "running",
          value: workout.avgPace,
          unit: "min/km",
          date: workout.date,
          workoutId: workout.id,
        };
        if (existingPacePR) {
          const idx = prs.findIndex((pr) => pr.id === existingPacePR.id);
          prs[idx] = newPR;
        } else {
          prs.push(newPR);
        }
        newPRs.push(newPR);
      }
    }
  }

  if (newPRs.length > 0) {
    await AsyncStorage.setItem(KEYS.PERSONAL_RECORDS, JSON.stringify(prs));
  }

  return newPRs;
}

// ─── Workout Templates ──────────────────────────────────────────────────────

import { WorkoutTemplate } from "./types";

export async function getTemplates(): Promise<WorkoutTemplate[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.TEMPLATES);
    if (!raw) return [];
    return JSON.parse(raw) as WorkoutTemplate[];
  } catch {
    return [];
  }
}

export async function saveTemplate(template: WorkoutTemplate): Promise<void> {
  const templates = await getTemplates();
  const idx = templates.findIndex((t) => t.id === template.id);
  if (idx >= 0) {
    templates[idx] = template;
  } else {
    templates.unshift(template);
  }
  await AsyncStorage.setItem(KEYS.TEMPLATES, JSON.stringify(templates));
}

export async function deleteTemplate(id: string): Promise<void> {
  const templates = await getTemplates();
  const filtered = templates.filter((t) => t.id !== id);
  await AsyncStorage.setItem(KEYS.TEMPLATES, JSON.stringify(filtered));
}
