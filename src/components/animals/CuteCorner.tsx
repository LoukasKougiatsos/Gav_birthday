"use client";

import { useEffect, useState } from "react";
import { fetchCuteAnimal, type CuteAnimal } from "@/lib/animals";
import { dailySeed } from "@/lib/seed";
import { getItem, setItem } from "@/lib/storage";

type State = { status: "loading" } | { status: "ready"; animal: CuteAnimal } | { status: "error" };

interface CachedAnimal {
  date: string;
  animal: CuteAnimal;
}

/** The day's cute animal - a real photo (or clip) from the APIs, mounted
 * on a paper mat inside a hairline frame so it sits in the book. Odd aspect
 * ratios are shown whole on the mat rather than cropped. */
export function CuteCorner() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const today = dailySeed();
    const cached = getItem<CachedAnimal | null>("cuteCorner", null);
    if (cached && cached.date === today) {
      // One-time sync from external state (localStorage) into React state on
      // mount, see ClinicGame.tsx for the fuller rationale.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({ status: "ready", animal: cached.animal });
      return;
    }

    fetchCuteAnimal()
      .then((animal) => {
        setItem<CachedAnimal>("cuteCorner", { date: today, animal });
        setState({ status: "ready", animal });
      })
      .catch(() => setState({ status: "error" }));
  }, []);

  return (
    <section aria-labelledby="cute-corner-heading">
      <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-rule pb-2.5">
        <h2 id="cute-corner-heading" className="font-display text-[27px] leading-tight font-medium">
          Χαριτωμένη γωνιά
        </h2>
        <span className="font-display text-[15px] text-ink/60 italic">για σήμερα</span>
      </div>
      <div className="sb-frame">
        {/* The photo sets its own height (capped), so it fills the frame's
            width instead of floating on a wide mat. */}
        <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden bg-plate">
          {state.status === "ready" && state.animal.isVideo && (
            <video
              src={state.animal.imageUrl}
              className="sb-photo block max-h-[440px] w-auto max-w-full"
              autoPlay
              muted
              loop
              playsInline
            />
          )}
          {state.status === "ready" && !state.animal.isVideo && (
            // eslint-disable-next-line @next/next/no-img-element -- external, unpredictable source domain
            <img src={state.animal.imageUrl} alt={state.animal.kind} className="sb-photo block max-h-[440px] w-auto max-w-full" />
          )}
          {state.status === "loading" && <div className="absolute inset-0 animate-pulse bg-sand/40" />}
          {state.status === "error" && (
            <p className="flex items-center justify-center px-6 text-center font-display text-[17px] text-ink/60 italic">
              Δεν φόρτωσε φωτογραφία αυτή τη στιγμή. Δοκίμασε ξανά σε λίγο.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
