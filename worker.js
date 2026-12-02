/*
  Brand Roots AI Worker (Cloudflare Workers)

  What it does: receives questionnaire answers from the Brand Roots site,
  asks Claude to write voice examples, and sends back JSON.
  Why it exists: your Anthropic API key stays here, never in the public site.

  Settings (Cloudflare dashboard > your Worker > Settings > Variables and Secrets):
    ANTHROPIC_API_KEY  (type: Secret)  your Anthropic API key
    ALLOWED_ORIGINS    (type: Text)    comma-separated sites allowed to call this, e.g.
                                       https://volker-coder-nornwood.github.io,http://127.0.0.1:5500
    MODEL              (type: Text, optional) defaults to claude-haiku-5-5
*/

const SYSTEM_PROMPT = [
  "You write brand voice examples for small businesses.",
  "Use only the owner's answers. Do not invent facts like prices, addresses, years or awards.",
  "Never use em dashes. Use commas, periods or colons instead.",
  "Match the tone sliders: tone 1 is formal and 5 is casual; mood 1 is serious and 5 is playful; price 1 is premium and 5 is accessible.",
  "Sound like the 'is' words and never like the 'never' words.",
  "Reply with ONLY a JSON object, no other text, with these string keys:",
  "sayThis (an on-brand line the business might say, under 25 words),",
  "notThis (an off-brand line in the style of the first 'never' word, under 20 words),",
  "caption (a social media caption, under 25 words, no hashtags),",
  "sign (a short sign for the door or window, under 15 words),",
  "emailSubject (an email subject line, under 10 words),",
  "apology (how the brand apologizes when something goes wrong, under 25 words)."
].join(" ");

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : (allowed[0] || ""),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, cors);
    if (!allowed.includes(origin)) return json({ error: "This site is not allowed to use the Worker." }, 403, cors);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "ANTHROPIC_API_KEY is not set on the Worker." }, 500, cors);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Request was not valid JSON." }, 400, cors); }
    if (!body || !body.answers) return json({ error: "Missing answers." }, 400, cors);

    // Keep the prompt small so costs stay low
    const answers = JSON.stringify(body.answers).slice(0, 6000);

    let aiRes;
    try {
      aiRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: env.MODEL || "claude-haiku-5-5",
          max_tokens: 800,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: "Brand questionnaire answers:\n" + answers }]
        })
      });
    } catch (err) {
      return json({ error: "Could not reach the AI service." }, 502, cors);
    }

    if (!aiRes.ok) {
      const detail = (await aiRes.text()).slice(0, 300);
      return json({ error: "AI request failed (" + aiRes.status + ").", detail }, 502, cors);
    }

    const data = await aiRes.json();
    const text = (data.content || []).map((part) => part.text || "").join("");
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) return json({ error: "AI reply was not JSON." }, 502, cors);

    let voice;
    try { voice = JSON.parse(text.slice(start, end + 1)); } catch { return json({ error: "AI reply was not valid JSON." }, 502, cors); }

    return json({ voice }, 200, cors);
  }
};

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ "Content-Type": "application/json" }, headers)
  });
}
