import { redirect } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { HiveForm } from "@/components/hives/hive-form";
import { Alert } from "@/components/ui/alert";
import { getCurrentUser } from "@/lib/auth/user";

export default async function NewHivePage({
  searchParams
}: {
  searchParams: Promise<{ auth_error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { auth_error: authError } = await searchParams;

  return (
    <PageShell className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Pridėti bityną</h1>
        <p className="text-muted-foreground">Įvesk bityno vietą ir avilių informaciją.</p>
      </div>
      {authError === "oauth_failed" ? (
        <Alert>Nepavyko prisijungti per pasirinktą platformą. Bandyk dar kartą arba patikrink OAuth nustatymus.</Alert>
      ) : null}
      <HiveForm isSignedIn />
    </PageShell>
  );
}
