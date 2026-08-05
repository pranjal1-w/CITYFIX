const { GoogleGenerativeAI } = require("@google/generative-ai");
const Complaint = require("../models/Complaint");
const DEPARTMENTS = require("./departments");

const { CATEGORIES } = Complaint;
const SEVERITIES = ["low", "medium", "high"];

// Department is decided by our own lookup, not by the model's free text —
// keeps department names consistent for whatever eventually reads them (Module 12).

const PROMPT = `You are helping a civic issue reporting app classify a photo.

Look at the photo and respond with ONLY a JSON object (no markdown, no extra text) with exactly these keys:
{
  "category": one of "pothole", "garbage", "water_leakage", "street_light", "stray_animal", or "unclear" if none clearly match,
  "confidence": a number from 0 to 100 for how confident you are in that category,
  "severity": one of "low", "medium", "high" based on how urgent or hazardous the issue looks,
  "summary": a short one-sentence description of what's visible, under 20 words
}`;

let client = null;
const getClient = () => {
  if (!client) client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return client;
};

const clampConfidence = (value) => {
  const num = Math.round(Number(value));
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, num));
};

// Buffer + mimetype in, a validated { category, confidence, severity, department, summary } out.
const detectFromImage = async (buffer, mimeType) => {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const result = await model.generateContent([
    { inlineData: { data: buffer.toString("base64"), mimeType } },
    { text: PROMPT },
  ]);

  const raw = JSON.parse(result.response.text());

  const category = CATEGORIES.includes(raw.category) ? raw.category : null;
  const severity = SEVERITIES.includes(raw.severity) ? raw.severity : "medium";

  return {
    category, // null means "AI wasn't confident enough to pick one of our 5 categories"
    confidence: clampConfidence(raw.confidence),
    severity,
    department: category ? DEPARTMENTS[category] : "General Municipal Department",
    summary: typeof raw.summary === "string" ? raw.summary.slice(0, 200) : "",
  };
};

module.exports = { detectFromImage };
