// GET /api/filters → returns periods, regions, languages, authors for filter dropdowns

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export async function onRequestGet({ env }) {
  try {
    const [periods, regions, languages, authors] = await Promise.all([
      env.DB.prepare(`SELECT code, name_en, name_zh, year_from, year_to FROM periods ORDER BY year_from`).all(),
      env.DB.prepare(`SELECT code, name_en, name_zh FROM regions ORDER BY name_en`).all(),
      env.DB.prepare(`SELECT code, name_en, name_zh FROM languages ORDER BY name_en`).all(),
      env.DB.prepare(`SELECT id, name_en, name_zh FROM authors ORDER BY name_en`).all(),
    ]);
    return json({
      ok: true,
      periods:   periods.results,
      regions:   regions.results,
      languages: languages.results,
      authors:   authors.results,
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
