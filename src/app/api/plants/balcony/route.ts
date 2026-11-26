import { NextRequest, NextResponse } from "next/server";
import { paintBalcony, type BalconyChange } from "@/lib/balconyServer";

/** Repaints her balcony with one plant added or removed (see
 * src/lib/balconyServer.ts). Behind the site password like every page. */
export const maxDuration = 180;

export async function POST(request: NextRequest) {
  let body: BalconyChange;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  if (
    (body.action !== "add" && body.action !== "remove") ||
    typeof body.plantName !== "string" ||
    !body.plantName.trim() ||
    body.plantName.length > 120 ||
    typeof body.count !== "number" ||
    (body.names !== undefined && !Array.isArray(body.names))
  ) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: "GEMINI_API_KEY isn't set." }, { status: 501 });
  }
  try {
    return NextResponse.json(await paintBalcony({ ...body, plantName: body.plantName.trim() }));
  } catch (error) {
    console.error("balcony painting failed", error);
    return NextResponse.json({ error: "Painting failed." }, { status: 502 });
  }
}
