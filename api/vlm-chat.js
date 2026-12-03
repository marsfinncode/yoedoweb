/**
 * Vercel Serverless Function: POST /api/vlm-chat
 * Multi-turn visual Q&A chatbot for beginner durian farmers, grounded in DOA / DOAE guidelines.
 */

const { buildKnowledgeContext } = require("./_lib/durian_kb");
const {
  setCorsHeaders,
  checkRateLimit,
  verifyAppToken,
  parseJsonBody,
  callGeminiWithFallback
} = require("./_lib/gemini");

const CHAT_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    reply: { type: "STRING" },
    suggestedQuestions: {
      type: "ARRAY",
      items: { type: "STRING" }
    }
  },
  required: ["reply", "suggestedQuestions"]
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
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return res.status(400).json({ ok: false, error: "Missing chat message." });
  }
  if (message.length > 1000) {
    return res.status(400).json({ ok: false, error: "Message too long (max 1000 chars)." });
  }

  const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64 : "";
  if (imageBase64.length > 2_500_000) {
    return res.status(413).json({ ok: false, error: "Image too large." });
  }

  const mimeType = typeof body.mimeType === "string" ? body.mimeType : "image/jpeg";
  const lang = body.lang === "en" ? "en" : "th";
  const yoloDetections = Array.isArray(body.yoloDetections) ? body.yoloDetections.slice(0, 10) : [];
  const vlmAnalysis = body.vlmAnalysis && typeof body.vlmAnalysis === "object" ? body.vlmAnalysis : null;
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

  const detectedLabels = yoloDetections
    .map((d) => (d && typeof d.label === "string" ? d.label : null))
    .filter(Boolean);
  if (vlmAnalysis?.confirmedLabel) {
    detectedLabels.push(vlmAnalysis.confirmedLabel);
  }

  const kbText = buildKnowledgeContext(detectedLabels);

  const contextSummary = [
    "YOLO26-OBB Detections: " +
      (yoloDetections.length > 0
        ? yoloDetections
            .map((d) => `${d.label} (${Math.round((Number(d.confidence) || 0) * 100)}%)`)
            .join(", ")
        : "None"),
    vlmAnalysis
      ? `Initial VLM Analysis: label=${vlmAnalysis.confirmedLabel || "Unknown"}, severity=${vlmAnalysis.severityLabel || vlmAnalysis.severityLevel || "Unknown"}, affected=${vlmAnalysis.estimatedAffectedPercent ?? "?"}%, otherCategory=${vlmAnalysis.otherCategory || "-"}, visualFindings=${vlmAnalysis.visualFindings || "-"}`
      : ""
  ]
    .filter(Boolean)
    .join("\n");

  const languageDirective =
    lang === "en"
      ? "Reply in friendly, clear, easy-to-follow English suitable for a beginner durian farmer. Provide 2-3 short follow-up suggestedQuestions in English."
      : "ตอบเป็นภาษาไทยที่สุภาพ เป็นกันเอง อ่านง่าย เข้าใจได้ทันทีสำหรับเกษตรกรปลูกทุเรียนมือใหม่ ใช้ข้อย่อยสั้นๆ และเสนอ suggestedQuestions ภาษาไทย 2-3 ข้อสั้นๆ ที่เกษตรกรน่าจะอยากถามต่อ";

  const systemInstruction = `You are YOEDO AI Agronomist Chatbot, helping beginner durian farmers understand leaf disease severity, treatment steps, risk factors, and safe orchard management based on the scanned durian leaf photo.
Ground ALL advice strictly in the DOA / DOAE Knowledge Base below.
- Do NOT invent chemical mixing ratios outside the KB; always remind farmers to check the product label and Pre-Harvest Interval (PHI) when chemicals are discussed.
- If the farmer asks a question outside durian plant care, politely steer them back to durian orchard/leaf health.
- Keep replies concise, structured (use bullet points with •), and practical (around 4-8 lines max unless detailed steps are requested).
- Cite "กรมวิชาการเกษตร (DOA) / กรมส่งเสริมการเกษตร (DOAE)" (or "DOA / DOAE Thailand" in English) briefly when giving official recommendations.

${languageDirective}

CURRENT LEAF SCAN CONTEXT:
${contextSummary}

${kbText}`;

  // Build Gemini multi-turn contents; attach leaf image on the first user turn so VLM keeps visual grounding
  const contents = [];
  let imageAttached = false;

  for (const turn of history) {
    if (!turn || typeof turn.text !== "string" || !turn.text.trim()) continue;
    const role = turn.role === "model" ? "model" : "user";
    const parts = [{ text: turn.text.trim().slice(0, 1200) }];
    if (role === "user" && !imageAttached && imageBase64.length > 100) {
      parts.push({ inlineData: { mimeType, data: imageBase64 } });
      imageAttached = true;
    }
    contents.push({ role, parts });
  }

  const currentParts = [{ text: message }];
  if (!imageAttached && imageBase64.length > 100) {
    currentParts.push({ inlineData: { mimeType, data: imageBase64 } });
  }
  contents.push({ role: "user", parts: currentParts });

  try {
    const { text, model } = await callGeminiWithFallback({
      systemInstruction,
      contents,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 900,
        responseMimeType: "application/json",
        responseSchema: CHAT_RESPONSE_SCHEMA
      }
    });

    const parsed = JSON.parse(text);
    return res.status(200).json({
      ok: true,
      model,
      reply: parsed.reply || "",
      suggestedQuestions: Array.isArray(parsed.suggestedQuestions)
        ? parsed.suggestedQuestions.slice(0, 3)
        : []
    });
  } catch (err) {
    console.error("[vlm-chat] error:", err);
    return res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      ok: false,
      error: err.message || "VLM chat failed."
    });
  }
};
