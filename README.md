# MhStudio

Use Node 24 with npm. Run `npm ci` and `npm run dev` to build and serve at http://localhost:3000. Rebuild and restart after source edits. For an existing build use `npm start`.

## Operation

- Set SITE_URL to the public origin for canonical links, structured data and sitemap. PORT defaults to 3000.
- The inquiry form posts to /api/inquiries. The Node process needs durable writable storage at data/inbox.sqlite or the file path in INBOX. Run a single instance. Back up the database privately, limit access and agree a retention period before launch.
- To review briefs on the server run `node --input-type=module -e "import { DatabaseSync } from 'node:sqlite'; console.table(new DatabaseSync(process.env.INBOX || 'data/inbox.sqlite',{readOnly:true}).prepare('SELECT * FROM inquiries ORDER BY created DESC').all())"` in a private terminal. This prints personal data. There is no email forwarder or public inbox.
- The in-process spam limit uses the direct socket address. Configure upstream abuse protection and review the limit before running behind a proxy, where users can share an address.
- Verify the operating name, services, USD ranges, privacy wording and project terms with the owner. The portfolio uses six supplied projects. All six projects have live links, responsive previews and full-page screenshot viewers.

## Source

- src/data.js holds project, service, stage, FAQ and budget data.
- src/pages.js renders the route map and HTML. server.js serves public assets, metadata endpoints and inquiry requests.
- src/app.js handles interaction and timelines. src/metal.js owns the GLSL surfaces. src/style.css defines responsive type, layouts, tokens and motion fallbacks.
- Run `npm run check`, `npm run lint`, `npm run build`, then `npm test`. The Playwright suite uses installed Chrome, port 3138 and an isolated SQLite file in .audit. Tests generate local captures and results there. Set CHANNEL to another installed Playwright Chromium channel if needed.
- Reference captures and task-only skill copies under .audit are local review material. Exclude this directory from distribution. Only public files are exposed by the server.




## Vercel

The build writes the 18 HTML files and browser assets to dist. vercel.json overrides the previous Next.js preset. SITE_URL is optional, with VERCEL_PROJECT_PRODUCTION_URL as the default canonical host on Vercel.

Connect a **private** Vercel Blob store to the project for Production, then redeploy for its credentials to take effect. The serverless function writes each submitted brief to inquiries/<receipt>.json in that store. Missing storage returns 503 and preserves form input. The SQLite instructions above apply only to the standalone Node server. The in-memory spam counter is per function instance.
