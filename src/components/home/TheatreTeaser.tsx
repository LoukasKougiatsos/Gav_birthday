"use client";

import { useState, useEffect } from "react";
import { loadTheatreShows } from "@/lib/theatre";
import { TeaserTile, TilePainting } from "@/components/home/TeaserTile";
import { SECTION_PAINTING } from "@/design/tokens";

interface TeaserState {
  count: number;
  premiereTitle: string | null;
}

export function TheatreTeaser({ n, section }: { n: number; section: string }) {
  const [state, setState] = useState<TeaserState | null>(null);

  useEffect(() => {
    const shows = loadTheatreShows();
    // One-time sync of static content-file data on mount, see
    // ClinicGame.tsx for the fuller rationale.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({
      count: shows.length,
      premiereTitle: shows.find((s) => s.status === "premiere")?.title ?? null,
    });
  }, []);

  const countLabel = state ? (state.count === 1 ? "1 παράσταση" : `${state.count} παραστάσεις`) : "";

  return (
    <TeaserTile
      href="/theatre"
      n={n}
      section={section}
      picture={<TilePainting src={SECTION_PAINTING.theatre} position="50% 45%" />}
      value={state ? (state.premiereTitle ? `Πρεμιέρα: ${state.premiereTitle}` : countLabel) : undefined}
      meta={state ? (state.premiereTitle ? `${countLabel} στην Αθήνα` : "Τι παίζει στην Αθήνα") : undefined}
    />
  );
}
