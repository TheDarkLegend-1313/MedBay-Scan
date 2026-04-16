import { GoogleGenAI } from "@google/genai";
import { logger } from "./logger";

const GEMINI_MODEL = "gemini-2.5-flash";

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
}

export interface MedicineInfo {
  medicineName: string;
  purpose: string;
  howToTake: string;
  dailyHealthTip: string;
  foodInteractions: Array<{
    food: string;
    effect: string;
    severity: "mild" | "moderate" | "severe" | "none";
  }>;
  sideEffects: string[];
  warnings: string;
  storageInstructions: string;
}

export async function extractMedicineNameFromImage(
  imageBase64: string,
  mimeType: string = "image/jpeg"
): Promise<string> {
  const client = getClient();

  const prompt = `You are an OCR assistant. Look at this medicine/medication label image and extract the primary medicine name (the main drug name, not the brand description or manufacturer). 

Return ONLY the medicine name as a plain string, nothing else. If you cannot identify a medicine name, return "UNKNOWN".

Examples of good responses:
- Paracetamol
- Amoxicillin 500mg
- Ibuprofen
- Cetirizine Hydrochloride`;

  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
  });

  const text = response.text?.trim() ?? "UNKNOWN";
  logger.info({ medicineName: text }, "Extracted medicine name from image");
  return text;
}

export async function getMedicineInformation(medicineName: string): Promise<MedicineInfo> {
  const client = getClient();

  const prompt = `You are a medical information assistant. Provide comprehensive but easy-to-understand information about the medicine: "${medicineName}"

Return your response as a valid JSON object with EXACTLY this structure:
{
  "medicineName": "The proper name of the medicine",
  "purpose": "Clear explanation of what this medicine is used for, in 2-3 sentences",
  "howToTake": "Dosage and administration instructions including timing, food considerations, and typical doses",
  "dailyHealthTip": "One practical daily health tip for someone taking this medicine",
  "foodInteractions": [
    {
      "food": "Food name",
      "effect": "Description of the interaction",
      "severity": "mild|moderate|severe|none"
    }
  ],
  "sideEffects": ["Side effect 1", "Side effect 2", "Side effect 3"],
  "warnings": "Important warnings and contraindications in 2-3 sentences",
  "storageInstructions": "How to store this medicine properly"
}

Include 3-6 food interactions. Include 5-8 common side effects. Return ONLY the JSON, no markdown, no code blocks, no extra text.`;

  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text?.trim() ?? "{}";

  try {
    const parsed = JSON.parse(text) as MedicineInfo;
    parsed.medicineName = parsed.medicineName || medicineName;
    return parsed;
  } catch (err) {
    logger.error({ err, text }, "Failed to parse Gemini response as JSON");
    throw new Error("Failed to parse medicine information from AI response");
  }
}
