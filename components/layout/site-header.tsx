import Link from "next/link";
import Image from "next/image";
import { HeaderAddApiaryButton } from "@/components/layout/header-add-apiary-button";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/user";

const SHOW_ACCOUNT_NAV = false;

function getInitials(nameOrEmail: string) {
  const words = nameOrEmail
    .replace(/@.*$/, "")
    .split(/[\s._-]+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toLocaleUpperCase("lt-LT"))
    .join("") || "P";
}

export async function SiteHeader() {
  const user = SHOW_ACCOUNT_NAV ? await getCurrentUser() : null;
  const displayName = user?.name ?? user?.email ?? "";

  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="relative h-10 w-10 shrink-0">
            <Image src="/assets/bee-logo.png" alt="" fill sizes="40px" className="object-contain" aria-hidden="true" />
          </span>
          <span>Medonešis</span>
        </Link>
        {SHOW_ACCOUNT_NAV ? (
          user ? (
            <nav className="flex items-center gap-3">
              <Link href="/hives">
                <Button size="sm" variant="secondary">Mano bitynai</Button>
              </Link>
              <Link
                href="/account"
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                aria-label="Paskyra"
                title="Paskyra"
              >
                {user.avatarUrl ? (
                  <span
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url("${user.avatarUrl}")` }}
                    aria-hidden="true"
                  />
                ) : (
                  <span aria-hidden="true">{getInitials(displayName)}</span>
                )}
              </Link>
            </nav>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button size="sm" variant="outline">Prisijungti</Button>
              </Link>
              <HeaderAddApiaryButton />
            </div>
          )
        ) : null}
      </div>
    </header>
  );
}
