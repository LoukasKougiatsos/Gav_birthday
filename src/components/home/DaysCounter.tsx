import Image from "next/image";
import { SITE_CONFIG } from "@/config/site";
import { daysTogether, dayMessage } from "@/lib/date";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { Caps } from "@/components/ui/Plate";

/** Where today sits in the current "anniversary year": completed years and
 * days left until the next anniversary. */
function anniversaryYear(anniversaryISO: string, today: Date = new Date()) {
  const [y, m, d] = anniversaryISO.split("-").map(Number);
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let years = t.getFullYear() - y;
  let last = new Date(t.getFullYear(), m - 1, d);
  if (last > t) {
    years -= 1;
    last = new Date(t.getFullYear() - 1, m - 1, d);
  }
  const next = new Date(last.getFullYear() + 1, m - 1, d);
  const msPerDay = 86400000;
  const span = Math.round((next.getTime() - last.getTime()) / msPerDay);
  const done = Math.round((t.getTime() - last.getTime()) / msPerDay);
  return { years: Math.max(0, years), daysLeft: span - done, isToday: done === 0 };
}

/**
 * The days-together counter, set inside a painted olive wreath like the
 * frontispiece of the book, with the day's caption in rust italic and a
 * two-column footer (years together, days to the anniversary).
 */
export function DaysCounter() {
  const anniversary = SITE_CONFIG.anniversaryDate;

  if (!anniversary) {
    return (
      <div className="py-8">
        <SetupNotice>
          όρισε το <code className="rounded bg-plate px-1 py-0.5">anniversaryDate</code> στο{" "}
          <code className="rounded bg-plate px-1 py-0.5">src/config/site.ts</code> για να φανεί ο μετρητής ημερών.
        </SetupNotice>
      </div>
    );
  }

  const days = daysTogether(anniversary);
  const year = anniversaryYear(anniversary);

  return (
    <section aria-label="Μέρες μαζί" className="pt-11 pb-2 text-center lg:pt-12">
      <div className="relative mx-auto aspect-square w-[min(288px,82vw)] lg:w-[300px]">
        <Image
          src="/paintings/wreath.webp"
          alt=""
          fill
          unoptimized
          className="mix-blend-multiply select-none"
        />
        <div className="absolute inset-[17%] flex flex-col items-center justify-center">
          <Caps>Μέρες μαζί</Caps>
          <p className="mt-1.5 mb-1 font-display text-[60px] leading-none font-medium tracking-[-0.01em] tabular-nums lg:text-[64px]">
            {days.toLocaleString("el-GR")}
          </p>
          <p className="max-w-[11.5em] font-display text-[17px] leading-[1.2] text-terracotta italic">{dayMessage(days)}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-[1fr_1px_1fr] border-y border-rule">
        <div className="px-2 py-3.5">
          <strong className="block font-display text-[24px] leading-[1.1] font-medium">
            {year.years === 1 ? "1 χρόνος" : `${year.years} χρόνια`}
          </strong>
          <span className="text-[14px] text-ink/65">μαζί</span>
        </div>
        <div className="bg-rule" aria-hidden="true" />
        <div className="px-2 py-3.5">
          {year.isToday ? (
            <>
              <strong className="block font-display text-[24px] leading-[1.1] font-medium text-terracotta">Σήμερα</strong>
              <span className="text-[14px] text-ink/65">είναι η επέτειός μας</span>
            </>
          ) : (
            <>
              <strong className="block font-display text-[24px] leading-[1.1] font-medium">
                {year.daysLeft === 1 ? "1 μέρα" : `${year.daysLeft} μέρες`}
              </strong>
              <span className="text-[14px] text-ink/65">ως την επέτειο</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
