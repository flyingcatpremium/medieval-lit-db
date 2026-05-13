# Medieval Literature Database · 中世纪文学数据库

A bilingual (English / 中文) catalog of ~35 medieval literary works (500–1500 CE) from the European, Byzantine, Norse, Celtic, Arabic, and Persian traditions. Built as a **Cloudflare Pages** site with **Pages Functions** and a **D1** SQLite-compatible database.

- **Frontend**: vanilla HTML / CSS / JS — no build step. Illuminated-manuscript palette, responsive, EN/ZH toggle.
- **Backend**: Cloudflare Pages Functions (`/functions/api/*.js`).
- **Database**: Cloudflare D1, bound as `env.DB`.
- **Submissions**: a public form writes to a `submissions` table for human review.

---

## Project layout

```
medieval-lit-db/
├── public/                # Static frontend (Pages output dir)
│   ├── index.html
│   ├── styles.css
│   ├── i18n.js
│   └── app.js
├── functions/
│   └── api/
│       ├── works.js       # GET list / POST submission
│       ├── works/[id].js  # GET one work (with author bio)
│       ├── filters.js     # GET dropdown options
│       └── stats.js       # GET hero counters
├── schema.sql             # tables, indexes
├── seed.sql               # ~35 works, 17 authors, periods/regions/languages
├── wrangler.toml          # Pages config + D1 binding
├── package.json           # wrangler scripts
└── README.md
```

---

## Quick local preview (no Cloudflare needed)

You can browse the static frontend without a backend — the page will simply show empty results.

```bash
cd public
python3 -m http.server 8080
# open http://localhost:8080
```

For the full app (with API + D1), see "Run locally" below.

---

## Push to GitHub

Run these from `medieval-lit-db/`:

```bash
git init
git add .
git commit -m "Initial commit: medieval literature database"
git branch -M main

# Option A — gh CLI (easiest):
gh repo create medieval-lit-db --public --source=. --remote=origin --push

# Option B — manually:
# 1) create an empty repo on github.com (no README, no license, no .gitignore)
# 2) copy the SSH or HTTPS URL it gives you
git remote add origin git@github.com:<your-user>/medieval-lit-db.git
git push -u origin main
```

---

## Deploy to Cloudflare Pages + D1

You need the [wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/):

```bash
npm install -g wrangler
wrangler login
```

### 1. Create the D1 database

```bash
cd medieval-lit-db
npm install                 # installs wrangler locally too
wrangler d1 create medieval_lit
```

Wrangler prints something like:

```
✅ Successfully created DB 'medieval_lit'
[[d1_databases]]
binding = "DB"
database_name = "medieval_lit"
database_id = "abc12345-...-..."
```

Copy the `database_id` and paste it into `wrangler.toml` (replace `REPLACE_WITH_YOUR_D1_ID`).

### 2. Create tables and seed data (remote)

```bash
npm run db:schema   # runs schema.sql against the remote D1
npm run db:seed     # inserts ~35 works
```

### 3. Connect to Cloudflare Pages

**Option A — Git-driven (recommended)**:

1. Go to <https://dash.cloudflare.com> → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Pick your `medieval-lit-db` GitHub repo.
3. Build settings:
   - **Framework preset**: *None*
   - **Build command**: *(leave blank)*
   - **Build output directory**: `public`
4. Click **Save and Deploy**.
5. After the first deploy, go to **Settings → Functions → D1 database bindings** and add:
   - **Variable name**: `DB`
   - **D1 database**: `medieval_lit`
6. Trigger a fresh deploy (push any commit, or re-deploy from the dashboard) so the binding is picked up.

**Option B — Direct deploy from CLI**:

```bash
npm run deploy
# wrangler will prompt to create the Pages project on first run
```

Then add the D1 binding in the dashboard as in step 5 above.

### 4. Visit your site

Cloudflare gives you a URL like `https://medieval-lit-db.pages.dev` — open it and you should see the catalog populated with the seeded works.

---

## Run locally with the full backend

```bash
npm install
npm run db:schema:local
npm run db:seed:local
npm run dev
# open http://localhost:8788
```

`wrangler pages dev` serves `public/` and the Functions, and uses a local SQLite-backed D1.

---

## API reference

| Method | Path                  | Description                                 |
| ------ | --------------------- | ------------------------------------------- |
| GET    | `/api/stats`          | totals + breakdowns by region & period      |
| GET    | `/api/filters`        | periods / regions / languages / authors     |
| GET    | `/api/works`          | filtered list (`search`, `period`, `region`, `language`, `author`, `sort`, `limit`, `offset`) |
| GET    | `/api/works/:id`      | single work with author bio                 |
| POST   | `/api/works`          | new submission → `submissions` table        |

---

## Reviewing submissions

Submitted entries land in the `submissions` table (`status='pending'`). To review:

```bash
wrangler d1 execute medieval_lit --remote --command \
  "SELECT id, title_en, author_name, submitter, created_at FROM submissions WHERE status='pending';"
```

To approve and promote a row to `works`, run an `INSERT … SELECT` query (or build an admin page later).

---

## Adding more works

Either:
- Append more `INSERT INTO works …` statements to `seed.sql` and re-run `npm run db:seed`, or
- Use the in-app **+ Submit a work** button and approve from the `submissions` table.

---

## License

MIT — see `LICENSE`.
