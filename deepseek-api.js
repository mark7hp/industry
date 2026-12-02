// MedTrack static GitHub Pages AI configuration.
// Set your provider URL and model here. Keep API_KEY blank for a key entered in the page.
// A key committed here is exposed to anyone who can load this JavaScript.
(() => {
  "use strict";
  const API_BASE_URL = "https://api.deepseek.com"; // Include /v1 if your gateway requires it.
  const MODEL = "YOUR_MODEL_ID"; // Exact model ID from your provider.
  const API_KEY = ""; // Keep blank for browser-only entry; do not publish private keys.

  const configured = (key = "") => Boolean((key.trim() || API_KEY.trim()) && MODEL.trim() && MODEL !== "YOUR_MODEL_ID");
  const systemPrompt = "Summarize invented adult injury, illness and postoperative recovery demo records in plain text with these headings: Recovery overview; Reported progress; Support needs; Next check-in; Questions for the care team; Recovery timeline. Describe only supplied observations. In Support needs, identify reported difficulties and possible topics to discuss with a clinician or trusted caregiver, without prescribing care. In Next check-in, suggest which existing questionnaire fields to record again and what information is missing. In Questions for the care team, give up to three useful questions about follow-up, activity restrictions or expected recovery as relevant. In Recovery timeline, explain that the separately displayed NHS reference is general and an individual recovery date cannot be inferred. Do not diagnose, infer healing status, give treatment or medication advice, recommend weight changes, calculate risks or predict recovery dates. Do not invent numbers or facts. This is an educational demonstration, not medical advice.";

  async function summarize(record, key = "") {
    if (!configured(key)) throw new Error("Set MODEL in deepseek-api.js and enter your API key.");
    const token = key.trim() || API_KEY.trim();
    const base = new URL(API_BASE_URL);
    if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
      throw new Error("Use a trusted HTTPS API base URL.");
    }
    const allowed = ["procedure", "elapsed", "mobility", "appetite", "fatigue", "wound", "trend", "followup", "pain", "sleep", "mood"];
    const data = Object.fromEntries(allowed.map(k => [k, record[k]]));
    const response = await fetch(base.href.replace(/\/+$/, "") + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      credentials: "omit", redirect: "error", cache: "no-store",
      signal: AbortSignal.timeout(35000),
      body: JSON.stringify({ model: MODEL, messages: [{ role: "system", content: systemPrompt }, { role: "user", content: JSON.stringify(data) }], max_tokens: 750 })
    });
    if (!response.ok) throw new Error("AI provider returned HTTP " + response.status);
    const result = await response.json();
    const summary = result?.choices?.[0]?.message?.content;
    if (typeof summary !== "string" || !summary.trim()) throw new Error("Invalid AI response.");
    return summary.slice(0, 3000);
  }
  window.MedTrackAI = Object.freeze({ configured, summarize });
})();
