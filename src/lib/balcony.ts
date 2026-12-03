import { getItem, setItem } from "@/lib/storage";
import type { GardenPlant } from "@/lib/plants";

/**
 * Her balcony painting. It starts empty; each plant she adds is painted in
 * by Gemini (server side, /api/plants/balcony), each one she removes is
 * painted out, and every version comes with a "thirsty" twin shown while any
 * plant needs water. Plants that already existed before this feature are
 * painted in the same way, one at a time, the first time the garden loads.
 */

export const EMPTY_BALCONY = "/paintings/balcony-empty.webp";

export interface BalconyState {
  /** Plants currently painted in, in the order they were added. */
  plants: { id: string; name: string }[];
  fresh: string | null;
  thirsty: string | null;
}

const BALCONY_KEY = "plants:balcony";
const EMPTY_STATE: BalconyState = { plants: [], fresh: null, thirsty: null };

export function loadBalcony(): BalconyState {
  return getItem<BalconyState>(BALCONY_KEY, EMPTY_STATE);
}

export function balconyImage(state: BalconyState, anyThirsty: boolean): string {
  if (!state.fresh) return EMPTY_BALCONY;
  return anyThirsty && state.thirsty ? state.thirsty : state.fresh;
}

/** True while the painting is behind the garden (a plant to paint in or out). */
export function balconyOutOfDate(state: BalconyState, garden: GardenPlant[]): boolean {
  const painted = new Set(state.plants.map((p) => p.id));
  return garden.length !== state.plants.length || garden.some((p) => !painted.has(p.id));
}

let running: Promise<void> | null = null;

/**
 * Brings the painting in line with the garden, one change per request so
 * each repaint builds on the last. Safe to call repeatedly: overlapping
 * calls share one run, and a failed request just stops the run (the next
 * call picks up where it left off).
 */
export function syncBalcony(garden: GardenPlant[], onUpdate: (state: BalconyState) => void): Promise<void> {
  if (running) return running;
  running = (async () => {
    for (let step = 0; step < 50; step++) {
      const state = loadBalcony();
      const inGarden = new Map(garden.map((p) => [p.id, p]));
      const toRemove = state.plants.find((p) => !inGarden.has(p.id));
      const painted = new Set(state.plants.map((p) => p.id));
      const toAdd = garden.find((p) => !painted.has(p.id));
      if (!toRemove && !toAdd) return;

      const nextPlants = toRemove
        ? state.plants.filter((p) => p.id !== toRemove.id)
        : [...state.plants, { id: toAdd!.id, name: toAdd!.name }];

      let result: { fresh: string; thirsty: string };
      if (toRemove && nextPlants.length === 0) {
        result = { fresh: "", thirsty: "" }; // back to the empty painting, no request needed
      } else {
        const res = await fetch("/api/plants/balcony", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base: state.fresh,
            action: toRemove ? "remove" : "add",
            plantName: toRemove ? toRemove.name : toAdd!.name,
            plantPhoto: toRemove ? null : toAdd!.imageUrl ?? null,
            count: nextPlants.length,
            names: nextPlants.map((p) => p.name),
          }),
        });
        if (!res.ok) return;
        result = await res.json();
      }

      const next: BalconyState = {
        plants: nextPlants,
        fresh: result.fresh || null,
        thirsty: result.thirsty || null,
      };
      setItem(BALCONY_KEY, next);
      onUpdate(next);
    }
  })()
    .catch(() => {})
    .finally(() => {
      running = null;
    });
  return running;
}
