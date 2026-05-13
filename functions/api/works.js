// GET  /api/works?search=&period=&region=&language=&author=&sort=&limit=&offset=
// POST /api/works   { title_en, title_zh, author_name, year_written, region, language, summary, submitter }
//   -> creates a row in `submissions` (pending review)

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const params = url.searchParams;

  const search   = (params.get("search") || "").trim();
  const period   = params.get("period")   || "";
  const region   = params.get("region")   || "";
  const language = params.get("language") || "";
  const author   = params.get("author")   || "";
  const sort     = params.get("sort")     || "year_asc";
  const limit    = Math.min(parseInt(params.get("limit") || "100", 10), 200);
  const offset   = Math.max(parseInt(params.get("offset") || "0", 10), 0);

  const where = [];
  const binds = [];

  if (search) {
    where.push(`(
      w.title_en   LIKE ?1 OR w.title_zh   LIKE ?1 OR w.title_orig LIKE ?1 OR
      w.summary_en LIKE ?1 OR w.summary_zh LIKE ?1 OR
      a.name_en    LIKE ?1 OR a.name_zh    LIKE ?1
    )`);
    binds.push(`%${search}%`);
  }
  if (period)   { where.push(`p.code = ?`); binds.push(period); }
  if (region)   { where.push(`r.code = ?`); binds.push(region); }
  if (language) { where.push(`l.code = ?`); binds.push(language); }
  if (author)   { where.push(`a.id   = ?`); binds.push(parseInt(author, 10)); }

  const orderBy = {
    year_asc:   "w.year_written ASC",
    year_desc:  "w.year_written DESC",
    title_en:   "w.title_en COLLATE NOCASE ASC",
    title_zh:   "w.title_zh ASC",
  }[sort] || "w.year_written ASC";

  const sql = `
    SELECT
      w.id, w.title_en, w.title_zh, w.title_orig,
      w.year_written, w.genre_en, w.genre_zh,
      w.summary_en, w.summary_zh,
      w.themes_en, w.themes_zh,
      a.id   AS author_id,   a.name_en AS author_en, a.name_zh AS author_zh,
      p.code AS period_code, p.name_en AS period_en, p.name_zh AS period_zh,
      r.code AS region_code, r.name_en AS region_en, r.name_zh AS region_zh,
      l.code AS language_code, l.name_en AS language_en, l.name_zh AS language_zh
    FROM works w
    LEFT JOIN authors   a ON w.author_id   = a.id
    LEFT JOIN periods   p ON w.period_id   = p.id
    LEFT JOIN regions   r ON w.region_id   = r.id
    LEFT JOIN languages l ON w.language_id = l.id
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;
  binds.push(limit, offset);

  try {
    const stmt = env.DB.prepare(sql).bind(...binds);
    const { results } = await stmt.all();

    // Total count for the same filters (without limit)
    const countSql = `
      SELECT COUNT(*) AS total
      FROM works w
      LEFT JOIN authors   a ON w.author_id   = a.id
      LEFT JOIN periods   p ON w.period_id   = p.id
      LEFT JOIN regions   r ON w.region_id   = r.id
      LEFT JOIN languages l ON w.language_id = l.id
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
    `;
    const countBinds = binds.slice(0, binds.length - 2);
    const totalRow = await env.DB.prepare(countSql).bind(...countBinds).first();

    return json({ ok: true, total: totalRow?.total ?? 0, count: results.length, results });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid JSON body" }, 400);
  }

  const title_en = (body.title_en || "").trim();
  if (!title_en) return json({ ok: false, error: "title_en is required" }, 400);

  const fields = {
    title_en,
    title_zh:     (body.title_zh    || "").trim(),
    author_name:  (body.author_name || "").trim(),
    year_written: body.year_written ? parseInt(body.year_written, 10) : null,
    region:       (body.region   || "").trim(),
    language:     (body.language || "").trim(),
    summary:      (body.summary  || "").trim(),
    submitter:    (body.submitter|| "").trim().slice(0, 120),
  };

  try {
    const result = await env.DB.prepare(
      `INSERT INTO submissions
        (title_en, title_zh, author_name, year_written, region, language, summary, submitter)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      fields.title_en, fields.title_zh, fields.author_name, fields.year_written,
      fields.region, fields.language, fields.summary, fields.submitter
    ).run();

    return json({ ok: true, id: result.meta?.last_row_id ?? null }, 201);
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
