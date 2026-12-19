// Úvod hlavní stránky: poslední projekty se samy střídají (data/uvod.ts → index.astro, styly .hs v home.css).
// Přechod: nový snímek se odkryje „oponou“ zprava (vnější vrstva jede doleva, vnitřní opačně, takže obrázek stojí
// a jen se usadí), starý pod ním odjede a ztmavne, pozadí úvodu se prolne, slova titulku se vysunou zespodu.
// Vše jen transform a opacity (Web Animations). Lišta ukazuje průběh; přepínání se zastaví pod myší, při fokusu
// z klávesnice, mimo obrazovku a na skryté kartě, natrvalo tlačítkem. Při omezeném pohybu se nic samo nepřepíná
// a přepnutí je okamžité. Obrázky dalších snímků jsou skryté (hidden → nestahují se). S předstihem se stáhne vždy jen
// snímek, který přijde na řadu (po načtení stránky v klidu a po každém přepnutí, ne při šetření dat); jiný při najetí
// na lištu nebo šipku, sousední při dotyku snímku, jinak nejpozději před přepnutím.
// Ručně: záložky v liště (i šipkami na klávesnici), šipky po stranách snímku a na dotykové obrazovce tažení prstem.
(() => {
  "use strict";
  const hs = document.querySelector(".hs");
  if (!hs) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const track = (name, props) => window.wtLead?.track(name, props);

  const bgs = $$(".hs-bg"), shots = $$(".hs-shot", hs), caps = $$(".hs-cap", hs), tabs = $$('.hs-rail [role="tab"]', hs);
  const capsBox = $(".hs-caps", hs), play = $(".hs-play", hs);
  const n = shots.length;
  const DUR = 7000;                            // jak dlouho je snímek vidět
  const CURTAIN = "cubic-bezier(.77, 0, .18, 1)", OUT = "cubic-bezier(.2, .8, .2, 1)";
  let cur = 0, prog = null, running = [], token = 0;
  let stopped = reduce, hover = false, focus = false, seen = true;
  const saveData = !!navigator.connection?.saveData;
  // o snímek vedle (dokola)
  const near = step => (cur + step + n) % n;

  const warm = i => {
    if (bgs[i]) bgs[i].hidden = false;
    shots[i].hidden = false;
    const img = $("img", shots[i]);
    if (img.loading === "lazy") img.loading = "eager";
    return img;
  };
  const warmNext = () => { if (!saveData) warm(near(1)); };
  // přepnout až s načteným obrázkem (nejdéle 1,5 s), ať opona neodkryje prázdný rám
  const ready = i => {
    const img = warm(i);
    return Promise.race([img.decode ? img.decode().catch(() => {}) : null, new Promise(r => setTimeout(r, 1500))]);
  };

  // klidový stav: vidět je jen aktuální snímek, žádná animace neběží
  function rest() {
    running.forEach(a => a.cancel());
    running = [];
    bgs.forEach((b, i) => { b.classList.toggle("is-on", i === cur); b.classList.remove("is-prev"); });
    shots.forEach((s, i) => { s.classList.toggle("is-on", i === cur); s.classList.remove("is-out"); });
    caps.forEach((c, i) => { c.hidden = i !== cur; });
  }
  const anim = (el, frames, opts) => { if (el) running.push(el.animate(frames, opts)); };

  function show(to, dir) {
    if (to === cur) return;
    rest();                                    // rozběhnutý přechod se dokončí hned
    const from = cur, d = dir || (to > from ? 1 : -1);
    cur = to;
    warm(to);
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === to)); t.tabIndex = i === to ? 0 : -1; });
    bgs[from]?.classList.replace("is-on", "is-prev");
    bgs[to]?.classList.add("is-on");
    shots[from].classList.replace("is-on", "is-out");
    shots[to].classList.add("is-on");
    caps[to].hidden = false;
    if (reduce || !hs.animate) { rest(); return; }

    const t = ++token, curtain = { duration: 1150, easing: CURTAIN };
    anim(shots[to], [{ transform: `translateX(${d * 100}%)` }, { transform: "none" }], curtain);
    anim(shots[to].firstElementChild, [{ transform: `translateX(${-d * 100}%) scale(1.12)` }, { transform: "none" }], curtain);
    anim(shots[from].firstElementChild, [{ transform: "none", opacity: 1 }, { transform: `translateX(${-d * 22}%) scale(.94)`, opacity: .2 }], curtain);
    anim($(".hs-num", shots[to]), [{ opacity: 0, transform: "translateY(18px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 800, easing: OUT, fill: "backwards" });
    anim(bgs[to], [{ opacity: 0, transform: "scale(1.08)" }, { opacity: 1, transform: "none" }], { duration: 1500, easing: OUT });
    anim(caps[from], [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-14px)" }], { duration: 320, easing: "ease-in", fill: "forwards" });
    const rise = (el, delay) => anim(el, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 650, delay, easing: OUT, fill: "backwards" });
    rise($(".hs-k", caps[to]), 280);
    $$(".w > span", caps[to]).forEach((w, i) => anim(w, [{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 900, delay: 340 + i * 40, easing: OUT, fill: "backwards" }));
    rise($(".hs-go", caps[to]), 700);
    Promise.all(running.map(a => a.finished)).then(() => { if (t === token) rest(); }, () => {});
  }

  // průběh vybraného snímku v liště; po doběhnutí další snímek
  function startBar() {
    if (prog) prog.cancel();
    prog = null;
    if (stopped) return;
    const p = prog = $(".hs-bar i", tabs[cur]).animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: DUR, easing: "linear", fill: "forwards" });
    p.onfinish = () => {
      const next = (cur + 1) % n;
      // mezitím mohl návštěvník přepnout sám nebo zastavit – pak se nic nedělá
      ready(next).then(() => { if (prog === p && !stopped) go(next, 1); });
    };
    sync();
  }
  function sync() {
    const run = !stopped && !hover && !focus && seen && !document.hidden;
    if (prog) run ? prog.play() : prog.pause();
    // čtečky: při samočinném přepínání se změny nehlásí (APG carousel)
    capsBox.setAttribute("aria-live", stopped ? "polite" : "off");
  }
  function go(to, dir) {
    show(to, dir);
    startBar();
    warmNext();
  }
  function setStopped(v) {
    stopped = v;
    hs.classList.toggle("is-paused", v);
    play.setAttribute("aria-label", v ? "Spustit přepínání projektů" : "Zastavit přepínání projektů");
    if (v) sync();
    else if (prog) sync();
    else startBar();
  }

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => {
      if (i === cur) return;
      go(i);
      track("hero_slide", { slide: t.dataset.id, how: "tab" });
    });
    t.addEventListener("keydown", e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      const next = step ? (cur + step + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
      if (next < 0) return;
      e.preventDefault();
      go(next, step);
      tabs[next].focus();
    });
    t.addEventListener("pointerenter", () => warm(i));
    t.addEventListener("focus", () => warm(i));
  });
  // šipky a tažení: o snímek vedle, stejný směr opony jako šipky na klávesnici
  function stepBy(step, how) {
    const to = near(step);
    go(to, step);
    track("hero_slide", { slide: tabs[to].dataset.id, how });
  }
  $$(".hs-arr", hs).forEach(b => {
    const step = Number(b.dataset.step);
    b.addEventListener("click", () => stepBy(step, "arrow"));
    b.addEventListener("pointerenter", () => warm(near(step)));
  });
  // tažení prstem po snímku: vodorovně aspoň 50 px a víc do strany než nahoru/dolů (svislé posouvání stránky zůstává)
  const stage = $(".hs-stage", hs);
  let sx = null, sy = 0;
  stage.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    warm(near(1)); warm(near(-1));
  }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) stepBy(dx < 0 ? 1 : -1, "swipe");
  }, { passive: true });
  play.addEventListener("click", () => {
    setStopped(!stopped);
    track("hero_autoplay", { state: stopped ? "stop" : "play" });
  });
  hs.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hover = true; sync(); } });
  hs.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { hover = false; sync(); } });
  hs.addEventListener("focusin", e => { focus = e.target.matches(":focus-visible"); sync(); });
  hs.addEventListener("focusout", e => { if (!hs.contains(e.relatedTarget)) { focus = false; sync(); } });
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: .2 }).observe(hs);

  if (!reduce) play.hidden = false;
  setStopped(reduce);
  if (document.readyState === "complete") warmNext();
  else addEventListener("load", () => (window.requestIdleCallback || setTimeout)(warmNext), { once: true });
})();
