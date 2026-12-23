# QA — Version 2.0.0
## Tested in development environment
- Existing source V1.0.0 preserved; extracted new project, updated package.json and lockfile
- Lint, TypeScript, 14 automated unit tests with mocked Apps Script services
- Tests: request signatures, stale and replayed envelopes, unknown account/sub mismatch, role checks, draft publication, conflict detection, duplicate values, reference validation, malicious URL rejection, formula escaping, SEO, public/private separation
- Browser localhost: login redirect, isolated demo login, dashboard rendering, news create/edit/publish and public detail, delete, responsive mobile width (390 px), mobile menu, logout; no browser JavaScript page errors
- HTTP: anonymous admin request returns 401; wrong Origin returns 403
- Runtime dependency audit after updating Next 15.5.31, React 19.1.10, Zod 4.6.7, overriding PostCSS 8.5.35 and sharp 0.35.6, removing unused Swiper: npm audit --omit=dev reported zero known vulnerabilities at check time. Audit is not a security certification.
## Still requires owner's real setup
- Google OAuth client, allowlist and real session callback; Apps Script deploy, actual Sheets permissions, Google Drive upload/public URL; Vercel deployment, domain and production cache behavior
- Live Apps Script tests must be run with testWebsiteAll and testAdminAll in the user's own project
- Demo uses in-memory data and simplified validation. No production demo bypass.
- Browser smoke test used Chromium; Safari / Firefox and all live Google services not verified.
- Actual logos/photos/results/sponsors must be supplied and verified before public publication.
- Final clean npm ci, lint, typecheck, 14/14 tests, and production Next.js build passed.
- Production smoke with explicit loopback hostname: homepage and login served HTTP 200; even ADMIN_DEMO=1 in production did not show demo login and direct demo POST returned 403. An unauthenticated admin request is redirected to login in browser; streaming response may be HTTP 200 with redirect marker.
