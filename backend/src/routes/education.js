import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { supabase } from "../config/supabase.js";
import { defaultEducation } from "../data/defaultEducation.js";
import { missingAzError } from "../utils/requireAz.js";

const router = Router();

let education = defaultEducation.map((e) => ({
  ...e,
  description: Array.isArray(e.description) ? [...e.description] : e.description,
  description_az: Array.isArray(e.description_az) ? [...e.description_az] : e.description_az,
}));
let nextId = Math.max(0, ...education.map((e) => e.id)) + 1;
let supabaseUnavailable = false;

const sortByOrder = (list) =>
  [...list].sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999));

const nextTopSortOrder = (list) => {
  if (!list.length) return 0;
  return Math.min(...list.map((item) => item.sort_order ?? 0)) - 1;
};

const normalizeBullets = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    return value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
};

const useSupabase = () => Boolean(supabase) && !supabaseUnavailable;

const applyOrder = async (ids) => {
  ids.forEach((id, index) => {
    const item = education.find((e) => String(e.id) === String(id));
    if (item) item.sort_order = index;
  });
  education = sortByOrder(education);

  if (useSupabase()) {
    await Promise.all(
      ids.map((id, index) =>
        supabase.from("education").update({ sort_order: index }).eq("id", id)
      )
    );
  }
};

router.get("/", async (_req, res) => {
  try {
    if (useSupabase()) {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        console.warn("Supabase education fetch failed, using memory:", error.message);
        supabaseUnavailable = true;
      } else {
        return res.json(data || []);
      }
    }

    res.json(sortByOrder(education));
  } catch (error) {
    console.error("Error fetching education:", error);
    res.status(500).json({ error: "Failed to fetch education" });
  }
});

router.put("/reorder", authMiddleware, async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: "ids array is required" });
  }

  try {
    await applyOrder(ids);
    res.json({ success: true, items: sortByOrder(education) });
  } catch (error) {
    console.error("Error reordering education:", error);
    res.status(500).json({ error: "Failed to reorder education" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (useSupabase()) {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .eq("id", req.params.id)
        .single();
      if (!error && data) return res.json(data);
    }

    const item = education.find((e) => String(e.id) === String(req.params.id));
    return item ? res.json(item) : res.status(404).json({ error: "Not found" });
  } catch (error) {
    const item = education.find((e) => String(e.id) === String(req.params.id));
    return item ? res.json(item) : res.status(404).json({ error: "Education not found" });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      school,
      school_az,
      degree,
      degree_az,
      field,
      field_az,
      location,
      location_az,
      start_date,
      start_date_az,
      end_date,
      end_date_az,
      description,
      description_az,
      sort_order,
    } = req.body;
    const now = new Date().toISOString();
    const topSort = sort_order ?? nextTopSortOrder(education);
    const desc = normalizeBullets(description);
    const descAz = normalizeBullets(description_az);

    if (!school || !degree) {
      return res.status(400).json({ error: "School and degree are required" });
    }
    if (!start_date || !end_date) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    const azError = missingAzError({
      "School (AZ)": school_az,
      "Degree (AZ)": degree_az,
      "Start Date (AZ)": start_date_az,
      "End Date (AZ)": end_date_az,
      ...(String(field || "").trim() ? { "Field (AZ)": field_az } : {}),
      ...(String(location || "").trim() ? { "Location (AZ)": location_az } : {}),
      ...(desc.length ? { "Description (AZ)": descAz } : {}),
    });
    if (azError) return res.status(400).json({ error: azError });

    const payload = {
      school,
      school_az: school_az || null,
      degree,
      degree_az: degree_az || null,
      field: field || null,
      field_az: field_az || null,
      location: location || null,
      location_az: location_az || null,
      start_date,
      start_date_az: start_date_az || null,
      end_date,
      end_date_az: end_date_az || null,
      description: desc,
      description_az: descAz,
      sort_order: topSort,
      created_at: now,
    };

    if (useSupabase()) {
      const { data, error } = await supabase
        .from("education")
        .insert([payload])
        .select()
        .single();

      if (error || !data) {
        console.warn("Supabase create education failed, using memory:", error?.message);
        supabaseUnavailable = true;
      } else {
        return res.status(201).json(data);
      }
    }

    const newItem = { id: nextId++, ...payload, school_az: school_az || "", degree_az: degree_az || "" };
    education.unshift(newItem);
    res.status(201).json(newItem);
  } catch (error) {
    console.error("Error creating education:", error);
    res.status(500).json({ error: "Failed to create education" });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const {
      school,
      school_az,
      degree,
      degree_az,
      field,
      field_az,
      location,
      location_az,
      start_date,
      start_date_az,
      end_date,
      end_date_az,
      description,
      description_az,
      sort_order,
    } = req.body;
    const id = req.params.id;
    const desc = normalizeBullets(description);
    const descAz = normalizeBullets(description_az);

    if (!school || !degree) {
      return res.status(400).json({ error: "School and degree are required" });
    }
    if (!start_date || !end_date) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    const azError = missingAzError({
      "School (AZ)": school_az,
      "Degree (AZ)": degree_az,
      "Start Date (AZ)": start_date_az,
      "End Date (AZ)": end_date_az,
      ...(String(field || "").trim() ? { "Field (AZ)": field_az } : {}),
      ...(String(location || "").trim() ? { "Location (AZ)": location_az } : {}),
      ...(desc.length ? { "Description (AZ)": descAz } : {}),
    });
    if (azError) return res.status(400).json({ error: azError });

    const updates = {
      school,
      school_az,
      degree,
      degree_az,
      field,
      field_az,
      location,
      location_az,
      start_date,
      start_date_az,
      end_date,
      end_date_az,
      description: desc,
      description_az: descAz,
      sort_order,
    };

    if (useSupabase()) {
      const { data, error } = await supabase
        .from("education")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.warn("Supabase update education failed:", error.message);
        supabaseUnavailable = true;
      } else if (!data) {
        return res.status(404).json({ error: "Education not found" });
      } else {
        return res.json(data);
      }
    }

    const index = education.findIndex((e) => String(e.id) === String(id));
    if (index === -1) return res.status(404).json({ error: "Education not found" });

    education[index] = { ...education[index], ...updates };
    res.json(education[index]);
  } catch (error) {
    console.error("Error updating education:", error);
    res.status(500).json({ error: "Failed to update education" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;

    if (useSupabase()) {
      const { data, error } = await supabase
        .from("education")
        .delete()
        .eq("id", id)
        .select("id");

      if (error) {
        console.warn("Supabase delete education failed:", error.message);
        supabaseUnavailable = true;
      } else if (!data?.length) {
        return res.status(404).json({ error: "Education not found" });
      } else {
        return res.json({ success: true });
      }
    }

    const before = education.length;
    education = education.filter((e) => String(e.id) !== String(id));
    if (education.length === before) {
      return res.status(404).json({ error: "Education not found" });
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting education:", error);
    res.status(500).json({ error: "Failed to delete education" });
  }
});

export default router;
