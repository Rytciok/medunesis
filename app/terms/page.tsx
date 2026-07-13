import { PageShell } from "@/components/layout/page-shell";

export default function TermsPage() {
  return (
    <PageShell className="max-w-3xl space-y-4">
      <h1 className="text-3xl font-semibold">Sąlygos</h1>
      <p className="text-muted-foreground">
        Laikinas sąlygų puslapis MVP versijai. Medonešio įžvalgos yra patariamojo pobūdžio ir turėtų būti derinamos su bitininko patirtimi.
      </p>
    </PageShell>
  );
}
