// Lightweight i18n — no framework, just dictionary + DOM apply.
window.I18N = {
  en: {
    "meta.title": "Medieval Literature Database · 中世纪文学数据库",
    "brand.title": "Medieval Literature Database",
    "brand.sub":   "中世纪文学数据库 · 500–1500 CE",
    "hero.title":  "A bilingual catalog of the medieval canon.",
    "hero.sub":    "Search, filter, and explore literary works from the European, Byzantine, Norse, Celtic, Arabic, and Persian worlds.",
    "stats.works":     "Works",
    "stats.authors":   "Authors",
    "stats.regions":   "Regions",
    "stats.languages": "Languages",
    "controls.search":   "Search title, author, or summary…",
    "controls.period":   "Period",
    "controls.region":   "Region",
    "controls.language": "Language",
    "controls.author":   "Author",
    "controls.sort":     "Sort",
    "controls.all":      "All",
    "controls.reset":    "Reset",
    "controls.sort.year_asc":  "Year ascending",
    "controls.sort.year_desc": "Year descending",
    "controls.sort.title_en":  "Title (EN)",
    "controls.sort.title_zh":  "Title (ZH)",
    "results.loading":   "Loading…",
    "results.empty":     "No works match your filters.",
    "results.submit":    "+ Submit a work",
    "results.count":     (n, total) => `Showing ${n} of ${total} works`,
    "footer.note":       "Built with Cloudflare Pages + D1. Open data, open source. · 基于 Cloudflare Pages 与 D1 构建。开放数据，开源代码。",
    "detail.author":     "Author",
    "detail.period":     "Period",
    "detail.region":     "Region",
    "detail.language":   "Language",
    "detail.year":       "Year (approx.)",
    "detail.genre":      "Genre",
    "detail.summary":    "Summary",
    "detail.themes":     "Themes",
    "detail.about_author": "About the author",
    "detail.anonymous":  "Anonymous",
    "submit.title":      "Submit a medieval work",
    "submit.note":       "Submissions are queued for review and will appear in the catalog once approved.",
    "submit.title_en":   "Title (EN) *",
    "submit.title_zh":   "Title (中文)",
    "submit.author_name":"Author",
    "submit.year_written":"Approx. year (CE)",
    "submit.region":     "Region",
    "submit.language":   "Language",
    "submit.summary":    "Summary",
    "submit.submitter":  "Your name (optional)",
    "submit.send":       "Submit",
    "submit.success":    "Thank you — submission received.",
    "submit.error":      "Submission failed. Please try again.",
  },
  zh: {
    "meta.title": "中世纪文学数据库 · Medieval Literature Database",
    "brand.title": "中世纪文学数据库",
    "brand.sub":   "Medieval Literature Database · 公元 500–1500",
    "hero.title":  "一部中世纪经典的双语目录。",
    "hero.sub":    "搜索、筛选并探索来自欧洲、拜占庭、北欧、凯尔特、阿拉伯与波斯世界的文学作品。",
    "stats.works":     "作品",
    "stats.authors":   "作者",
    "stats.regions":   "地区",
    "stats.languages": "语言",
    "controls.search":   "搜索标题、作者或简介……",
    "controls.period":   "时期",
    "controls.region":   "地区",
    "controls.language": "语言",
    "controls.author":   "作者",
    "controls.sort":     "排序",
    "controls.all":      "全部",
    "controls.reset":    "重置",
    "controls.sort.year_asc":  "按年份升序",
    "controls.sort.year_desc": "按年份降序",
    "controls.sort.title_en":  "按英文标题",
    "controls.sort.title_zh":  "按中文标题",
    "results.loading":   "加载中……",
    "results.empty":     "没有符合筛选条件的作品。",
    "results.submit":    "+ 提交作品",
    "results.count":     (n, total) => `共 ${total} 部作品，显示 ${n} 部`,
    "footer.note":       "基于 Cloudflare Pages 与 D1 构建。开放数据，开源代码。 · Built with Cloudflare Pages + D1.",
    "detail.author":     "作者",
    "detail.period":     "时期",
    "detail.region":     "地区",
    "detail.language":   "语言",
    "detail.year":       "约成书年份",
    "detail.genre":      "体裁",
    "detail.summary":    "简介",
    "detail.themes":     "主题",
    "detail.about_author": "关于作者",
    "detail.anonymous":  "佚名",
    "submit.title":      "提交一部中世纪作品",
    "submit.note":       "提交内容将进入审核队列，通过后会显示在目录中。",
    "submit.title_en":   "标题 (EN) *",
    "submit.title_zh":   "标题 (中文)",
    "submit.author_name":"作者",
    "submit.year_written":"约成书年份 (公元)",
    "submit.region":     "地区",
    "submit.language":   "语言",
    "submit.summary":    "简介",
    "submit.submitter":  "您的姓名（可选）",
    "submit.send":       "提交",
    "submit.success":    "谢谢，已收到您的提交。",
    "submit.error":      "提交失败，请稍后重试。",
  },
};

window.t = function (key, ...args) {
  const lang = document.documentElement.dataset.lang || "en";
  const dict = window.I18N[lang] || window.I18N.en;
  const v = dict[key];
  if (typeof v === "function") return v(...args);
  return v ?? key;
};

window.applyI18n = function () {
  const lang = document.documentElement.dataset.lang || "en";
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title = t("meta.title");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  // Toggle button states
  document.querySelectorAll("[data-lang-set]").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.langSet === lang);
  });
};

// Lang toggle wiring
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-lang-set]");
  if (!btn) return;
  const lang = btn.dataset.langSet;
  document.documentElement.dataset.lang = lang;
  try { localStorage.setItem("mld.lang", lang); } catch {}
  window.applyI18n();
  // re-render dynamic UI
  if (typeof window.rerenderForLang === "function") window.rerenderForLang();
});

// Restore previous language preference
(function () {
  let saved = null;
  try { saved = localStorage.getItem("mld.lang"); } catch {}
  const lang = saved || (navigator.language && navigator.language.startsWith("zh") ? "zh" : "en");
  document.documentElement.dataset.lang = lang;
})();

document.addEventListener("DOMContentLoaded", window.applyI18n);
