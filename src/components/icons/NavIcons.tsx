import { ICON_VIEWBOX, STROKE } from "@/design/tokens";

export type IconKind =
  | "home"
  | "clinic"
  | "exercise"
  | "animals"
  | "plants"
  | "kitchen"
  | "discover"
  | "mind"
  | "us"
  | "theatre";

type IconProps = { className?: string };

const shared = {
  viewBox: ICON_VIEWBOX,
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: STROKE.icon,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function HomeGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M4 10.4 12 4l8 6.4V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19v-8.6Z" />
      <path d="M9.5 20.5v-5.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5.2" />
    </svg>
  );
}

function ClinicGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <ellipse cx="6.2" cy="10.6" rx="1.7" ry="2.1" />
      <ellipse cx="9.6" cy="6.6" rx="1.7" ry="2.2" />
      <ellipse cx="14.4" cy="6.6" rx="1.7" ry="2.2" />
      <ellipse cx="17.8" cy="10.6" rx="1.7" ry="2.1" />
      <path d="M12 11.6c-2.6 0-5 3.2-5 5.6 0 1.6 1.2 2.6 2.7 2.6.9 0 1.5-.4 2.3-.4s1.4.4 2.3.4c1.5 0 2.7-1 2.7-2.6 0-2.4-2.4-5.6-5-5.6Z" />
    </svg>
  );
}

function ExerciseGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <rect x="5" y="7" width="3" height="10" rx="1.2" />
      <rect x="16" y="7" width="3" height="10" rx="1.2" />
      <path d="M2.8 10v4M21.2 10v4M8 12h8" />
    </svg>
  );
}

function AnimalsGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M5 4.5 8.4 8a8.6 8.6 0 0 1 7.2 0L19 4.5v8.2c0 4-3.1 6.8-7 6.8s-7-2.8-7-6.8V4.5Z" />
      <path d="M9.4 12.4h.01M14.6 12.4h.01" strokeWidth={2.6} />
      <path d="M11 15.2h2l-1 1-1-1Z" />
    </svg>
  );
}

function PlantsGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M12 20.5V11" />
      <path d="M12 13.5C12 9 9.2 6.5 4.5 6.5c0 4.6 2.8 7 7.5 7Z" />
      <path d="M12 11c0-4 2.6-6.5 7.5-6.5 0 4.4-2.6 6.5-7.5 6.5Z" />
    </svg>
  );
}

function KitchenGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M4.5 11.5h15v2.5a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6v-2.5Z" />
      <path d="M2.5 11.5h19" />
      <path d="M9 8.2c-.6-.8-.6-1.7 0-2.5s.6-1.7 0-2.5M13 8.2c-.6-.8-.6-1.7 0-2.5s.6-1.7 0-2.5M17 8.2c-.6-.8-.6-1.7 0-2.5" />
    </svg>
  );
}

function DiscoverGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

function MindGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1Z" />
      <path d="M16.5 3.5v3M15 5h3" />
    </svg>
  );
}

function UsGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M12 20c-1-.6-8.5-5-8.5-10.6A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.6C20.5 15 13 19.4 12 20Z" />
    </svg>
  );
}

function TheatreGlyph({ className }: IconProps) {
  return (
    <svg {...shared} className={className} aria-hidden="true">
      <path d="M4.5 4.5c5 1.6 10 1.6 15 0v6.5c0 5-3.4 9-7.5 9s-7.5-4-7.5-9V4.5Z" />
      <path d="M8.4 10.2c.7-.6 1.6-.6 2.3 0M13.3 10.2c.7-.6 1.6-.6 2.3 0" />
      <path d="M9 14.2c1.6 1.7 4.4 1.7 6 0" />
    </svg>
  );
}

const GLYPHS: Record<IconKind, (props: IconProps) => React.ReactElement> = {
  home: HomeGlyph,
  clinic: ClinicGlyph,
  exercise: ExerciseGlyph,
  animals: AnimalsGlyph,
  plants: PlantsGlyph,
  kitchen: KitchenGlyph,
  discover: DiscoverGlyph,
  mind: MindGlyph,
  us: UsGlyph,
  theatre: TheatreGlyph,
};

export function NavIcon({ kind, className }: { kind: IconKind; className?: string }) {
  const Glyph = GLYPHS[kind];
  return <Glyph className={className} />;
}

/** The site's mark: a single pen-drawn heart in rust - drawn with the same
 * fine line as the hairline rules, so it reads as a printer's ornament
 * rather than an app logo. */
export function BrandMark({ className, strokeWidth = 1.3 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox={ICON_VIEWBOX}
      className={className}
      fill="none"
      stroke="var(--color-terracotta)"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5c-4.6-3-8-6.1-8-10a4.2 4.2 0 0 1 8-1.9 4.2 4.2 0 0 1 8 1.9c0 3.9-3.4 7-8 10Z" />
    </svg>
  );
}
