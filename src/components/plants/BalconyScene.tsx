"use client";

import { useEffect, useState } from "react";
import { balconyImage, balconyOutOfDate, loadBalcony, syncBalcony, type BalconyState } from "@/lib/balcony";
import type { GardenPlant } from "@/lib/plants";

/**
 * Her painted balcony: empty at first, filling up as she adds plants, and
 * drooping while any of them is thirsty. `garden` must be the current
 * garden; when it changes the painting catches up in the background.
 */
export function BalconyScene({
  garden,
  anyThirsty,
  className = "",
  showStatus = true,
}: {
  garden: GardenPlant[];
  anyThirsty: boolean;
  className?: string;
  showStatus?: boolean;
}) {
  const [state, setState] = useState<BalconyState | null>(null);
  const [painting, setPainting] = useState(false);

  useEffect(() => {
    const current = loadBalcony();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of localStorage
    setState(current);
    if (!balconyOutOfDate(current, garden)) return;
    setPainting(true);
    syncBalcony(garden, setState).finally(() => setPainting(false));
  }, [garden]);

  if (!state) return <div className={`aspect-[4/3] w-full animate-pulse bg-sand/40 ${className}`} />;

  return (
    <div className={`relative ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- generated paintings live on Vercel Blob or a local route */}
      <img
        src={balconyImage(state, anyThirsty)}
        alt={state.plants.length ? `Το μπαλκόνι με ${state.plants.map((p) => p.name).join(", ")}` : "Το άδειο μπαλκόνι"}
        className="block aspect-[4/3] w-full object-cover"
      />
      {showStatus && painting && (
        <p className="absolute inset-x-0 bottom-2 text-center text-xs italic text-ink/60">
          Το μπαλκόνι ζωγραφίζεται…
        </p>
      )}
    </div>
  );
}
