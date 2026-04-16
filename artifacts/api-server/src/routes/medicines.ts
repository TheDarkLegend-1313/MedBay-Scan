import { Router, type IRouter } from "express";
import { db, medicineHistoryTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ScanMedicineBody,
  GetMedicineInfoBody,
  GetHistoryEntryParams,
  DeleteHistoryEntryParams,
} from "@workspace/api-zod";
import { extractMedicineNameFromImage, getMedicineInformation } from "../lib/gemini";

const router: IRouter = Router();

router.post("/medicines/scan", async (req, res): Promise<void> => {
  const parsed = ScanMedicineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageBase64, mimeType = "image/jpeg" } = parsed.data;

  let medicineName: string;
  try {
    medicineName = await extractMedicineNameFromImage(imageBase64, mimeType);
  } catch (err) {
    req.log.error({ err }, "OCR failed");
    res.status(500).json({ error: "Failed to extract medicine name from image. Make sure GEMINI_API_KEY is configured." });
    return;
  }

  if (!medicineName || medicineName === "UNKNOWN") {
    res.status(400).json({ error: "Could not identify a medicine name from the image. Please try again with a clearer photo." });
    return;
  }

  let medicineInfo;
  try {
    medicineInfo = await getMedicineInformation(medicineName);
  } catch (err) {
    req.log.error({ err }, "Failed to get medicine info");
    res.status(500).json({ error: "Failed to retrieve medicine information. Make sure GEMINI_API_KEY is configured." });
    return;
  }

  const [entry] = await db
    .insert(medicineHistoryTable)
    .values({
      medicineName,
      imageUrl: null,
      medicineInfo: medicineInfo as unknown as Record<string, unknown>,
    })
    .returning();

  res.json({
    medicineName,
    historyId: entry.id,
    medicineInfo,
  });
});

router.post("/medicines/info", async (req, res): Promise<void> => {
  const parsed = GetMedicineInfoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { medicineName } = parsed.data;

  let medicineInfo;
  try {
    medicineInfo = await getMedicineInformation(medicineName);
  } catch (err) {
    req.log.error({ err }, "Failed to get medicine info");
    res.status(500).json({ error: "Failed to retrieve medicine information. Make sure GEMINI_API_KEY is configured." });
    return;
  }

  res.json(medicineInfo);
});

router.get("/history", async (_req, res): Promise<void> => {
  const entries = await db
    .select({
      id: medicineHistoryTable.id,
      medicineName: medicineHistoryTable.medicineName,
      imageUrl: medicineHistoryTable.imageUrl,
      scannedAt: medicineHistoryTable.scannedAt,
    })
    .from(medicineHistoryTable)
    .orderBy(desc(medicineHistoryTable.scannedAt));

  res.json(entries);
});

router.get("/history/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetHistoryEntryParams.safeParse({ id: rawId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .select()
    .from(medicineHistoryTable)
    .where(eq(medicineHistoryTable.id, params.data.id));

  if (!entry) {
    res.status(404).json({ error: "History entry not found" });
    return;
  }

  res.json({
    id: entry.id,
    medicineName: entry.medicineName,
    imageUrl: entry.imageUrl,
    scannedAt: entry.scannedAt,
    medicineInfo: entry.medicineInfo,
  });
});

router.delete("/history/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteHistoryEntryParams.safeParse({ id: rawId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(medicineHistoryTable)
    .where(eq(medicineHistoryTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "History entry not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
