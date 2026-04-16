import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const medicineHistoryTable = pgTable("medicine_history", {
  id: serial("id").primaryKey(),
  medicineName: text("medicine_name").notNull(),
  imageUrl: text("image_url"),
  medicineInfo: jsonb("medicine_info").notNull(),
  scannedAt: timestamp("scanned_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMedicineHistorySchema = createInsertSchema(medicineHistoryTable).omit({
  id: true,
  scannedAt: true,
});
export type InsertMedicineHistory = z.infer<typeof insertMedicineHistorySchema>;
export type MedicineHistory = typeof medicineHistoryTable.$inferSelect;
