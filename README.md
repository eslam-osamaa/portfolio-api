# portfolio-api

Backend for my portfolio. Cloudflare Pages Functions plus one KV namespace. No front end.

Used by:
- `portfolio-site` (public site) reads `GET /api/projects`, `/api/skills`, `/api/profile`
- `portfolio-admin` (dashboard) logs in and edits projects

## Endpoints
| Method | Path | Auth | What it does |
|---|---|---|---|
| GET | `/api/projects` | none | List projects |
| POST | `/api/login` | password in JSON body | Returns a signed 7 day bearer token |
| POST/PUT/DELETE | `/api/projects` | `Authorization: Bearer <token>` | Add, edit (`?id=`), delete (`?id=`) |
| POST | `/api/projects?reorder=1` | bearer | Body `{ "ids": [...] }` |
| GET | `/api/courses`, `/api/experience` | none | List courses / previous experience |
| POST/PUT/DELETE | `/api/courses`, `/api/experience` | bearer | Add, edit (`?id=`), delete (`?id=`); `POST ?reorder=1` with `{ids}` |
| GET | `/api/skills` | none | List skills (defaults until first edit) |
| POST/PUT/DELETE | `/api/skills` | bearer | Add `{name}`, edit (`?id=`), delete (`?id=`) |
| GET | `/api/profile` | none | `{ photo }` (data URL), empty means use the default photo |
| PUT/DELETE | `/api/profile` | bearer | Set `{photo}` or reset to the default |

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
