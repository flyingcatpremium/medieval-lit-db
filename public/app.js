// Frontend logic — fetches /api endpoints and renders cards / detail dialog / submit form.

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const API = {
  works:   "/api/works",
  filters: "/api/filters",
  stats:   "/api/stats",
  work:    (id) => `/api/works/${id}`,
};

const state = {
  works: [],
  total: 0,
  filters: { search: "", period: "", region: "", language: "", author: "", sort: "year_asc" },
  meta: { periods: [], regions: [], languages: [], authors: [] },
};

const lang = () => document.documentElement.dataset.lang || "en";
const pickName = (obj, base) => obj[`${base}_${lang()}`] ?? obj[`${base}_en`] ?? "";

// ---------- Networking ----------

async function fetchJSON(url) {
  const r = await fetch(url, { headers: { accept: "application/json" } });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

async function loadStats() {
  try {
    const data = await fetchJSON(API.stats);
    if (!data.ok) return;
    Object.entries(data.totals).forEach(([k, v]) => {
      const el = document.querySelector(`[data-stat="${k}"]`);
      if (el) el.textContent = v;
    });
  } catch (e) {
    console.warn("stats failed", e);
  }
}

async function loadFilters() {
  try {
    const data = await fetchJSON(API.filters);
    if (!data.ok) return;
    state.meta = data;
    populateSelect("filter-period",   data.periods,   (o) => o.code, (o) => pickName(o, "name"));
    populateSelect("filter-region",   data.regions,   (o) => o.code, (o) => pickName(o, "name"));
    populateSelect("filter-language", data.languages, (o) => o.code, (o) => pickName(o, "name"));
    populateSelect("filter-author",   data.authors,   (o) => String(o.id), (o) => pickName(o, "name"));
  } catch (e) {
    console.warn("filters failed", e);
  }
}

function populateSelect(id, items, valFn, labelFn) {
  const sel = document.getElementById(id);
  if (!sel) return;
  const current = sel.value;
  // keep the "All" placeholder (first option), drop the rest
  while (sel.options.length > 1) sel.remove(1);
  items.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = valFn(item);
    opt.textContent = labelFn(item);
    sel.appendChild(opt);
  });
  if (current) sel.value = current;
}

async function loadWorks() {
  const params = new URLSearchParams();
  Object.entries(state.filters).forEach(([k, v]) => { if (v) params.set(k, v); });

  const grid = $("#grid");
  grid.setAttribute("aria-busy", "true");
  $("#results-count").textContent = t("results.loading");

  try {
    const data = await fetchJSON(`${API.works}?${params.toString()}`);
    if (!data.ok) throw new Error(data.error || "request failed");
    state.works = data.results;
    state.total = data.total;
    renderResults();
  } catch (e) {
    console.warn("works failed", e);
    grid.innerHTML = `<p class="empty">${t("results.empty")}</p>`;
    $("#results-count").textContent = "";
  } finally {
    grid.removeAttribute("aria-busy");
  }
}

// ---------- Rendering ----------

function renderResults() {
  const grid = $("#grid");
  const count = state.works.length;
  $("#results-count").textContent = t("results.count", count, state.total);

  if (count === 0) {
    grid.innerHTML = `<p class="empty">${t("results.empty")}</p>`;
    return;
  }

  grid.innerHTML = state.works.map(cardHTML).join("");
  $$(".card", grid).forEach((card) => {
    card.addEventListener("click", () => openDetail(parseInt(card.dataset.id, 10)));
  });
}

function cardHTML(w) {
  const title  = lang() === "zh" ? w.title_zh : w.title_en;
  const altTitle = lang() === "zh" ? w.title_en : w.title_zh;
  const author = w.author_id ? (lang() === "zh" ? w.author_zh : w.author_en) : t("detail.anonymous");
  const region = lang() === "zh" ? w.region_zh : w.region_en;
  const language = lang() === "zh" ? w.language_zh : w.language_en;
  const period = lang() === "zh" ? w.period_zh : w.period_en;
  const summary = (lang() === "zh" ? w.summary_zh : w.summary_en) || "";
  const year = w.year_written ? `c. ${w.year_written}` : "";

  return `
    <article class="card" data-id="${w.id}" tabindex="0">
      <span class="card-year">${escape(year)}</span>
      <h3 class="card-title">${escape(title)}</h3>
      <p class="card-sub">${escape(altTitle || "")} · ${escape(author)}</p>
      <p class="card-summary">${escape(truncate(summary, 160))}</p>
      <div class="card-tags">
        <span class="tag">${escape(period)}</span>
        <span class="tag tag-region">${escape(region)}</span>
        <span class="tag tag-language">${escape(language)}</span>
      </div>
    </article>
  `;
}

async function openDetail(id) {
  const dialog = $("#detail");
  const body = $("#detail-body");
  body.innerHTML = `<p class="muted">${t("results.loading")}</p>`;
  dialog.showModal();

  try {
    const data = await fetchJSON(API.work(id));
    if (!data.ok) throw new Error(data.error);
    body.innerHTML = detailHTML(data.work);
  } catch (e) {
    body.innerHTML = `<p class="empty">${escape(String(e))}</p>`;
  }
}

