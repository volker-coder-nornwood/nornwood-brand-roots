# Brand Roots

A style guide generator for small businesses, by Nornwood Web Studio.
The owner answers questions about their business and personality, and Brand Roots generates a style guide covering voice, color and typography.

**Status:** first slice. Covers the basics and the personality and voice section. The rest of the 8-step questionnaire comes next.

## Run it on your computer

Open the folder in VS Code and use the **Live Server** extension: right-click `index.html`, then choose **Open with Live Server**.
(Double-clicking `index.html` also works for a quick look.)

## Files

| File | What it does |
| --- | --- |
| `index.html` | All the screens |
| `css/styles.css` | App styles, guide styles, print styles |
| `js/config.js` | Settings. The AI Worker URL goes here. Never put API keys here. |
| `js/data.js` | Adjectives, palettes, font pairs. **Edit this to change the generator's taste.** |
| `js/rules.js` | Turns answers into palette, fonts and contrast checks |
| `js/voice.js` | Voice examples: AI when connected, templates when not |
| `js/guide.js` | Builds the style guide page |
| `js/app.js` | Screens, answers, download/load answers, live preview |
| `worker/` | Cloudflare Worker that keeps the AI key private (see `worker/README.md`) |

## Saving

Nothing is saved automatically. Use **Download answers** to save a `.json` file and **Load saved answers** to continue later. The page warns you before leaving if you have answers you haven't downloaded.
