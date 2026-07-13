import { redirect } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { SubscriptionBanner } from "@/components/billing/subscription-banner";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cancelSubscriptionAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth/user";
import { getSubscriptionStatus } from "@/services/billingService";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const subscription = await getSubscriptionStatus(user.id);

  return (
    <PageShell className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Paskyra</h1>
        <p className="text-muted-foreground">Prisijungimo ir prenumeratos informacija.</p>
      </div>
      <SubscriptionBanner subscription={subscription} />
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profilis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p><span className="text-muted-foreground">El. paštas:</span> {user.email}</p>
            <p><span className="text-muted-foreground">Prisijungimo būdas:</span> {user.provider ?? "nežinoma"}</p>
            <div className="pt-2">
              <SignOutButton variant="outline" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Prenumerata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p><span className="text-muted-foreground">Būsena:</span> {subscription?.status ?? "nėra"}</p>
            <p><span className="text-muted-foreground">Planas:</span> {subscription?.plan ?? "nėra"}</p>
            <p><span className="text-muted-foreground">Kaina:</span> {subscription ? `${subscription.priceEur} EUR per metus` : "nėra"}</p>
            <p><span className="text-muted-foreground">Pradžia:</span> {subscription?.trialStart?.slice(0, 10) ?? "nėra"}</p>
            <p><span className="text-muted-foreground">Pabaiga:</span> {subscription?.trialEnd?.slice(0, 10) ?? "nėra"}</p>
            <form action={cancelSubscriptionAction}>
              <Button variant="destructive" type="submit">Atšaukti prenumeratą</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
