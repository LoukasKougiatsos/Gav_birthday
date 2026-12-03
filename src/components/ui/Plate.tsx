import type { ReactNode } from "react";

/**
 * Typographic primitives shared across views. The classes live in
 * src/app/globals.css so metrics stay in one place. (Names are historical -
 * from the site's earlier field-guide register.)
 */

/**
 * Greek capitals drop the tonos ("Τετάρτη" -> "ΤΕΤΑΡΤΗ"), but keep the
 * dialytika ("Ευφυΐα" -> "ΕΥΦΥΪΑ"). CSS text-transform only gets this right
 * in some browsers, so every caps label is written through here instead.
 */
export function greekCaps(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[́́]/g, "")
    .toLocaleUpperCase("el-GR")
    .normalize("NFC");
}

/** Small tracked capitals - the chapter-label voice (see .sb-caps). */
export function Caps({ children, className = "" }: { children: string; className?: string }) {
  return <span className={`sb-caps ${className}`}>{greekCaps(children)}</span>;
}

/** A small muted label beside or above content. Pass `accent` to set it in
 * rust instead of muted ink. */
export function PlateLabel({
  children,
  accent = false,
  className = "",
}: {
  children: ReactNode;
  accent?: boolean;
  className?: string;
}) {
  return <p className={`plate-label ${accent ? "!text-terracotta" : ""} ${className}`}>{children}</p>;
}

/** A section heading over a hairline, with an optional right-aligned aside
 * (a count, a date...). */
export function PlateRule({
  children,
  figure,
  className = "",
}: {
  children: ReactNode;
  figure?: string;
  className?: string;
}) {
  return (
    <div className={`plate-rule flex items-baseline justify-between gap-3 ${className}`}>
      <span>{children}</span>
      {figure ? <span className="plate-label">{figure}</span> : null}
    </div>
  );
}

/** A small centred divider ornament - two rules, two dots and an olive leaf. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex justify-center text-ink/40 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 88 14" className="h-3.5 w-[88px]" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round">
        <path d="M2 7h30M56 7h30" />
        <path d="M44 2.5c2.6 2.1 2.6 6.9 0 9-2.6-2.1-2.6-6.9 0-9Z" />
        <circle cx="37" cy="7" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="51" cy="7" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];

/** Lower-case roman chapter numeral ("iii.") for 1-based `n`. */
export function chapterNumeral(n: number): string {
  return `${ROMAN[n - 1] ?? n}.`;
}
