/*
  Brand Roots settings.

  aiEndpoint: the URL of your Cloudflare Worker (see worker/README.md).
  Leave it as "" and the app still works: it writes voice examples from
  built-in templates instead of AI.

  NEVER put an API key in this file. This file is public on GitHub.
*/
window.BR = window.BR || {};

BR.config = {
  aiEndpoint: "",
  aiTimeoutMs: 30000
};
