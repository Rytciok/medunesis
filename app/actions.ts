"use server";

import { redirect } from "next/navigation";
import { cancelSubscription, startTrial } from "@/services/billingService";
import { getCurrentUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import { getPostHogClient } from "@/lib/posthog-server";

export async function startTrialAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const subscription = await startTrial(user.id);
  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: user.id,
    event: "trial_started",
    properties: {
      plan: subscription.plan,
      price_eur: subscription.priceEur,
      trial_end: subscription.trialEnd,
    },
  });
  await posthog.shutdown();
  redirect("/hives");
}

export async function cancelSubscriptionAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await cancelSubscription(user.id);
  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: user.id,
    event: "subscription_cancelled",
  });
  await posthog.shutdown();
  redirect("/account");
}

export async function signOutAction() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const posthog = getPostHogClient();
      posthog.capture({
        distinctId: user.id,
        event: "user_signed_out",
      });
      await posthog.shutdown();
    }
    await supabase.auth.signOut();
  }

  redirect("/login");
}
