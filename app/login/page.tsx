import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/user";

export default async function LoginPage() {
  const user = await getCurrentUser();

  return (
    <PageShell className="max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>{user ? "Jau esi prisijungęs" : "Prisijungti prie Medonešio"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {user ? (
            <>
              <p className="text-sm text-muted-foreground">
                Prisijungta kaip {user.email}. Jei nori išbandyti naują Google paskyrą, pirmiausia atsijunk.
              </p>
              <div className="grid gap-3">
                <Link href="/hives">
                  <Button className="w-full">Eiti į mano bitynus</Button>
                </Link>
              </div>
              <SignOutButton variant="secondary" className="w-full" />
            </>
          ) : (
            <OAuthButtons nextPath="/hives" />
          )}
        </CardContent>
      </Card>
    </PageShell>
  );
}
