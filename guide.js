/*
  Guide renderer: builds the style guide HTML from answers + rules + voice.
  All user text goes through esc() so typed HTML can't break the page.
*/
window.BR = window.BR || {};

BR.guide = (function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }

  function sectionHead(num, title, from) {
    return '<div class="g-section__head"><h2>' + num + " " + esc(title) + '</h2><span class="g-from">From: ' + esc(from) + "</span></div>";
  }

  function toneBar(left, right, value) {
    const pct = ((value - 1) / 4) * 100;
    return '<div class="g-tone"><div class="g-tone__labels"><span>' + left + "</span><span>" + right + "</span></div>" +
      '<div class="g-tone__track" role="img" aria-label="' + left + " to " + right + ": " + value + ' of 5">' +
      '<span class="g-tone__dot" style="left: calc(' + pct + '% - 8px)"></span></div></div>';
  }

  function render(state, model, voice) {
    const b = state.basics;
    const p = state.personality;
    const c = model.palette.colors;
    const f = model.fonts;
    const v = voice.examples;
    const name = b.name || "Your business";

    const header =
      '<header class="g-header">' +
        '<span class="g-eyebrow">Brand style guide · Draft 1</span>' +
        '<h1 class="g-title">' + esc(name) + "</h1>" +
        (b.oneLiner ? '<p class="g-tagline">' + esc(b.oneLiner) + "</p>" : "") +
      "</header>";

    // 01 Voice
    const weAre = p.is.map(cap).join(" · ");
    const never = p.never.map(cap).join(" · ");
    const voiceSection =
      '<section class="g-section">' + sectionHead("01", "Personality and voice", "Personality and voice") +
        '<div class="g-grid-2">' +
          '<div class="g-card"><span class="g-label g-label--secondary">We are</span><p class="g-big">' + esc(weAre) + "</p></div>" +
          '<div class="g-card"><span class="g-label g-label--warn">We\'re never</span><p class="g-big g-muted">' + esc(never) + "</p></div>" +
        "</div>" +
        '<div class="g-card"><span class="g-label">Tone</span><p class="g-voice">' + esc(model.voice) + "</p>" +
          '<div class="g-grid-3">' +
            toneBar("Formal", "Casual", p.tone) + toneBar("Serious", "Playful", p.mood) + toneBar("Premium", "Accessible", p.price) +
          "</div>" +
        "</div>" +
        (p.talk || p.dress || p.party || p.energy
          ? '<div class="g-card"><span class="g-label">If we were a person</span><ul class="g-list">' +
              (p.talk ? "<li><strong>We talk:</strong> " + esc(p.talk) + "</li>" : "") +
              (p.dress ? "<li><strong>We dress:</strong> " + esc(p.dress) + "</li>" : "") +
              (p.party ? "<li><strong>At a party:</strong> " + esc(p.party) + "</li>" : "") +
              (p.energy ? "<li><strong>Our energy:</strong> " + esc(p.energy) + "</li>" : "") +
            "</ul></div>"
          : "") +
        '<div class="g-grid-2">' +
          '<div class="g-do"><strong>Say it like this</strong><p>"' + esc(v.sayThis) + '"</p></div>' +
          '<div class="g-dont"><strong>Not like this</strong><p>"' + esc(v.notThis) + '"</p></div>' +
        "</div>" +
        '<div class="g-inuse"><span class="g-inuse__label">In use: the same voice everywhere</span>' +
          '<div class="g-grid-4">' +
            '<div class="g-card g-card--small"><span class="g-small-label">Social caption</span><p>' + esc(v.caption) + "</p></div>" +
            '<div class="g-card g-card--small g-card--dark"><span class="g-small-label">Sign on the door</span><p class="g-head-font">' + esc(v.sign) + "</p></div>" +
            '<div class="g-card g-card--small"><span class="g-small-label">Email subject</span><p>' + esc(v.emailSubject) + "</p></div>" +
            '<div class="g-card g-card--small"><span class="g-small-label">When something goes wrong</span><p>' + esc(v.apology) + "</p></div>" +
          "</div>" +
        "</div>" +
      "</section>";

    // 02 Color
    const swatches = c.map(function (col) {
      return '<div class="g-swatch"><div class="g-swatch__chip" style="background:' + col.hex + '"></div>' +
        '<div class="g-swatch__info"><strong>' + esc(col.name) + "</strong><span>" + col.hex + '</span><span class="g-muted">' + esc(col.role) + "</span></div></div>";
    }).join("");

    const ratioBar = c.map(function (col, i) {
      return '<span style="flex:' + BR.data.ratio[i] + ";background:" + col.hex + '"></span>';
    }).join("");

    const ratioText = c.map(function (col, i) { return BR.data.ratio[i] + "% " + col.name; }).join(", ");

    const checks = model.checks.map(function (chk) {
      return '<li class="g-check ' + (chk.pass ? "is-pass" : "is-fail") + '" style="background:' + chk.bg + ";color:" + chk.fg + '">' +
        '<span>' + (chk.pass ? "✓ " : "✗ ") + esc(chk.label) + "</span><span>" + chk.ratio.toFixed(1) + ":1</span></li>";
    }).join("");

    const colorSection =
      '<section class="g-section">' + sectionHead("02", "Color", "adjectives and price point") +
        '<p class="g-intro">Palette family: <strong>' + esc(model.clusterName) + "</strong>. " + esc(model.priceNote) + "</p>" +
        '<div class="g-swatches">' + swatches + "</div>" +
        '<div class="g-ratio" aria-hidden="true">' + ratioBar + "</div>" +
        '<p class="g-small">Use roughly ' + esc(ratioText) + ".</p>" +
        '<div class="g-inuse"><span class="g-inuse__label">In use</span>' +
          '<div class="g-grid-2">' +
            '<div class="g-card g-card--bg"><span class="g-small-label">Buttons and tags</span><div class="g-row">' +
              '<span class="g-btn">Book now</span><span class="g-btn g-btn--outline">Learn more</span>' +
              '<span class="g-tag g-tag--highlight">New</span><span class="g-tag g-tag--secondary">Featured</span>' +
            "</div></div>" +
            '<div class="g-card"><span class="g-small-label">Text pairings (WCAG AA needs 4.5:1)</span><ul class="g-checks">' + checks + "</ul></div>" +
          "</div>" +
        "</div>" +
      "</section>";

    // 03 Type
    const typeSection =
      '<section class="g-section">' + sectionHead("03", "Typography", "formal vs casual, serious vs playful") +
        '<div class="g-grid-2">' +
          '<div class="g-card"><span class="g-label">Headlines · ' + esc(f.head) + '</span><span class="g-specimen g-head-font">Aa Bb Cc</span><p class="g-muted">' + esc(f.headNote) + " Free on Google Fonts.</p></div>" +
          '<div class="g-card"><span class="g-label">Body · ' + esc(f.body) + '</span><span class="g-specimen g-body-font">Aa Bb Cc</span><p class="g-muted">' + esc(f.bodyNote) + " Free on Google Fonts.</p></div>" +
        "</div>" +
        '<div class="g-card g-scale">' +
          '<div><span class="g-muted">Heading 1 · 48</span><span class="g-head-font g-h1">' + esc(name) + "</span></div>" +
          '<div><span class="g-muted">Heading 2 · 32</span><span class="g-head-font g-h2">What we do best</span></div>' +
          '<div><span class="g-muted">Body · 17</span><span class="g-body-font g-body">' + esc(b.oneLiner || "Body copy should be easy to read, with plenty of room between lines.") + "</span></div>" +
        "</div>" +
        '<div class="g-inuse"><span class="g-inuse__label">In use: website hero</span>' +
          '<div class="g-hero">' +
            '<span class="g-head-font g-hero__title">' + esc(v.caption) + "</span>" +
            '<span class="g-body-font">' + esc(b.oneLiner || "A short line about what you do and who it's for.") + "</span>" +
            '<span class="g-btn">Get started</span>' +
          "</div>" +
        "</div>" +
      "</section>";

    const coming =
      '<section class="g-section g-coming no-print"><p><strong>Coming in the full version:</strong> brand core, audience, competitive landscape, values, logo and imagery direction, iconography, and launch checklist.</p></section>';

    const footer =
      '<footer class="g-footer"><span>Made with Brand Roots by Nornwood Web Studio. Well made, a little wyrd.</span>' +
      "<span>Generated " + new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) + "</span></footer>";

    return '<div class="g-wrap">' + header + voiceSection + colorSection + typeSection + coming + footer + "</div>";
  }

  // CSS variables that theme the guide with the generated brand
  function themeVars(model) {
    const c = model.palette.colors;
    return {
      "--g-primary": c[0].hex,
      "--g-secondary": c[1].hex,
      "--g-bg": c[2].hex,
      "--g-text": c[3].hex,
      "--g-highlight": c[4].hex,
      "--g-on-primary": model.onPrimary,
      "--g-on-secondary": model.onSecondary,
      "--g-on-highlight": model.onHighlight,
      "--g-head": "'" + model.fonts.head + "', Georgia, serif",
      "--g-body": "'" + model.fonts.body + "', system-ui, sans-serif",
      "--g-head-weight": String(model.fonts.headWeight)
    };
  }

  return { render: render, themeVars: themeVars, esc: esc };
})();
