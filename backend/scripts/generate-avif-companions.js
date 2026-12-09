/**
 * One-shot: for each .webp in Supabase uploads bucket, create a sibling .avif
 * so <picture> can prefer AVIF without 404 risk after migration.
 *
 * Usage (from backend/): node scripts/generate-avif-companions.js
 */
import "dotenv/config";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";

const STORAGE_BUCKET = process.env.SUPABASE_UPLOADS_BUCKET || "uploads";
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!url || !key) {
  console.error("Missing SUPABASE_URL / service key");
  process.exit(1);
}

const supabase = createClient(url, key);

async function listWebps() {
  const files = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const { data, error } = await supabase.storage.from(STORAGE_BUCKET).list("", {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw error;
    if (!data?.length) break;
    for (const item of data) {
      if (item.name?.toLowerCase().endsWith(".webp")) files.push(item.name);
    }
    if (data.length < limit) break;
    offset += limit;
  }

  return files;
}

async function ensureAvif(webpName) {
  const avifName = webpName.replace(/\.webp$/i, ".avif");

  const { data: existingBlob, error: existingError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(avifName);
  if (existingBlob && !existingError) {
    console.log(`skip ${avifName} (exists)`);
    return;
  }

  const { data: blob, error: dlError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(webpName);
  if (dlError) throw dlError;

  const buffer = Buffer.from(await blob.arrayBuffer());
  const avifBuffer = await sharp(buffer)
    .avif({ quality: 55, effort: 4 })
    .toBuffer();

  const { error: upError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(avifName, avifBuffer, {
      contentType: "image/avif",
      upsert: true,
    });
  if (upError) throw upError;
  console.log(`created ${avifName}`);
}

const webps = await listWebps();
console.log(`Found ${webps.length} webp files`);
for (const name of webps) {
  try {
    await ensureAvif(name);
  } catch (err) {
    console.warn(`failed ${name}:`, err.message);
  }
}
console.log("done");
