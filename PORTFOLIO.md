# Maintaining the portfolio

Use Node 22 or newer. Run `npm ci`, copy the required settings from `.env.example` into `.env.local`, and start with `npm run dev`. The bundled profile and fallback projects work without a database.

## Experience and education

The profile's `resumeUrl` points to a Google Doc that must be readable without signing in. Only publish details you want visitors to see. MongoDB supplies the profile links and contact details. The role, headline, and engineering focus come from `lib/seed-content.mjs` so search previews and the homepage agree.

Use separate lines for headings and entries. A role may have a short bullet below it. This example shows the supported layout.

```text
Experience
Role | Employer | Jan 2025 – Present
• One specific result.

Education
Degree | Institution | 2023 – Present
```

Work Experience and Professional Experience also work. Use English month names or a year. The first valid role reveals the Experience section. The page refreshes on demand after its one-hour cache expires. An empty or unreadable section keeps its last good entries. To clear an entire section deliberately, clear its saved career snapshot and the page cache after editing the document.

## Project selection

Configure a server-only GitHub token with public read access for reliable refreshes. The project list uses the account and exclusions in the settings document. The site checks public repositories, authored commits and merged pull requests. It ignores archived repositories, templates and fork copies. GitHub search coverage and attribution can affect discovery.

The public ranking in `lib/selection.mjs` favors the intrusion detector, C++ chat server and API workspace. It filters model-focused projects and still allows new software work to qualify. The old exclusion for `test-api` is ignored. Public project descriptions and fallbacks live in `lib/seed-content.mjs`.

The BGP case study appears alongside the three public repositories. It links to the local route simulation and has no private source URL or repository lookup.

## Validation

Run `npm test`, `npm run lint`, and `npm run build`. Use `PORTFOLIO_READ_ONLY=1` during local checks to prevent writes to the MongoDB `portfolio_snapshots` collection. Normal refreshes store parsed career entries and public project data there when MongoDB is configured. Credentials stay on the server.
