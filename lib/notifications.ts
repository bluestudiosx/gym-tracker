import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NotificationSettings } from "./types";

const NOTIFICATION_SETTINGS_KEY = "@gym_tracker_notification_settings";

// Default notification settings
const DEFAULT_SETTINGS: NotificationSettings = {
  workoutReminders: false,
  reminderDays: [1, 3, 5], // Mon, Wed, Fri
  reminderTime: "07:00",
  streakAlerts: true,
  medalAlerts: true,
  prAlerts: true,
  weeklySummary: true,
  restDayReminders: false,
};

// ─── Setup ──────────────────────────────────────────────────────────────────

export async function setupNotifications() {
  // Set handler for foreground notifications
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  // Create Android notification channel
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("workout-reminders", {
      name: "Workout Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#0a7ea4",
    });

    await Notifications.setNotificationChannelAsync("achievements", {
      name: "Achievements & PRs",
      importance: Notifications.AndroidImportance.DEFAULT,
    });

    await Notifications.setNotificationChannelAsync("weekly-summary", {
      name: "Weekly Summary",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

// ─── Permissions ─────────────────────────────────────────────────────────────

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function checkNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

// ─── Settings ────────────────────────────────────────────────────────────────

export async function getNotificationSettings(): Promise<NotificationSettings> {
  try {
    const stored = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
    if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
  } catch (e) {
    console.error("Failed to load notification settings:", e);
  }
  return DEFAULT_SETTINGS;
}

export async function saveNotificationSettings(settings: NotificationSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
    // Reschedule notifications based on new settings
    await rescheduleAllNotifications(settings);
  } catch (e) {
    console.error("Failed to save notification settings:", e);
  }
}

// ─── Scheduling ──────────────────────────────────────────────────────────────

async function rescheduleAllNotifications(settings: NotificationSettings) {
  if (Platform.OS === "web") return;

  // Cancel all existing scheduled notifications
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Schedule workout reminders
  if (settings.workoutReminders) {
    await scheduleWorkoutReminders(settings);
  }

  // Schedule weekly summary
  if (settings.weeklySummary) {
    await scheduleWeeklySummary();
  }
}

async function scheduleWorkoutReminders(settings: NotificationSettings) {
  const [hours, minutes] = settings.reminderTime.split(":").map(Number);

  const motivationalMessages = [
    { title: "Time to train! 💪", body: "Your muscles are waiting. Let's crush today's workout!" },
    { title: "Workout time! 🔥", body: "Consistency is key. Keep your streak alive!" },
    { title: "Let's go! 🏋️", body: "Every rep counts. Time to get stronger!" },
    { title: "Rise and grind! ⚡", body: "Champions are made in the gym. Let's go!" },
    { title: "Don't skip today! 🎯", body: "Your future self will thank you for showing up." },
  ];

  for (const day of settings.reminderDays) {
    // day: 0=Sun, 1=Mon, ..., 6=Sat
    // Notifications weekday: 1=Sun, 2=Mon, ..., 7=Sat
    const notifWeekday = day + 1;
    const msg = motivationalMessages[day % motivationalMessages.length];

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: msg.title,
          body: msg.body,
          data: { type: "workout-reminder", url: "/workout/new" },
          ...(Platform.OS === "android" ? { channelId: "workout-reminders" } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          weekday: notifWeekday,
          hour: hours,
          minute: minutes,
          repeats: true,
        } as any,
      });
    } catch (e) {
      console.error(`Failed to schedule reminder for day ${day}:`, e);
    }
  }
}

async function scheduleWeeklySummary() {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Weekly Recap 📊",
        body: "Your weekly fitness summary is ready! Tap to see your progress.",
        data: { type: "weekly-summary", url: "/(tabs)/gym-stats" },
        ...(Platform.OS === "android" ? { channelId: "weekly-summary" } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        weekday: 1, // Sunday
        hour: 19,
        minute: 0,
        repeats: true,
      } as any,
    });
  } catch (e) {
    console.error("Failed to schedule weekly summary:", e);
  }
}

// ─── Instant Notifications ───────────────────────────────────────────────────

export async function sendPRNotification(exerciseName: string, newValue: number, unit: string) {
  if (Platform.OS === "web") return;
  const settings = await getNotificationSettings();
  if (!settings.prAlerts) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "New Personal Record! 🏆",
        body: `${exerciseName}: ${newValue} ${unit} — You're getting stronger!`,
        data: { type: "pr", url: "/(tabs)/records" },
        ...(Platform.OS === "android" ? { channelId: "achievements" } : {}),
      },
      trigger: null, // Immediate
    });
  } catch (e) {
    console.error("Failed to send PR notification:", e);
  }
}

export async function sendMedalNotification(medalName: string, tier: string) {
  if (Platform.OS === "web") return;
  const settings = await getNotificationSettings();
  if (!settings.medalAlerts) return;

  const tierEmoji = { bronze: "🥉", silver: "🥈", gold: "🥇", platinum: "💎" }[tier] || "🏅";

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${tierEmoji} Medal Earned!`,
        body: `You earned the ${tier.charAt(0).toUpperCase() + tier.slice(1)} "${medalName}" medal!`,
        data: { type: "medal", url: "/(tabs)/medals" },
        ...(Platform.OS === "android" ? { channelId: "achievements" } : {}),
      },
      trigger: null,
    });
  } catch (e) {
    console.error("Failed to send medal notification:", e);
  }
}

export async function sendStreakReminderNotification(currentStreak: number) {
  if (Platform.OS === "web") return;
  const settings = await getNotificationSettings();
  if (!settings.streakAlerts) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Don't break your streak! 🔥",
        body: `You're on a ${currentStreak}-day streak. Log a workout today to keep it going!`,
        data: { type: "streak-reminder", url: "/workout/new" },
        ...(Platform.OS === "android" ? { channelId: "workout-reminders" } : {}),
      },
      trigger: null,
    });
  } catch (e) {
    console.error("Failed to send streak reminder:", e);
  }
}

export async function sendMedalProximityNotification(medalName: string, remaining: number) {
  if (Platform.OS === "web") return;
  const settings = await getNotificationSettings();
  if (!settings.medalAlerts) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Almost there! 🎯",
        body: `Just ${remaining} more to earn the "${medalName}" medal!`,
        data: { type: "medal-proximity", url: "/(tabs)/medals" },
        ...(Platform.OS === "android" ? { channelId: "achievements" } : {}),
      },
      trigger: null,
    });
  } catch (e) {
    console.error("Failed to send medal proximity notification:", e);
  }
}

export async function sendRestDayReminder(consecutiveDays: number) {
  if (Platform.OS === "web") return;
  const settings = await getNotificationSettings();
  if (!settings.restDayReminders) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Rest Day Reminder 😴",
        body: `You've trained ${consecutiveDays} days in a row. Consider taking a rest day for recovery!`,
        data: { type: "rest-day" },
        ...(Platform.OS === "android" ? { channelId: "workout-reminders" } : {}),
      },
      trigger: null,
    });
  } catch (e) {
    console.error("Failed to send rest day reminder:", e);
  }
}

// ─── Utility ─────────────────────────────────────────────────────────────────

export async function getScheduledNotifications() {
  if (Platform.OS === "web") return [];
  return Notifications.getAllScheduledNotificationsAsync();
}

export async function cancelAllNotifications() {
  if (Platform.OS === "web") return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
