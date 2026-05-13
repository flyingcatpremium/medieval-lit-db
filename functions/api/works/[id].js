// GET /api/works/:id  → full work detail with author bio

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export async function onRequestGet({ params, env }) {
  const id = parseInt(params.id, 10);
  if (!Number.isFinite(id)) return json({ ok: false, error: "invalid id" }, 400);

  const sql = `
    SELECT
      w.*,
      a.id   AS author_id,   a.name_en AS author_en, a.name_zh AS author_zh,
      a.bio_en AS author_bio_en, a.bio_zh AS author_bio_zh,
      a.birth_year AS author_birth, a.death_year AS author_death,
      p.code AS period_code, p.name_en AS period_en, p.name_zh AS period_zh,
      p.year_from AS period_from, p.year_to AS period_to,
      r.code AS region_code, r.name_en AS region_en, r.name_zh AS region_zh,
      l.code AS language_code, l.name_en AS language_en, l.name_zh AS language_zh
    FROM works w
    LEFT JOIN authors   a ON w.author_id   = a.id
    LEFT JOIN periods   p ON w.period_id   = p.id
    LEFT JOIN regions   r ON w.region_id   = r.id
    LEFT JOIN languages l ON w.language_id = l.id
    WHERE w.id = ?
  `;

  try {
    const row = await env.DB.prepare(sql).bind(id).first();
    if (!row) return json({ ok: false, error: "not found" }, 404);
    return json({ ok: true, work: row });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
