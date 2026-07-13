"use client";

import { useState } from "react";
import { Apple, Facebook } from "lucide-react";
import posthog from "posthog-js";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

type AuthProvider = "google" | "apple" | "facebook";

const authNotConfiguredMessage =
  "Auth is not configured yet. Add Supabase environment variables and enable this provider.";

type OAuthButtonsProps = {
  nextPath?: string;
};

export function OAuthButtons({ nextPath = "/hives" }: OAuthButtonsProps) {
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingProvider, setPendingProvider] = useState<AuthProvider | null>(null);

  const signIn = async (provider: AuthProvider) => {
    setAuthError(null);

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setAuthError(authNotConfiguredMessage);
      return;
    }

    posthog.capture("oauth_login_initiated", { provider });

    setPendingProvider(provider);
    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", nextPath);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: callbackUrl.toString(),
        queryParams: provider === "google" ? { prompt: "select_account" } : undefined
      }
    });

    if (error) {
      setAuthError(error.message);
      setPendingProvider(null);
    }
  };

  return (
    <div className="grid gap-3">
      {authError ? <Alert>{authError}</Alert> : null}
      <Button type="button" disabled={pendingProvider !== null} onClick={() => signIn("google")}>
        <GoogleIcon />
        {pendingProvider === "google" ? "Jungiama..." : "Tęsti su Google"}
      </Button>
      <Button type="button" variant="outline" disabled={pendingProvider !== null} onClick={() => signIn("apple")}>
        <Apple className="h-4 w-4" aria-hidden="true" />
        {pendingProvider === "apple" ? "Jungiama..." : "Tęsti su Apple"}
      </Button>
      <Button type="button" variant="outline" disabled={pendingProvider !== null} onClick={() => signIn("facebook")}>
        <Facebook className="h-4 w-4" aria-hidden="true" />
        {pendingProvider === "facebook" ? "Jungiama..." : "Tęsti su Facebook"}
      </Button>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.78-.07-1.53-.2-2.23H12v4.22h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.32 2.98-7.52Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.25l-3.24-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.41 14.08a6 6 0 0 1 0-3.16V8.33H3.06a10 10 0 0 0 0 8.34l3.35-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.8c1.47 0 2.79.51 3.82 1.5l2.87-2.87A9.64 9.64 0 0 0 12 2a10 10 0 0 0-8.94 5.67l3.35 2.59C7.2 7.9 9.4 5.8 12 5.8Z"
      />
    </svg>
  );
}
