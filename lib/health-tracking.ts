import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Health Tracking Types ───────────────────────────────────────────────────

export interface HealthEntry {
  id: string;
  date: string; // ISO date
  type: "sleep" | "water" | "nutrition";
  value: number;
  unit: string;
  notes?: string;
}

export interface SleepEntry extends HealthEntry {
  type: "sleep";
  value: number; // hours
  unit: "hours";
  quality?: "poor" | "fair" | "good" | "excellent";
}

export interface WaterEntry extends HealthEntry {
  type: "water";
  value: number; // ml
  unit: "ml";
}

export interface NutritionEntry extends HealthEntry {
  type: "nutrition";
  value: number; // calories
  unit: "kcal";
  protein?: number; // grams
  carbs?: number; // grams
  fat?: number; // grams
}

// ─── Storage Keys ────────────────────────────────────────────────────────────

const HEALTH_ENTRIES_KEY = "@gym_tracker/health_entries";

// ─── Sleep Tracking ──────────────────────────────────────────────────────────

export async function addSleepEntry(hours: number, quality?: string): Promise<SleepEntry> {
  const entry: SleepEntry = {
    id: `sleep_${Date.now()}`,
    date: new Date().toISOString(),
    type: "sleep",
    value: hours,
    unit: "hours",
    quality: (quality as any) || "good",
  };

  const entries = await getHealthEntries();
  entries.push(entry);
  await AsyncStorage.setItem(HEALTH_ENTRIES_KEY, JSON.stringify(entries));
  return entry;
}

export async function getSleepEntries(days: number = 30): Promise<SleepEntry[]> {
  const entries = await getHealthEntries();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return entries
    .filter((e): e is SleepEntry => e.type === "sleep" && new Date(e.date) >= cutoffDate)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getAverageSleep(days: number = 7): Promise<number> {
  const entries = await getSleepEntries(days);
  if (entries.length === 0) return 0;
  const total = entries.reduce((sum, e) => sum + e.value, 0);
  return Math.round((total / entries.length) * 10) / 10;
}

// ─── Water Tracking ──────────────────────────────────────────────────────────

export async function addWaterEntry(ml: number): Promise<WaterEntry> {
  const entry: WaterEntry = {
    id: `water_${Date.now()}`,
    date: new Date().toISOString(),
    type: "water",
    value: ml,
    unit: "ml",
  };

  const entries = await getHealthEntries();
  entries.push(entry);
  await AsyncStorage.setItem(HEALTH_ENTRIES_KEY, JSON.stringify(entries));
  return entry;
}

export async function getWaterEntries(days: number = 30): Promise<WaterEntry[]> {
  const entries = await getHealthEntries();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return entries
    .filter((e): e is WaterEntry => e.type === "water" && new Date(e.date) >= cutoffDate)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getTodayWaterIntake(): Promise<number> {
  const entries = await getWaterEntries(1);
  const today = new Date().toISOString().split("T")[0];
  return entries
    .filter((e) => e.date.split("T")[0] === today)
    .reduce((sum, e) => sum + e.value, 0);
}

// ─── Nutrition Tracking ──────────────────────────────────────────────────────

export async function addNutritionEntry(
  calories: number,
  protein?: number,
  carbs?: number,
  fat?: number
): Promise<NutritionEntry> {
  const entry: NutritionEntry = {
    id: `nutrition_${Date.now()}`,
    date: new Date().toISOString(),
    type: "nutrition",
    value: calories,
    unit: "kcal",
    protein,
    carbs,
    fat,
  };

  const entries = await getHealthEntries();
  entries.push(entry);
  await AsyncStorage.setItem(HEALTH_ENTRIES_KEY, JSON.stringify(entries));
  return entry;
}

export async function getNutritionEntries(days: number = 30): Promise<NutritionEntry[]> {
  const entries = await getHealthEntries();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return entries
    .filter((e): e is NutritionEntry => e.type === "nutrition" && new Date(e.date) >= cutoffDate)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getTodayCalories(): Promise<number> {
  const entries = await getNutritionEntries(1);
  const today = new Date().toISOString().split("T")[0];
  return entries
    .filter((e) => e.date.split("T")[0] === today)
    .reduce((sum, e) => sum + e.value, 0);
}

// ─── General Health Entries ──────────────────────────────────────────────────

export async function getHealthEntries(): Promise<HealthEntry[]> {
  try {
    const data = await AsyncStorage.getItem(HEALTH_ENTRIES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading health entries:", error);
    return [];
  }
}

export async function deleteHealthEntry(id: string): Promise<void> {
  const entries = await getHealthEntries();
  const filtered = entries.filter((e) => e.id !== id);
  await AsyncStorage.setItem(HEALTH_ENTRIES_KEY, JSON.stringify(filtered));
}

// ─── Health Summary ──────────────────────────────────────────────────────────

export interface HealthSummary {
  averageSleep: number;
  totalWaterToday: number;
  totalCaloriesToday: number;
  sleepQualityTrend: "improving" | "stable" | "declining";
  hydrationStatus: "dehydrated" | "adequate" | "optimal";
}

export async function getHealthSummary(): Promise<HealthSummary> {
  const avgSleep = await getAverageSleep(7);
  const waterToday = await getTodayWaterIntake();
  const caloresToday = await getTodayCalories();
  const sleepEntries = await getSleepEntries(7);

  // Determine sleep quality trend
  let sleepQualityTrend: "improving" | "stable" | "declining" = "stable";
  if (sleepEntries.length >= 3) {
    const recent = sleepEntries.slice(0, 3).reduce((sum, e) => sum + e.value, 0) / 3;
    const older = sleepEntries.slice(3, 6).reduce((sum, e) => sum + e.value, 0) / 3 || recent;
    if (recent > older + 0.5) sleepQualityTrend = "improving";
    else if (recent < older - 0.5) sleepQualityTrend = "declining";
  }

  // Determine hydration status (daily target: 2-3 liters)
  let hydrationStatus: "dehydrated" | "adequate" | "optimal" = "adequate";
  if (waterToday < 1500) hydrationStatus = "dehydrated";
  else if (waterToday >= 2500) hydrationStatus = "optimal";

  return {
    averageSleep: avgSleep,
    totalWaterToday: waterToday,
    totalCaloriesToday: caloresToday,
    sleepQualityTrend,
    hydrationStatus,
  };
}
