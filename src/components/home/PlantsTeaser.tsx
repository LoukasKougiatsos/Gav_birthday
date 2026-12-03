"use client";

import { useState, useEffect } from "react";
import { loadGarden, computeWateringPlan, STATUS_LABEL_EL } from "@/lib/plants";
import { TeaserTile, TilePainting } from "@/components/home/TeaserTile";
import { balconyImage, loadBalcony } from "@/lib/balcony";

interface TeaserState {
  plantName: string | null;
  status: "fine" | "soon" | "thirsty" | null;
  /** Her current balcony painting (empty until she adds a plant). */
  painting: string;
}

export function PlantsTeaser({ n, section }: { n: number; section: string }) {
  const [state, setState] = useState<TeaserState | null>(null);

  useEffect(() => {
    // One-time sync from localStorage on mount, see ClinicGame.tsx for the
    // fuller rationale. No weather fetch here - that's an enhancement the
    // Plants page itself applies; this teaser uses each plant's base interval.
    const garden = loadGarden();
    const anyThirsty = garden.some((p) => computeWateringPlan(p, null).status === "thirsty");
    const mostUrgent = [...garden].sort(
      (a, b) => computeWateringPlan(a, null).daysUntilNext - computeWateringPlan(b, null).daysUntilNext
    )[0];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({
      plantName: mostUrgent?.name ?? null,
      status: mostUrgent ? computeWateringPlan(mostUrgent, null).status : null,
      painting: balconyImage(loadBalcony(), anyThirsty),
    });
  }, []);

  return (
    <TeaserTile
      href="/plants"
      n={n}
      section={section}
      // Her live balcony painting - repainted on the Garden page whenever she
      // adds or removes a plant (see src/lib/balcony.ts).
      picture={state ? <TilePainting src={state.painting} position="50% 55%" /> : null}
      value={state ? (state.plantName ?? "Πρόσθεσε το πρώτο σου φυτό") : undefined}
      meta={state?.status ? STATUS_LABEL_EL[state.status] : undefined}
      metaAccent={state?.status === "thirsty"}
      waiting={state?.status === "thirsty"}
    />
  );
}