function detailHTML(w) {
  const title    = lang() === "zh" ? w.title_zh : w.title_en;
  const altTitle = lang() === "zh" ? w.title_en : w.title_zh;
  const orig     = w.title_orig && w.title_orig !== title ? ` <span class="muted">(${escape(w.title_orig)})</span>` : "";
  const author   = w.author_id ? (lang() === "zh" ? w.author_zh : w.author_en) : t("detail.anonymous");
  const region   = lang() === "zh" ? w.region_zh : w.region_en;
  const language = lang() === "zh" ? w.language_zh : w.language_en;
  const period   = lang() === "zh" ? w.period_zh : w.period_en;
  const genre    = lang() === "zh" ? w.genre_zh : w.genre_en;
  const summary  = lang() === "zh" ? w.summary_zh : w.summary_en;
  const themes   = lang() === "zh" ? w.themes_zh : w.themes_en;
  const bio      = lang() === "zh" ? w.author_bio_zh : w.author_bio_en;

  const themesHtml = themes
    ? themes.split(",").map((t) => `<span class="tag">${escape(t.trim())}</span>`).join(" ")
    : "";

  const authorBlock = w.author_id ? `
    <div class="detail-section">
      <h4>${t("detail.about_author")}</h4>
      <p><strong>${escape(author)}</strong>
        ${w.author_birth || w.author_death ? `<span class="muted"> (${w.author_birth ?? "?"}–${w.author_death ?? "?"})</span>` : ""}
      </p>
      ${bio ? `<p>${escape(bio)}</p>` : ""}
    </div>` : "";

  return `
    <h3>${escape(title)}${orig}</h3>
    <p class="detail-meta">${escape(altTitle || "")} ${altTitle ? "·" : ""} ${escape(author)}</p>

    <div class="detail-grid">
      <div class="detail-section"><h4>${t("detail.period")}</h4><p>${escape(period)}</p></div>
      <div class="detail-section"><h4>${t("detail.region")}</h4><p>${escape(region)}</p></div>
      <div class="detail-section"><h4>${t("detail.language")}</h4><p>${escape(language)}</p></div>
      <div class="detail-section"><h4>${t("detail.year")}</h4><p>${w.year_written ? "c. " + w.year_written : "—"}</p></div>
      <div class="detail-section"><h4>${t("detail.genre")}</h4><p>${escape(genre || "—")}</p></div>
    </div>

    <div class="detail-section">
      <h4>${t("detail.summary")}</h4>
      <p>${escape(summary || "")}</p>
    </div>

    ${themes ? `<div class="detail-section"><h4>${t("detail.themes")}</h4><div class="card-tags">${themesHtml}</div></div>` : ""}
    ${authorBlock}
  `;
}

// ---------- Helpers ----------

function escape(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function truncate(s, n) {
  if (!s) return "";
  return s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…";
}
function debounce(fn, ms) {
  let t = null;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

// ---------- Wiring ----------

function wireFilters() {
  $("#search").addEventListener("input", debounce((e) => {
    state.filters.search = e.target.value.trim();
    loadWorks();
  }, 220));

  ["period", "region", "language", "author", "sort"].forEach((key) => {
    $(`#filter-${key}`).addEventListener("change", (e) => {
      state.filters[key] = e.target.value;
      loadWorks();
    });
  });

  $("#reset-filters").addEventListener("click", () => {
    state.filters = { search: "", period: "", region: "", language: "", author: "", sort: "year_asc" };
    $("#search").value = "";
    ["period", "region", "language", "author"].forEach((k) => { $(`#filter-${k}`).value = ""; });
    $("#filter-sort").value = "year_asc";
    loadWorks();
  });
}

function wireDialogs() {
  document.addEventListener("click", (e) => {
    const closer = e.target.closest("[data-close-dialog]");
    if (closer) {
      const dlg = closer.closest("dialog");
      if (dlg) dlg.close();
    }
  });

  // Click on backdrop closes dialog
  $$("dialog.detail").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      const r = dlg.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dlg.close();
    });
  });

  $("#open-submit").addEventListener("click", () => $("#submit").showModal());

  $("#submit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const status = $("#submit-status");
    status.textContent = "…";
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const r = await fetch(API.works, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json();
      if (data.ok) {
        status.textContent = t("submit.success");
        form.reset();
      } else {
        status.textContent = t("submit.error") + (data.error ? ` (${data.error})` : "");
      }
    } catch (err) {
      status.textContent = t("submit.error");
    }
  });
}

// Re-render when language toggled (called from i18n.js)
window.rerenderForLang = function () {
  // re-populate filter labels (option text depends on language)
  if (state.meta.periods?.length) {
    populateSelect("filter-period",   state.meta.periods,   (o) => o.code, (o) => pickName(o, "name"));
    populateSelect("filter-region",   state.meta.regions,   (o) => o.code, (o) => pickName(o, "name"));
    populateSelect("filter-language", state.meta.languages, (o) => o.code, (o) => pickName(o, "name"));
    populateSelect("filter-author",   state.meta.authors,   (o) => String(o.id), (o) => pickName(o, "name"));
    // restore selected values
    Object.entries(state.filters).forEach(([k, v]) => {
      if (k === "search" || k === "sort") return;
      const el = document.getElementById(`filter-${k}`);
      if (el && v) el.value = v;
    });
  }
  renderResults();
};

document.addEventListener("DOMContentLoaded", () => {
  wireFilters();
  wireDialogs();
  loadStats();
  loadFilters().then(loadWorks);
});
