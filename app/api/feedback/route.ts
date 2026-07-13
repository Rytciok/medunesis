import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPostHogClient } from "@/lib/posthog-server";

type FeedbackPayload = {
  email?: unknown;
  comment?: unknown;
  pagePath?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let payload: FeedbackPayload;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Nepavyko perskaityti formos duomenų." }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const comment = typeof payload.comment === "string" ? payload.comment.trim() : "";
  const pagePath = typeof payload.pagePath === "string" ? payload.pagePath.trim().slice(0, 2048) : null;

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Įvesk teisingą el. pašto adresą." }, { status: 400 });
  }

  if (!comment) {
    return NextResponse.json({ error: "Įrašyk komentarą." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Atsiliepimų saugojimas dar nesukonfigūruotas." }, { status: 503 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false
    }
  });

  const { error } = await supabase
    .from("feedback_submissions")
    .insert({ email, comment, page_path: pagePath || null });

  if (error) {
    console.error("Failed to save feedback submission", error.message);
    return NextResponse.json({ error: "Nepavyko išsaugoti atsiliepimo. Pabandyk dar kartą." }, { status: 500 });
  }

  const distinctId = request.headers.get("x-posthog-distinct-id") ?? "anonymous";
  const posthog = getPostHogClient();
  posthog.capture({
    distinctId,
    event: "feedback_saved",
    properties: {
      page_path: pagePath,
    },
  });
  await posthog.shutdown();

  return NextResponse.json({ ok: true });
}
