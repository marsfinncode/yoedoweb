/**
 * Zero-dependency Gemini REST API helper + basic protection for Vercel Serverless Functions.
 * Uses Google Gemini Free Tier (gemini-3.5-flash-lite with automatic fallback to gemini-3.6-flash).
 */

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.6-flash";

// Lightweight in-memory rate limit (per serverless warm instance)
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const RATE_MAX_REQUESTS = 40;
const ipHits = new Map();

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-App-Token");
}

function checkRateLimit(req) {
  const fwd = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(fwd) ? fwd[0] : (fwd || "unknown")).split(",")[0].trim();
  const now = Date.now();
  const record = ipHits.get(ip);

  if (!record || now - record.windowStart > RATE_WINDOW_MS) {
    ipHits.set(ip, { windowStart: now, count: 1 });
    return { allowed: true };
  }

  record.count += 1;
  if (record.count > RATE_MAX_REQUESTS) {
    return { allowed: false, retryAfterSec: Math.ceil((RATE_WINDOW_MS - (now - record.windowStart)) / 1000) };
  }
  return { allowed: true };
}

function verifyAppToken(req) {
  const expected = process.env.YOEDO_APP_SECRET;
  if (!expected) return true; // Optional if not configured yet during early testing
  const provided = req.headers["x-app-token"];
  return typeof provided === "string" && provided === expected;
}

function parseJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return null;
  }
}

async function callGeminiOnce({ apiKey, model, systemInstruction, contents, generationConfig }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }]
    },
    contents,
    generationConfig
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 24000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const rawText = await response.text();
    let json = null;
    try {
      json = JSON.parse(rawText);
    } catch {
      // Non-JSON response
    }

    if (!response.ok) {
      const errMsg = json?.error?.message || rawText.slice(0, 300) || `HTTP ${response.status}`;
      const error = new Error(errMsg);
      error.status = response.status;
      throw error;
    }

    const candidateText = json?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim();

    if (!candidateText) {
      throw new Error("Empty response from Gemini model");
    }

    return { text: candidateText, model };
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiWithFallback({ systemInstruction, contents, generationConfig }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error("Server is missing GEMINI_API_KEY environment variable.");
    err.status = 500;
    throw err;
  }

  try {
    return await callGeminiOnce({
      apiKey,
      model: PRIMARY_MODEL,
      systemInstruction,
      contents,
      generationConfig
    });
  } catch (err) {
    // Fallback to flash-lite on rate-limit (429), overload (503), or not-found (404)
    const shouldFallback =
      FALLBACK_MODEL &&
      FALLBACK_MODEL !== PRIMARY_MODEL &&
      (err.status === 429 || err.status === 503 || err.status === 404);

    if (!shouldFallback) throw err;

    return await callGeminiOnce({
      apiKey,
      model: FALLBACK_MODEL,
      systemInstruction,
      contents,
      generationConfig
    });
  }
}

module.exports = {
  setCorsHeaders,
  checkRateLimit,
  verifyAppToken,
  parseJsonBody,
  callGeminiWithFallback
};
