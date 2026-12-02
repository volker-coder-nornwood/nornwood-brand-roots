/*
  Rules: turns answers into design decisions.
  No AI here. Same answers always give the same result.
*/
window.BR = window.BR || {};

BR.rules = (function () {
  const D = BR.data;

  // Which palette family wins? Count picked adjectives per family.
  function pickCluster(words) {
    let best = "calm";
    let bestCount = 0;
    Object.keys(D.clusters).forEach(function (key) {
      const count = words.filter(function (w) { return D.clusters[key].includes(w); }).length;
      if (count > bestCount) { best = key; bestCount = count; }
    });
    return best;
  }

  // Premium side (1 to 3) gets deeper shades, accessible side (4 to 5) gets brighter ones.
  function pickPalette(cluster, price) {
    const variant = price >= 4 ? "accessible" : "premium";
    return { cluster: cluster, variant: variant, colors: D.palettes[cluster][variant] };
  }

  // Nearest font pair to the tone and mood sliders, nudged toward the palette family.
  function pickFonts(tone, mood, cluster) {
    let best = D.fontPairs[0];
    let bestScore = Infinity;
    D.fontPairs.forEach(function (pair) {
      let score = Math.hypot(pair.tone - tone, pair.mood - mood);
      if (pair.fits.includes(cluster)) score -= 0.6;
      if (score < bestScore) { best = pair; bestScore = score; }
    });
    return best;
  }

  // WCAG contrast ratio between two hex colors
  function luminance(hex) {
    const n = hex.replace("#", "");
    const rgb = [0, 2, 4].map(function (i) {
      const c = parseInt(n.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function contrast(a, b) {
    const l1 = luminance(a);
    const l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // Best text color to put on top of a background: white or the palette's dark text.
  function textOn(bg, dark) {
    return contrast(bg, "#FFFFFF") >= contrast(bg, dark) ? "#FFFFFF" : dark;
  }

  function voiceSummary(tone, mood) {
    const toneText = ["", "Polished and precise", "Professional but warm", "Conversational", "Relaxed and chatty", "Like texting a friend"][tone];
    const moodText = ["", "no jokes", "a light touch of humor", "humor when it fits", "playful and upbeat", "silly and fun"][mood];
    return toneText + ", " + moodText + ".";
  }

  function priceNote(price) {
    if (price <= 2) return "Premium: fewer colors in play, deeper shades, more white space.";
    if (price >= 4) return "Accessible: friendlier, brighter, easy to spot.";
    return "Mid-market: balanced contrast and spacing.";
  }

  function build(state) {
    const p = state.personality;
    const cluster = pickCluster(p.is);
    const palette = pickPalette(cluster, p.price);
    const fonts = pickFonts(p.tone, p.mood, cluster);
    const c = palette.colors;
    const primary = c[0].hex, secondary = c[1].hex, bg = c[2].hex, text = c[3].hex, highlight = c[4].hex;

    const checks = [
      { label: c[3].name + " text on " + c[2].name, fg: text, bg: bg },
      { label: "Button text on " + c[0].name, fg: textOn(primary, text), bg: primary },
      { label: "Badge text on " + c[1].name, fg: textOn(secondary, text), bg: secondary },
      { label: c[0].name + " links on " + c[2].name, fg: primary, bg: bg },
      { label: c[4].name + " text on " + c[2].name, fg: highlight, bg: bg }
    ].map(function (chk) {
      const ratio = contrast(chk.fg, chk.bg);
      return Object.assign(chk, { ratio: ratio, pass: ratio >= 4.5 });
    });

    return {
      cluster: cluster,
      clusterName: D.clusterNames[cluster],
      palette: palette,
      fonts: fonts,
      onPrimary: textOn(primary, text),
      onSecondary: textOn(secondary, text),
      onHighlight: textOn(highlight, text),
      voice: voiceSummary(p.tone, p.mood),
      priceNote: priceNote(p.price),
      checks: checks
    };
  }

  function fontsUrl(pairs) {
    const families = [];
    pairs.forEach(function (pair) {
      [pair.head, pair.body].forEach(function (f) {
        const fam = "family=" + f.replace(/ /g, "+") + ":wght@400;500;600;700";
        if (!families.includes(fam)) families.push(fam);
      });
    });
    return "https://fonts.googleapis.com/css2?" + families.join("&") + "&display=swap";
  }

  return { build: build, pickCluster: pickCluster, pickPalette: pickPalette, pickFonts: pickFonts, contrast: contrast, voiceSummary: voiceSummary, priceNote: priceNote, fontsUrl: fontsUrl };
})();
