import { NextRequest, NextResponse } from "next/server";
import { generateWeekSummary } from "@/lib/weekSummary";

/**
 * Hit every Sunday morning by a Vercel Cron Job (see vercel.json), which
 * sends "Authorization: Bearer $CRON_SECRET". Excluded from the site-password
 * gate in src/proxy.ts for the same reason as /api/push/daily-reminder: the
 * CRON_SECRET check below is the protection.
 */
export const maxDuration = 120;

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY isn't set." }, { status: 501 });
  }
  try {
    const summary = await generateWeekSummary();
    return NextResponse.json({ ok: true, generated: Boolean(summary) });
  } catch (error) {
    console.error("week summary failed", error);
    return NextResponse.json({ error: "Generation failed." }, { status: 502 });
  }
}
