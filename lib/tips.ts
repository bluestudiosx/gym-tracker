import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Tip Types ───────────────────────────────────────────────────────────────

export interface TipOption {
  id: string;
  amount: number; // USD
  label: string;
  emoji: string;
  message: string;
}

export interface TipTransaction {
  id: string;
  amount: number;
  timestamp: string;
  message: string;
}

// ─── Tip Options ─────────────────────────────────────────────────────────────

export const TIP_OPTIONS: TipOption[] = [
  {
    id: "tip_1",
    amount: 0.99,
    label: "Coffee ☕",
    emoji: "☕",
    message: "Buy me a coffee!",
  },
  {
    id: "tip_2",
    amount: 2.99,
    label: "Lunch 🍕",
    emoji: "🍕",
    message: "Buy me lunch!",
  },
  {
    id: "tip_3",
    amount: 4.99,
    label: "Dinner 🍜",
    emoji: "🍜",
    message: "Buy me dinner!",
  },
  {
    id: "tip_4",
    amount: 9.99,
    label: "Gym Membership 💪",
    emoji: "💪",
    message: "Support my fitness journey!",
  },
];

// ─── Storage Keys ────────────────────────────────────────────────────────────

const TIPS_KEY = "@athlete_log/tips";

// ─── Tip History ─────────────────────────────────────────────────────────────

export async function addTipTransaction(amount: number, message: string): Promise<TipTransaction> {
  const transaction: TipTransaction = {
    id: `tip_${Date.now()}`,
    amount,
    timestamp: new Date().toISOString(),
    message,
  };

  const tips = await getTipHistory();
  tips.push(transaction);
  await AsyncStorage.setItem(TIPS_KEY, JSON.stringify(tips));
  return transaction;
}

export async function getTipHistory(): Promise<TipTransaction[]> {
  try {
    const data = await AsyncStorage.getItem(TIPS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading tip history:", error);
    return [];
  }
}

export async function getTotalTips(): Promise<number> {
  const tips = await getTipHistory();
  return tips.reduce((sum, tip) => sum + tip.amount, 0);
}

export async function getTipCount(): Promise<number> {
  const tips = await getTipHistory();
  return tips.length;
}

// ─── Tip Statistics ──────────────────────────────────────────────────────────

export interface TipStats {
  totalAmount: number;
  totalCount: number;
  averageAmount: number;
  largestTip: number;
  lastTipDate?: string;
}

export async function getTipStats(): Promise<TipStats> {
  const tips = await getTipHistory();
  const totalAmount = tips.reduce((sum, tip) => sum + tip.amount, 0);
  const totalCount = tips.length;
  const averageAmount = totalCount > 0 ? totalAmount / totalCount : 0;
  const largestTip = tips.length > 0 ? Math.max(...tips.map((t) => t.amount)) : 0;
  const lastTipDate = tips.length > 0 ? tips[tips.length - 1].timestamp : undefined;

  return {
    totalAmount: Math.round(totalAmount * 100) / 100,
    totalCount,
    averageAmount: Math.round(averageAmount * 100) / 100,
    largestTip,
    lastTipDate,
  };
}
