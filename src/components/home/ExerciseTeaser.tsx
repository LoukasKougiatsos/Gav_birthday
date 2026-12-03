"use client";

import { useEffect, useState } from "react";
import { todaysExercise, buffLevel, BUFF_STAGES } from "@/lib/exercise";
import { TeaserTile, TilePainting } from "@/components/home/TeaserTile";
import { SECTION_PAINTING } from "@/design/tokens";

interface TeaserState {
  exercisedToday: boolean;
  level: number;
}

export function ExerciseTeaser({ n, section }: { n: number; section: string }) {
  const [state, setState] = useState<TeaserState | null>(null);

  useEffect(() => {
    // One-time sync from localStorage on mount, see ClinicGame.tsx for the
    // fuller rationale. No "answered but said no" state anymore - see
    // ExerciseCheckIn.tsx, silence already means "didn't exercise."
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({
      exercisedToday: todaysExercise()?.exercised ?? false,
      level: buffLevel(),
    });
  }, []);

  return (
    <TeaserTile
      href="/exercise"
      n={n}
      section={section}
      picture={<TilePainting src={SECTION_PAINTING.exercise} />}
      value={state ? (state.exercisedToday ? "Έγινε σήμερα" : "Έκανες σήμερα;") : undefined}
      meta={state ? `Επίπεδο ${state.level} από ${BUFF_STAGES}` : undefined}
      metaAccent
      waiting={state ? !state.exercisedToday : false}
    />
  );
}
