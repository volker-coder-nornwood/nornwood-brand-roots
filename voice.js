/*
  Voice examples. Uses the AI Worker when BR.config.aiEndpoint is set,
  and falls back to built-in templates when it isn't (or when AI fails).
*/
window.BR = window.BR || {};

BR.voice = (function () {
  const notThisLines = {
    corporate: "Leveraging best-in-class solutions to exceed the expectations of discerning clients.",
    fussy: "Please kindly note that all requests must be submitted in advance per our policy.",
    flashy: "THE BIGGEST, BOLDEST, MOST AMAZING DEAL YOU WILL EVER SEE!!!",
    cold: "Your request has been received and will be processed.",
    preachy: "Honestly, you should know better than to settle for less.",
    cheap: "Cheapest prices in town, guaranteed or your money back!!",
    trendy: "This is lowkey such a vibe, no cap.",
    stiff: "Per our previous correspondence, please advise at your earliest convenience.",
    loud: "DON'T MISS OUT! ACT NOW! LIMITED TIME ONLY!"
  };

  function templates(state) {
    const name = state.basics.name || "our business";
    const p = state.personality;
    const casual = p.tone >= 4;
    const formal = p.tone <= 2;
    const playful = p.mood >= 4;
    const firstNever = p.never[0] || "corporate";

    return {
      sayThis: casual
        ? "Hey, it's " + name + ". Here's what's new this week, come say hi."
        : formal
          ? "Welcome to " + name + ". Here is what we've prepared for you this week."
          : "Here's what's new at " + name + " this week. We'd love to see you.",
      notThis: notThisLines[firstNever] || notThisLines.corporate,
      caption: playful
        ? "New week, same us. Come see what we've been up to."
        : "Something new is ready. Stop by and take a look.",
      sign: casual
        ? "That's all for today. Back tomorrow, promise."
        : "We're closed for today. We look forward to seeing you tomorrow.",
      emailSubject: playful ? "Guess what's back (hint: you'll like it)" : "Something new from " + name,
      apology: casual
        ? "We got that wrong, and that's on us. Here's how we'll make it right."
        : "We made a mistake, and we're sorry. Here's how we will make it right."
    };
  }

  // Remove em dashes (house style) and trim to plain strings
  function clean(obj) {
    const out = {};
    ["sayThis", "notThis", "caption", "sign", "emailSubject", "apology"].forEach(function (k) {
      const v = obj && typeof obj[k] === "string" ? obj[k] : "";
      out[k] = v.replace(/\s*\u2014\s*/g, ", ").trim();
    });
    return out;
  }

  async function write(state) {
    const fallback = templates(state);
    const endpoint = BR.config && BR.config.aiEndpoint;
    if (!endpoint) return { source: "template", examples: fallback };

    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, BR.config.aiTimeoutMs || 30000);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: { basics: state.basics, personality: state.personality } }),
        signal: controller.signal
      });
      const data = await res.json();
      if (!res.ok || !data.voice) throw new Error(data.error || ("HTTP " + res.status));
      const examples = clean(data.voice);
      // Fill any missing line from the template so the guide never has holes
      Object.keys(examples).forEach(function (k) { if (!examples[k]) examples[k] = fallback[k]; });
      return { source: "ai", examples: examples };
    } catch (err) {
      console.warn("AI voice failed, using templates:", err);
      return { source: "template", failed: true, examples: fallback };
    } finally {
      clearTimeout(timer);
    }
  }

  return { write: write, templates: templates };
})();
