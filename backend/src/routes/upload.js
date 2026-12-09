import express from "express";
import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { authMiddleware } from "../middleware/auth.js";
import { supabase } from "../config/supabase.js";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "../../uploads");
const STORAGE_BUCKET = process.env.SUPABASE_UPLOADS_BUCKET || "uploads";

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const saveLocally = async (buffer, filename) => {
  const outputPath = path.join(uploadsDir, filename);
  await sharp(buffer).toFile(outputPath);
  return outputPath;
};

// POST /api/upload - Optimize and save image
router.post("/", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    const baseName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const webpFilename = `${baseName}.webp`;
    const avifFilename = `${baseName}.avif`;

    const resized = sharp(req.file.buffer).resize(1600, 1000, {
      fit: "inside",
      withoutEnlargement: true,
    });

    const [webpBuffer, avifBuffer] = await Promise.all([
      resized.clone().webp({ quality: 78 }).toBuffer(),
      resized.clone().avif({ quality: 55, effort: 4 }).toBuffer(),
    ]);

    const uploadPair = async (uploader) => {
      await uploader(webpFilename, webpBuffer, "image/webp");
      try {
        await uploader(avifFilename, avifBuffer, "image/avif");
      } catch (avifError) {
        console.warn("AVIF companion upload skipped:", avifError.message);
      }
    };

    if (supabase) {
      try {
        await uploadPair(async (filename, buffer, contentType) => {
          const { error } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(filename, buffer, {
              contentType,
              upsert: false,
            });
          if (error) throw error;
        });

        const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(webpFilename);
        return res.json({
          success: true,
          url: data.publicUrl,
          filename: webpFilename,
          avifFilename,
          storage: "supabase",
        });
      } catch (error) {
        console.warn("Supabase storage upload failed, using local disk:", error.message);
      }
    }

    await uploadPair(async (filename, buffer) => {
      await saveLocally(buffer, filename);
    });
    const url = `${req.protocol}://${req.get("host")}/uploads/${webpFilename}`;

    res.json({
      success: true,
      url,
      filename: webpFilename,
      avifFilename,
      storage: "local",
    });
  } catch (error) {
    console.error("Image upload failed:", error);
    res.status(500).json({ error: error.message || "Failed to upload image" });
  }
});

export default router;
