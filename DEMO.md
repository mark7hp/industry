# Running the first MedTrack prototype

Requires Node.js 22 or later. No dependencies to install.

- Run `npm start` from the repository root and open http://localhost:3000.
- Run `npm test` for the small fixture tests.
- For optional DeepSeek integration copy .env.example to .env, populate the server-side key and run `node --env-file=.env server.mjs`. Do not commit secrets. Without a key a fixed example summary works.
- Use HTTPS when hosting for service worker installation. Offline support is limited to the cached interface and local fictional check-ins; AI requires a connection. The first visit must be online.
- The public landing page has SEO titles, descriptions and Open Graph metadata; the dashboard is marked noindex. Add a canonical URL, sitemap, social preview image and deployment-specific checks once a domain is chosen. No guarantee of search ranking.
- The clinician view is a preview, not access-controlled. No real patient information, accounts, clinical decision support, medication recommendations or clinical deployment. AI receives only fixed synthetic numbers; the public endpoint has a basic process-wide throttle, but add authenticated access and provider spending limits before enabling a key on the public internet.
- Technology decision: use dependency-free HTML/CSS/JS and Node for this first demo rather than the README's proposed React/TypeScript/PostgreSQL production direction. This keeps setup easy; migrate only if needed.
- Next: verify mobile layouts on physical devices, PWA install and offline behaviour, accessibility, server endpoint tests and production hosting. The SVG icon may need PNG variants for cross-platform installation.
