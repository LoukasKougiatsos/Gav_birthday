/**
 * Shared design language for the whole site.
 *
 * DIRECTION - "painted storybook"
 * -------------------------------
 * The site reads like a small illustrated book made for one person: warm
 * off-white paper with a faint stippled grain, gouache paintings set on the
 * page like book plates, and structure drawn with hairline rules instead of
 * cards and shadows. Nothing floats, nothing glows - the paintings carry
 * the colour, the page stays quiet around them.
 *
 * Color logic:
 *  - Paper is #FAF6EC, a warm unbleached stock; `plate` is the slightly
 *    deeper paper a painting or framed photo sits on.
 *  - The ink is a warm brown-black lifted from the paintings' linework -
 *    never neutral grey, never blue-black. Secondary text is the same ink
 *    at lower strength (text-ink/60 etc.), so the page has one ink.
 *  - Four inks come straight out of the paintings: rust (terracotta pots),
 *    slate (the Hymettus ridge / sky), sage (olive leaves) and ochre (late
 *    light). Rust is the one active accent - the "something is waiting for
 *    you" dot, links, the counter's caption. The others colour icons and
 *    small section touches.
 *  - Every tint is a paper tone with a breath of its hue, so a section can
 *    carry colour and still look like the same book.
 *
 * Type: Alegreya (book serif, italic for asides and quotes) for headings
 * and numerals, Alegreya Sans for body and small labels. Both ship a Greek
 * subset - see src/app/layout.tsx.
 *
 * Key names are historical (field guide -> v1 -> storybook) and kept so
 * every existing component and illustration keeps compiling; the VALUES
 * define the register. Read "terracotta" as "rust", "clay" as "deep rust",
 * "sky" as "slate", "sun" as "ochre", "plate" as "painting mount".
 *
 * Every SVG illustration (nav icons, the Clinic scene, animal sprites, the
 * encouragement avatar, etc.) draws its colors and stroke weights from here,
 * and the Tailwind theme in src/app/globals.css mirrors these hexes - change
 * a value here first, then there.
 */

export const PALETTE = {
  paper: "#FAF6EC", // page background - warm unbleached paper
  sand: "#E6DDCB", // neutral fills and stronger rules on top of paper
  plate: "#F3EDDE", // the mount a painting or framed photo sits on
  terracotta: "#A5502F", // rust - the one active accent
  clay: "#7F3B22", // deep rust - pressed states, accented small text
  sage: "#76855F", // olive leaf - plants, calm states, success
  forest: "#4D5A3C", // deep olive - text/icons on sage washes, scene foliage
  outline: "#3A2F27", // illustration linework - the paintings' brown-black
  sky: "#617684", // slate - water, weather, info
  skyDeep: "#465966", // deep slate - text/icons on slate washes
  sun: "#B98A3E", // ochre - highlights, streaks, celebration
  honey: "#7A5A22", // deep ochre - text/icons on ochre washes
  blossom: "#BF7867", // faded rose - affection, the "Us" corner
  lavender: "#7D7290", // dusty violet - Mind, dusk calm
  wine: "#7A3340", // deep red - Theatre curtains
  ink: "#2F2620", // body text - warm brown-black
} as const;

export type PaletteColor = keyof typeof PALETTE;

/**
 * Paper tones with a breath of each accent hue - surface backgrounds only,
 * never linework or illustration fills.
 */
export const TINTS = {
  terracotta: "#F4E4D8",
  clay: "#EFE1D7",
  sage: "#EAEBDC",
  sky: "#E5E9E8",
  sun: "#F5EBD5",
  blossom: "#F5E5DD",
  lavender: "#ECE7EA",
  wine: "#F1E1DE",
} as const;

export type TintColor = keyof typeof TINTS;

/**
 * Each section of the site owns one accent hue, and every surface that
 * refers to a section (nav icons, tinted cards, illustrations) color-codes
 * with it. Tailwind class names must be static strings, so component-level
 * class maps (see src/components/ui/accents.ts) restate this in class form -
 * keep them in agreement with this table.
 */
export const SECTION_HUE: Record<string, PaletteColor> = {
  home: "terracotta",
  clinic: "terracotta",
  exercise: "clay",
  animals: "clay",
  plants: "sage",
  kitchen: "sun",
  discover: "sky",
  mind: "lavender",
  us: "blossom",
  theatre: "wine",
};

/**
 * Home hero: the same painted rooftop view over Argyroupoli, repainted for
 * each kind of sky. Picked from the live forecast + day/night (see
 * src/components/home/Greeting.tsx). Files live in /public/paintings.
 */
export const HERO_PAINTING = {
  clear: "/paintings/hero-clear.webp",
  cloudy: "/paintings/hero-cloudy.webp",
  rain: "/paintings/hero-rain.webp",
  night: "/paintings/hero-night.webp",
} as const;

export type HeroSky = keyof typeof HERO_PAINTING;

/**
 * Section paintings - Home's chapter plates. They are stored already
 * optimised (webp, ~960px) and rendered with next/image `unoptimized`:
 * the image optimizer fetches local files without her login cookie, so
 * behind the site password (src/proxy.ts) it can't read them.
 */
export const SECTION_PAINTING = {
  exercise: "/paintings/exercise.webp",
  plants: "/paintings/garden.webp",
  discover: "/paintings/discover.webp",
  theatre: "/paintings/theatre.webp",
  mind: "/paintings/mind.webp",
  us: "/paintings/us.webp",
} as const;

/** Tiny (160x120) crops for the drawer's contents page, keyed by nav
 * section. The Clinic is represented by one of its own painted portraits. */
export const SECTION_THUMB: Record<string, string> = {
  home: "/paintings/thumbs/home.webp",
  clinic: "/paintings/thumbs/clinic.webp",
  exercise: "/paintings/thumbs/exercise.webp",
  plants: "/paintings/thumbs/plants.webp",
  discover: "/paintings/thumbs/discover.webp",
  theatre: "/paintings/thumbs/theatre.webp",
  mind: "/paintings/thumbs/mind.webp",
  us: "/paintings/thumbs/us.webp",
};

/**
 * Typography: Alegreya for headings, numerals and italic asides; Alegreya
 * Sans for body copy and small labels. `mono` is historical - it now points
 * at Alegreya Sans (use tabular-nums where figures must align).
 */
export const FONT_VAR = {
  serif: "var(--font-alegreya)",
  sans: "var(--font-alegreya-sans)",
  mono: "var(--font-alegreya-sans)",
} as const;

/** Corners stay nearly square - this is paper, not glass. */
export const RADIUS = {
  sheet: 4, // paintings and large plates
  card: 4, // bordered panels
  control: 999, // buttons are pills
  chip: 999, // pills and dots
} as const;

/**
 * Stroke weight is deliberately different for interface icons vs. full
 * illustrations - they're different registers, not an inconsistency.
 *  - `scene`: the Clinic background and every animal sprite.
 *  - `icon`: small line icons in nav/UI, drawn on a 24x24 viewBox - a fine
 *    pen line, to sit with the hairline rules.
 */
export const STROKE = {
  scene: 4.5,
  icon: 1.4,
} as const;

/**
 * Legacy inline sprites (src/components/clinic/sprites.tsx) share this
 * viewBox and ground line. The painted portraits in /public/animals
 * supersede them; this stays for cases added later that have no artwork.
 */
export const SPRITE_VIEWBOX = "0 0 200 200";
export const SPRITE_GROUND_LINE_Y = 170;

/** Small UI icons (nav, buttons) share this viewBox. */
export const ICON_VIEWBOX = "0 0 24 24";
