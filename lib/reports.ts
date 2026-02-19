import { Workout, WorkoutType } from "./types";

// ─── Weekly Report ───────────────────────────────────────────────────────────

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  totalWorkouts: number;
  workoutsByType: Record<WorkoutType, number>;
  totalVolumeKg: number;
  totalDistanceKm: number;
  totalSwimMeters: number;
  totalCyclingKm: number;
  totalDurationMinutes: number;
  personalRecords: number;
  avgRating: number;
  streakDays: number;
  comparedToPrevWeek: {
    workouts: number; // +/- difference
    volume: number;
    distance: number;
  };
}

export interface MonthlyReport {
  month: string; // "2026-02"
  totalWorkouts: number;
  workoutsByType: Record<WorkoutType, number>;
  totalVolumeKg: number;
  totalDistanceKm: number;
  totalSwimMeters: number;
  totalCyclingKm: number;
  totalDurationMinutes: number;
  avgWorkoutsPerWeek: number;
  bestDay: string;
  comparedToPrevMonth: {
    workoutsPercent: number;
    volumePercent: number;
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getWeekBounds(date: Date): { start: Date; end: Date } {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  const start = new Date(d.setDate(diff));
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function isInRange(dateStr: string, start: Date, end: Date): boolean {
  const d = new Date(dateStr);
  return d >= start && d <= end;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ─── Generate Weekly Report ──────────────────────────────────────────────────

export function generateWeeklyReport(workouts: Workout[], referenceDate?: Date): WeeklyReport {
  const now = referenceDate || new Date();
  const { start, end } = getWeekBounds(now);

  // Previous week
  const prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - 7);
  const prevEnd = new Date(start);
  prevEnd.setMilliseconds(-1);

  const thisWeek = workouts.filter((w) => isInRange(w.date, start, end));
  const prevWeek = workouts.filter((w) => isInRange(w.date, prevStart, prevEnd));

  const workoutsByType: Record<WorkoutType, number> = { gym: 0, running: 0, swimming: 0, cycling: 0 };
  let totalVolume = 0;
  let totalDistance = 0;
  let totalSwim = 0;
  let totalCycling = 0;
  let totalDuration = 0;
  let ratingSum = 0;
  let ratingCount = 0;

  for (const w of thisWeek) {
    workoutsByType[w.type || "gym"]++;
    totalVolume += w.totalVolumeKg || 0;
    totalDistance += w.distance || 0;
    totalSwim += w.swimDistance || 0;
    totalCycling += w.cyclingDistance || 0;
    totalDuration += w.durationSeconds || 0;
    if (w.rating) { ratingSum += w.rating; ratingCount++; }
  }

  const prevVolume = prevWeek.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);
  const prevDistance = prevWeek.reduce((s, w) => s + (w.distance || 0), 0);

  // Calculate streak
  const sortedDates = [...new Set(workouts.map((w) => w.date.split("T")[0]))].sort().reverse();
  let streak = 0;
  const today = new Date().toISOString().split("T")[0];
  let checkDate = today;
  for (const d of sortedDates) {
    if (d === checkDate) {
      streak++;
      const prev = new Date(checkDate);
      prev.setDate(prev.getDate() - 1);
      checkDate = prev.toISOString().split("T")[0];
    } else if (d < checkDate) {
      break;
    }
  }

  return {
    weekStart: formatDate(start),
    weekEnd: formatDate(end),
    totalWorkouts: thisWeek.length,
    workoutsByType,
    totalVolumeKg: Math.round(totalVolume),
    totalDistanceKm: Math.round(totalDistance * 10) / 10,
    totalSwimMeters: totalSwim,
    totalCyclingKm: Math.round(totalCycling * 10) / 10,
    totalDurationMinutes: Math.round(totalDuration / 60),
    personalRecords: 0, // Would need PR tracking data
    avgRating: ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0,
    streakDays: streak,
    comparedToPrevWeek: {
      workouts: thisWeek.length - prevWeek.length,
      volume: Math.round(totalVolume - prevVolume),
      distance: Math.round((totalDistance - prevDistance) * 10) / 10,
    },
  };
}

// ─── Generate Monthly Report ─────────────────────────────────────────────────

export function generateMonthlyReport(workouts: Workout[], referenceDate?: Date): MonthlyReport {
  const now = referenceDate || new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999);

  const prevMonthStart = new Date(year, month - 1, 1);
  const prevMonthEnd = new Date(year, month, 0, 23, 59, 59, 999);

  const thisMonth = workouts.filter((w) => isInRange(w.date, monthStart, monthEnd));
  const prevMonth = workouts.filter((w) => isInRange(w.date, prevMonthStart, prevMonthEnd));

  const workoutsByType: Record<WorkoutType, number> = { gym: 0, running: 0, swimming: 0, cycling: 0 };
  let totalVolume = 0;
  let totalDistance = 0;
  let totalSwim = 0;
  let totalCycling = 0;
  let totalDuration = 0;

  // Count workouts per day to find best day
  const dayCount: Record<string, number> = {};
  for (const w of thisMonth) {
    workoutsByType[w.type || "gym"]++;
    totalVolume += w.totalVolumeKg || 0;
    totalDistance += w.distance || 0;
    totalSwim += w.swimDistance || 0;
    totalCycling += w.cyclingDistance || 0;
    totalDuration += w.durationSeconds || 0;
    const dayName = new Date(w.date).toLocaleDateString("en-US", { weekday: "long" });
    dayCount[dayName] = (dayCount[dayName] || 0) + 1;
  }

  const bestDay = Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
  const weeksInMonth = Math.ceil((monthEnd.getDate() - monthStart.getDate() + 1) / 7);

  const prevVolume = prevMonth.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);

