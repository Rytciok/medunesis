import { Subscription } from "@/lib/billing/types";

const mockSubscriptions = new Map<string, Subscription>();

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function normalizeStatus(subscription: Subscription): Subscription {
  if (subscription.status === "trialing" && subscription.trialEnd && new Date(subscription.trialEnd) < new Date()) {
    return { ...subscription, status: "active_pending_payment_integration" };
  }
  return subscription;
}

export async function startTrial(userId: string): Promise<Subscription> {
  const now = new Date();
  const subscription: Subscription = {
    id: `sub_${userId}`,
    userId,
    status: "trialing",
    plan: "yearly",
    priceEur: 2.99,
    trialStart: now.toISOString(),
    trialEnd: addDays(now, 7).toISOString(),
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: addDays(now, 365).toISOString(),
    cancelAtPeriodEnd: false
  };
  mockSubscriptions.set(userId, subscription);
  return subscription;
}

export async function getSubscriptionStatus(userId: string): Promise<Subscription | null> {
  const existing = mockSubscriptions.get(userId);
  if (existing) return normalizeStatus(existing);

  if (userId === "dev-user") {
    return startTrial(userId);
  }

  return null;
}

export async function cancelSubscription(userId: string): Promise<Subscription | null> {
  const subscription = await getSubscriptionStatus(userId);
  if (!subscription) return null;
  const cancelled: Subscription = {
    ...subscription,
    status: "cancelled",
    cancelledAt: new Date().toISOString(),
    cancelAtPeriodEnd: false
  };
  mockSubscriptions.set(userId, cancelled);
  return cancelled;
}

export function hasPremiumAccess(subscription: Subscription | null) {
  if (!subscription) return false;
  if (subscription.status === "active" || subscription.status === "active_pending_payment_integration") return true;
  if (subscription.status === "trialing" && subscription.trialEnd) {
    return new Date(subscription.trialEnd) > new Date();
  }
  return false;
}

export function trialDaysLeft(subscription: Subscription | null) {
  if (!subscription?.trialEnd) return 0;
  return Math.max(0, Math.ceil((new Date(subscription.trialEnd).getTime() - Date.now()) / 86400000));
}
