import type { Metadata, Viewport } from "next";
import { Alegreya, Alegreya_Sans } from "next/font/google";
import { SiteNav } from "@/components/nav/SiteNav";
import { SyncGate } from "@/components/sync/SyncGate";
import "./globals.css";

// Two faces from one family - the storybook register. Alegreya (book serif,
// with a real italic for asides and quotes) sets headings and numerals;
// Alegreya Sans sets body copy and the small tracked labels. Both need the
// Greek subset: the whole UI is Greek-first.
const alegreya = Alegreya({
  variable: "--font-alegreya",
  subsets: ["latin", "greek"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const alegreyaSans = Alegreya_Sans({
  variable: "--font-alegreya-sans",
  subsets: ["latin", "greek"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Κοριτσάκι",
  description: "Η δική μας γωνιά — μόνο για εμάς, κάθε μέρα.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // The paper colour, so the iOS status bar reads as part of the page.
  themeColor: "#faf6ec",
  // Lets iOS extend the page under the notch/Dynamic Island and home
  // indicator so the env(safe-area-inset-*) values below actually apply,
  // instead of Safari just leaving that strip solid black.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="el" className={`${alegreya.variable} ${alegreyaSans.variable} h-full antialiased`}>
      {/* Background (paper + stippled grain) comes from globals.css - don't
          add bg-paper here or it hides the grain. */}
      <body className="flex min-h-full flex-col text-ink">
        <SiteNav />
        <main className="flex-1" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <SyncGate>{children}</SyncGate>
        </main>
      </body>
    </html>
  );
}
