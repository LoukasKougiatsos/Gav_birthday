"use client";

import { useState, useEffect } from "react";
import { placeOfTheWeek } from "@/lib/discover";
import { TeaserTile, TilePainting } from "@/components/home/TeaserTile";
import { SECTION_PAINTING } from "@/design/tokens";

export function DiscoverTeaser({ n, section }: { n: number; section: string }) {
  const [nameEl, setNameEl] = useState<string | null>(null);

  useEffect(() => {
    // One-time sync of a deterministic, localStorage-informed value on
    // mount, see ClinicGame.tsx for the fuller rationale.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNameEl(placeOfTheWeek().nameEl);
  }, []);

  return (
    <TeaserTile
      href="/discover"
      n={n}
      section={section}
      picture={<TilePainting src={SECTION_PAINTING.discover} />}
      value={nameEl ?? undefined}
      meta="Η επιλογή της εβδομάδας"
    />
  );
}
