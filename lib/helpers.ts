import { Exercise, Workout } from "./types";

// ─── ID Generation ────────────────────────────────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── Volume Calculation ───────────────────────────────────────────────────────

export function calcWorkoutVolume(exercises: Exercise[]): number {
  return exercises.reduce((total, ex) => {
    return (
      total +
      ex.sets.reduce((setTotal, set) => {
        if (!set.completed) return setTotal;
        const weightKg = set.unit === "lbs" ? set.weight * 0.453592 : set.weight;
        return setTotal + weightKg * set.reps;
      }, 0)
    );
  }, 0);
}

// ─── Date Formatting ──────────────────────────────────────────────────────────

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const workoutDay = new Date(date);
  workoutDay.setHours(0, 0, 0, 0);

  if (workoutDay.getTime() === today.getTime()) return "Today";
  if (workoutDay.getTime() === yesterday.getTime()) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatFullDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatMonthYear(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

// ─── Duration Formatting ──────────────────────────────────────────────────────

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return remainMins > 0 ? `${hrs}h ${remainMins}m` : `${hrs}h`;
}

// ─── Volume Formatting ────────────────────────────────────────────────────────

export function formatVolume(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return `${Math.round(kg).toLocaleString()} kg`;
}

// ─── Greeting ─────────────────────────────────────────────────────────────────

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ─── Workout Grouping ─────────────────────────────────────────────────────────

export function groupWorkoutsByMonth(workouts: Workout[]): { title: string; data: Workout[] }[] {
  const groups: Record<string, Workout[]> = {};
  for (const workout of workouts) {
    const key = formatMonthYear(workout.date);
    if (!groups[key]) groups[key] = [];
    groups[key].push(workout);
  }
  return Object.entries(groups).map(([title, data]) => ({ title, data }));
}

// ─── Motivational Messages ────────────────────────────────────────────────────

export function getStreakMessage(streak: number): string {
  if (streak === 0) return "Start your streak today!";
  if (streak === 1) return "Great start! Keep it going!";
  if (streak < 7) return `${streak} days strong! 🔥`;
  if (streak < 14) return `${streak} days! You're on fire! 🔥`;
  if (streak < 30) return `${streak} days! Absolutely crushing it! 💪`;
  return `${streak} days! You're a legend! 👑`;
}