  return {
    month: `${year}-${String(month + 1).padStart(2, "0")}`,
    totalWorkouts: thisMonth.length,
    workoutsByType,
    totalVolumeKg: Math.round(totalVolume),
    totalDistanceKm: Math.round(totalDistance * 10) / 10,
    totalSwimMeters: totalSwim,
    totalCyclingKm: Math.round(totalCycling * 10) / 10,
    totalDurationMinutes: Math.round(totalDuration / 60),
    avgWorkoutsPerWeek: Math.round((thisMonth.length / weeksInMonth) * 10) / 10,
    bestDay,
    comparedToPrevMonth: {
      workoutsPercent: prevMonth.length > 0 ? Math.round(((thisMonth.length - prevMonth.length) / prevMonth.length) * 100) : 0,
      volumePercent: prevVolume > 0 ? Math.round(((totalVolume - prevVolume) / prevVolume) * 100) : 0,
    },
  };
}

// ─── Export to CSV ───────────────────────────────────────────────────────────

export function workoutsToCSV(workouts: Workout[]): string {
  const headers = [
    "Date", "Name", "Type", "Duration (min)", "Volume (kg)",
    "Distance (km)", "Swim Distance (m)", "Cycling Distance (km)",
    "Avg Pace", "Rating", "Notes", "Exercises",
  ];

  const rows = workouts.map((w) => {
    const exercises = (w.exercises || [])
      .map((ex) => `${ex.name}: ${ex.sets.map((s) => `${s.weight}${s.unit}x${s.reps}`).join(", ")}`)
      .join(" | ");

    return [
      new Date(w.date).toLocaleDateString(),
      `"${w.name}"`,
      w.type || "gym",
      Math.round((w.durationSeconds || 0) / 60),
      w.totalVolumeKg || 0,
      w.distance || "",
      w.swimDistance || "",
      w.cyclingDistance || "",
      w.avgPace ? `${Math.floor(w.avgPace)}:${String(Math.round((w.avgPace % 1) * 60)).padStart(2, "0")} /km` : "",
      w.rating || "",
      `"${(w.notes || "").replace(/"/g, '""')}"`,
      `"${exercises.replace(/"/g, '""')}"`,
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

// ─── Share Text ──────────────────────────────────────────────────────────────

export function generateShareText(workout: Workout): string {
  const typeEmoji: Record<string, string> = { gym: "🏋️", running: "🏃", swimming: "🏊", cycling: "🚴" };
  const emoji = typeEmoji[workout.type || "gym"] || "💪";
  const duration = Math.round((workout.durationSeconds || 0) / 60);

  let text = `${emoji} ${workout.name}\n`;
  text += `⏱️ ${duration} min`;

  if (workout.type === "gym" || !workout.type) {
    text += ` | 🏋️ ${(workout.totalVolumeKg || 0).toLocaleString()} kg volume\n`;
    if (workout.exercises?.length) {
      text += `\nExercises:\n`;
      for (const ex of workout.exercises) {
        const bestSet = ex.sets.reduce((best, s) => (s.weight * s.reps > best.weight * best.reps ? s : best), ex.sets[0]);
        text += `• ${ex.name}: ${bestSet?.weight || 0}${bestSet?.unit || "kg"} × ${bestSet?.reps || 0} (${ex.sets.length} sets)\n`;
      }
    }
  } else if (workout.type === "running") {
    text += ` | 🏃 ${workout.distance || 0} km`;
    if (workout.avgPace) {
      const mins = Math.floor(workout.avgPace);
      const secs = Math.round((workout.avgPace % 1) * 60);
      text += ` | ⚡ ${mins}:${String(secs).padStart(2, "0")} /km`;
    }
    text += "\n";
  } else if (workout.type === "swimming") {
    text += ` | 🏊 ${workout.swimDistance || 0}m (${workout.laps || 0} laps)\n`;
  } else if (workout.type === "cycling") {
    text += ` | 🚴 ${workout.cyclingDistance || 0} km`;
    if (workout.avgSpeed) text += ` | ${workout.avgSpeed} km/h avg`;
    text += "\n";
  }

  if (workout.rating) text += `${"⭐".repeat(workout.rating)} Rating\n`;
  text += `\n📱 Tracked with AthleteLog`;

  return text;
}

export function generateWeeklyShareText(report: WeeklyReport): string {
  let text = `📊 Weekly Fitness Recap (${report.weekStart} - ${report.weekEnd})\n\n`;
  text += `💪 ${report.totalWorkouts} workouts`;
  if (report.comparedToPrevWeek.workouts !== 0) {
    text += ` (${report.comparedToPrevWeek.workouts > 0 ? "+" : ""}${report.comparedToPrevWeek.workouts} vs last week)`;
  }
  text += "\n";

  if (report.totalVolumeKg > 0) text += `🏋️ ${report.totalVolumeKg.toLocaleString()} kg lifted\n`;
  if (report.totalDistanceKm > 0) text += `🏃 ${report.totalDistanceKm} km run\n`;
  if (report.totalSwimMeters > 0) text += `🏊 ${report.totalSwimMeters}m swum\n`;
  if (report.totalCyclingKm > 0) text += `🚴 ${report.totalCyclingKm} km cycled\n`;
  text += `⏱️ ${report.totalDurationMinutes} min total\n`;
  if (report.streakDays > 0) text += `🔥 ${report.streakDays}-day streak\n`;
  if (report.avgRating > 0) text += `⭐ ${report.avgRating} avg rating\n`;

  text += `\n📱 Tracked with AthleteLog`;
  return text;
}
