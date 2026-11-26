"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_SECTIONS } from "@/lib/nav";
import { BrandMark } from "@/components/icons/NavIcons";
import { Caps, chapterNumeral } from "@/components/ui/Plate";
import { SECTION_THUMB } from "@/design/tokens";

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close the drawer whenever the route changes (React's "adjust state
  // during render" pattern, so this doesn't trigger an extra effect pass).
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // The bar is see-through at the very top of a page (on Home it floats
  // over the painting) and becomes a strip of paper once content scrolls
  // beneath it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock the page behind the open drawer. `overflow: hidden` alone doesn't
  // stop iOS Safari from scrolling the body, so pin it with position: fixed
  // at the current offset and restore that offset on close - unless the
  // drawer closed because a link navigated away, where the new page should
  // keep Next's scroll-to-top.
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const lockedPath = window.location.pathname;
    const { style } = document.body;
    const prev = { position: style.position, top: style.top, left: style.left, right: style.right, overflow: style.overflow };
    Object.assign(style, { position: "fixed", top: `-${scrollY}px`, left: "0", right: "0", overflow: "hidden" });
    return () => {
      Object.assign(style, prev);
      if (window.location.pathname === lockedPath) window.scrollTo(0, scrollY);
    };
  }, [open]);

  // Escape closes the drawer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isHome = pathname === "/";
  const current = NAV_SECTIONS.find((s) => (s.href === "/" ? pathname === "/" : pathname.startsWith(s.href)));
  const chapters = NAV_SECTIONS.filter((s) => s.href !== "/");

  return (
    <>
      {/* Its height is the --nav-h variable, which Home's hero painting uses
          to tuck itself underneath. */}
      <header
        data-on-hero={isHome && !scrolled ? "" : undefined}
        className={`site-nav sticky top-0 z-40 text-ink transition-[background-color,border-color] duration-300 ${
          scrolled ? "border-b border-rule bg-paper/90 backdrop-blur-md" : "border-b border-transparent bg-paper/0"
        }`}
        style={{ height: "var(--nav-h)", paddingTop: "env(safe-area-inset-top)" }}
      >
        <div
          className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3"
          style={{
            paddingLeft: "calc(var(--gutter) + env(safe-area-inset-left))",
            paddingRight: "calc(var(--gutter) - 4px + env(safe-area-inset-right))",
          }}
        >
          <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2.5 !text-current" aria-label="Αρχική">
            <BrandMark className="h-5 w-5 shrink-0" />
            <span className="font-display text-[21px] leading-none italic">κοριτσάκι μου</span>
            {!isHome && current && (
              <>
                <span className="mx-0.5 h-4 w-px shrink-0 bg-rule-strong" aria-hidden="true" />
                <Caps className="truncate !text-[12px]">{current.label}</Caps>
              </>
            )}
          </Link>
          <button
            type="button"
            aria-label={open ? "Κλείσιμο μενού" : "Άνοιγμα μενού"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="nav-menu-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rule-strong bg-paper/55 text-current backdrop-blur-sm transition-colors active:bg-plate"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" aria-hidden="true">
              <path d="M4.5 9.5h15M4.5 14.5h15" />
            </svg>
          </button>
        </div>
      </header>

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 touch-none bg-ink/25 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer: the book's contents page. */}
      <nav
        aria-label="Περιεχόμενα"
        inert={!open}
        className={`sb-paper fixed inset-y-0 right-0 z-50 flex w-[22rem] max-w-[90vw] flex-col overflow-y-auto overscroll-contain border-l border-rule transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
          open ? "translate-x-0" : "translate-x-[105%]"
        }`}
        style={{
          paddingTop: "calc(0.75rem + env(safe-area-inset-top))",
          paddingRight: "calc(1.25rem + env(safe-area-inset-right))",
          paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))",
          paddingLeft: "1.5rem",
        }}
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-[30px] leading-none italic">Περιεχόμενα</p>
          <button
            type="button"
            aria-label="Κλείσιμο μενού"
            onClick={() => setOpen(false)}
            className="-mr-1 flex h-11 w-11 items-center justify-center rounded-full border border-rule-strong text-ink active:bg-plate"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <ol className="mt-5 border-t border-rule">
          {[NAV_SECTIONS.find((s) => s.href === "/")!, ...chapters].map((section) => {
            const isActive = section.href === "/" ? pathname === "/" : pathname.startsWith(section.href);
            const n = chapters.indexOf(section);
            const thumb = SECTION_THUMB[section.key];
            return (
              <li key={section.key} className="border-b border-rule">
                <Link
                  href={section.href}
                  aria-current={isActive ? "page" : undefined}
                  className="group flex min-h-[68px] items-center gap-3 py-2.5 !text-ink"
                >
                  <span className="w-7 shrink-0 font-display text-[15px] italic text-ink/45">
                    {n >= 0 ? chapterNumeral(n + 1) : ""}
                  </span>
                  <span
                    className={`min-w-0 flex-1 font-display text-[22px] leading-tight ${
                      isActive ? "text-terracotta" : "group-active:text-terracotta"
                    }`}
                  >
                    {section.label}
                    {isActive && <span className="sr-only"> (τρέχουσα σελίδα)</span>}
                  </span>
                  {thumb && (
                    <span className="sb-plate relative h-[46px] w-[62px] shrink-0">
                      <Image src={thumb} alt="" fill unoptimized className="object-cover" />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="mt-auto flex justify-center pt-10">
          <BrandMark className="h-5 w-5 opacity-80" strokeWidth={1.1} />
        </div>
      </nav>
    </>
  );
}
