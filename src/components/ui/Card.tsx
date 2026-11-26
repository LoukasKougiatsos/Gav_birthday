import type { ReactNode } from "react";

/**
 * A bordered panel in the storybook register: no shadow, no lift - a
 * hairline drawn around a patch of paper. `plain` is a slightly deeper
 * paper; the named tones are paper with a breath of one accent hue (see
 * TINTS in src/design/tokens.ts) so a section's panel can carry its colour
 * and still look like a page of the same book.
 */
const TONES = {
  plain: "bg-plate/60",
  terracotta: "bg-terracotta-tint/70",
  clay: "bg-clay-tint/70",
  sage: "bg-sage-tint/70",
  sky: "bg-sky-tint/70",
  sun: "bg-sun-tint/70",
  blossom: "bg-blossom-tint/70",
  lavender: "bg-lavender-tint/70",
  wine: "bg-wine-tint/70",
} as const;

export type CardTone = keyof typeof TONES;

export function Card({
  children,
  className = "",
  tone = "plain",
}: {
  children: ReactNode;
  className?: string;
  tone?: CardTone;
}) {
  return <div className={`rounded-card border border-rule p-4 ${TONES[tone]} ${className}`}>{children}</div>;
}
