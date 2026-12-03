#!/usr/bin/env node
/**
 * Memory twists for the Εμείς page: once the daily memory rotation has shown
 * every photo once, each day's memory shows a funny Gemini-made version of
 * its photo instead (see scripts/memory-twists-plan.json for the twist per
 * photo and the rules). One attempt per photo, because credits are limited.
 *
 *   node scripts/generate-memory-twist.mjs --upcoming 7
 *       lists the next 7 days' memories (from today) and whether each one
 *       already has a twist.
 *   GEMINI_API_KEY=... node scripts/generate-memory-twist.mjs <memory-id>
 *       writes public/memories/twists/<id>.jpg and records it in
 *       src/content/memoryTwists.json.
 *   node scripts/generate-memory-twist.mjs --drop <memory-id>
 *       removes a twist that came out badly (the memory shows its original).
 *
 * This script can't judge the result: whoever runs it must look at every
 * twist and drop the ones where a face changed, a stranger appeared or it
 * looks fake.
 */
import { readFile, writeFile, unlink, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TWISTS_DIR = path.join(ROOT, "public", "memories", "twists");
const MANIFEST = path.join(ROOT, "src", "content", "memoryTwists.json");
const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3-pro-image";

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

// --- The rotation, mirrored from src/lib/memories.ts (keep in sync) --------

const DAY_MS = 86400000;
const ROTATION_START = Date.UTC(2026, 9, 14);

function hashString(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

async function upcoming(days) {
  const memories = (await readJson(path.join(ROOT, "src", "content", "memories.json"))).memories;
  const memoriesTs = await readFile(path.join(ROOT, "src", "lib", "memories.ts"), "utf8");
  const shownBefore = new Set(
    [...(memoriesTs.match(/SHOWN_BEFORE_ROTATION = new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]),
  );
  const cycleOrder = (cycle, seamFix = true) => {
    const rank = (m) => (cycle === 0 && shownBefore.has(m.id) ? 2 ** 32 : 0) + hashString(`${cycle}:${m.id}`);
    const order = memories.slice().sort((a, b) => rank(a) - rank(b));
    if (seamFix && cycle > 0 && order.length > 1) {
      const prev = cycleOrder(cycle - 1, false);
      if (order[0].id === prev[prev.length - 1].id) [order[0], order[1]] = [order[1], order[0]];
    }
    return order;
  };
  const twists = await readJson(MANIFEST);
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const dayIndex = Math.max(0, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - ROTATION_START) / DAY_MS));
    const cycle = Math.floor(dayIndex / memories.length);
    const memory = cycleOrder(cycle)[dayIndex % memories.length];
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const state = cycle === 0 ? "first cycle, original photo" : twists[memory.id] ? "twist ready" : "NEEDS TWIST";
    console.log(`${date}  ${memory.id.padEnd(10)}  ${state}`);
  }
}

// --- Generation ------------------------------------------------------------

async function generate(id) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const plan = await readJson(path.join(ROOT, "scripts", "memory-twists-plan.json"));
  const memory = (await readJson(path.join(ROOT, "src", "content", "memories.json"))).memories.find((m) => m.id === id);
  const twist = plan.twists[id];
  if (!memory?.image || !twist) throw new Error(`No photo or no twist planned for ${id}.`);

  const photo = await sharp(path.join(ROOT, "public", memory.image)).rotate().resize(1280, 1280, { fit: "inside" }).jpeg({ quality: 90 }).toBuffer();
  const prompt = [
    "Here is a real photo of a couple. Create a funny version of this photo.",
    `Twist idea: ${twist.twist}`,
    "",
    "Rules:",
    ...plan.rules.slice(0, 5).map((r) => `- ${r}`),
    "Keep the same aspect ratio. It must look like a real photograph, not an illustration.",
  ].join("\n");

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ inlineData: { mimeType: "image/jpeg", data: photo.toString("base64") } }, { text: prompt }] }],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${data.error?.message ?? "request failed"}`);
  const image = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (!image) throw new Error("Gemini returned no image.");

  await mkdir(TWISTS_DIR, { recursive: true });
  const out = path.join(TWISTS_DIR, `${id}.jpg`);
  await sharp(Buffer.from(image, "base64")).resize(1280, 1280, { fit: "inside" }).jpeg({ quality: 85 }).toFile(out);
  const manifest = await readJson(MANIFEST);
  manifest[id] = `/memories/twists/${id}.jpg`;
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Saved ${path.relative(ROOT, out)} - look at it before keeping it.`);
}

async function drop(id) {
  const manifest = await readJson(MANIFEST);
  delete manifest[id];
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  await unlink(path.join(TWISTS_DIR, `${id}.jpg`)).catch(() => {});
  console.log(`Dropped the twist for ${id}; it shows its original photo.`);
}

const args = process.argv.slice(2);
try {
  if (args[0] === "--upcoming") await upcoming(Number(args[1]) || 7);
  else if (args[0] === "--drop" && args[1]) await drop(args[1]);
  else if (args[0]) await generate(args[0]);
  else console.log("Usage: --upcoming <days> | <memory-id> | --drop <memory-id>");
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
