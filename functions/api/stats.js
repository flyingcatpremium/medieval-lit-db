// GET /api/stats → aggregate counts for the homepage hero

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export async function onRequestGet({ env }) {
  try {
    const works     = await env.DB.prepare(`SELECT COUNT(*) AS n FROM works`).first();
    const authors   = await env.DB.prepare(`SELECT COUNT(*) AS n FROM authors`).first();
    const regions   = await env.DB.prepare(`SELECT COUNT(DISTINCT region_id)   AS n FROM works`).first();
    const languages = await env.DB.prepare(`SELECT COUNT(DISTINCT language_id) AS n FROM works`).first();

    const byRegion = await env.DB.prepare(`
      SELECT r.code, r.name_en, r.name_zh, COUNT(w.id) AS n
      FROM regions r LEFT JOIN works w ON w.region_id = r.id
      GROUP BY r.id ORDER BY n DESC
    `).all();

    const byPeriod = await env.DB.prepare(`
      SELECT p.code, p.name_en, p.name_zh, COUNT(w.id) AS n
      FROM periods p LEFT JOIN works w ON w.period_id = p.id
      GROUP BY p.id ORDER BY p.year_from
    `).all();

    return json({
      ok: true,
      totals: {
        works:     works?.n     ?? 0,
        authors:   authors?.n   ?? 0,
        regions:   regions?.n   ?? 0,
        languages: languages?.n ?? 0,
      },
      byRegion: byRegion.results,
      byPeriod: byPeriod.results,
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
