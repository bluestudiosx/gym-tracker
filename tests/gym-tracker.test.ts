import { describe, it, expect } from "vitest";
import {
  calcWorkoutVolume,
  formatDate,
  formatDuration,
  formatVolume,
  generateId,
  getGreeting,
  getStreakMessage,
  groupWorkoutsByMonth,
} from "../lib/helpers";
import { Exercise, Workout } from "../lib/types";
import { ALL_MEDALS } from "../lib/medals";

// ─── helpers ──────────────────────────────────────────────────────────────────

describe("generateId", () => {
  it("generates unique IDs", () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
    expect(typeof id1).toBe("string");
    expect(id1.length).toBeGreaterThan(0);
  });
});

describe("calcWorkoutVolume", () => {
  it("returns 0 for empty exercises", () => {
    expect(calcWorkoutVolume([])).toBe(0);
  });

  it("calculates volume for completed sets in kg", () => {
    const exercises: Exercise[] = [
      {
        id: "1",
        name: "Bench Press",
        muscleGroup: "Chest",
        sets: [
          { id: "s1", weight: 100, reps: 5, unit: "kg", completed: true },
          { id: "s2", weight: 100, reps: 5, unit: "kg", completed: true },
        ],
      },
    ];
    expect(calcWorkoutVolume(exercises)).toBe(1000);
  });

  it("excludes uncompleted sets", () => {
    const exercises: Exercise[] = [
      {
        id: "1",
        name: "Squat",
        muscleGroup: "Legs",
        sets: [
          { id: "s1", weight: 80, reps: 10, unit: "kg", completed: true },
          { id: "s2", weight: 80, reps: 10, unit: "kg", completed: false },
        ],
      },
    ];
    expect(calcWorkoutVolume(exercises)).toBe(800);
  });

  it("converts lbs to kg for volume calculation", () => {
    const exercises: Exercise[] = [
      {
        id: "1",
        name: "Deadlift",
        muscleGroup: "Back",
        sets: [
          { id: "s1", weight: 100, reps: 1, unit: "lbs", completed: true },
        ],
      },
    ];
    const vol = calcWorkoutVolume(exercises);
    // 100 lbs * 0.453592 = 45.3592 kg
    expect(vol).toBeCloseTo(45.3592, 2);
  });
});

describe("formatDuration", () => {
  it("formats seconds under a minute", () => {
    expect(formatDuration(45)).toBe("45s");
  });

  it("formats minutes", () => {
    expect(formatDuration(90)).toBe("1m 30s");
    expect(formatDuration(60)).toBe("1m");
  });

  it("formats hours", () => {
    expect(formatDuration(3600)).toBe("1h");
    expect(formatDuration(3660)).toBe("1h 1m");
  });
});

describe("formatVolume", () => {
  it("formats kg under 1000", () => {
    expect(formatVolume(500)).toBe("500 kg");
  });

  it("formats tonnes for 1000+", () => {
    expect(formatVolume(1500)).toBe("1.5t");
  });
});

describe("getStreakMessage", () => {
  it("returns start message for 0 streak", () => {
    expect(getStreakMessage(0)).toContain("Start");
  });

  it("returns appropriate messages for different streaks", () => {
    expect(getStreakMessage(1)).toContain("Great");
    expect(getStreakMessage(7)).toContain("7");
    expect(getStreakMessage(30)).toContain("30");
  });
});

describe("groupWorkoutsByMonth", () => {
  it("groups workouts by month", () => {
    const workouts: Workout[] = [
      { id: "1", name: "A", date: "2025-01-10T10:00:00Z", durationSeconds: 60, exercises: [], notes: "", photoUris: [], totalVolumeKg: 0, type: "gym" },
      { id: "2", name: "B", date: "2025-01-20T10:00:00Z", durationSeconds: 60, exercises: [], notes: "", photoUris: [], totalVolumeKg: 0, type: "gym" },
      { id: "3", name: "C", date: "2025-02-05T10:00:00Z", durationSeconds: 60, exercises: [], notes: "", photoUris: [], totalVolumeKg: 0, type: "gym" },
    ];
    const groups = groupWorkoutsByMonth(workouts);
    expect(groups.length).toBe(2);
    const jan = groups.find((g) => g.title.includes("January"));
    expect(jan?.data.length).toBe(2);
    const feb = groups.find((g) => g.title.includes("February"));
    expect(feb?.data.length).toBe(1);
  });

  it("returns empty array for no workouts", () => {
    expect(groupWorkoutsByMonth([])).toEqual([]);
  });
});

// ─── medals ───────────────────────────────────────────────────────────────────

describe("ALL_MEDALS", () => {
  it("has medals defined", () => {
    expect(ALL_MEDALS.length).toBeGreaterThan(0);
  });

  it("all medals have required fields", () => {
    for (const medal of ALL_MEDALS) {
      expect(medal.id).toBeTruthy();
      expect(medal.name).toBeTruthy();
      expect(medal.description).toBeTruthy();
      expect(medal.icon).toBeTruthy();
      expect(["bronze", "silver", "gold"]).toContain(medal.tier);
      expect(["consistency", "frequency", "volume"]).toContain(medal.category);
      expect(medal.criteria.target).toBeGreaterThan(0);
    }
  });

  it("has unique medal IDs", () => {
    const ids = ALL_MEDALS.map((m) => m.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("covers all three categories", () => {
    const categories = new Set(ALL_MEDALS.map((m) => m.category));
    expect(categories.has("consistency")).toBe(true);
    expect(categories.has("frequency")).toBe(true);
    expect(categories.has("volume")).toBe(true);
  });
});
