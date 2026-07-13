import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPostHogClient } from "@/lib/posthog-server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextParam = requestUrl.searchParams.get("next");
  const next = nextParam?.startsWith("/") ? nextParam : "/hives";
  const errorUrl = new URL("/hives/new", requestUrl.origin);
  errorUrl.searchParams.set("auth_error", "oauth_failed");

  if (code && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const user = data.user;
      if (user) {
        const posthog = getPostHogClient();
        posthog.identify({
          distinctId: user.id,
          properties: {
            email: user.email,
            provider: user.app_metadata?.provider,
          },
        });
        posthog.capture({
          distinctId: user.id,
          event: "user_signed_in",
          properties: {
            provider: user.app_metadata?.provider,
          },
        });
        await posthog.shutdown();
      }
      return NextResponse.redirect(new URL(next, requestUrl.origin));
    }
  }

  return NextResponse.redirect(errorUrl);
}
