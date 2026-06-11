import { GoogleGenerativeAI } from '@google/generative-ai';
import type { MealEstimationResult } from '../types/apiResponses';
import { AppError } from '../utils/responseHelpers';

const MEAL_ESTIMATION_PROMPT = `You are a nutrition expert. Analyze this food image and estimate nutritional content.
Respond with ONLY valid JSON (no markdown, no code fences) in this exact shape:
{
  "meal_name": "short descriptive name",
  "calories": number,
  "protein_g": number,
  "carb_g": number,
  "fat_g": number,
  "confidence": "high" | "medium" | "low"
}
Be realistic with portion sizes visible in the image. Round macros to one decimal place.`;

const TEXT_ESTIMATION_PROMPT = (description: string) =>
  `You are a nutrition expert. Estimate nutritional content for this meal description: "${description}"
Respond with ONLY valid JSON (no markdown) in this exact shape:
{
  "meal_name": "short descriptive name",
  "calories": number,
  "protein_g": number,
  "carb_g": number,
  "fat_g": number,
  "confidence": "high" | "medium" | "low"
}`;

function getGeminiClient(): GoogleGenerativeAI {
  // GOOGLE_API_KEY takes precedence for auth keys (AQ. prefix)
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AppError('Gemini API key not configured', 503, 'SERVICE_UNAVAILABLE');
  }
  return new GoogleGenerativeAI(apiKey);
}

function parseMealJson(raw: string): MealEstimationResult {
  const cleaned = raw.replace(/```json\n?|\n?```/g, '').trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AppError('Failed to parse AI response', 502, 'AI_PARSE_ERROR');
  }

  const obj = parsed as Record<string, unknown>;
  const result: MealEstimationResult = {
    meal_name: String(obj.meal_name ?? 'Unknown meal'),
    calories: Number(obj.calories) || 0,
    protein_g: Number(obj.protein_g) || 0,
    carb_g: Number(obj.carb_g) || 0,
    fat_g: Number(obj.fat_g) || 0,
    confidence: ['high', 'medium', 'low'].includes(String(obj.confidence))
      ? (obj.confidence as MealEstimationResult['confidence'])
      : 'medium',
    source: 'gemini',
  };

  return result;
}

async function fetchImageAsBase64(imageUrl: string): Promise<{ data: string; mimeType: string }> {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new AppError('Could not fetch image from URL', 400, 'IMAGE_FETCH_FAILED');
  }
  const contentType = response.headers.get('content-type') ?? 'image/jpeg';
  const buffer = Buffer.from(await response.arrayBuffer());
  return { data: buffer.toString('base64'), mimeType: contentType };
}

export async function estimateMealFromImage(imageUrl: string): Promise<MealEstimationResult> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const { data, mimeType } = await fetchImageAsBase64(imageUrl);

  let result;
  try {
    result = await model.generateContent([
      MEAL_ESTIMATION_PROMPT,
      { inlineData: { data, mimeType } },
    ]);
  } catch (err: any) {
    const msg = err?.message || String(err);
    if (msg.includes('API_KEY') || msg.includes('auth') || msg.includes('permission') || msg.includes('quota')) {
      throw new AppError(`Gemini API error: ${msg}`, 502, 'AI_SERVICE_ERROR');
    }
    throw new AppError(`AI service error: ${msg}`, 502, 'AI_SERVICE_ERROR');
  }

  const text = result.response.text();
  return parseMealJson(text);
}

export async function estimateMealFromText(description: string): Promise<MealEstimationResult> {
  // Try CalorieNinjas first (free, structured)
  const calorieninjasKey = process.env.CALORIENINJAS_API_KEY;
  if (calorieninjasKey) {
    try {
      const cnResult = await estimateViaCalorieNinjas(description, calorieninjasKey);
      if (cnResult) return cnResult;
    } catch {
      // Fall through to Gemini
    }
  }

  return estimateMealFromTextViaGemini(description);
}

async function estimateViaCalorieNinjas(
  query: string,
  apiKey: string,
): Promise<MealEstimationResult | null> {
  const url = `https://api.calorieninjas.com/v1/nutrition?query=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: { 'X-Api-Key': apiKey },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as {
    items: Array<{
      name: string;
      calories: number;
      protein_g: number;
      carbohydrates_total_g: number;
      fat_total_g: number;
    }>;
  };

  if (!data.items?.length) return null;

  const totals = data.items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein_g: acc.protein_g + item.protein_g,
      carb_g: acc.carb_g + item.carbohydrates_total_g,
      fat_g: acc.fat_g + item.fat_total_g,
    }),
    { calories: 0, protein_g: 0, carb_g: 0, fat_g: 0 },
  );

  return {
    meal_name: data.items.map((i) => i.name).join(', '),
    calories: Math.round(totals.calories),
    protein_g: Math.round(totals.protein_g * 10) / 10,
    carb_g: Math.round(totals.carb_g * 10) / 10,
    fat_g: Math.round(totals.fat_g * 10) / 10,
    confidence: 'high',
    source: 'calorieninjas',
  };
}

async function estimateMealFromTextViaGemini(description: string): Promise<MealEstimationResult> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  let result;
  try {
    result = await model.generateContent(TEXT_ESTIMATION_PROMPT(description));
  } catch (err: any) {
    const msg = err?.message || String(err);
    if (msg.includes('API_KEY') || msg.includes('auth') || msg.includes('permission') || msg.includes('quota')) {
      throw new AppError(`Gemini API error: ${msg}`, 502, 'AI_SERVICE_ERROR');
    }
    throw new AppError(`AI service error: ${msg}`, 502, 'AI_SERVICE_ERROR');
  }

  return parseMealJson(result.response.text());
}
