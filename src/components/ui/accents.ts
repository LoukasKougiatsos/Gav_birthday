import type { IconKind } from "@/components/icons/NavIcons";
import type { CardTone } from "@/components/ui/Card";

/**
 * Per-section accent recipes in Tailwind-class form. Tailwind class names
 * must be static strings, so this restates SECTION_HUE from
 * src/design/tokens.ts - keep the two in agreement.
 *
 * In the storybook register colour lives in the paintings, so the UI only
 * ever uses a section's ink lightly:
 *  - `tone`:  the Card tone for that section's tinted panels
 *  - `badge`: an outlined chip - paper tint, a hairline in the hue, the
 *             glyph in the hue's deep ink
 *  - `text`:  the family's readable ink for small accented text and icons
 */
export const SECTION_ACCENT: Record<IconKind, { tone: CardTone; badge: string; text: string }> = {
  home: { tone: "terracotta", badge: "bg-terracotta-tint/60 text-clay border border-terracotta/35", text: "text-terracotta" },
  clinic: { tone: "terracotta", badge: "bg-terracotta-tint/60 text-clay border border-terracotta/35", text: "text-terracotta" },
  exercise: { tone: "clay", badge: "bg-clay-tint/60 text-clay border border-clay/35", text: "text-clay" },
  animals: { tone: "terracotta", badge: "bg-terracotta-tint/60 text-clay border border-clay/35", text: "text-clay" },
  plants: { tone: "sage", badge: "bg-sage-tint/60 text-forest border border-sage/45", text: "text-forest" },
  kitchen: { tone: "sun", badge: "bg-sun-tint/60 text-honey border border-sun/45", text: "text-honey" },
  discover: { tone: "sky", badge: "bg-sky-tint/60 text-sky-deep border border-sky/40", text: "text-sky-deep" },
  mind: { tone: "lavender", badge: "bg-lavender-tint/60 text-lavender border border-lavender/40", text: "text-lavender" },
  us: { tone: "blossom", badge: "bg-blossom-tint/60 text-clay border border-blossom/40", text: "text-clay" },
  theatre: { tone: "wine", badge: "bg-wine-tint/60 text-wine border border-wine/40", text: "text-wine" },
};
