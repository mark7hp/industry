// MedTrack local-only OpenAI-compatible AI configuration.
// Never commit or publish a real API key: browser JavaScript is public to its viewers.
// Leave API_KEY empty to use the optional same-origin backend instead.
(() => {
  "use strict";
  const API_BASE_URL = "https://api.deepseek.com"; // Include /v1 if your gateway requires it.
  const MODEL = "YOUR_MODEL_ID"; // Exact model ID from your provider.
  const API_KEY = ""; // Local copy only. Never push a real key to GitHub.

  const isLocal = () => ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const configured = () => Boolean(API_KEY.trim() && MODEL.trim() && MODEL !== "YOUR_MODEL_ID");
  const systemPrompt = "Summarize invented adult postoperative demo records in plain text. Describe only the supplied observations, reported changes and missing information. Do not diagnose, infer healing status, give treatment or medication advice, recommend weight changes, calculate risks or predict an individual recovery date. State that individual recovery time cannot be inferred from these records. Published general NHS timelines are displayed separately. Do not introduce numbers not supplied. This is an educational demonstration, not medical advice.";

  async function summarize(record) {
    if (!isLocal()) throw new Error("Direct browser AI is available only on localhost.");
    if (!configured()) throw new Error("Configure API_KEY and MODEL in deepseek-api.js.");
    const base = new URL(API_BASE_URL);
    if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
      throw new Error("Use a trusted HTTPS API base URL.");
    }
    const allowed = ["procedure", "elapsed", "mobility", "appetite", "fatigue", "wound", "trend", "followup", "pain", "sleep", "mood"];
    const data = Object.fromEntries(allowed.map(k => [k, record[k]]));
    const response = await fetch(base.href.replace(/\/+$/, "") + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + API_KEY.trim() },
      credentials: "omit", redirect: "error", cache: "no-store",
      signal: AbortSignal.timeout(35000),
      body: JSON.stringify({ model: MODEL, messages: [{ role: "system", content: systemPrompt }, { role: "user", content: JSON.stringify(data) }], max_tokens: 500 })
    });
    if (!response.ok) throw new Error("AI provider returned HTTP " + response.status);
    const result = await response.json();
    const summary = result?.choices?.[0]?.message?.content;
    if (typeof summary !== "string" || !summary.trim()) throw new Error("Invalid AI response.");
    return summary.slice(0, 3000);
  }
  window.MedTrackAI = Object.freeze({ configured, isLocal, summarize });
})();
