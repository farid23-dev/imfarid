import { Router } from "express";
import authMiddleware from "../middleware/auth.js";
import { getCv, getCvHtml, listCvs, saveCv, VALID_CV_IDS } from "../utils/cvStore.js";

const router = Router();

// Public: list available CVs
router.get("/", (_req, res) => {
  res.json(listCvs());
});

// Public: rendered HTML (for preview; static /cv/*.html is also refreshed on save)
router.get("/:id/html", (req, res) => {
  const id = String(req.params.id || "");
  if (!VALID_CV_IDS.includes(id)) {
    return res.status(404).send("CV not found");
  }
  const html = getCvHtml(id);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.send(html);
});

// Public/admin: structured JSON
router.get("/:id", (req, res) => {
  const cv = getCv(req.params.id);
  if (!cv) return res.status(404).json({ error: "CV not found" });
  res.json(cv);
});

// Admin: save CV
router.put("/:id", authMiddleware, (req, res) => {
  try {
    if (!VALID_CV_IDS.includes(req.params.id)) {
      return res.status(404).json({ error: "CV not found" });
    }
    const saved = saveCv(req.params.id, req.body);
    res.json(saved);
  } catch (error) {
    console.error("Failed to save CV:", error);
    res.status(400).json({ error: error.message || "Failed to save CV" });
  }
});

export default router;
