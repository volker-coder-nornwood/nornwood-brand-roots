# Brand Roots AI Worker

This small Cloudflare Worker sits between the Brand Roots site and Claude. It holds your API key so the public site never sees it.

**The app works without it.** Skip this until the main site is live on GitHub Pages.

## What you need

- An Anthropic API account with a spending limit set, and an API key
- A free Cloudflare account

## Setup (about 15 minutes)

1. In Cloudflare, go to **Workers & Pages** and create a new Worker. Start from the "Hello World" template. Name it `brand-roots-ai`.
2. Click **Edit code**. Delete everything, paste in all of `worker.js`, then click **Deploy**.
3. Go to the Worker's **Settings**, then **Variables and Secrets**. Add:
   - `ANTHROPIC_API_KEY`, type **Secret**, value: your API key
   - `ALLOWED_ORIGINS`, type **Text**, value: `https://volker-coder-nornwood.github.io,http://127.0.0.1:5500`
4. Copy the Worker's URL. It looks like `https://brand-roots-ai.YOUR-NAME.workers.dev`.
5. In the main project, open `js/config.js` and paste the URL between the quotes on the `aiEndpoint` line.
6. Commit and push. Run through the questionnaire. The guide toolbar should say "Voice examples written by AI."

## Safety rules

- The API key goes in Cloudflare only. Never put it in this repo.
- `ALLOWED_ORIGINS` stops other websites from using your Worker.
- Keep a monthly spending limit on your Anthropic account.

## Changing the model

Add a `MODEL` text variable in Cloudflare to change the model without editing the code.
