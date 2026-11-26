import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Caps, chapterNumeral } from "@/components/ui/Plate";

/** The rust dot that means "this one is waiting for you today". It is
 * information, not decoration - only show it when there's an action. */
export function WaitingDot({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block h-[7px] w-[7px] shrink-0 rounded-full bg-terracotta ${className}`}>
      <span className="sr-only">Σε περιμένει</span>
    </span>
  );
}

/** A tile's painting, set as a book plate. Swappable: a tile can pass any
 * other `picture` instead (e.g. a live illustration). */
export function TilePainting({ src, position = "50% 50%" }: { src: string; position?: string }) {
  return (
    <Image
      src={src}
      alt=""
      fill
      unoptimized
      className="scale-[1.04] object-cover"
      style={{ objectPosition: position }}
    />
  );
}

/** "ii. ΓΥΜΝΑΣΤΙΚΗ" - the chapter line above a teaser's title. */
export function ChapterLabel({ n, section, waiting = false }: { n: number; section: string; waiting?: boolean }) {
  return (
    <div className="flex items-center gap-[7px]">
      <span className="font-display text-[14px] text-ink/50 italic">{chapterNumeral(n)}</span>
      <Caps className="!text-[12px]">{section}</Caps>
      {waiting && <WaitingDot className="ml-auto" />}
    </div>
  );
}

/**
 * One of Home's "Σήμερα" chapters: a painting set like a book plate, the
 * chapter numeral and section name, then the live value from that section
 * as the title. `value` undefined renders the loading state (before
 * localStorage has been read on mount) in the same footprint.
 */
export function TeaserTile({
  href,
  n,
  section,
  picture,
  value,
  meta,
  metaAccent = false,
  waiting = false,
}: {
  href: string;
  /** 1-based chapter number (shown as a roman numeral). */
  n: number;
  section: string;
  /** Usually a <TilePainting/>. */
  picture: ReactNode;
  value?: ReactNode;
  meta?: ReactNode;
  /** Set `meta` in rust (a level, a status) rather than muted ink. */
  metaAccent?: boolean;
  waiting?: boolean;
}) {
  return (
    <Link href={href} className="press group block !text-ink" aria-busy={value === undefined || undefined}>
      <div className="sb-plate aspect-[4/3.3] lg:aspect-[4/3]">{picture}</div>
      <div className="mt-3">
        <ChapterLabel n={n} section={section} waiting={waiting} />
      </div>
      {value === undefined ? (
        <div className="mt-2 flex flex-col gap-2" aria-hidden="true">
          <span className="h-4 w-4/5 animate-pulse rounded-[3px] bg-sand/50" />
          <span className="h-3 w-1/2 animate-pulse rounded-[3px] bg-sand/50" />
        </div>
      ) : (
        <>
          <h3 className="mt-1 font-display text-[20px] leading-[1.15] font-medium break-words hyphens-auto">{value}</h3>
          {meta && (
            <p className={`mt-1 text-[14.5px] leading-[1.35] ${metaAccent ? "text-terracotta" : "text-ink/65"}`}>{meta}</p>
          )}
        </>
      )}
    </Link>
  );
}
