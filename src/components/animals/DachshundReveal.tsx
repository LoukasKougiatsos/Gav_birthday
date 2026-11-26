"use client";

import { useEffect, useState } from "react";
import { DachshundSprite } from "@/components/animals/DachshundSprite";
import { Caps } from "@/components/ui/Plate";

type State = { status: "loading" } | { status: "photo"; url: string } | { status: "fallback" };

/** Only ever rendered on the one day per week the seed lands on - see
 * isDachshundDayToday in lib/animals.ts. Tries a real photo from The Dog
 * API; any failure (missing key, network) falls back to the local
 * illustration so the ritual never breaks. The photo is mounted in a
 * paper frame (.sb-frame) so a real photograph sits in the book. */
export function DachshundReveal() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/dachshund")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && data.imageUrl) setState({ status: "photo", url: data.imageUrl });
        else if (!cancelled) setState({ status: "fallback" });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "fallback" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <figure className="text-center">
      <div className="sb-frame">
        <div className="dachshund-enter relative aspect-[4/3] overflow-hidden bg-plate">
          {state.status === "photo" && (
            // eslint-disable-next-line @next/next/no-img-element -- external, unpredictable Dog API domain
            <img src={state.url} alt="Λουκανικόσκυλος" className="sb-photo h-full w-full object-cover" />
          )}
          {state.status === "fallback" && <DachshundSprite className="h-full w-full p-6" />}
          {state.status === "loading" && <div className="h-full w-full animate-pulse bg-sand/40" />}
        </div>
      </div>
      <figcaption className="mt-4">
        <Caps>Η εμφάνιση της εβδομάδας</Caps>
        <p className="mx-auto mt-1.5 max-w-[26ch] font-display text-[21px] leading-[1.3] italic">
          Ο λουκανικόσκυλος εμφανίστηκε. Επίσημα, η μέρα σώθηκε.
        </p>
      </figcaption>
    </figure>
  );
}
