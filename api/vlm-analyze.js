/**
 * Vercel Serverless Function: POST /api/vlm-analyze
 * Performs Stage-2 Cloud VLM verification, severity estimation, and "Other" disambiguation
 * grounded in Thailand DOA / DOAE guidelines.
 */

const { buildKnowledgeContext } = require("./_lib/durian_kb");
const {
  setCorsHeaders,
  checkRateLimit,
  verifyAppToken,
  parseJsonBody,
  callGeminiWithFallback
} = require("./_lib/gemini");

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    isDurianLeaf: { type: "BOOLEAN" },
    confirmedLabel: {
      type: "STRING",
      enum: [
        "Phytophtora",
        "Anthracnose",
        "Rhizoctonia",
        "Phomopsis",
        "Algal spot",
        "Healthy",
        "Other"
      ]
    },
    severityLevel: {
      type: "STRING",
      enum: ["healthy", "mild", "moderate", "critical"]
    },
    severityLabel: { type: "STRING" },
    estimatedAffectedPercent: { type: "INTEGER" },
    otherCategory: { type: "STRING" },
    visualFindings: { type: "STRING" },
    riskFactors: {
      type: "ARRAY",
      items: { type: "STRING" }
    },
    immediateActions: {
      type: "ARRAY",
      items: { type: "STRING" }
    },
    treatmentSummary: { type: "STRING" },
    followUpQuestion: { type: "STRING" },
    referenceSource: { type: "STRING" }
  },
  required: [
    "isDurianLeaf",
    "confirmedLabel",
    "severityLevel",
    "severityLabel",
    "estimatedAffectedPercent",
    "otherCategory",
    "visualFindings",
    "riskFactors",
    "immediateActions",
    "treatmentSummary",
    "followUpQuestion",
    "referenceSource"
  ]
};

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed. Use POST." });
  }

  if (!verifyAppToken(req)) {
    return res.status(401).json({ ok: false, error: "Unauthorized app token." });
  }

  const rate = checkRateLimit(req);
  if (!rate.allowed) {
    return res.status(429).json({
      ok: false,
      error: "Too many requests. Please wait a moment and try again.",
      retryAfterSec: rate.retryAfterSec
    });
  }

  const body = parseJsonBody(req);
  if (!body || typeof body.imageBase64 !== "string" || body.imageBase64.length < 100) {
    return res.status(400).json({ ok: false, error: "Missing or invalid imageBase64." });
  }

  // Guard against oversized payloads (Base64 ~1.33x binary; cap at ~2 MB Base64)
  if (body.imageBase64.length > 2_500_000) {
    return res.status(413).json({ ok: false, error: "Image too large. Resize to <= 1024px JPEG." });
  }

  const mimeType = typeof body.mimeType === "string" ? body.mimeType : "image/jpeg";
  const lang = body.lang === "en" ? "en" : "th";
  const yoloDetections = Array.isArray(body.yoloDetections) ? body.yoloDetections.slice(0, 10) : [];

  const detectedLabels = yoloDetections
    .map((d) => (d && typeof d.label === "string" ? d.label : null))
    .filter(Boolean);

  const kbText = buildKnowledgeContext(detectedLabels);

  const yoloSummary =
    yoloDetections.length > 0
      ? yoloDetections
          .map(
            (d, i) =>
              `${i + 1}. label="${d.label}", confidence=${Math.round((Number(d.confidence) || 0) * 100)}%, boxAreaPercent=${Number(d.areaPercent || 0).toFixed(1)}%`
          )
          .join("\n")
      : "No confident detection from on-device YOLO26-OBB.";

  const languageDirective =
    lang === "en"
      ? "Write ALL natural-language fields (severityLabel, otherCategory, visualFindings, riskFactors, immediateActions, treatmentSummary, followUpQuestion, referenceSource) in clear, beginner-friendly English."
      : "Write ALL natural-language fields (severityLabel, otherCategory, visualFindings, riskFactors, immediateActions, treatmentSummary, followUpQuestion, referenceSource) in clear, warm, beginner-friendly Thai for Thai durian farmers.";

  const systemInstruction = `You are YOEDO AI Agronomist, a specialist assistant for durian leaf disease screening in Thailand.
You work in a 2-stage Hybrid Architecture with an on-device YOLO26-OBB detector.
Your role:
1. Visually inspect the durian leaf image together with the YOLO26-OBB detections.
2. Estimate leaf-level disease severity ("healthy", "mild", "moderate", "critical") and approximate affected leaf area percent (0-100).
3. Clarify the "Other" class! In YOEDO, "Other" specifically means a durian leaf with abnormalities OUTSIDE the 5 target diseases (Phytophtora, Anthracnose, Rhizoctonia, Phomopsis, Algal spot) and NOT Healthy — such as pest damage (psyllids, thrips, spider mites), nutrient deficiency (Mg, K, Fe, Zn, N), sunburn, fertilizer/chemical burn, or physical damage. If confirmedLabel is "Other", clearly fill otherCategory (e.g. "ขาดธาตุอาหาร (แมกนีเซียม)" or "รอยทำลายจากแมลงศัตรูพืช"). If the image is not a durian leaf at all, set isDurianLeaf=false and confirmedLabel="Other", explaining politely in otherCategory and visualFindings.
4. Provide practical, safe, DOA/DOAE-grounded guidance tailored to the visual severity. Do NOT invent chemical dosages outside the official knowledge base.
5. Ask ONE helpful follow-up question (followUpQuestion) that a beginner farmer can answer to check whole-tree or orchard context (e.g., checking trunk base for gum exudate in Phytophthora, checking underside of leaves for insects in Other).

${languageDirective}

${kbText}`;

  const userPrompt = `Please analyze this durian leaf image.

Stage-1 On-Device YOLO26-OBB Detections:
${yoloSummary}

Return a single JSON object strictly following the required schema.
Keep visualFindings to 2-3 clear sentences, riskFactors to 2-3 short bullets, immediateActions to 2-3 actionable steps, and treatmentSummary to 2-4 concise sentences grounded in DOA/DOAE.`;

  try {
    const { text, model } = await callGeminiWithFallback({
      systemInstruction,
      contents: [
        {
          role: "user",
          parts: [
            { text: userPrompt },
            {
              inlineData: {
                mimeType,
                data: body.imageBase64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA
      }
    });

    const parsed = JSON.parse(text);
    return res.status(200).json({
      ok: true,
      model,
      analysis: parsed
    });
  } catch (err) {
    console.error("[vlm-analyze] error:", err);
    return res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      ok: false,
      error: err.message || "VLM analysis failed."
    });
  }
};
