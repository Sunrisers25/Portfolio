# Content review

## Repository audit

- The previous site was a plain HTML page with inline CSS and JavaScript, an Engineering Lab stylesheet, esbuild, Lenis, GSAP, Three.js, and a TypeScript configuration. Vercel served the generated `dist/` directory.
- Six certificates, a portrait, and three project images are in the repository. Git commit `409f083` identifies the project visuals as generated UI mockups. The new project pages label them as concept illustrations. The original images and certificate PDFs remain intact.
- There was no résumé source file, the chatbot advertised a missing résumé, and the existing contact form used placeholder EmailJS credentials. The previous assistant used local pattern matching and Web Speech APIs, with no configured generative backend.
- Existing project details moved from JavaScript HTML strings into typed public records. Old `#services` and `#teams` bookmarks still resolve. Public project cards omit Localhost actions.
- GitHub’s public API confirmed repositories for CampusFlow AI, Heart Disease Risk Intelligence, PharmaCare Pro, TB Screening, Motor Claim Estimator, and Tobofu. The startup URL and the CampusFlow, PharmaCare, and Tobofu demos returned HTTP 200 during review.

## Claims that need confirmation

| Topic | Public treatment | Needed to resolve |
| --- | --- | --- |
| CODESTORM 2K25 first vs. second prize | Prize winner, with original certificate available | Confirm the position, award category, and team |
| NYXORA Top 10 vs. Top 20 vs. finalist | Participation documented | Official final ranking and the distinction between team placement and participation |
| Avinya 24-hour vs. 36-hour duration | Top 15 as documented in the public project repository. No duration for the event or sprint | Confirm duration and a source for the denominator of 173 teams |
| Four wins, 8+ projects, 550+ attendees, 73 colleges, seven states, 130 teams, ₹2,00,000 pool, 1,300+ connections | Published counters use the Top 15 result and counts of listed artifacts instead | Official results, organizer recap, LinkedIn evidence, and clear date/event attribution |
| Industry Hack 2K26, Anurag cybersecurity first prize, and CodeSprint 2K26 | Held from the public awards collection | Certificates, official announcements, dates, team names, and project names |
| CODESTORM 2K26, Tri-City AI-Thon, and Summer SaaS Hackathon | Roles and dates supplied in the redesign brief shown as owner-provided experience | Event pages, authentic photographs, organizer confirmation, and role details |
| RIVICQ, InsureSenseAI, Arduino Robot Car, Ultrasonic Radar System | Labeled project briefs, with conceptual flows | Public repositories or approved artifacts, precise scope, individual contributions, and implementation evidence |
| Individual project contributions and quantitative results | Unsupported contributions and evaluation results are omitted | Your authored modules and trade-offs, reproducible measurements, test runs, and sources |
| Healthcare projects | Educational or research prototypes, with simulations identified | Clinical validation, approved evaluation data, independent testing, and evidence of deployment if applicable |
| LogSagittarius | Public website and owner-supplied services | Your official role, approved client work, and any published testimonials |
| Original résumé | A résumé built from the approved portfolio data is downloadable | Supply an approved original PDF to replace it |
| Beyond the Code and testimonials | Components render only after approved records are added | Real event photographs and permission to publish third-party testimonials |
| Engineering Insights | Draft manuscripts are excluded from the public sitemap and site | Review and approve each article before publication |
| Contact integration | Direct email draft works without configuration | EmailJS and Upstash configuration, followed by an authorized delivery check |
| Assistant routing | Deterministic search and optional structured topic selection. Speech input/output depends on browser support | Configure the optional provider and rate limiter to enable AI-assisted selection. Published replies remain curated portfolio answers |
| GitHub contributions | Shows recent public activity and sums public original-repository stars where available | Official GraphQL credentials and agreed contribution scope for a full contribution calendar |

## Implementation checklist

- [x] Audit, preserve authentic assets, and centralize portfolio content.
- [x] Implement navigation, hero, design system, themes, counters, project and skills exploration, timelines, credentials, startup, and recruiter page.
- [x] Generate project cases, structured metadata, sitemap, robots, favicon, résumé, and custom 404.
- [x] Add local assistant, command palette, GitHub dashboard, protected contact endpoint, blog system, gallery, and testimonial support.
- [x] Keep unsupported content and unreviewed writing out of public routes.
- [x] Verify the production build, typecheck, lint, and automated checks. Review the local preview at 320, 360, 375, 390, 414, 768, 1024, 1280, 1440, and 1920 pixels, plus an 844 × 390 landscape viewport. Check keyboard palette navigation, project and award filters, certificate previews, theme persistence, recruiter refresh, local contact validation, and the portable résumé.
- [ ] Add the missing owner evidence, approve articles and assets, and provide credentials before enabling online delivery.
