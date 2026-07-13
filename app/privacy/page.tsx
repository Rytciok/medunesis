import { PageShell } from "@/components/layout/page-shell";

export default function PrivacyPage() {
  return (
    <PageShell className="max-w-3xl space-y-4">
      <h1 className="text-3xl font-semibold">Privatumas</h1>
      <p className="text-muted-foreground">
        Laikinas privatumo puslapis MVP versijai. Galutinėje versijoje čia bus aprašytas prisijungimas, avilių įrašai, orų užklausos, mokėjimai ir duomenų saugojimas.
      </p>
    </PageShell>
  );
}
