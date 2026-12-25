# Gujjula Naveen Reddy · Portfolio

Static, TypeScript-assisted portfolio for AI engineering, full-stack development, and technical leadership. The site uses esbuild for two browser bundles, server-rendered-at-build HTML for all public pages, and optional Vercel functions for GitHub data and contact delivery.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

Open [http://127.0.0.1:58736/](http://127.0.0.1:58736/). The preview serves the built output and the same API handlers used on Vercel. Run `npm run build` again after editing source files. The build recreates generated `dist/`.

## Source map

| Path | Purpose |
| --- | --- |
| `src/data.ts` | Profile, projects, experience, credentials, approved screenshots, and other portfolio data |
| `site.mjs` | Shared layout, homepage, case studies, recruiter page, blog, metadata |
| `engineering-lab.css` | Responsive visual system, light and dark themes, print styles |
| `src/portfolio-ui.ts`, `src/search.ts` | Navigation, filters, dialogs, search, portfolio assistant, contact, GitHub |
| `src/portfolio-motion.ts`, `src/hero-scene.ts` | Lenis, ScrollTrigger, and lazy WebGL hero |
| `api/`, `server/` | Vercel APIs for GitHub, optional assistant routing and contact delivery |
| `content/blog/`, `public/` | Markdown posts and optimized public assets |
| `build.mjs`, `preview.mjs` | Static generation, résumé generation, local production preview |

The approved résumé can override the build-generated résumé at `public/documents/naveen-reddy-resume.pdf`. Contact delivery and AI-assisted topic routing use separate optional settings in [.env.example](.env.example). Without credentials, the form prepares an email draft and the assistant searches local portfolio data.

- [Content review and verification gaps](CONTENT_REVIEW.md)
- [Content editing guide](PORTFOLIO_GUIDE.md)
- [Vercel deployment instructions](DEPLOYMENT.md)
