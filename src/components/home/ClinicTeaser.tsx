"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dailySeed } from "@/lib/seed";
import {
  getTodaysCase,
  hasAnsweredToday,
  currentDisplayStreak,
  loadProgress,
  streakLabel,
  type Gender,
} from "@/lib/clinic";
import { AnimalSprite } from "@/components/clinic/AnimalSprite";
import { ChapterLabel } from "@/components/home/TeaserTile";

interface TeaserState {
  answeredToday: boolean;
  streak: number;
  caseId: string;
  speciesEl: string;
  gender: Gender;
}

/** "Τάισέ τον / την / το" - the object pronoun agrees with the species
 * noun's grammatical gender. */
const FEED_LABEL: Record<Gender, string> = {
  m: "Τάισέ τον",
  f: "Τάισέ την",
  n: "Τάισέ το",
};

/**
 * Home's lead chapter: today's Clinic patient, its painted portrait on a
 * pale disc, its Greek name as the headline, and the call to feed it. Reads
 * the real case for today (the same one the Clinic will show) on mount.
 */
export function ClinicTeaser({ n, section }: { n: number; section: string }) {
  const [state, setState] = useState<TeaserState | null>(null);

  useEffect(() => {
    const today = dailySeed();
    const progress = loadProgress();
    const todaysCase = getTodaysCase(progress, undefined, today);
    // One-time sync from external state (localStorage + today's date) into
    // React state on mount, see ClinicGame.tsx for the fuller rationale.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({
      answeredToday: hasAnsweredToday(progress, today),
      streak: currentDisplayStreak(progress, today),
      caseId: todaysCase.id,
      speciesEl: todaysCase.speciesEl,
      gender: todaysCase.gender,
    });
  }, []);

  const waiting = state ? !state.answeredToday : false;

  return (
    <Link
      href="/clinic"
      className="press col-span-full grid grid-cols-1 border-b border-rule pt-5 pb-6 !text-ink lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-8"
      aria-busy={!state || undefined}
    >
      <div className="relative grid h-[250px] place-items-center lg:order-2 lg:h-[320px]">
        <div
          className="absolute h-[230px] w-[230px] rounded-full lg:h-[300px] lg:w-[300px]"
          style={{
            background:
              "radial-gradient(circle at 45% 40%, #EEF0E6 0%, #E7E8DA 55%, rgb(231 232 218 / 0) 71%)",
          }}
          aria-hidden="true"
        />
        <div className="relative h-[236px] w-[236px] lg:h-[300px] lg:w-[300px]">
          {state && <AnimalSprite caseId={state.caseId} preload unoptimized />}
        </div>
      </div>

      <div className="mt-1 lg:mt-0">
        <ChapterLabel n={n} section={section} waiting={waiting} />
        {state ? (
          <>
            <p className="mt-3.5 font-display text-[19px] text-ink/65 italic">
              {state.answeredToday ? "Ολοκληρώθηκε σήμερα" : "Σε περιμένει"}
            </p>
            <h3 className="mt-0.5 font-display text-[40px] leading-none font-medium tracking-[-0.01em] break-words hyphens-auto lg:text-[58px]">
              {state.speciesEl}
            </h3>
            {state.streak > 0 && <p className="mt-2.5 text-[15.5px] text-terracotta">{streakLabel(state.streak)}</p>}
            <span
              className={`mt-5 inline-flex min-h-11 items-center gap-2.5 rounded-full px-5 text-[15.5px] font-medium tracking-[0.01em] ${
                state.answeredToday ? "border border-rule-strong text-ink" : "bg-ink text-paper"
              }`}
            >
              {state.answeredToday ? "Άνοιξε το Ιατρείο" : FEED_LABEL[state.gender]}
              <span aria-hidden="true" className="text-[17px] leading-none">
                →
              </span>
            </span>
          </>
        ) : (
          <div className="mt-4 flex flex-col gap-3" aria-hidden="true">
            <span className="h-4 w-28 animate-pulse rounded-[3px] bg-sand/50" />
            <span className="h-9 w-56 animate-pulse rounded-[3px] bg-sand/50" />
            <span className="mt-2 h-11 w-36 animate-pulse rounded-full bg-sand/50" />
          </div>
        )}
      </div>
    </Link>
  );
}
