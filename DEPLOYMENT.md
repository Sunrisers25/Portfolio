# Vercel deployment

1. Use the existing GitHub repository and Vercel project with the **Other** framework preset. Use Node.js 24 and npm.
2. Install with `npm ci` and build with `npm run build`. The existing `vercel.json` declares `dist` and clean URLs. Vercel serves these generated pages and executes the functions under `api/` separately.
3. Keep the production domain in `src/data.ts` aligned with the Vercel domain. The current value is `https://gujjula-naveen-reddy.vercel.app`.
4. Set optional server-only values from [.env.example](.env.example) in the Vercel dashboard. Keep live values out of Git and the browser.
5. Use a preview deployment when explicitly authorized. Confirm direct refresh at `/recruiter`, `/blog`, and `/projects/pharmacare-pro`, and check an unknown URL returns 404.

## GitHub activity

`GITHUB_TOKEN` is optional. If used, provide a narrowly scoped token with access to public repository metadata. The function uses public endpoints, a ten-minute in-process cache, and Vercel cache headers. Language counts represent public original repositories by primary language. Activity is limited to public events.

## Contact delivery

For online delivery, configure `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Enable EmailJS requests from server applications and configure the template variables `from_name`, `from_email`, `reply_to`, `subject`, `message`, and `to_name`. Set the destination in the provider template. The public request cannot choose a recipient.

The endpoint validates payloads, checks origin, filters the honeypot field, and applies durable per-client and global limits through Redis. It reports acceptance after EmailJS returns success. Keep direct email available and test delivery only with the site owner’s authorization.

## Optional AI-assisted search

Set `OPENAI_API_KEY`, `OPENAI_PORTFOLIO_MODEL`, and the two Upstash settings to enable semantic topic routing. Choose a model that supports [structured outputs via the Responses API](https://developers.openai.com/api/docs/guides/structured-outputs). The server accepts short questions and streams approved topic IDs. The browser maps those IDs to fixed answers and links from the portfolio. It falls back to deterministic search on errors, rate limits, or omitted configuration. Questions are sent to the configured provider only in this mode. No model text or URL is rendered, and no API key is sent to the browser.

## Local production preview

`npm run build`, then `npm run preview`. The loopback server supports the same clean page URLs and API routes. To load real local credentials, use `node --env-file=.env preview.mjs` with a gitignored `.env` file. Do not send production test messages without approval.
