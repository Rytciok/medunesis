import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { ApiaryList } from "@/components/hives/apiary-list";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/user";
import { mockApiaries, mockHives } from "@/lib/data/mockHives";

export default async function HivesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const hives = mockHives.filter((hive) => hive.userId === user.id);
  const apiaries = mockApiaries.filter((apiary) => apiary.userId === user.id);

  return (
    <PageShell className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Mano bitynai</h1>
          <p className="text-muted-foreground">Kurk bitynus ir tvarkyk juose esančius avilius.</p>
        </div>
        <Link href="/hives/new">
          <Button>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Pridėti bityną
          </Button>
        </Link>
      </div>
      <ApiaryList initialApiaries={apiaries} initialHives={hives} />
    </PageShell>
  );
}
