import { promises as fs } from "fs";
import path from "path";
import { put } from "@vercel/blob";
import sharp from "sharp";

/**
 * Server-only. Paints her balcony with Gemini: every time a plant is added
 * (or removed) the current balcony painting is repainted with that change,
 * plus a "thirsty" copy of the same scene where the plants droop. Paintings
 * are stored in Vercel Blob when BLOB_READ_WRITE_TOKEN is set (production),
 * otherwise in ./.data/balcony on disk (local development).
 */

export const EMPTY_BALCONY = "/paintings/balcony-empty.webp";

const MODEL = "gemini-3-pro-image";
const LOCAL_DIR = path.join(process.cwd(), ".data", "balcony");
export const LOCAL_FILE_ROUTE = "/api/plants/balcony/file/";

const STYLE =
  "Keep the exact same hand-painted ink-and-gouache illustration style, stippled grain, palette, paper background, framing and composition. No text, letters or labels.";

async function geminiEdit(images: Buffer[], prompt: string): Promise<Buffer> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY isn't set.");
  const parts: object[] = images.map((img) => ({ inlineData: { mimeType: "image/png", data: img.toString("base64") } }));
  parts.push({ text: prompt });
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts }] }),
  });
  if (!res.ok) throw new Error(`Gemini request failed: ${res.status}`);
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { inlineData?: { data: string } }[] } }[];
  };
  const image = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (!image) throw new Error("Gemini returned no image.");
  return Buffer.from(image, "base64");
}

/** Loads an image the site knows about: a file under public/, a locally
 * stored balcony painting, a Blob URL, or a plant photo from Wikimedia. */
async function loadImage(src: string): Promise<Buffer> {
  let raw: Buffer;
  if (src.startsWith(LOCAL_FILE_ROUTE)) {
    raw = await fs.readFile(path.join(LOCAL_DIR, path.basename(src)));
  } else if (src.startsWith("/")) {
    const file = path.join(process.cwd(), "public", path.normalize(src).replace(/^[/\\]+/, ""));
    if (!file.startsWith(path.join(process.cwd(), "public"))) throw new Error("Bad image path.");
    raw = await fs.readFile(file);
  } else {
    const url = new URL(src);
    const allowed = url.hostname.endsWith(".public.blob.vercel-storage.com") || url.hostname === "upload.wikimedia.org";
    if (url.protocol !== "https:" || !allowed) throw new Error("Image host not allowed.");
    const res = await fetch(url, { headers: { "User-Agent": "koritsaki-mou-garden/1.0" } });
    if (!res.ok) throw new Error(`Image fetch failed: ${res.status}`);
    raw = Buffer.from(await res.arrayBuffer());
  }
  return sharp(raw).png().toBuffer();
}

async function store(png: Buffer, name: string): Promise<string> {
  const webp = await sharp(png).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`balcony/${name}.webp`, webp, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: true,
    });
    return blob.url;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  const file = `${name}-${Date.now()}.webp`;
  await fs.writeFile(path.join(LOCAL_DIR, file), webp);
  return LOCAL_FILE_ROUTE + file;
}

export async function readLocalBalconyFile(name: string): Promise<Buffer | null> {
  if (!/^[\w.-]+\.webp$/.test(name)) return null;
  try {
    return await fs.readFile(path.join(LOCAL_DIR, name));
  } catch {
    return null;
  }
}

export interface BalconyChange {
  /** Current watered painting, or null for the empty balcony. */
  base: string | null;
  action: "add" | "remove";
  plantName: string;
  /** Real photo of the species (adds only), used as a reference. */
  plantPhoto?: string | null;
  /** How many plants will be on the balcony after this change. */
  count: number;
  /** Names of every plant on the balcony after this change. */
  names?: string[];
}

export async function paintBalcony(change: BalconyChange): Promise<{ fresh: string; thirsty: string }> {
  const base = await loadImage(change.base ?? EMPTY_BALCONY);
  const names = (change.names ?? []).filter((n) => typeof n === "string").slice(0, 40);
  const exactly =
    `There must be exactly ${change.count} potted plant${change.count === 1 ? "" : "s"} on the balcony` +
    (names.length ? ` (${names.join(", ")})` : "") +
    ". Do not add any other plants, pots or objects.";

  let fresh: Buffer;
  if (change.action === "add") {
    const images = [base];
    let reference = "";
    if (change.plantPhoto) {
      try {
        images.push(await loadImage(change.plantPhoto));
        reference = " The second image is a real photo of this plant: match its leaves, flowers and growth habit.";
      } catch {
        // a missing reference photo just means painting from the name alone
      }
    }
    fresh = await geminiEdit(
      images,
      `This is a painting of a balcony. Add one more potted plant to it: ${change.plantName}, healthy and freshly watered, in a terracotta pot.${reference} Place it naturally among what is already there (on the floor, on the railing ledge or hanging), as if it had always been part of the painting, and keep every existing plant exactly where it is. ${exactly} ${STYLE}`,
    );
  } else {
    fresh = await geminiEdit(
      [base],
      `This is a painting of a balcony with potted plants. Remove the ${change.plantName} and its pot, painting the balcony that was behind it. Keep every other plant exactly as it is. ${exactly} ${STYLE}`,
    );
  }

  const thirsty =
    change.count === 0
      ? fresh
      : await geminiEdit(
          [fresh],
          `Repaint this exact balcony scene, changing only how the existing plants look: every plant is thirsty, with leaves drooping and slightly curled, a few yellowing leaves, flowers hanging their heads and dry pale soil. Nothing dead, just in need of water. Keep each plant and pot in exactly the same place and size. ${exactly} ${STYLE}`,
        );

  const [freshUrl, thirstyUrl] = await Promise.all([store(fresh, "fresh"), store(thirsty, "thirsty")]);
  return { fresh: freshUrl, thirsty: thirstyUrl };
}
