# Deploy to Vercel

The whole app — React site and FastAPI API — deploys as **one Vercel project**.
FastAPI serves the API under `/api/...` and the built React site for every other path.

| File | Purpose |
|---|---|
| `pyproject.toml` | Tells Vercel this is a FastAPI app (`backend.app.main:app`) and lists the Python packages |
| `.python-version` | Python 3.13 |
| `vercel.json` | Builds the React site (`frontend/dist`) and keeps `node_modules`, the local database and secrets out of the function |
| `.vercelignore` | Files not uploaded when deploying with the Vercel CLI |

## 1. Push the code to GitHub
Commit and push these files (VS Code → Source Control → Commit → Sync, or `git add . && git commit -m "Vercel deployment" && git push`).

## 2. Import the repository
1. Go to <https://vercel.com/new> and sign in with GitHub.
2. **Import** the repository.
3. **Framework Preset:** FastAPI (Vercel normally detects it; pick it if it shows something else).
4. **Root Directory:** leave as the repository root.
5. **Build settings:** leave the defaults — `vercel.json` provides the build command.
6. Open **Environment Variables** and add:

| Name | Value |
|---|---|
| `SECRET_KEY` | a long random value. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `SEED_DEMO_USER` | `false` — recommended for a public site (then create your account with **Create one** on the login page). Leave it out to keep the demo account. |

7. Click **Deploy**. The first deployment builds, but the site cannot sign anyone in until the database is added (step 3).

## 3. Add the database (PostgreSQL)
1. In the project: **Storage → Create Database → Neon (Postgres)** → follow the prompts → **Connect** it to this project (all environments).
   This adds `DATABASE_URL` to the project automatically.
2. **Deployments → ⋯ on the latest deployment → Redeploy.**

On first start the app creates its tables and loads the sample data once. Your data is never overwritten on later deployments.

## 4. Check it
Open the project URL → the sign-in page appears → **Create one** (or the demo account if you kept it).
Every later `git push` to the main branch redeploys automatically.

## Troubleshooting
| What you see | Cause / fix |
|---|---|
| Login says "Something went wrong on our side" | Open **Deployments → latest → Runtime Logs**. A `ConfigError` names the missing setting (`DATABASE_URL` or `SECRET_KEY`): add it and **Redeploy**. |
| Environment variable changes have no effect | Variables apply to new deployments only: **Redeploy**. |
| Build fails at `npm ci` | `frontend/package-lock.json` must be committed together with `frontend/package.json`. |

## What is different on Vercel
- The file system is read-only: no SQLite file, no `.secret_key` file — both come from environment variables.
- The sign-in cookie is sent over HTTPS only (`COOKIE_SECURE` defaults to `true` on Vercel).
- Local development is unchanged: `cd frontend && npm run dev` still uses SQLite.
