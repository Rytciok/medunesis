export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "active_pending_payment_integration"
  | "cancelled"
  | "expired";

export type Subscription = {
  id: string;
  userId: string;
  status: SubscriptionStatus;
  plan: "yearly";
  priceEur: number;
  trialStart?: string;
  trialEnd?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
  cancelledAt?: string;
};
