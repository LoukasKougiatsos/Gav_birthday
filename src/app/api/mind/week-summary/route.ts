import { NextResponse } from "next/server";
import { readWeekSummary } from "@/lib/weekSummary";

/** The latest Claude-written week summary, for the Mind page. Behind the
 * site password like every other route (see src/proxy.ts). */
export async function GET() {
  try {
    return NextResponse.json({ summary: await readWeekSummary() });
  } catch {
    return NextResponse.json({ summary: null }, { status: 502 });
  }
}
