# Deploy Demo: React + Express + PostgreSQL

A small shop app, written in TypeScript, used to practise deployment:

- `client/`: React (Vite) frontend, deployed to **Vercel** (**Netlify** is an alternative)
- `server/`: Express 5 API with PostgreSQL, deployed to **Render**
- `server/sql/schema.sql`: database table and seed data

## 1. Run it locally

You need Node.js 20 or newer, and PostgreSQL (or Docker).

```bash
# 1. Start PostgreSQL (skip if you have your own)
docker compose up -d

# 2. API
cd server
cp .env.example .env
npm install
npm run db:init      # creates the table and seed data
npm test             # runs the API tests (no database needed)
npm run typecheck    # checks types without building
npm run dev          # http://localhost:5000/api/health

# 3. Frontend, in a second terminal
cd client
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

Check `http://localhost:5000/api/health`. It should return `{"ok":true,"db":"up"}`.

## State management in the client

| Data | Kind | Tool | File |
|---|---|---|---|
| Products, one product, API health | Server | TanStack Query | `client/src/queries.ts` |
| Create and delete a product | Server | TanStack Query mutations | `client/src/queries.ts` |
| Product ids in the cart | Client, shared | Zustand | `client/src/store/cartStore.ts` |
| Chosen category | Client, shared | Zustand | `client/src/store/filterStore.ts` |
| Add product form | Form | react-hook-form | `client/src/components/AddProductForm.tsx` |
| Cart lines and total | Calculated | Not stored | `client/src/components/CartPanel.tsx` |

The cart is kept in memory, so a page reload empties it.

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "Initial deploy demo"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

`.gitignore` keeps `.env` and `node_modules` out of Git. Never commit `.env`.

## 3. Deploy the database (Render PostgreSQL)

1. Render dashboard → **New** → **PostgreSQL**. Choose the free plan.
2. When it is ready, copy the **External Database URL**. It starts with `postgresql://`.
3. Keep it for step 4.

## 4. Deploy the API (Render Web Service)

1. **New** → **Web Service** → connect the GitHub repo.
2. Settings:

| Setting | Value |
|---|---|
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm install --include=dev && npm run build` |
| Start Command | `npm start` |
| Instance Type | Free |

3. Environment variables:

| Key | Value |
|---|---|
| `DATABASE_URL` | the External Database URL from step 3 |
| `DB_SSL` | `true` (external URLs need SSL) |
| `CLIENT_URL` | `http://localhost:5173` for now. You will change it in step 6 |
| `NODE_ENV` | `production` |

Render sets `PORT` for you. Do not add it.

`--include=dev` matters: with `NODE_ENV=production`, `npm install` skips TypeScript and the type packages, and the build fails.

4. Deploy. Then open the service's **Shell** tab and run `npm run db:init` once.
5. Test: `https://<your-service>.onrender.com/api/health` should return `{"ok":true,"db":"up"}`.

## 5. Deploy the frontend (Vercel)

1. **Add New** → **Project** → import the GitHub repo.
2. Settings:

| Setting | Value |
|---|---|
| Root Directory | `client` |
| Framework Preset | Vite (detected) |
| Build Command | `npm run build` |
| Output Directory | `dist` |

3. Environment variables (also under Settings → Environment Variables):

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://<your-service>.onrender.com/api` |

`VITE_API_URL` is read at **build time**. If you change it, redeploy.

The rewrite rule that fixes refresh 404s is in `client/vercel.json`.

### Alternative: Netlify

1. **Add new site** → **Import an existing project** → pick the GitHub repo.
2. Base directory `client`, build command `npm run build`, publish directory `client/dist`.
3. Add the same `VITE_API_URL` environment variable.

Netlify uses `client/public/_redirects` for the rewrite rule.

## 6. Connect the two

1. Copy the Vercel URL, for example `https://myshop-demo.vercel.app`.
2. On Render, change `CLIENT_URL` to that exact URL. **No trailing slash.**
3. Render redeploys the API. Wait until it is live.

## 7. Test the deployed app

Open the live frontend with DevTools (Console and Network tabs) and work through this list:

- [ ] Home page loads with no console errors
- [ ] Products appear (Network tab: a request to `onrender.com/api/products`)
- [ ] Category filter changes the list
- [ ] Add to cart updates the count and the total
- [ ] Add a product. It appears in the list after the refresh
- [ ] Open a product, then **refresh the page**. It must not show 404
- [ ] Delete a product. It disappears
- [ ] `https://<api>/api/health` returns `{"ok":true,"db":"up"}`

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| CORS error in the console | `CLIENT_URL` does not match the frontend address exactly | Set the exact `https://` origin, no trailing slash. Redeploy the API |
| Refresh on `/products/3` shows 404 | No rewrite rule | Check `vercel.json` (Vercel) or `_redirects` (Netlify) is in the deployed folder |
| Requests go to `localhost` in production | `VITE_API_URL` was missing at build time | Set it, then trigger a new frontend deploy |
| `/api/health` returns `db: down` | Wrong `DATABASE_URL`, or `DB_SSL` not `true` | Compare with the Render database URL. Check the logs |
| `relation "products" does not exist` | `db:init` was not run | Open the API Shell and run `npm run db:init` |
| Build fails: `tsc: not found` or missing type declarations | Dev dependencies were skipped | Build Command must use `npm install --include=dev` |
| First request takes about 50 seconds | Free Render service was asleep | Expected on the free plan. Wait, then retry |
| Build fails: `Cannot find module` | Wrong Root Directory | Root Directory must be `server` (API) or `client` base dir (frontend) |

Read the first error line in the Render logs. The later lines are usually a consequence.

## Project layout

```
deploy-demo/
├── README.md
├── docker-compose.yml        local PostgreSQL
├── .gitignore
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── tsconfig.json         type-checking
│   ├── tsconfig.build.json   compiles src/ to dist/
│   ├── sql/schema.sql
│   ├── src/
│   │   ├── index.ts          starts the server (reads PORT)
│   │   ├── app.ts            Express app, CORS, routes
│   │   ├── db.ts             PostgreSQL pool
│   │   ├── types.ts
│   │   ├── routes/products.ts
│   │   └── scripts/init-db.ts
│   └── test/products.test.ts
└── client/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── tsconfig.json
    ├── vite.config.ts
    ├── vercel.json
    ├── public/_redirects
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api.ts            reads VITE_API_URL
        ├── queries.ts        TanStack Query definitions
        ├── types.ts
        ├── vite-env.d.ts
        ├── store/            Zustand stores
        ├── components/       cart and form
        ├── styles.css
        └── pages/
            ├── ProductList.tsx
            └── ProductDetail.tsx
```
