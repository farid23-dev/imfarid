import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { supabase } from "../config/supabase.js";
import { defaultCertifications } from "../data/defaultCertifications.js";
import { missingAzError } from "../utils/requireAz.js";

const router = Router();

let certifications = defaultCertifications.map((c) => ({ ...c }));
let nextId = Math.max(0, ...certifications.map((c) => c.id)) + 1;
let supabaseUnavailable = false;

const sortByOrder = (list) =>
  [...list].sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999));

const nextTopSortOrder = (list) => {
  if (!list.length) return 0;
  return Math.min(...list.map((item) => item.sort_order ?? 0)) - 1;
};

const useSupabase = () => Boolean(supabase) && !supabaseUnavailable;

const applyOrder = async (ids) => {
  ids.forEach((id, index) => {
    const item = certifications.find((c) => String(c.id) === String(id));
    if (item) item.sort_order = index;
  });
  certifications = sortByOrder(certifications);

  if (useSupabase()) {
    await Promise.all(
      ids.map((id, index) =>
        supabase.from("certifications").update({ sort_order: index }).eq("id", id)
      )
    );
  }
};

router.get("/", async (_req, res) => {
  try {
    if (useSupabase()) {
      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        console.warn("Supabase certifications fetch failed, using memory:", error.message);
        supabaseUnavailable = true;
      } else {
        return res.json(data || []);
      }
    }
    res.json(sortByOrder(certifications));
  } catch (error) {
    console.error("Error fetching certifications:", error);
    res.status(500).json({ error: "Failed to fetch certifications" });
  }
});

router.put("/reorder", authMiddleware, async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: "ids array is required" });
  }
  try {
    await applyOrder(ids);
    res.json({ success: true, items: sortByOrder(certifications) });
  } catch (error) {
    console.error("Error reordering certifications:", error);
    res.status(500).json({ error: "Failed to reorder certifications" });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, title_az, organization, organization_az, year, year_az, sort_order } = req.body;
    const now = new Date().toISOString();
    const topSort = sort_order ?? nextTopSortOrder(certifications);

    if (!title || !organization) {
      return res.status(400).json({ error: "Title and organization are required" });
    }

    const azError = missingAzError({
      "Title (AZ)": title_az,
      "Organization (AZ)": organization_az,
      ...(String(year || "").trim() ? { "Year (AZ)": year_az } : {}),
    });
    if (azError) return res.status(400).json({ error: azError });

    const payload = {
      title,
      title_az: title_az || null,
      organization,
      organization_az: organization_az || null,
      year: year || null,
      year_az: year_az || null,
      sort_order: topSort,
      created_at: now,
    };

    if (useSupabase()) {
      const { data, error } = await supabase.from("certifications").insert([payload]).select().single();
      if (error || !data) {
        console.warn("Supabase create certification failed, using memory:", error?.message);
        supabaseUnavailable = true;
      } else {
        return res.status(201).json(data);
      }
    }

    const item = { id: nextId++, ...payload, title_az: title_az || "", organization_az: organization_az || "" };
    certifications.unshift(item);
    res.status(201).json(item);
  } catch (error) {
    console.error("Error creating certification:", error);
    res.status(500).json({ error: "Failed to create certification" });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, title_az, organization, organization_az, year, year_az, sort_order } = req.body;
    const id = req.params.id;

    if (!title || !organization) {
      return res.status(400).json({ error: "Title and organization are required" });
    }

    const azError = missingAzError({
      "Title (AZ)": title_az,
      "Organization (AZ)": organization_az,
      ...(String(year || "").trim() ? { "Year (AZ)": year_az } : {}),
    });
    if (azError) return res.status(400).json({ error: azError });

    const updates = {
      title,
      title_az,
      organization,
      organization_az,
      year,
      year_az,
      sort_order,
    };

    if (useSupabase()) {
      const { data, error } = await supabase
        .from("certifications")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) {
        console.warn("Supabase update certification failed:", error.message);
        supabaseUnavailable = true;
      } else if (!data) {
        return res.status(404).json({ error: "Certification not found" });
      } else {
        return res.json(data);
      }
    }

    const index = certifications.findIndex((c) => String(c.id) === String(id));
    if (index === -1) return res.status(404).json({ error: "Certification not found" });
    certifications[index] = { ...certifications[index], ...updates };
    res.json(certifications[index]);
  } catch (error) {
    console.error("Error updating certification:", error);
    res.status(500).json({ error: "Failed to update certification" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    if (useSupabase()) {
      const { data, error } = await supabase.from("certifications").delete().eq("id", id).select("id");
      if (error) {
        console.warn("Supabase delete certification failed:", error.message);
        supabaseUnavailable = true;
      } else if (!data?.length) {
        return res.status(404).json({ error: "Certification not found" });
      } else {
        return res.json({ success: true });
      }
    }

    const before = certifications.length;
    certifications = certifications.filter((c) => String(c.id) !== String(id));
    if (certifications.length === before) {
      return res.status(404).json({ error: "Certification not found" });
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting certification:", error);
    res.status(500).json({ error: "Failed to delete certification" });
  }
});

export default router;
