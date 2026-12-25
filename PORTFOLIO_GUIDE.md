# Portfolio content guide

## Projects and related skills

Edit `projects` in `src/data.ts`. Each unique lowercase `id` becomes `/projects/ID`. Use approved links, actual technology names, and a development status that matches the evidence. Related skills match project stack names case-insensitively. Add individual contributions and evaluation only when they can be attributed and reviewed. Architecture stages support keyboard navigation and should describe the real workflow, or be labeled conceptual.

For a project image, place an optimized copy in `public/media/` and set the public `image` URL and an honest `imageLabel` such as “Screenshot” or “Concept illustration.” Without an image the site renders a name-and-stack cover. Include demo or video URLs only when they work.

## Achievements and certificates

Add a certificate record with a stable ID, issuer, date, category, and original PDF filename. Place the PDF at the repository root and its optimized thumbnail at `public/media/cert-ID.webp`. Give each award a stable ID and link it to the certificate ID. Use optional fields for the team, project, announcement, or verification URL when approved. Resolve conflicting claims in the content review before changing public copy.

Add authentic event photographs to `public/media/`, then add a record to `gallery` in `src/data.ts` with its URL, dimensions, alt text, caption, category, and matching `achievementId` such as `avinya-2025`. The Achievement Gallery and the award’s Event photos link will pick up those records. Add more than one record with the same ID to show multiple photos from one event.

## Experience, statistics, photographs, recommendations

Update the corresponding collections in `src/data.ts`. Add a documented value before publishing a new impact counter. Add authentic gallery images to `public/media/` with dimensions, category, caption, and descriptive alternative text. Only include recommendations that the author approved. The homepage hides these sections when their collections are empty.

## Articles

Create a Markdown file with a lowercase hyphenated filename under `content/blog/`. Supply `title`, `summary`, `category`, `date` in ISO format, and `draft: true` inside the opening metadata block. Review the article, references, and personal claims before setting `draft: false`. The build generates the page, index, reading time, table of contents, code highlighting, metadata, previous and next links, and sitemap entry.

## Résumé and contact

For an owner-approved résumé, place the PDF at `public/documents/naveen-reddy-resume.pdf`. All résumé actions use that URL. If the file is absent, the build generates a résumé from the profile, selected projects, experience, achievements, and education. Edit the email in `src/data.ts` and update the contact provider destination separately when it changes.
