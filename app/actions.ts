"use server";

import { redirect } from "next/navigation";
import { cancelSubscription, startTrial } from "@/services/billingService";
import { getCurrentUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";

export async function startTrialAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await startTrial(user.id);
  redirect("/hives");
}

export async function cancelSubscriptionAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await cancelSubscription(user.id);
  redirect("/account");
}

export async function signOutAction() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  redirect("/login");
}
