# portfolio-api

Backend for my portfolio. Cloudflare Pages Functions plus one KV namespace. No front end.

Used by:
- `portfolio-site` (public site) reads `GET /api/projects`
- `portfolio-admin` (dashboard) logs in and edits projects

## Endpoints
| Method | Path | Auth | What it does |
|---|---|---|---|
| GET | `/api/projects` | none | List projects |
| POST | `/api/login` | password in JSON body | Returns a signed 7 day bearer token |
| POST/PUT/DELETE | `/api/projects` | `Authorization: Bearer <token>` | Add, edit (`?id=`), delete (`?id=`) |
| POST | `/api/projects?reorder=1` | bearer | Body `{ "ids": [...] }` |

## Setup
1. Create a KV namespace and put its id in `wrangler.toml` (binding name `PROJECTS`).
2. Set the admin password as a secret. Never commit it:
   `npx wrangler pages secret put ADMIN_PASSWORD --project-name <your-project>`
3. Edit the allowed origins in `functions/_middleware.js` to match your two front end URLs.
4. Deploy: `npx wrangler pages deploy public --project-name <your-project>`

## Security notes
- No secrets in this repo. The password only exists as a Cloudflare secret.
- Login is rate limited (8 tries per 10 minutes per IP, stored in KV).
- CORS only allows the listed front end origins.
