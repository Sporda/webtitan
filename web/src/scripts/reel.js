// Záložky (role="tablist") a přehlídka dem (components/Reel.astro). Vkládá ho Reel.astro hned za přehlídku, takže
// běží na každé stránce, kde přehlídka je (hlavní stránka, Vývoj aplikací, Správa IT).
// Záložky jsou k dispozici i ostatním skriptům jako window.wtTabs (hlavní stránka jimi přepíná posouzení zdarma).
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  // lead.js (měření) se načítá s defer, tedy později – volá se až při kliknutí
  const track = (name, props) => window.wtLead?.track(name, props);

  // Šipky (vodorovně i svisle), Home a End přepínají hned; panel záložky je v aria-controls. onSelect(tab) po přepnutí.
  // Bílá tableta vybrané volby k nové přejede sama (assets/motion.js sleduje aria-selected).
  function tabList(list, onSelect) {
    const tabs = $$(':scope > [role="tab"]', list);
    const panel = t => document.getElementById(t.getAttribute("aria-controls"));
    const current = () => tabs.find(t => t.getAttribute("aria-selected") === "true") || tabs[0];
    function select(t, kbd) {
      if (t !== current()) {
        tabs.forEach(b => {
          const on = b === t;
          b.setAttribute("aria-selected", String(on));
          b.tabIndex = on ? 0 : -1;
          panel(b).hidden = !on;
        });
        if (onSelect) onSelect(t);
      }
      if (kbd) t.focus();
    }
    const STEP = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t, false));
      t.addEventListener("keydown", e => {
        const next = e.key in STEP ? tabs[(i + STEP[e.key] + tabs.length) % tabs.length]
          : e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1] : null;
        if (!next) return;
        e.preventDefault();
        select(next, true);
      });
    });
    return { tabs, current, panel };
  }
  // přepnutý obsah se jen krátce rozsvítí (Web Animations; první zobrazení se nikdy neschovává)
  const fadeIn = (el, dy) => {
    if (!reduce && el.animate) el.animate([{ opacity: 0, transform: dy ? "translateY(" + dy + "px)" : "scale(1.012)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2, .8, .2, 1)" });
  };
  window.wtTabs = { tabList, fadeIn };

  // Přehlídka: klik na systém přepne snímek, adresu v liště, popis a barvu záře (--zare). Snímky ostatních dem jsou
  // schované (loading="lazy" → nestahují se); začnou se stahovat při najetí na jejich název a na počítači po načtení
  // stránky v klidu. Přehlídka s jedním demem seznam nemá a není co přepínat.
  $$(".reel").forEach(reel => {
    const list = $(".reel-tabs", reel);
    if (!list || reel.dataset.ready) return;
    reel.dataset.ready = "1";
    const url = $(".reel-url", reel);
    const shot = t => $('.reel-shot[data-reel="' + t.dataset.reel + '"]', reel);
    const warm = t => { const img = $("img", shot(t)); if (img && img.loading !== "eager") img.loading = "eager"; };
    const { tabs, panel } = tabList(list, t => {
      $$(".reel-shot", reel).forEach(s => { s.hidden = s !== shot(t); });
      url.textContent = t.dataset.url;
      reel.style.setProperty("--zare", t.dataset.zare);
      fadeIn(shot(t));
      fadeIn(panel(t), 6);
      track("reel_select", { demo: t.dataset.reel, page: location.pathname });
    });
    tabs.forEach(t => {
      t.addEventListener("pointerenter", () => warm(t));
      t.addEventListener("focus", () => warm(t));
    });
    const big = window.matchMedia("(min-width: 1081px)").matches && !navigator.connection?.saveData;
    if (big) addEventListener("load", () => (window.requestIdleCallback || setTimeout)(() => tabs.forEach(warm)), { once: true });
  });
})();
