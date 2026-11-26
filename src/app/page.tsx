import { Greeting } from "@/components/home/Greeting";
import { WeatherCard } from "@/components/home/WeatherCard";
import { DaysCounter } from "@/components/home/DaysCounter";
import { ClinicTeaser } from "@/components/home/ClinicTeaser";
import { ExerciseTeaser } from "@/components/home/ExerciseTeaser";
import { PlantsTeaser } from "@/components/home/PlantsTeaser";
import { DiscoverTeaser } from "@/components/home/DiscoverTeaser";
import { TheatreTeaser } from "@/components/home/TheatreTeaser";
import { AnimalsTeaser } from "@/components/home/AnimalsTeaser";
import { NotificationSettings } from "@/components/push/NotificationSettings";
import { BrandMark } from "@/components/icons/NavIcons";
import { Ornament } from "@/components/ui/Plate";
import { NAV_SECTIONS } from "@/lib/nav";

// Greeting/days-counter are date-based - keep this route dynamic rather than
// statically cached across deploys.
export const dynamic = "force-dynamic";

const label = (key: string) => NAV_SECTIONS.find((s) => s.key === key)?.label ?? key;

/*
  Layout (iPhone)                         Desktop (lg)
  ┌──────────────────────┐                ┌─────────────┬──────────────┐
  │ painting, full-bleed │                │ date        │              │
  │ date + greeting      │                │ greeting    │   painting   │
  │ ~~ fades to paper ~~ │                │ weather     │  (tall plate)│
  └──────────────────────┘                │ wreath      │              │
  weather, suggestion                     └─────────────┴──────────────┘
  wreath + days                           Σήμερα: clinic (art right),
  "Σήμερα" chapters i.–v.                 then four chapters in a row
  ornament, dachshund / cute corner       ornament, plates, notifications
  notifications, colophon
*/
export default function HomePage() {
  return (
    <div>
      <div className="mx-auto lg:grid lg:max-w-[1180px] lg:grid-cols-[1fr_1.05fr] lg:gap-x-[72px] lg:px-[var(--gutter)] lg:pt-10 lg:[grid-template-areas:'text_img'_'lede_img']">
        <Greeting />
        <div className="relative -mt-[34px] px-[var(--gutter)] lg:mt-10 lg:px-0 lg:[grid-area:lede]">
          <WeatherCard />
          <DaysCounter />
        </div>
      </div>

      <div
        className="mx-auto max-w-[1180px] px-[var(--gutter)]"
        style={{ paddingBottom: "calc(3rem + env(safe-area-inset-bottom))" }}
      >
        <section aria-labelledby="today-heading">
          <div className="mt-11 mb-2 flex items-center gap-3.5 lg:mt-16">
            <h2 id="today-heading" className="font-display text-[34px] font-medium">
              Σήμερα
            </h2>
            <div className="h-px flex-1 bg-rule" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-[30px] lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10">
            <ClinicTeaser n={1} section={label("clinic")} />
            <ExerciseTeaser n={2} section={label("exercise")} />
            <PlantsTeaser n={3} section={label("plants")} />
            <DiscoverTeaser n={4} section={label("discover")} />
            <TheatreTeaser n={5} section={label("theatre")} />
          </div>
        </section>

        <Ornament className="mt-14" />

        <div className="mt-14 lg:mt-16">
          <AnimalsTeaser />
        </div>

        <div className="mx-auto mt-12 max-w-[620px]">
          <NotificationSettings />
        </div>

        <footer className="flex justify-center pt-12">
          <BrandMark className="h-[22px] w-[22px]" strokeWidth={1.1} />
        </footer>
      </div>
    </div>
  );
}
