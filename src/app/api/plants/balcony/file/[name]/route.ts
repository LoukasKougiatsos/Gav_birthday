import { NextResponse } from "next/server";
import { readLocalBalconyFile } from "@/lib/balconyServer";

/** Local development only: serves balcony paintings stored on disk when
 * there's no Vercel Blob store (see src/lib/balconyServer.ts). */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = await readLocalBalconyFile(name);
  if (!file) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return new NextResponse(new Uint8Array(file), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=31536000, immutable" },
  });
}
