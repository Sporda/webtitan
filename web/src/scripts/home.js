(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  // Společné funkce formulářů (odeslání, chyby polí, záložní e-mail, měření, okno při odchodu, posouzení zdarma) jsou
  // v /assets/lead.js jako window.wtLead. Ten se načítá s defer, tedy až po tomhle skriptu – proto se volají až při
  // použití (odeslání, kliknutí), nebo přes onLead() po jeho načtení, ne hned při načtení stránky.
  const L = () => window.wtLead;
  const onLead = fn => (window.wtLead ? fn() : document.addEventListener("DOMContentLoaded", fn));
  const track = (name, props) => L()?.track(name, props);
  const setErr = (input, msg) => L().setErr(input, msg);
  const emailOk = v => L().EMAIL_RE.test(v.trim());

  // localStorage už při načtení stránky (obnovení rozpracované poptávky), kdy lead.js ještě neběží
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } }
  };

  // Formátování čísel: formátovače se vytvoří jednou (kalkulačka přepočítává při každém posunu jezdce).
  const NUM = [new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 }), new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 })];
  const kc = n => NUM[0].format(Math.round(n)) +" Kč";

  function scrollToEl(el) {
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  // kliknutí na výzvy (data-cta) měří lead.js na všech stránkách

  // ---------- mobile menu ----------
  const menu = $("#menu");
  const links = $("#links");
  menu.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "✕" : "☰";
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.textContent = "☰";
  }));

  // ---------- reveal on scroll ----------
  // Sourozenci v mřížce (karty služeb, kroky, reference…) naskakují kousek po sobě, nejvýš ~0,3 s.
  $$(".rv").forEach(el => {
    const sibs = Array.from(el.parentElement.children).filter(c => c.classList.contains("rv"));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty("--d", Math.min(i, 4) * 70 + "ms");
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .08 });
  $$(".rv").forEach(el => io.observe(el));

  // ---------- čísla v úvodu (20+, 23) krátce naběhnou, když jsou vidět ----------
  if (!reduce) {
    const nums = $$(".stat-top b").map(b => ({ b, m: b.textContent.match(/^(\d+)(\+?)$/) })).filter(x => x.m && +x.m[1] >= 5);
    // hned na nulu (bez JS a pro vyhledávače zůstává v HTML skutečné číslo)
    nums.forEach(({ b, m }) => { b.setAttribute("aria-label", m[0]); b.textContent = "0" + m[2]; });
    const run = ({ b, m }) => {
      const end = +m[1];
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 900);
        b.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + m[2];
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const nio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        nio.unobserve(e.target);
        run(nums.find(x => x.b === e.target));
      });
    }, { threshold: .6 });
    nums.forEach(x => nio.observe(x.b));
  }

  // ---------- mobile sticky CTA ----------
  const ui = { dlgOpen: false, updateBar() {} };
  (function () {
    const bar = $("#mobile-cta");
    let heroIn = true, contactIn = false;
    ui.updateBar = () => {
      const show = !heroIn && !contactIn && !ui.dlgOpen;
      bar.classList.toggle("show", show);
      bar.setAttribute("aria-hidden", String(!show));
      $$("a", bar).forEach(a => { a.tabIndex = show ? 0 : -1; });
    };
    new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; ui.updateBar(); }, { threshold: 0, rootMargin: "0px 0px -35% 0px" }).observe($("#hero"));
    new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; ui.updateBar(); }, { threshold: 0 }).observe($("#kontakt"));
  })();

  // ---------- contact tabs ----------
  const tabs = (() => {
    const btns = [$("#tab-call"), $("#tab-form")];
    const panels = { call: $("#panel-call"), form: $("#panel-form") };
    let current = "call";
    function select(name, opts) {
      opts = opts || {};
      current = name;
      btns.forEach(b => {
        const on = b.id === "tab-" + name;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      panels.call.hidden = name !== "call";
      panels.form.hidden = name !== "form";
      if (opts.focusTab) $("#tab-" + name).focus();
      if (!opts.silent) track("contact_tab", { tab: name });
    }
    btns.forEach((b, i) => {
      b.addEventListener("click", () => select(b.id === "tab-call" ? "call" : "form"));
      b.addEventListener("keydown", e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
        e.preventDefault();
        const next = btns[(e.key === "Home") ? 0 : (e.key === "End") ? 1 : (i + 1) % 2];
        select(next.id === "tab-call" ? "call" : "form", { focusTab: true });
      });
    });
    return { select, get current() { return current; } };
  })();

  // ---------- Služby: klik na kartu ji přesune na hlavní pozici vlevo ----------
  // Jen na desktopu, kde jsou karty vedle sebe (na užším displeji jsou pod sebou a pořadí zůstává).
  // Kliknutá karta jde na hlavní pozici, ostatní se seřadí podle původního pořadí (široká pozice, pak dvě malé) –
  // nejdelší karta (aplikace) tak mimo hlavní pozici skončí vždy na široké. Karty se přesouvají i v DOM, aby
  // pořadí pro čtečky odpovídalo tomu, co je vidět. Obrázek služby ukazuje CSS jen u karty na hlavní pozici.
  (() => {
    const grid = $(".svc-grid");
    if (!grid) return;
    const desktop = window.matchMedia("(min-width: 1081px)");
    const ORDER = $$(".svc-swap", grid); // původní pořadí
    const SLOTS = ["svc-main", "svc-wide", "svc-small", "svc-small"];
    let running = null; // právě běžící animace prohození

    // Obrázky ostatních služeb (schované, jinak by se načetly až po kliknutí) stáhnout a rozbalit dopředu, jakmile se
    // sekce blíží k obrazovce – první prohození pak nečeká na síť a obrázek nenaskočí pozdě. Jen na desktopu:
    // na užším displeji se karty nepřehazují, data se šetří.
    // Sleduje se, dokud se opravdu nestáhnou – tablet na výšku (bez přehazování) se může otočit na šířku.
    let preloaded = false;
    let near = false;
    const preload = () => {
      if (preloaded || !desktop.matches) return;
      preloaded = true;
      $$(".svc-shot img", grid).forEach(img => {
        img.loading = "eager";
        img.decode?.().catch(() => {});
      });
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => {
        near = es.some(e => e.isIntersecting);
        if (near) preload();
        if (preloaded) io.disconnect();
      }, { rootMargin: "900px 0px" });
      io.observe(grid);
    }
    desktop.addEventListener("change", () => { if (near) preload(); });
    grid.addEventListener("pointerenter", preload);
    grid.addEventListener("focusin", preload);

    function feature(card, focus) {
      if (card.classList.contains("svc-main") || !desktop.matches) return;
      const next = [card, ...ORDER.filter(c => c !== card)];
      const anchor = $(".svc-srv", grid); // karty správy zůstávají pod nimi
      const swap = () => {
        next.forEach((c, i) => {
          c.classList.remove(...SLOTS, "gb");
          c.classList.add(SLOTS[i]);
          if (i === 0) c.classList.add("gb");
          grid.insertBefore(c, anchor);
        });
        // tlačítko „Ukázka“ na hlavní pozici zmizí – focus přejde na název služby v téže kartě
        if (focus) $("h3 a", card)?.focus({ preventScroll: true });
      };
      const img = $(".svc-shot img", card);
      img.loading = "eager";
      const ready = Promise.race([
        img.decode ? img.decode().catch(() => {}) : Promise.resolve(),
        new Promise(r => setTimeout(r, 350))
      ]);
      ready.then(() => {
        if (reduce || !document.startViewTransition) { swap(); return; }
        ORDER.forEach(c => { c.style.viewTransitionName = "svc-" + c.dataset.svc; c.style.viewTransitionClass = "svc"; });
        const vt = running = document.startViewTransition(swap);
        // rychlý druhý klik přeruší běžící animaci (AbortError) – prohození se provede tak jako tak
        vt.ready.catch(() => {});
        vt.finished.catch(() => {}).then(() => {
          if (running !== vt) return; // mezitím začala další animace, ta si názvy uklidí sama
          running = null;
          ORDER.forEach(c => { c.style.viewTransitionName = ""; c.style.viewTransitionClass = ""; });
        });
      });
      track("svc_feature", { service: card.dataset.svc });
    }

    grid.addEventListener("click", e => {
      const card = e.target.closest(".svc-swap");
      if (!card) return;
      // Odkazy v kartě (název služby, „Poptat …“) fungují normálně; tlačítko „Ukázka“ a zbytek karty přepínají.
      if (e.target.closest("a") || (e.target.closest("button") && !e.target.closest(".svc-peek"))) return;
      if (window.getSelection && String(window.getSelection()).length) return; // označování textu není klik
      feature(card, !!e.target.closest(".svc-peek"));
    });
  })();

  // ---------- záložky (role="tablist"): přehlídka dem v úvodu a volba „proces / web“ u posouzení zdarma ----------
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

  // ---------- přehlídka dem v úvodu (components/Reel.astro) ----------
  // Klik na systém přepne snímek, adresu v liště, popis a barvu záře (--zare). Snímky ostatních dem jsou schované
  // (loading="lazy" → nestahují se); začnou se stahovat při najetí na jejich název a na počítači po načtení stránky v klidu.
  (() => {
    const reel = $(".reel");
    if (!reel) return;
    const url = $(".reel-url", reel);
    const shot = t => $('.reel-shot[data-reel="' + t.dataset.reel + '"]', reel);
    const warm = t => { const img = $("img", shot(t)); if (img && img.loading !== "eager") img.loading = "eager"; };
    const { tabs, panel } = tabList($(".reel-tabs", reel), t => {
      $$(".reel-shot", reel).forEach(s => { s.hidden = s !== shot(t); });
      url.textContent = t.dataset.url;
      reel.style.setProperty("--zare", t.dataset.zare);
      fadeIn(shot(t));
      fadeIn(panel(t), 6);
      track("reel_select", { demo: t.dataset.reel });
    });
    tabs.forEach(t => {
      t.addEventListener("pointerenter", () => warm(t));
      t.addEventListener("focus", () => warm(t));
    });
    const big = window.matchMedia("(min-width: 1081px)").matches && !navigator.connection?.saveData;
    if (big) addEventListener("load", () => (window.requestIdleCallback || setTimeout)(() => tabs.forEach(warm)), { once: true });
  })();

  // ---------- volba posouzení zdarma: proces / tabulka, nebo web (sekce #kontrola a okno při odchodu) ----------
  $$(".lm-pick").forEach(list => tabList(list, t => {
    fadeIn(document.getElementById(t.getAttribute("aria-controls")), 6);
    track("leadmagnet_pick", { kind: t.id.endsWith("web") ? "web" : "app" });
  }));

  // ---------- call booking ----------
  const booking = (() => {
    const WD = ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"];
    const WD_LONG = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];
    const form = $("#book-form");
    const done = $("#bk-done");
    const head = $("#bk-head");
    const fail = $("#bk-fail");
    const status = $("#bk-status");
    const daysBox = $("#book-days");
    // nejbližších 10 pracovních dní od zítřka (státní svátky se neřeší – Jan termín potvrdí)
    const days = [];
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    while (days.length < 10) {
      d.setDate(d.getDate() + 1);
      const wd = d.getDay();
      if (wd === 0 || wd === 6) continue;
      const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      days.push({
        iso,
        short: WD[wd],
        date: d.getDate() + ". " + (d.getMonth() + 1) + ".",
        long: WD_LONG[wd] + " " + d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear()
      });
    }
    days.forEach(x => {
      const l = document.createElement("label");
      l.innerHTML = '<input type="radio" name="bk_day" value="' + x.iso + '"><span><b>' + x.short + '</b><small>' + x.date + '</small></span>';
      daysBox.appendChild(l);
    });
    const dayObj = iso => days.find(x => x.iso === iso);
    const radio = n => form.querySelector('input[name="' + n + '"]:checked')?.value || "";
    const val = id => (document.getElementById(id)?.value || "").trim();

    function updateSel() {
      const day = dayObj(radio("bk_day"));
      const time = radio("bk_time");
      const sel = $("#bk-sel");
      if (day || time) {
        $("#bk-sel-t").textContent = (day ? day.long : "vyberte den") + (time ? " v " + time : " – vyberte čas");
        sel.hidden = false;
      } else {
        sel.hidden = true;
      }
      if (day) $("#e-bk-day").textContent = "";
      if (time) $("#e-bk-time").textContent = "";
    }
    function updatePhoneReq() {
      const phoneReq = radio("bk_mode") === "Telefonicky";
      $("#bk-phone-req").textContent = phoneReq ? "* (zavolám vám na něj)" : "(nepovinné)";
      if (!phoneReq) setErr($("#bk-phone"), "");
    }
    form.addEventListener("change", e => {
      if (e.target.name === "bk_day" || e.target.name === "bk_time") updateSel();
      if (e.target.name === "bk_mode") updatePhoneReq();
    });
    onLead(() => L().clearOnInput(["bk-name", "bk-email", "bk-phone"].map(id => document.getElementById(id))));

    function summary() {
      const day = dayObj(radio("bk_day"));
      return [
        "Žádost o 15min hovor z webu webtitan.cz",
        "",
        "Termín: " + (day ? day.long : "?") + " v " + radio("bk_time"),
        "Forma: " + radio("bk_mode"),
        "Téma: " + (radio("bk_topic") || "neuvedeno"),
        "Telefon: " + (val("bk-phone") || "neuvedeno"),
        "",
        "Poznámka:",
        val("bk-note") || "(bez poznámky)"
      ].join("\n");
    }

    form.addEventListener("submit", async e => {
      e.preventDefault();
      let first = null;
      if (!radio("bk_day")) { $("#e-bk-day").textContent = "Vyberte prosím den."; first = first || $('input[name="bk_day"]', form); }
      if (!radio("bk_time")) { $("#e-bk-time").textContent = "Vyberte prosím čas."; first = first || $('input[name="bk_time"]', form); }
      const name = $("#bk-name"), email = $("#bk-email"), phone = $("#bk-phone");
      setErr(name, name.value.trim().length < 2 ? "Napište prosím své jméno." : "");
      setErr(email, emailOk(email.value) ? "" : "Zadejte prosím platný e-mail – pošlu na něj potvrzení termínu.");
      const needPhone = radio("bk_mode") === "Telefonicky" && phone.value.replace(/\D/g, "").length < 9;
      setErr(phone, needPhone ? "Zadejte prosím telefon, ať vám můžu zavolat – nebo zvolte videohovor." : "");
      const badField = [name, email, phone].find(i => i.getAttribute("aria-invalid") === "true");
      first = first || badField;
      if (first) {
        status.className = "form-status err";
        status.textContent = "Zkontrolujte prosím zvýrazněná pole.";
        first.focus();
        return;
      }
      const btn = $("#bk-submit");
      L().busy(btn, true, "Odesílám…");
      fail.hidden = true;
      status.className = "form-status";
      status.textContent = "Odesílám žádost o hovor…";
      const day = dayObj(radio("bk_day"));
      const time = radio("bk_time");
      const props = { day: radio("bk_day"), time, mode: radio("bk_mode") };
      try {
        await L().sendLead("hovor", form, { name: name.value.trim(), email: email.value.trim(), phone: phone.value.trim(), message: summary() });
        track("call_request", Object.assign({ status: "ok" }, props));
        L().markSubmitted();
        window.wtConversion?.("lead"); // Sklik / Google Ads – jen se souhlasem (assets/consent.js)
        status.textContent = "";
        const firstName = name.value.trim().split(/\s+/)[0];
        $("#bk-done-t").textContent = "Díky, " + firstName + "! Žádost o hovor dorazila.";
        $("#bk-done-p").textContent = "Termín " + day.long + " v " + time + " vám potvrdím e-mailem do 24 hodin (v pracovní dny).";
        form.hidden = true;
        head.hidden = true;
        done.hidden = false;
        const card = $("#contact-card");
        if (card.getBoundingClientRect().top < 0) scrollToEl(card);
        $("#bk-done-t").focus({ preventScroll: true });
      } catch (err) {
        track("call_request", Object.assign({ status: "error" }, props));
        L().setMailto($("#bk-mailto"), "Žádost o 15min hovor – " + day.long + " " + time, summary() + "\n\nJméno: " + name.value.trim() + "\nE-mail: " + email.value.trim());
        fail.hidden = false;
        const issue = L().sendIssue(fail, err, { name: "bk-name", email: "bk-email", phone: "bk-phone", message: "bk-note" });
        status.className = "form-status err";
        status.textContent = issue.field ? "Zkontrolujte prosím zvýrazněná pole – nebo žádost pošlete e-mailem."
          : issue.rate ? "Zkuste to prosím za chvíli, nebo napište e-mailem."
          : "Žádost můžete poslat e-mailem – vše je předvyplněné.";
      } finally {
        L().busy(btn, false, "Domluvit hovor");
      }
    });

    updatePhoneReq();
    return {
      pickDay(iso) {
        const r = $('input[name="bk_day"][value="' + iso + '"]', form);
        if (r) { r.checked = true; updateSel(); }
      },
      focusStart() {
        if (!done.hidden) { $("#bk-done-t").focus({ preventScroll: true }); return; }
        const checked = $('input[name="bk_day"]:checked', form);
        if (checked) {
          $("#bl-time").focus({ preventScroll: true });
        } else {
          $("#bk-title").focus({ preventScroll: true });
        }
      }
    };
  })();

  // ---------- multi-step inquiry form ----------
  const qf = (() => {
    const form = $("#contact-form");
    const head = $("#qf-head");
    const done = $("#qf-done");
    const steps = $$(".qf-step", form);
    const bar = $("#qf-bar");
    const count = $("#qf-count");
    const status = $("#form-status");
    const tiles = $$(".qf-tiles .qtile", form);
    const resume = $("#qf-resume");
    const fail = $("#qf-fail");
    const KEY = "wt7-inquiry";
    const UP = {
      "Web": ["up_web", "Máte už web?"],
      "E-shop": ["up_eshop", "Kolik produktů?"],
      "Aplikace na míru": ["up_app", "Co dnes používáte?"],
      "Mobilní aplikace": ["up_mob", "Pro koho je aplikace?"],
      "Správa serveru": ["up_srv", "Co spravovat?"]
    };
    const TEXT_IDS = ["qf-url", "qf-msg", "qf-name", "qf-email", "qf-phone"];
    let step = 1;
    let type = "";

    const val = id => (document.getElementById(id)?.value || "").trim();
    const radio = n => form.querySelector('input[name="' + n + '"]:checked')?.value || "";

    function save() {
      // po odeslání už nic neukládat – přesun fokusu na poděkování vyvolá „change“ u posledního pole
      // a odeslaná poptávka by se jinak znovu uložila jako rozpracovaná
      if (!done.hidden) return;
      const data = { ts: Date.now(), step, type, radios: {}, fields: {}, call: $("#qf-call").checked };
      $$("input[type=radio]:checked", form).forEach(r => { data.radios[r.name] = r.value; });
      TEXT_IDS.forEach(id => { data.fields[id] = document.getElementById(id).value; });
      store.set(KEY, data);
    }
    // Při psaní se ukládá chvíli po poslední změně (ne při každé klávese), při odchodu ze stránky hned.
    let saveT = 0;
    const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(() => { saveT = 0; save(); }, 400); };
    const forget = () => { clearTimeout(saveT); saveT = 0; store.del(KEY); };
    window.addEventListener("pagehide", () => { if (saveT) { clearTimeout(saveT); saveT = 0; save(); } });
    function setType(t) {
      type = t;
      tiles.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.type === t)));
      $$(".qf-q[data-for]", form).forEach(q => { q.hidden = q.dataset.for !== t; });
      $("#qf-type-label").textContent = t || "–";
      $("#e-typ").textContent = "";
    }
    function go(n, opts) {
      opts = opts || {};
      step = n;
      steps.forEach(s => { s.hidden = Number(s.dataset.step) !== n; });
      bar.style.width = (n / 3 * 100).toFixed(2) + "%";
      count.textContent = "Krok " + n + " ze 3";
      status.textContent = "";
      status.className = "form-status";
      if (opts.focus !== false) $(".qf-title", steps[n - 1]).focus({ preventScroll: true });
      if (!opts.silent) track("form_step", { step: n, type: type || "neuvedeno" });
      save();
    }
    function summary() {
      const lines = ["Poptávka z webu webtitan.cz", "", "Typ: " + (type || "neuvedeno")];
      const up = UP[type];
      if (up && radio(up[0])) lines.push(up[1] + " " + radio(up[0]));
      lines.push("Termín: " + (radio("termin") || "neuvedeno"));
      lines.push("Rozpočet: " + (radio("rozpocet") || "neuvedeno"));
      lines.push("Současný web: " + (val("qf-url") || "neuvedeno"));
      lines.push("Telefon: " + (val("qf-phone") || "neuvedeno"));
      lines.push("Raději zavolat: " + ($("#qf-call").checked ? "ano" : "ne"));
      lines.push("", "Zpráva:", val("qf-msg") || "(bez zprávy)");
      return lines.join("\n");
    }
    function validate() {
      const name = $("#qf-name"), email = $("#qf-email"), phone = $("#qf-phone");
      setErr(name, name.value.trim().length < 2 ? "Napište prosím své jméno." : "");
      setErr(email, emailOk(email.value) ? "" : "Zadejte prosím platný e-mail, ať vám můžu odpovědět.");
      const needPhone = $("#qf-call").checked && phone.value.replace(/\D/g, "").length < 9;
      setErr(phone, needPhone ? "Zadejte prosím telefon, ať vám můžu zavolat." : "");
      return [name, email, phone].find(i => i.getAttribute("aria-invalid") === "true") || null;
    }
    function showForm() {
      done.hidden = true;
      form.hidden = false;
      head.hidden = false;
    }
    function showDone(name) {
      $("#qf-done-t").textContent = "Díky, " + name.split(/\s+/)[0] + "! Poptávka dorazila.";
      form.hidden = true;
      head.hidden = true;
      done.hidden = false;
      const card = $("#contact-card");
      if (card.getBoundingClientRect().top < 0) scrollToEl(card);
      $("#qf-done-t").focus({ preventScroll: true });
    }

    tiles.forEach(b => b.addEventListener("click", () => { setType(b.dataset.type); go(2); }));
    $$("[data-goto]", form).forEach(b => b.addEventListener("click", () => go(Number(b.dataset.goto))));
    form.addEventListener("input", saveSoon);
    form.addEventListener("change", saveSoon);
    onLead(() => L().clearOnInput(["qf-name", "qf-email", "qf-phone"].map(id => document.getElementById(id))));

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (step === 1) {
        if (!type) { $("#e-typ").textContent = "Vyberte prosím jednu možnost."; return; }
        go(2);
        return;
      }
      if (step === 2) { go(3); return; }
      const bad = validate();
      if (bad) {
        status.className = "form-status err";
        status.textContent = "Zkontrolujte prosím zvýrazněná pole.";
        bad.focus();
        return;
      }
      const name = val("qf-name");
      const email = val("qf-email");
      const btn = $("#qf-submit");
      L().busy(btn, true, "Odesílám…");
      fail.hidden = true;
      status.className = "form-status";
      status.textContent = "Odesílám poptávku…";
      try {
        await L().sendLead("poptavka", form, { name, email, phone: val("qf-phone"), message: summary() });
        track("form_submit", { status: "ok", type: type || "neuvedeno" });
        forget();
        L().markSubmitted();
        window.wtConversion?.("lead");
        status.textContent = "";
        showDone(name);
      } catch (err) {
        track("form_submit", { status: "error", type: type || "neuvedeno" });
        L().setMailto($("#qf-mailto"), "Poptávka z webu – " + (type || "nezařazeno"), summary() + "\n\nJméno: " + name + "\nE-mail: " + email);
        fail.hidden = false;
        const issue = L().sendIssue(fail, err, { name: "qf-name", email: "qf-email", phone: "qf-phone", message: "qf-msg" });
        status.className = "form-status err";
        status.textContent = issue.field ? "Zkontrolujte prosím zvýrazněná pole – nebo poptávku pošlete e-mailem."
          : issue.rate ? "Zkuste to prosím za chvíli, nebo napište e-mailem."
          : "Poptávku můžete poslat e-mailem – vše je předvyplněné.";
      } finally {
        L().busy(btn, false, "Odeslat poptávku");
      }
    });

    $("#qf-reset").addEventListener("click", () => {
      form.reset();
      setType("");
      forget();
      resume.hidden = true;
      ["qf-name", "qf-email", "qf-phone"].forEach(id => setErr(document.getElementById(id), ""));
      go(1);
    });

    // restore a previously started inquiry
    let restored = false;
    (function restore() {
      const d = store.get(KEY);
      if (!d || !d.ts || Date.now() - d.ts > 30 * 864e5) return;
      const radios = d.radios || {};
      $$("input[type=radio]", form).forEach(r => { if (radios[r.name] === r.value) r.checked = true; });
      Object.keys(d.fields || {}).forEach(id => {
        const el = document.getElementById(id);
        if (el && typeof d.fields[id] === "string") el.value = d.fields[id];
      });
      $("#qf-call").checked = !!d.call;
      if (d.type) setType(d.type);
      const anyText = Object.values(d.fields || {}).some(v => v && String(v).trim());
      if (d.type || anyText) {
        const s = Math.min(Math.max(Number(d.step) || 1, 1), 3);
        go(d.type ? s : 1, { focus: false, silent: true });
        resume.hidden = false;
        restored = true;
      }
    })();

    return {
      get restored() { return restored; },
      get done() { return !done.hidden; },
      open(opts) {
        opts = opts || {};
        if (!done.hidden && (opts.type || opts.message)) { form.reset(); setType(""); showForm(); go(1, { focus: false, silent: true }); }
        if (opts.message) {
          const msg = $("#qf-msg");
          msg.value = opts.message + (msg.value.trim() ? "\n\n" + msg.value : "");
        }
        if (opts.type) {
          resume.hidden = true;
          setType(opts.type);
          go(2, { focus: false });
          $(".qf-title", steps[1]).focus({ preventScroll: true });
        } else if (!done.hidden) {
          $("#qf-done-t").focus({ preventScroll: true });
        } else {
          $(".qf-title", steps[step - 1]).focus({ preventScroll: true });
        }
      }
    };
  })();

  // ---------- open contact (call / form) from anywhere ----------
  function openContact(which, opts) {
    opts = opts || {};
    tabs.select(which, { silent: true });
    if (which === "call") {
      if (opts.day) booking.pickDay(opts.day);
      scrollToEl($("#contact-card"));
      booking.focusStart();
    } else {
      const type = opts.type;
      scrollToEl($("#contact-card"));
      qf.open({ type, message: opts.message });
      if (type) track("quickpick_select", { type, location: opts.loc || "page" });
    }
    window.wtArrive?.($("#contact-card")); // po dojezdu formulář krátce zvýrazní okraj (assets/motion.js)
  }
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-open]");
    if (!el) return;
    e.preventDefault();
    const dlg = $("#exit-dlg");
    if (dlg.open && el.closest("#exit-dlg")) dlg.close();
    openContact(el.dataset.open, { day: el.dataset.day, type: el.dataset.type, loc: el.dataset.cta });
  });

  // ---------- návrhy vzhledu: větší náhled v okně ----------
  // Odkaz vede na velký obrázek, takže bez skriptu (nebo s Ctrl/Cmd) se otevře normálně.
  (function () {
    const dlg = $("#zoom");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const img = $("#zoom-img");
    const cap = $("#zoom-cap");
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-zoom]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      img.src = a.href;
      img.alt = a.dataset.cap;
      cap.textContent = a.dataset.cap;
      dlg.showModal();
      track("design_zoom", { design: a.dataset.cap });
    });
    // klik vedle obrázku (na ztmavené pozadí) okno zavře
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  })();

  // ---------- ROI calculator ----------
  (function () {
    const people = $("#roi-people"), hours = $("#roi-hours"), share = $("#roi-share"), rate = $("#roi-rate");
    const WEEKS = 4.33;
    let used = false;
    const plural = (n, one, few, many) => {
      if (n !== Math.floor(n)) return few;
      if (n === 1) return one;
      if (n >= 2 && n <= 4) return few;
      return many;
    };
    const fmt = (n, d) => NUM[d ? 1 : 0].format(n);
    const out = {
      people: $("#roi-people-o"), hours: $("#roi-hours-o"), share: $("#roi-share-o"), month: $("#roi-month"),
      monthHours: $("#roi-hours-month"), year: $("#roi-year"), save: $("#roi-save"), pay: $("#roi-pay")
    };
    let last = {};
    function calc() {
      const p = Number(people.value) || 0;
      const h = Number(hours.value) || 0;
      const s = (Number(share.value) || 0) / 100;
      let r = Number(rate.value);
      if (!isFinite(r) || r < 0) r = 0;
      const monthHours = p * h * WEEKS;
      const month = monthHours * r;
      const saving = month * s;
      out.people.textContent = p + " " + plural(p, "člověk", "lidé", "lidí");
      out.hours.textContent = fmt(h, 1) + " h";
      out.share.textContent = Math.round(s * 100) + " %";
      out.month.textContent = kc(month);
      out.monthHours.textContent = fmt(monthHours, 0);
      out.year.textContent = kc(month * 12);
      out.save.textContent = kc(saving) + "/měs.";
      const pay = out.pay;
      if (saving <= 0) {
        pay.innerHTML = "Zadejte hodinové náklady – pak spočítám, za jak dlouho by se aplikace vrátila.";
      } else {
        const m = Number(pay.dataset.price) / saving;
        let txt;
        if (m < 1) txt = "<b>méně než měsíc</b>";
        else if (m > 36) txt = "<b>víc než 3 roky</b> – v&nbsp;tom případě vám upřímně řeknu, jestli se to vyplatí";
        else {
          const v = Math.round(m * 10) / 10;
          txt = "<b>" + fmt(v, 1) + "&nbsp;" + plural(v, "měsíc", "měsíce", "měsíců") + "</b>";
        }
        // cena aplikace z data/sluzby.ts (data-price / data-price-html na #roi-pay)
        pay.innerHTML = "Aplikace od " + pay.dataset.priceHtml + " by se při této úspoře vrátila zhruba za " + txt + ".";
      }
      last = { people: p, hours: h, share: Math.round(s * 100), rate: r, month: Math.round(month), saving: Math.round(saving) };
    }
    [people, hours, share, rate].forEach(i => i.addEventListener("input", () => {
      calc();
      if (!used) { used = true; track("calculator_use", { action: "input" }); }
    }));
    rate.addEventListener("blur", () => {
      const r = Number(rate.value);
      if (!isFinite(r) || r < 0 || rate.value === "") { rate.value = 350; calc(); }
    });
    $("#roi-cta").addEventListener("click", e => {
      e.preventDefault();
      track("calculator_use", Object.assign({ action: "cta" }, last));
      const msg = "Z kalkulačky na webu: " + last.people + " " + plural(last.people, "člověk", "lidé", "lidí") + " × " + fmt(last.hours, 1) + " h týdně × " + fmt(last.rate) + " Kč/h ≈ " + fmt(last.month) + " Kč měsíčně ruční práce (odhad úspory " + last.share + " % ≈ " + fmt(last.saving) + " Kč/měs.).";
      openContact("form", { type: "Aplikace na míru", message: msg, loc: "roi" });
    });
    calc();
  })();

  // ---------- posouzení / kontrola zdarma (sekce #kontrola a okno při odchodu) – odeslání řeší lead.js ----------
  onLead(() => $$(".lm-form").forEach(f => {
    const kind = f.dataset.kind;
    const src = f.dataset.source;
    L().leadMagnet(f, {
      kind,
      source: src === "exit" ? "exit" : "kontrola",
      origin: src === "exit" ? "vyskakovací okno" : "sekce na webu",
      cls: { fields: "lm-fields", done: "lm-done", fail: "lm-fail", mailto: "lm-mailto" },
      props: { source: src, kind },
      onDone() {
        const site = $(".lm-site", f);
        const url = $("[name=url]", f);
        if (site && url) site.textContent = url.value.trim();
        ui.updateBar();
      }
    });
  }));

  // ---------- okno při odchodu – kdy se ukáže, řeší lead.js (wtLead.exitIntent) ----------
  // Okno nabízí obě posouzení (volba „proces / web“ uvnitř); neukáže se, když je na obrazovce kontaktní sekce.
  onLead(() => {
    const dlg = $("#exit-dlg");
    let contactIn = false;
    new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; }, { threshold: 0 }).observe($("#kontakt"));
    L().exitIntent(dlg, {
      paused: () => contactIn,
      onShow(trigger, desktop) {
        if (desktop) $('[role="tabpanel"]:not([hidden]) :is(textarea, input:not([type="hidden"], [tabindex="-1"]))', dlg)?.focus();
        ui.dlgOpen = true;
        ui.updateBar();
        track("exit_intent_shown", { trigger });
      },
      onClose() { ui.dlgOpen = false; ui.updateBar(); }
    });
  });
})();
