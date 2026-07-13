export type AppUser = {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  provider?: "google" | "apple" | "facebook" | "dev";
};

export async function getCurrentUser(): Promise<AppUser | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      id: "dev-user",
      email: "beekeeper@example.com",
      name: "Beekeeper Example",
      provider: "dev"
    };
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return null;
  const metadata = data.user.user_metadata;

  return {
    id: data.user.id,
    email: data.user.email,
    name: metadata.full_name ?? metadata.name,
    avatarUrl: metadata.avatar_url ?? metadata.picture,
    provider: (data.user.app_metadata.provider as AppUser["provider"]) ?? "dev"
  };
}
