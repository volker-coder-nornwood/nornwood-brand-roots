/*
  Starter data: adjectives, palettes and font pairs.
  This is the file you edit to change the "taste" of the generator.

  Palette color order is always:
  [0] primary, [1] secondary, [2] background, [3] text, [4] highlight
*/
window.BR = window.BR || {};

BR.data = {
  isWords: [
    "warm", "grounded", "playful", "bold", "calm", "handmade",
    "modern", "earthy", "witty", "elegant", "honest", "curious",
    "cozy", "energetic", "minimal", "rebellious", "nurturing", "refined"
  ],

  neverWords: [
    "corporate", "fussy", "flashy", "cold", "preachy",
    "cheap", "trendy", "stiff", "loud"
  ],

  // Which adjectives point to which palette family
  clusters: {
    earthy: ["warm", "grounded", "handmade", "earthy", "cozy", "nurturing", "honest"],
    bright: ["playful", "bold", "witty", "energetic", "rebellious", "curious"],
    calm:   ["calm", "minimal", "elegant", "refined", "modern"]
  },

  clusterNames: {
    earthy: "Earthy and warm",
    bright: "Bright and bold",
    calm: "Calm and refined"
  },

  spectra: [
    { id: "tone",  left: "Formal",  right: "Casual" },
    { id: "mood",  left: "Serious", right: "Playful" },
    { id: "price", left: "Premium", right: "Accessible" }
  ],

  palettes: {
    earthy: {
      premium: [
        { name: "Clay",   hex: "#8A4B2F", role: "Primary. Buttons, links, key moments." },
        { name: "Moss",   hex: "#55613C", role: "Secondary. Badges and accents." },
        { name: "Linen",  hex: "#F3EBDD", role: "Background. Most of every page." },
        { name: "Bark",   hex: "#2B2520", role: "Text and strong contrast." },
        { name: "Honey",  hex: "#D9B25C", role: "Highlight only. Specials and sales." }
      ],
      accessible: [
        { name: "Terracotta", hex: "#A84E2B", role: "Primary. Buttons, links, key moments." },
        { name: "Olive",      hex: "#5F7A31", role: "Secondary. Badges and accents." },
        { name: "Cream",      hex: "#FBF4E6", role: "Background. Most of every page." },
        { name: "Espresso",   hex: "#33281F", role: "Text and strong contrast." },
        { name: "Sunflower",  hex: "#F2C14E", role: "Highlight only. Specials and sales." }
      ]
    },
    bright: {
      premium: [
        { name: "Vermilion", hex: "#B3361F", role: "Primary. Buttons, links, key moments." },
        { name: "Cobalt",    hex: "#23408E", role: "Secondary. Badges and accents." },
        { name: "Porcelain", hex: "#F7F5F0", role: "Background. Most of every page." },
        { name: "Ink",       hex: "#17171C", role: "Text and strong contrast." },
        { name: "Marigold",  hex: "#E3A72F", role: "Highlight only. Specials and sales." }
      ],
      accessible: [
        { name: "Tomato", hex: "#D4401F", role: "Primary. Buttons, links, key moments." },
        { name: "Blue",   hex: "#2D5BD8", role: "Secondary. Badges and accents." },
        { name: "Paper",  hex: "#FFFDF7", role: "Background. Most of every page." },
        { name: "Night",  hex: "#1C1C24", role: "Text and strong contrast." },
        { name: "Lemon",  hex: "#F7D046", role: "Highlight only. Specials and sales." }
      ]
    },
    calm: {
      premium: [
        { name: "Slate",    hex: "#4F5D59", role: "Primary. Buttons, links, key moments." },
        { name: "Sage",     hex: "#7E9683", role: "Secondary. Badges and accents." },
        { name: "Bone",     hex: "#F2EFE9", role: "Background. Most of every page." },
        { name: "Charcoal", hex: "#1F2422", role: "Text and strong contrast." },
        { name: "Brass",    hex: "#B39256", role: "Highlight only. Specials and sales." }
      ],
      accessible: [
        { name: "Teal",    hex: "#2F6F6A", role: "Primary. Buttons, links, key moments." },
        { name: "Seafoam", hex: "#8CC2B4", role: "Secondary. Badges and accents." },
        { name: "Mist",    hex: "#F5F7F4", role: "Background. Most of every page." },
        { name: "Deep",    hex: "#1D2B2A", role: "Text and strong contrast." },
        { name: "Peach",   hex: "#F2B58C", role: "Highlight only. Specials and sales." }
      ]
    }
  },

  // Usage ratio for the 5 palette colors, in the same order as above
  ratio: [12, 6, 60, 20, 2],

  /*
    Font pairs. "tone" and "mood" are where each pair sits on the
    1 to 5 sliders (1 = formal / serious, 5 = casual / playful).
    "fits" gives a small boost when the palette family matches.
  */
  fontPairs: [
    { id: "classic",   head: "Playfair Display", body: "Source Sans 3", headWeight: 600, tone: 1,   mood: 1,   fits: ["calm"],
      headNote: "A high-contrast serif. Feels established and polished.",
      bodyNote: "A clean, neutral sans that stays out of the way." },
    { id: "warmSerif", head: "Fraunces",         body: "DM Sans",       headWeight: 600, tone: 2,   mood: 2.5, fits: ["earthy"],
      headNote: "A soft, old-style serif. Feels handmade without looking rustic.",
      bodyNote: "Friendly and very readable on phones, menus and labels." },
    { id: "geometric", head: "Jost",             body: "Inter",         headWeight: 500, tone: 3,   mood: 2,   fits: ["calm"],
      headNote: "A clean geometric sans. Modern and confident.",
      bodyNote: "Built for screens. Clear at every size." },
    { id: "relaxed",   head: "Outfit",           body: "Inter",         headWeight: 600, tone: 4,   mood: 2.5, fits: ["earthy", "calm"],
      headNote: "A relaxed, rounded-edge sans. Approachable and easy.",
      bodyNote: "Built for screens. Clear at every size." },
    { id: "quirky",    head: "Bricolage Grotesque", body: "Work Sans",  headWeight: 700, tone: 3,   mood: 4,   fits: ["bright"],
      headNote: "A sans with personality. Bold, a little unexpected.",
      bodyNote: "Sturdy and plain, so the headlines can have the fun." },
    { id: "rounded",   head: "Fredoka",          body: "Nunito",        headWeight: 600, tone: 4.5, mood: 4.5, fits: ["bright", "earthy"],
      headNote: "Round and friendly. Feels warm and playful.",
      bodyNote: "Soft, rounded and easy on the eyes." }
  ]
};
