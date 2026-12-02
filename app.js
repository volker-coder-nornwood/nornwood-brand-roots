/*
  App: screens, answers, saving to a file, and the live preview.
*/
(function () {
  const D = BR.data;

  // ---------- Answers live here ----------
  function freshState() {
    return {
      basics: { name: "", oneLiner: "", customer: "" },
      personality: { talk: "", dress: "", party: "", is: [], never: [], tone: 3, mood: 3, price: 3, energy: "" }
    };
  }
  let state = freshState();
  let dirty = false; // true when there are answers that haven't been downloaded

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  function getPath(path) { return path.split(".").reduce(function (o, k) { return o[k]; }, state); }
  function setPath(path, value) {
    const keys = path.split(".");
    const last = keys.pop();
    keys.reduce(function (o, k) { return o[k]; }, state)[last] = value;
  }

  // ---------- Screens ----------
  const steps = { basics: 1, personality: 2 };

  function show(name, opts) {
    $$(".screen").forEach(function (s) { s.hidden = s.dataset.screen !== name; });
    const step = steps[name];
    $("#progress").hidden = !step;
    $("#btn-download-top").hidden = !step;
    if (step) {
      $("#progress-fill").style.width = (step / 2) * 100 + "%";
      $("#progress-label").textContent = "Step " + step + " of 2";
    }
    if (name === "personality") { loadFonts(D.fontPairs, "preview-fonts"); updatePreview(); }
    window.scrollTo(0, 0);
    if (opts && opts.focus === false) return;
    const heading = document.querySelector('[data-screen="' + name + '"] h1');
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }

  $$("[data-go]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); show(el.dataset.go); });
  });

  // ---------- Text fields ----------
  function fillFields() {
    $$("[data-field]").forEach(function (el) { el.value = getPath(el.dataset.field) || ""; });
  }
  $$("[data-field]").forEach(function (el) {
    el.addEventListener("input", function () {
      setPath(el.dataset.field, el.value);
      dirty = true;
      if (el.dataset.field === "basics.name" && el.value.trim()) $("#err-name").hidden = true;
    });
  });

  // ---------- Word chips ----------
  function renderChips(containerSel, words, key, max, counterSel) {
    const box = $(containerSel);
    box.innerHTML = "";
    words.forEach(function (word) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (key === "never" ? " chip--never" : "");
      const on = state.personality[key].includes(word);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = word;
      btn.addEventListener("click", function () { toggleWord(key, word, max); });
      box.appendChild(btn);
    });
    const n = state.personality[key].length;
    $(counterSel).textContent = n + " of " + max + " picked" + (n >= max ? ". Unpick one to choose another." : "");
  }

  function toggleWord(key, word, max) {
    const list = state.personality[key];
    const i = list.indexOf(word);
    if (i >= 0) list.splice(i, 1);
    else if (list.length < max) list.push(word);
    dirty = true;
    renderAllChips();
    updatePreview();
  }

  function renderAllChips() {
    renderChips("#chips-is", D.isWords, "is", 5, "#count-is");
    renderChips("#chips-never", D.neverWords, "never", 3, "#count-never");
    if (state.personality.is.length >= 3) $("#err-is").hidden = true;
    if (state.personality.never.length >= 1) $("#err-never").hidden = true;
  }

  // ---------- Sliders (5-step scales) ----------
  function renderSpectra() {
    const box = $("#spectra");
    box.innerHTML = "";
    D.spectra.forEach(function (s) {
      const fs = document.createElement("fieldset");
      fs.className = "spectrum";
      let html = '<legend class="visually-hidden">' + s.left + " to " + s.right + "</legend>" +
        '<span class="spectrum__end">' + s.left + '</span><div class="seg">';
      for (let n = 1; n <= 5; n++) {
        html += '<label class="seg__item"><input type="radio" name="' + s.id + '" value="' + n + '"' +
          (state.personality[s.id] === n ? " checked" : "") + '><span class="seg__box"></span>' +
          '<span class="visually-hidden">' + s.left + " to " + s.right + ", " + n + " of 5</span></label>";
      }
      html += '</div><span class="spectrum__end">' + s.right + "</span>";
      fs.innerHTML = html;
      box.appendChild(fs);
    });
    $$("#spectra input").forEach(function (input) {
      input.addEventListener("change", function () {
        state.personality[input.name] = Number(input.value);
        dirty = true;
        updatePreview();
      });
    });
  }

  // ---------- Live preview ----------
  function loadFonts(pairs, id) {
    let link = document.getElementById(id);
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.id = id;
      document.head.appendChild(link);
    }
    const url = BR.rules.fontsUrl(pairs);
    if (link.href !== url) link.href = url;
  }

  function updatePreview() {
    const p = state.personality;
    const cluster = BR.rules.pickCluster(p.is);
    const pal = BR.rules.pickPalette(cluster, p.price);
    const fonts = BR.rules.pickFonts(p.tone, p.mood, cluster);

    $("#pv-voice").textContent = BR.rules.voiceSummary(p.tone, p.mood);
    $("#pv-words").textContent = "We are " + (p.is.length ? p.is.join(", ") : "(pick a few)") +
      ". Never " + (p.never.length ? p.never.join(", ") : "(pick a few)") + ".";
    $("#pv-font-name").textContent = "Headline font: " + fonts.head;
    const hl = $("#pv-headline");
    hl.textContent = state.basics.name || "Made with care, made to last.";
    hl.style.fontFamily = "'" + fonts.head + "', Georgia, serif";
    hl.style.fontWeight = fonts.headWeight;
    $("#pv-body").style.fontFamily = "'" + fonts.body + "', system-ui, sans-serif";
    $("#pv-palette-name").textContent = "Color mood: " + D.clusterNames[cluster];
    $("#pv-swatches").innerHTML = pal.colors.map(function (c) {
      return '<span title="' + c.name + " " + c.hex + '" style="background:' + c.hex + '"></span>';
    }).join("");
    $("#pv-price").textContent = BR.rules.priceNote(p.price);
  }

  // ---------- Forms ----------
  $("#form-basics").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!state.basics.name.trim()) {
      $("#err-name").hidden = false;
      $("#f-name").focus();
      return;
    }
    show("personality");
  });

  $("#form-personality").addEventListener("submit", async function (e) {
    e.preventDefault();
    const p = state.personality;
    let firstError = null;
    if (p.is.length < 3) { $("#err-is").hidden = false; firstError = firstError || $("#chips-is button"); }
    if (p.never.length < 1) { $("#err-never").hidden = false; firstError = firstError || $("#chips-never button"); }
    if (firstError) { firstError.focus(); return; }
    await generate();
  });

  async function generate() {
    show("generating");
    const model = BR.rules.build(state);
    $("#gen-status").textContent = BR.config.aiEndpoint
      ? "Writing voice examples for " + (state.basics.name || "your business") + "..."
      : "Matching your answers to colors and fonts.";

    const voice = await BR.voice.write(state);

    const guideEl = $("#guide");
    const vars = BR.guide.themeVars(model);
    Object.keys(vars).forEach(function (k) { guideEl.style.setProperty(k, vars[k]); });
    loadFonts([model.fonts], "guide-fonts");
    guideEl.innerHTML = BR.guide.render(state, model, voice);

    $("#guide-source").textContent = voice.source === "ai"
      ? "Voice examples written by AI. Edit anything that doesn't sound right."
      : voice.failed
        ? "AI wasn't reachable, so voice examples use templates."
        : "Voice examples use templates. Connect AI in js/config.js for custom ones.";
    show("guide");
  }

  // ---------- Download and load answers ----------
  function downloadAnswers() {
    const payload = { app: "brand-roots", version: 1, savedAt: new Date().toISOString(), answers: state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    const slug = (state.basics.name || "answers").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    a.href = URL.createObjectURL(blob);
    a.download = "brand-roots-" + (slug || "answers") + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    dirty = false;
  }
  $("#btn-download").addEventListener("click", downloadAnswers);
  $("#btn-download-top").addEventListener("click", downloadAnswers);

  $("#load-answers").addEventListener("change", function (e) {
    const file = e.target.files[0];
    const status = $("#load-status");
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const data = JSON.parse(reader.result);
        if (data.app !== "brand-roots" || !data.answers) throw new Error("Not a Brand Roots file");
        const fresh = freshState();
        state = {
          basics: Object.assign(fresh.basics, data.answers.basics || {}),
          personality: Object.assign(fresh.personality, data.answers.personality || {})
        };
        // Keep only words the app knows about
        state.personality.is = (state.personality.is || []).filter(function (w) { return D.isWords.includes(w); }).slice(0, 5);
        state.personality.never = (state.personality.never || []).filter(function (w) { return D.neverWords.includes(w); }).slice(0, 3);
        ["tone", "mood", "price"].forEach(function (k) {
          const n = Number(state.personality[k]);
          state.personality[k] = n >= 1 && n <= 5 ? Math.round(n) : 3;
        });
        fillFields();
        renderAllChips();
        renderSpectra();
        dirty = false;
        status.textContent = "Loaded answers for " + (state.basics.name || "this business") + ".";
        show("basics");
      } catch (err) {
        status.textContent = "That file couldn't be loaded. Pick a .json file downloaded from Brand Roots.";
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  // ---------- Safety net ----------
  window.addEventListener("beforeunload", function (e) {
    if (!dirty) return;
    e.preventDefault();
    e.returnValue = "";
  });

  $("#btn-print").addEventListener("click", function () { window.print(); });

  // ---------- Start ----------
  fillFields();
  renderAllChips();
  renderSpectra();
  show("welcome", { focus: false });
})();
