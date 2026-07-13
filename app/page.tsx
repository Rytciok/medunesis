import Link from "next/link";
import Image from "next/image";
import { HiveForm } from "@/components/hives/hive-form";
import { PageShell } from "@/components/layout/page-shell";
import { FeedbackForm } from "@/components/marketing/feedback-form";
import { HomeMapInsights } from "@/components/marketing/home-map-insights";
import { municipalities } from "@/lib/data/municipalities";
import { getWeatherForecast } from "@/services/weatherService";
import { scoreHoneyFlow } from "@/lib/scoring/honeyFlow";
import { getCurrentUser } from "@/lib/auth/user";

const SHOW_PERSONALISED_INSIGHTS = false;
const SHOW_LEGAL_LINKS = false;
const SHOW_BACKGROUND_ILLUSTRATIONS = false;
const HOME_SUBTITLES = {
  future: "Bitininkystės įžvalgos, paremtos orų sąlygomis ir tavo avilių duomenimis",
  mvp: "Sužinok bičių aktyvumą pagal orų prognozes tavo bityno lokacijoje"
} as const;

export default async function LandingPage() {
  const user = SHOW_PERSONALISED_INSIGHTS ? await getCurrentUser() : null;
  const selected = municipalities[0];
  const forecast = await getWeatherForecast(selected);
  const conditions = forecast.days.map(scoreHoneyFlow);

  return (
    <PageShell className="space-y-14">
      <section className="relative space-y-7">
        {SHOW_BACKGROUND_ILLUSTRATIONS ? (
          <>
            <Image
              src="/assets/home-decor/flowers-small.png"
              alt=""
              width={420}
              height={360}
              aria-hidden="true"
              className="pointer-events-none absolute left-6 top-20 hidden w-[160px] -rotate-6 opacity-40 mix-blend-multiply md:block"
            />
            <Image
              src="/assets/home-decor/honey-jar.png"
              alt=""
              width={360}
              height={360}
              aria-hidden="true"
              className="pointer-events-none absolute right-14 top-14 hidden w-[130px] rotate-6 opacity-40 mix-blend-multiply lg:block"
            />
            <Image
              src="/assets/home-decor/bee-single.png"
              alt=""
              width={300}
              height={260}
              aria-hidden="true"
              className="pointer-events-none absolute left-[24%] top-4 hidden w-[105px] rotate-12 opacity-45 mix-blend-multiply sm:block"
            />
            <Image
              src="/assets/home-decor/leaf-sprig.png"
              alt=""
              width={260}
              height={220}
              aria-hidden="true"
              className="pointer-events-none absolute right-[22%] top-28 hidden w-[105px] -rotate-12 opacity-30 mix-blend-multiply md:block"
            />
          </>
        ) : null}
        <div className="relative z-10 mx-auto max-w-3xl space-y-4 text-center">
          <h1 className="text-4xl font-semibold tracking-normal sm:text-6xl">Medonešis</h1>
          <p className="text-lg leading-8 text-muted-foreground">
            {HOME_SUBTITLES.mvp}
          </p>
        </div>
        <HomeMapInsights initialMunicipality={selected} initialConditions={conditions} />
      </section>

      <section className="feedback-section mx-auto grid w-full max-w-3xl gap-4">
        <h2 className="text-3xl font-semibold tracking-normal">Turi pastebėjimų?</h2>
        <FeedbackForm />
      </section>

      {SHOW_PERSONALISED_INSIGHTS ? (
        <section id="personalised-insights" className="relative mx-auto grid max-w-3xl scroll-mt-24 gap-6">
          <Image
            src="/assets/home-decor/smoker-small.png"
            alt=""
            width={420}
            height={430}
            aria-hidden="true"
            className="pointer-events-none absolute -left-48 -top-16 hidden w-[210px] -rotate-6 opacity-35 mix-blend-multiply md:block"
          />
          <Image
            src="/assets/home-decor/flowers.png"
            alt=""
            width={760}
            height={600}
            aria-hidden="true"
            className="pointer-events-none absolute -right-56 top-6 hidden w-[330px] opacity-35 mix-blend-multiply md:block"
          />
          <Image
            src="/assets/home-decor/hive-tool.png"
            alt=""
            width={560}
            height={360}
            aria-hidden="true"
            className="pointer-events-none absolute left-8 top-32 hidden w-[180px] -rotate-12 opacity-25 mix-blend-multiply lg:block"
          />
          <div className="personalised-copy relative z-10 space-y-3 text-center">
            <h2 className="text-3xl font-semibold tracking-normal">Gauk asmenines įžvalgas</h2>
            <p className="mx-auto max-w-2xl text-sm leading-6 text-muted-foreground">
              Susikurk bityną su tiksliu adresu, avilių skaičiumi, šeimų stiprumu ir medaus korpusais, kad Medonešis
              galėtų pritaikyti įžvalgas pagal tavo vietą ir konkrečią bityno situaciją.
            </p>
          </div>
          <div className="relative z-10">
            <HiveForm isSignedIn={Boolean(user)} />
          </div>
        </section>
      ) : null}

      <footer className="flex flex-col gap-3 border-t py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>Įžvalgos yra patariamojo pobūdžio ir priklauso nuo orų duomenų kokybės. Visada remkis bitininko patirtimi.</p>
        {SHOW_LEGAL_LINKS ? (
          <div className="flex gap-4">
            <Link href="/privacy">Privatumas</Link>
            <Link href="/terms">Sąlygos</Link>
          </div>
        ) : null}
      </footer>
    </PageShell>
  );
}
