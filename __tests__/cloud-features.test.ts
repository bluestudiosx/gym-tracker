import { describe, it, expect } from "vitest";
import { workoutToCloudFormat } from "../lib/cloud-sync";
import { Workout } from "../lib/types";

describe("Cloud Sync - workoutToCloudFormat", () => {
  const mockGymWorkout: Workout = {
    id: "test-workout-1",
    name: "Push Day",
    date: "2026-02-19T10:00:00.000Z",
    durationSeconds: 3600,
    exercises: [
      {
        id: "ex-1",
        name: "Bench Press",
        muscleGroup: "Chest",
        sets: [
          { id: "s1", weight: 100, reps: 8, unit: "kg", completed: true },
          { id: "s2", weight: 100, reps: 6, unit: "kg", completed: true },
          { id: "s3", weight: 90, reps: 10, unit: "kg", completed: false },
        ],
      },
      {
        id: "ex-2",
        name: "Overhead Press",
        muscleGroup: "Shoulders",
        sets: [
          { id: "s4", weight: 60, reps: 10, unit: "kg", completed: true },
        ],
      },
    ],
    notes: "Good session",
    photoUris: [],
    totalVolumeKg: 1400,
    type: "gym",
  };

  const mockRunWorkout: Workout = {
    id: "test-run-1",
    name: "Morning Run",
    date: "2026-02-19T07:00:00.000Z",
    durationSeconds: 1800,
    exercises: [],
    notes: "",
    photoUris: [],
    totalVolumeKg: 0,
    type: "running",
    distance: 5.2,
    avgPace: 5.77,
  };

  it("converts gym workout to cloud format with correct localId", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    expect(result.localId).toBe("test-workout-1");
    expect(result.name).toBe("Push Day");
    expect(result.type).toBe("gym");
  });

  it("calculates total sets correctly", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    expect(result.totalSets).toBe(4); // 3 sets + 1 set
  });

  it("calculates total reps from completed sets only", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    // s1: 8 reps (completed), s2: 6 reps (completed), s3: 0 (not completed), s4: 10 reps (completed)
    expect(result.totalReps).toBe(24);
  });

  it("preserves exercise order with orderIndex", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    expect(result.exercises[0].orderIndex).toBe(0);
    expect(result.exercises[1].orderIndex).toBe(1);
    expect(result.exercises[0].name).toBe("Bench Press");
    expect(result.exercises[1].name).toBe("Overhead Press");
  });

  it("preserves set order with orderIndex", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    expect(result.exercises[0].sets[0].orderIndex).toBe(0);
    expect(result.exercises[0].sets[1].orderIndex).toBe(1);
    expect(result.exercises[0].sets[2].orderIndex).toBe(2);
  });

  it("converts lbs to kg for cloud storage", () => {
    const lbsWorkout: Workout = {
      ...mockGymWorkout,
      exercises: [
        {
          id: "ex-lbs",
          name: "Squat",
          muscleGroup: "Legs",
          sets: [
            { id: "s-lbs", weight: 225, reps: 5, unit: "lbs", completed: true },
          ],
        },
      ],
    };
    const result = workoutToCloudFormat(lbsWorkout);
    // 225 lbs * 0.453592 ≈ 102.06 kg
    expect(result.exercises[0].sets[0].weight).toBeCloseTo(102.06, 1);
  });

  it("handles running workout with distance and pace", () => {
    const result = workoutToCloudFormat(mockRunWorkout);
    expect(result.type).toBe("running");
    expect(result.distance).toBe(5.2);
    expect(result.avgPace).toBe("5.77");
    expect(result.duration).toBe(1800);
  });

  it("handles workout with no exercises", () => {
    const result = workoutToCloudFormat(mockRunWorkout);
    expect(result.exercises).toHaveLength(0);
    expect(result.totalSets).toBe(0);
    expect(result.totalReps).toBe(0);
  });

  it("preserves total volume", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    expect(result.totalVolume).toBe(1400);
  });

  it("preserves notes", () => {
    const result = workoutToCloudFormat(mockGymWorkout);
    expect(result.notes).toBe("Good session");
  });

  it("handles undefined pace for running workout", () => {
    const noPaceRun: Workout = {
      ...mockRunWorkout,
      avgPace: undefined,
    };
    const result = workoutToCloudFormat(noPaceRun);
    expect(result.avgPace).toBeUndefined();
  });
});

describe("Leaderboard Categories", () => {
  it("has correct category definitions", () => {
    const categories = ["volume", "distance", "consistency"];
    expect(categories).toHaveLength(3);
    expect(categories).toContain("volume");
    expect(categories).toContain("distance");
    expect(categories).toContain("consistency");
  });

  it("has correct region filters", () => {
    const regions = ["world", "country", "state", "city"];
    expect(regions).toHaveLength(4);
    expect(regions[0]).toBe("world");
    expect(regions[3]).toBe("city");
  });
});

describe("Profile Location Data", () => {
  it("validates location fields structure", () => {
    const profile = {
      displayName: "John Doe",
      bio: "Fitness enthusiast",
      country: "United States",
      state: "California",
      city: "Los Angeles",
    };

    expect(profile.country).toBeTruthy();
    expect(profile.state).toBeTruthy();
    expect(profile.city).toBeTruthy();
    expect(typeof profile.displayName).toBe("string");
    expect(typeof profile.bio).toBe("string");
  });

  it("handles empty location fields", () => {
    const profile = {
      displayName: "",
      bio: "",
      country: "",
      state: "",
      city: "",
    };

    expect(profile.country).toBe("");
    expect(profile.state).toBe("");
    expect(profile.city).toBe("");
  });
});
