# webtitan.cz

Web Jana Šporka (WebTitan) – webové a mobilní aplikace, weby a e-shopy na míru.

Lehký statický web skládaný v [Astru](https://astro.build) (`web/`) a několik malých PHP endpointů. Výstup je čisté HTML
jako dřív – žádný framework ani JavaScript navíc v prohlížeči, CSS i skripty stránek zůstávají vložené přímo ve stránce.
Astro slouží jen k tomu, aby se společné části (menu, patička, formulář, reference, služby, ceny, otázky) měnily
na jednom místě. Běží na hostingu v panelu (panel.webtitan.cz, nginx + PHP 8.5) na serveru `62.240.171.218` (SSH na portu 8794).

## Struktura

`web/` je projekt Astro; `npm run build` z něj vyrobí `web/dist/`, který se na server kopíruje do
`/var/www/webtitan/public_html`. Adresy stránek jsou stejné jako dřív (`/tvorba-webu/`, `/clanky/…/`,
`/ochrana-osobnich-udaju.html`, `/404.html`).

**Kde co upravit:**

| Co | Kde |
|---|---|
| Ceny, názvy, popisy a ikony služeb – cena (`od`) se odtud propíše všude: stránky služeb, úvodní stránka, kalkulačka, časté otázky, články, 404, JSON-LD, patička, karty „Další služby“ a „Mohlo by vás zajímat“ (v textech `castka("web")`, v řetězcích `castkaText("web")`) | `web/src/data/sluzby.ts` |
| Reference (velké karty Zadání / Řešení / Přínos a malé náhledy) | `web/src/data/reference.ts`; na stránce `<RefCase id="…" />`, `<RefThumb id="…" />` |
| Archiv starších projektů (web dnes vypadá jinak nebo už neběží): stránka `/archiv/` se snímkem z doby předání, bez odkazu na dnešní web, `noindex` a mimo sitemap; odkazy „Starší projekty v archivu“ pod referencemi | `archiv: { stav, text }` u reference v `web/src/data/reference.ts` (RefCase a RefThumb archivovanou odmítnou, build spadne); stránka `web/src/pages/archiv/index.astro` |
| Ukázky: klikací dema (hlavní stránka: penzion demo v úvodu, ostatní v přehlídce hned pod ním, sekce `#ukazky`; přehlídka v úvodu Vývoje aplikací, kotva `#ukazky`; na Správě IT jen demo správy IT, kotva `#ukazka`; na Tvorbě webu hotové weby a na Tvorbě e-shopu e-shop a konfigurátor) a návrhy vzhledu (sekce „Návrhy vzhledu“, zvětšení v okně). Demo, které ještě neběží, má `online: false` a nikde se neukáže. Snímky jsou v `web/public/assets/ukazky/` (dema 1600 a 800 px, návrhy 1600 a 640 px; postup v hlavičce `ukazky.ts`) | `web/src/data/ukazky.ts` (`zare` = barevná tečka u oboru v seznamu přehlídky), weby a e-shopy `web/src/data/weby.ts` (snímek živého webu 1440×900 při 2×; jen weby, které pořád vypadají jako můj návrh – postup v hlavičce); přehlídka `web/src/components/Reel.astro` (styl `.reel` v `base.css`, přepínání `web/src/scripts/reel.js`, vkládá ho komponenta), návrhy přímo v `index.astro` (styl `.nv`, `.zoom` v `home.css`) |
| Časté otázky (jedna sada pro celý web; na stránce i v JSON-LD) | `web/src/data/otazky.ts`; stránka si je vybírá `otazky([...])` |
| Články: kategorie, nadpis, popis, datum, doba čtení, související, výzva na konci (`cta`), okno při odchodu (`nabidka`) | `web/src/data/clanky.ts`; text článku v `web/src/pages/clanky/<slug>/index.astro` |
| Aktuality: krátké zápisy „co jsem kde udělal“ (údržba, modernizace, nové funkce) – datum, projekt, druh práce, nadpis, perex, čísla výsledku, odkaz na web nebo demo, služba pro výzvu. Rozcestník `/aktuality/`, tři nejnovější na úvodní stránce (`#aktuality`), odkaz v menu a patičce, sitemapa | `web/src/data/aktuality.ts` (nahoru, nejnovější první – build hlídá pořadí); text zápisu v `web/src/pages/aktuality/<slug>/index.astro` uvnitř `<Aktualita slug="…">`; šablona `web/src/layouts/Aktualita.astro`, karta `web/src/components/AktualitaCard.astro` (styl `.news` v `base.css`) |
| Úvod hlavní stránky: projekty, které se v úvodu samy střídají (pořadí, popis, odkaz, obrázek, pozadí, číslo na kartičce) | `web/src/data/uvod.ts`; přepínání `web/src/scripts/hero.js` (vkládá ho `index.astro`), styl `.hs` v `home.css` |
| Telefon, e-mail, odkazy, IČO (v `.astro` stránkách vždy přes konstanty, ne napevno), štítek volné kapacity (`VOLNA_KAPACITA`) | `web/src/data/site.ts` |
| Údaje o mně a firmě pro vyhledávače (Person, ProfessionalService); kontakty bere ze `site.ts` | `web/src/data/schema.ts` |
| Hlavička stránky (SEO, sdílení, ikony, písma, skripty) | `web/src/layouts/Base.astro` |
| Menu, patička, kontaktní sekce podstránek, mobilní lišta (`variant="home"` na úvodní stránce), okno při odchodu na podstránkách | `web/src/components/Nav.astro`, `Footer.astro`, `LeadSection.astro`, `MobileBar.astro`, `ExitDialog.astro` |
| Opakující se kousky stránek: dvojice tlačítek hovor / poptávka, drobečková navigace, shrnutí a řádek s kontakty v úvodu služby, otázky, karta „+ N dalších“ (počet ze seznamu jmen), části formulářů (pole proti spamu, souhlas, „Odeslání se nepovedlo“) | `web/src/components/CtaPair.astro`, `Crumbs.astro`, `ServiceSum.astro`, `HeroMicro.astro`, `FaqItems.astro`, `OthersCard.astro`, `Honeypot.astro`, `Consent.astro`, `FormFail.astro` |
| Obsah stránek | `web/src/pages/` (`index.astro` = úvodní stránka, `<služba>/index.astro`, `clanky/`) |
| Styly (vkládají se do stránky, při buildu bez komentářů a mezer – `src/lib/minify.ts`) | `web/src/styles/` – `base.css` společný základ všech stránek (vzhled „Sklo“), `home.css` úvodní stránka po Reference, `home-2.css` od Aktualit po kontakt a okno při odchodu, `sub.css` podstránky a články, `article.css` doplněk článků, `simple.css` ochrana údajů a 404 |
| Hlavní skript úvodní stránky (rezervace, poptávka, kalkulačka; vkládá se zmenšený) | `web/src/scripts/home.js` – společné funkce formulářů bere z `lead.js` (`window.wtLead`), záložky ze skriptu přehlídky (`window.wtTabs`) |
| Soubory, které se jen kopírují (obrázky, `lead.js`, `consent.js`, `analytics.js`, `motion.*`, písma, PHP, robots) | `web/public/` – v `<head>` je odkazuje `asset("/assets/…")` s otiskem obsahu (`?v=…`), takže se po změně souboru prohlížečům stáhne nová verze sama |

| Soubor | Co dělá |
|---|---|
| `web/public/assets/lead.js`, `lead.css` | na všech stránkách kromě ochrany údajů a 404: odkud návštěvník přišel (`window.wtSrc()`), měření kliknutí na výzvy (`data-cta`) a společné funkce formulářů `window.wtLead` (odeslání na `contact.php`, chyby polí, záložní e-mail, okno při odchodu – pravidla a spouštěče, formulář posouzení / kontroly zdarma). Na podstránkách a v článcích navíc formulář „Zavolejte mi / Napsat poptávku“ (`#poptat`) a obsluha okna při odchodu (`dialog.wtx` vykreslí `Sub` podle `offer`) |
| `web/public/api/contact.php` | formuláře (poptávka, 15min hovor, zavolání, bezplatná kontrola) → uloží do `data/leads.sqlite`, pošle mi e-mail, zákazníkovi krátké potvrzení (přes Gmail SMTP) a s `CRM_TOKEN` i do CRM |
| `web/public/api/_mail.php` | sdílená knihovna: databáze poptávek, e-mail s poptávkou, potvrzení zákazníkovi (zvenku vrací 404) |
| `web/public/api/health.php` | pro hlídání dostupnosti: `OK` / `FAIL …`; zároveň znovu zkouší doručit poptávky, které napoprvé neodešly |
| `web/public/api/inbound.php` | **nepoužívá se** (Resend už nepoužíváme, poštu přijímá Google): bývalý webhook Resend Receiving – ke smazání z gitu i ze serveru |
| `web/public/robots.txt`, `favicon.ico` | pro vyhledávače a prohlížeče |
| `web/src/pages/sitemap.xml.ts` | `sitemap.xml` se skládá při buildu ze všech stránek v `src/pages` (bez 404); `lastmod` jen u článků z `clanky.ts` a aktualit z `aktuality.ts` (rozcestník aktualit má datum nejnovějšího zápisu). Build zároveň spadne, když článek nebo aktualita nemá stránku |
| `web/public/seznam-wmt-….txt` | ověření webu v Seznam Webmaster – nemazat, jinak ověření propadne |
| `web/public/index.php` | router pro nginx: `/` → `index.html`, neexistující adresy → `404.html` se stavem 404 |

Návrhy designů 1–14 a jejich lajkování byly z webu odstraněny – zůstávají v historii gitu (před commitem s úklidem).
Původní ručně psané HTML (před Astrem) je v historii gitu ve složce `site/`.

### Práce na webu

Potřebuje Node 22.23+ (`web/.nvmrc`: 24). Když je výchozí Node starší, ve složce `web/` nejdřív `nvm use` – přepne
na verzi z `.nvmrc` jen v tom terminálu.

```bash
cd web
npm install
npm run dev       # náhled se změnami naživo: http://localhost:4321
npm run check     # kontrola typů v .astro a .ts (běží i před nasazením)
npm run build     # sestaví web/dist/
npm run preview   # náhled sestaveného webu
```

PHP endpointy v náhledu Astra neběží (formuláře pak nabídnou odeslání e-mailem). S PHP nad sestaveným webem:
`env WT_DATA_DIR=/tmp/wtdata php -S 127.0.0.1:8000 -t web/dist` – `WT_DATA_DIR` přesměruje databázi a `contact.env`
mimo `/var/www` (na serveru se nenastavuje). Bez `SMTP_USER` a `SMTP_PASS` v `contact.env` se nic neodešle, poptávka se jen uloží.

**Nový článek:** přidat záznam do `web/src/data/clanky.ts` (nahoru, nejnovější první) a stránku
`web/src/pages/clanky/<slug>/index.astro` s textem uvnitř `<Article slug="…">…</Article>` – karta v rozcestníku,
JSON-LD, „Mohlo by vás zajímat“ i sitemapa se doplní samy. Po větší úpravě textu článku doplnit do `clanky.ts`
`upraveno: "RRRR-MM-DD"` (propíše se do `dateModified` a `lastmod` v sitemapě).

**Nová aktualita:** přidat záznam nahoru do `web/src/data/aktuality.ts` a stránku
`web/src/pages/aktuality/<slug>/index.astro` s textem uvnitř `<Aktualita slug="…">…</Aktualita>` (nadpisy `h2`,
seznamy `ul.list` / `ol.list`, tabulka v `div.tbl-wrap`, rámeček `div.callout`). Karta v rozcestníku, pás na úvodní
stránce, „Další zápisy“, JSON-LD i sitemapa se doplní samy. Popis pro vyhledávače je perex; když má perex přes 160
znaků, build skončí chybou a zápis potřebuje kratší `popis`. Školy a úřady jmenovat jen se souhlasem a nepsat,
co bylo u klienta dřív špatně nastavené (návod pro útočníka).
Zápis se sám ukáže i v sekci **Z praxe** na stránce své služby (`sluzba`, další služby v `tez`; nejvýš tři
nejnovější, `web/src/components/Praxe.astro`). Služba bez zápisu sekci nemá (dnes e-shop a mobilní aplikace).
Když je ze zakázky i velká karta reference, `karta.aktualita` v `reference.ts` pod ni přidá odkaz „Celý zápis
s čísly“ (překlep ve slugu zastaví build) – čísla v kartě se berou jen ze zápisu.

**Termíny** (web obvykle 1–2 týdny, aplikace typicky 3–6 týdnů) jsou v `termin` v `web/src/data/sluzby.ts` vedle
ceny a odtud jdou do úvodu, karet služeb, shrnutí a postupu na stránce služby, častých otázek a článků (v textech
`termin("web")`). E-shop a mobilní aplikace pevný termín nemají – u nich „Přesný termín dostanete spolu s cenou“.

### Poptávky z podstránek a odkud přišly

- Podstránky služeb a články mají vlastní formulář (`#poptat`): **Zavolejte mi** (jméno + telefon, zdroj `zavolat`, e-mail nepovinný) nebo **Napsat poptávku** (jméno, e-mail, text, zdroj `poptavka`). Všechna tlačítka na stránce na něj skáčou, na hlavní stránku se odtud nikdo posílat nemusí.
- `lead.js` si po dobu návštěvy (sessionStorage `wt7-src`) pamatuje, odkud návštěvník přišel: `utm_*`, reklamní kliknutí (`gclid` → Google Ads, `sznclid` → Sklik, `msclkid`, `fbclid`), doménu odkazu, první stránku a počet prošlých stránek. Formulář to posílá jako `src`; `_mail.php` z toho udělá srozumitelný kanál (`Sklik`, `Google (vyhledávání)`, `Odkaz z …`, `Přímo (bez odkazu)`…). Kanál je v e-mailu s poptávkou (řádek „Odkud“) a v CRM (pole `channel` + podrobnosti `attribution`).
- Odkazy, které chci v CRM rozlišit, označit: profil na Googlu `https://webtitan.cz/?utm_source=gbp&utm_medium=organic` (→ „Google profil firmy“), Firmy.cz `?utm_source=firmy.cz`, leták / QR kód `?utm_source=letak&utm_medium=qr` (→ „Kampaň: letak / qr“). Sklik a Google Ads se poznají samy podle automatického značkování.

### Měření konverzí a souhlas s cookies (`assets/consent.js`)

- Nahoře v souboru je `CONFIG`: `semId` (Sklik → Nástroje → Měřicí kód Seznamu), `gadsId` (`AW-…`) a štítky
  konverzí `gadsLead` / `gadsCheck` (`AW-…/…`), odhadované hodnoty poptávek v Kč. **Dokud jsou ID prázdná, soubor nedělá
  nic** – žádná lišta, nic se nenačítá.
- S vyplněným ID se ukáže lišta „Povolit / Jen nezbytné“ (stejně výrazná tlačítka): malý pruh vlevo dole s jednou
  větou a odkazem na podrobnosti v ochraně údajů, aby nezakrýval úvod (na mobilu přes šířku, tlačítka pod textem). Měřicí kód Seznamu (`sul.js`) ani
  Google tag se **bez souhlasu nenačtou vůbec**. Volba platí rok, v patičce přibude „Nastavení cookies“.
- Formuláře po úspěšném odeslání volají `window.wtConversion("lead" | "check")` → Sklik `SEM('track', 'Lead', {currency: 'CZK', value})`
  a Google Ads `conversion`. Posílá se jen to, že poptávka vznikla, nikdy obsah ani kontakt.
- Soubory se v prohlížeči drží 30 dní; po změně `consent.js` se jeho `?v=` (otisk obsahu) změní při buildu sám.

### Úvod stránek

- Vzhled „Sklo“ (prosinec 2026, návrh `materialy/navrhy-designu/design-15-sklo.html`; inspirace SVJ Patro, Lyžák,
  Penzion, Markop Okna, LK Concept a Fitness URAL): barvy WebTitan (papír `--bg`, písek `--sand`, zelená `--navy`,
  tmavá `--deep`, jedna oranžová), tmavé scény s fotkou a sklem (`.glass` – rozmazání a světlá hrana přechodem),
  světlé sekce střídají papír a písek (`.sec.alt`) a dělí je tenké linky, nadpisy Manrope 500 s těsným prostrkáním,
  popisky verzálkami s čárkou (`.kicker`). Hlavička jsou tři plovoucí skleněné pilulky (značka, menu, telefon
  s tlačítkem; pod 1180 px menu za tlačítkem, skript v `Nav.astro`), patička tmavá. Tokeny, sklo, tlačítka, hlavička,
  patička a mobilní lišta jsou v `base.css` pro všechny stránky včetně ochrany údajů a 404. Kulatá značka v hlavičce
  a patičce je `assets/logo-mark-96.webp` (z `materialy/branding/webtitan-ikona-720-svetla.png`), portrét v sekci
  O mně `assets/jan-portret-1080.webp` a `-640.webp` (výřez 4:5 z `materialy/fotky/jan-sporek-na-sirku-2100x1400.jpg`).
- Všechny stránky kromě ochrany údajů a 404 začínají tmavou scénou (`:is(.hero, .sp-hero, .scene)` v `base.css`:
  světlé barvy `--ink`, oranžová `--hot`, `--edge` = barva hrany; odsazení od okraje je `--gutter`). Nadpis smí mít
  jedno barevné slovo (`<em>`, barva `--hot`) a hlavní tlačítko (`.btn-grad`) je oranžový přechod s jemnou září –
  obojí schválené s návrhem „Sklo“.
- Hlavní stránka: poslední projekty, které se samy střídají (`data/uvod.ts`, `scripts/hero.js`). Úvod je přesně jedna
  obrazovka (`min(100svh, 1200px)`; na telefonu se protáhne, aby ze snímku zůstalo aspoň 280 px). Od 961 px je
  rozdělený: vlevo jméno s fotkou, nadpis s barevným slovem, nabídka s tlačítky „Domluvit 15min hovor“ a „Proklikat
  živá dema“ a dole tři skleněné dlaždice s čísly (`.hero-facts`: 20+, 23, 24 h); vpravo skleněné okno se snímkem
  projektu (`.hs-win`, šipky předchozí / další `.hs-arr` jen s JavaScriptem, popis s odkazem) a pod ním skleněná
  kapsle s tlačítkem zastavit a záložkami s průběhem (`.hs-ctrl`). Pod 961 px je všechno pod sebou (dlaždice až pod
  kapslí, aby byl snímek vidět na první obrazovce). Pozadí úvodu (`.hs-bg`) je fotka, nebo tmavá plocha jemně tónovaná barvou snímku (`ton`), a mění se s ním.
  První snímek je penzion demo a musí zůstat první – jeho obrázky se přednačítají. Snímky dalších projektů
  v `web/public/assets/ukazky/` (jako přehlídka dem; `web-markop-okna` = markopokna.cz 1440×900 při 2×).
  Obrázky v `web/public/assets/uvod/`: `penzion-2400/1600/1200.webp` (demo 1440×900 při 2× s `?theme=dark`, bez lišty
  „Chci takový systém“), `penzion-mobil-1170/780.webp` (mobil 390×844 při 3×, horních 1560 px), `chata-1920.webp`
  (pozadí na počítači je ztmavené a většinou pod snímkem, proto stačí `cwebp -q 50 -m 6 -resize 1920 0`, stejně `svah-1920`)
  a `chata-mobil-900.webp` (fotka z `projekty/penzion-demo/frontend/public/wall/`, Ezra Jeffrey-Comeau, licence Unsplash),
  `svah-1920.webp` a `svah-mobil-900.webp` (výřez na výšku; fotka sjezdovky z `projekty/lyzak-demo/backend/public/foto/`,
  Kelsey Booth, licence Unsplash).
  Pod úvodem tmavá sekce `.scene#ukazky` s přehlídkou ostatních dem.
- Služby: úvod vlevo, skleněné shrnutí vpravo (`ServiceSum.astro`), Vývoj aplikací a Správa IT pod tím přehlídku;
  články: jen záhlaví, text na světlé kartě pod ním (`Article.astro`).
- Slova se spojovníkem v nadpisech se nelámou: `<span class="nw">` (u článků sám `bezZlomu()` z `lib/text.ts`).

### Animace

- Jen `opacity` / `transform` (bez přepočtu rozvržení), s `prefers-reduced-motion: reduce` se nic nehýbe a nic není schované.
- Úvod (hlavní stránka text vlevo, popisy `.hs-caps`, kapsle `.hs-ctrl` a dlaždice `.hero-facts` – okno se snímky stojí, podstránky `.sp-hero` – úvod, shrnutí, přehlídka) je vidět od prvního vykreslení a jen se
  jemně usadí – nikdy ho neschovávat průhledností (zdrželo by to LCP). Přepnutí dema v přehlídce snímek jen prolne
  (Web Animations v `reel.js`). Snímek penzionu v úvodu hlavní stránky se načítá hned (`fetchpriority=high`, preload
  zvlášť pro počítač a telefon v `index.astro`).
- Střídání projektů v úvodu (`hero.js`, Web Animations): nový snímek se odkryje „oponou“ zprava (vnější vrstva jede
  doleva, vnitřní opačně, takže obrázek stojí a jen se usadí), starý pod ním odjede a ztmavne, pozadí se prolne, slova
  titulku se vysunou zespodu. Snímek je vidět 7 s, průběh ukazuje lišta. Zastaví se pod myší, při fokusu z klávesnice,
  mimo obrazovku a na skryté kartě, natrvalo tlačítkem; ovládání podle APG carousel (záložky, šipky, Home/End,
  `aria-live` vypnuté jen při samočinném přepínání), k tomu šipky po stranách snímku a na dotykové obrazovce tažení
  prstem do strany (svislé posouvání stránky zůstává). S `prefers-reduced-motion` se nic samo nepřepíná, tlačítko
  zastavit není a přepnutí je okamžité. Obrázky dalších snímků jsou skryté (`hidden`) a stahují se postupně: s předstihem
  vždy jen snímek, který přijde na řadu (po načtení stránky a po každém přepnutí), jiný při najetí na lištu nebo šipku.
  Rám se snímky při načtení nedosedá (jen text): první snímek se musí vykreslit celý na obrazovce, jinak prohlížeč
  započítá další snímek jako větší obsah a LCP naskočí až po prvním přepnutí.
- Mikrointerakce (stisk tlačítek, přejíždějící přepínače, zvýraznění formuláře po kliknutí) jsou ve sdílené vrstvě
  `assets/motion.css` a `motion.js` na všech stránkách.
- Objevení při posouvání: hlavní stránka třída `.rv` (skrývá se jen s `html.js`), podstránky a články ji `lead.js`
  dává jen kartám pod prvním zobrazením; text článků se nehýbe. Sourozenci postupně (`--d`, nejvýš 280 ms).
- Otázky se rozbalují plynule (`::details-content`, kde to prohlížeč umí),
  fajfka po odeslání se dokreslí, mezi stránkami krátké prolnutí (`@view-transition` v `motion.css`, hlavička zůstává na místě).
- Lišta s tlačítkem na mobilu na podstránkách vyjede až pod úvodem (`.mbar.on`).

### Telefon a písma

- Telefon 723 793 510 je v hlavičce (pod 760 px jen ikona), v úvodu stránek, v liště na mobilu, u formuláře,
  v patičce, v JSON-LD (`telephone`) a v podpisu potvrzovacího e-mailu. Kliknutí se měří jako `cta_click` s `*_tel`.
- Nadpisy i text jsou v Manrope (`--display` a `--sans`), široký Unbounded zůstal jen pro logo WebTitan (`--brand-font`).
  Hlavní stránka proto přednačítá Manrope včetně češtiny a z Unbounded jen základní latinku.
- Písma v `assets/fonts` jsou zmenšená jen na znaky češtiny a slovenštiny (Unbounded 71 → 40 kB, Manrope 34 → 22 kB);
  `unicode-range` v `fonts.css` i ve vložených `@font-face` (hlavní stránka, 404, zásady) odpovídá obsahu souborů.
  Náhradní písma `Unbounded Fallback` / `Manrope Fallback` (Arial zvětšený na stejnou šířku) brání poskakování stránky.

## Data a konfigurace na serveru

Mimo web i git, ve složce `/var/www/webtitan/data` (vlastník `webtitan`, práva 700). Nasazení ji nikdy nepřepisuje.

- `leads.sqlite` – všechny poptávky z formulářů (záloha k e-mailům)
- `inbound.sqlite` – přijaté e-maily na `@webtitan.cz` (z doby Resendu, už se nepoužívá)
- `contact.env` – konfigurace e-mailu (vlastník `webtitan`, práva 600):

```
SMTP_USER=jan@webtitan.cz      # účet Google Workspace, za který web posílá
SMTP_PASS=xxxx xxxx xxxx xxxx  # heslo aplikace (myaccount.google.com/apppasswords), ne heslo k účtu
MAIL_TO=jan@webtitan.cz        # kam chodí poptávky (jedna adresa)
MAIL_FROM=Web WebTitan <admin@webtitan.cz>               # odesílatel upozornění na poptávku
CONFIRM_FROM=Jan Šporek – WebTitan <jan@webtitan.cz>     # odesílatel potvrzení zákazníkovi
# volitelně:
CONFIRM=0                                                # vypne potvrzení zákazníkovi
CRM_TOKEN=dcrm_…   # token pro zápis z crm.webtitan.cz (Můj účet → API tokeny) → poptávky jdou i do CRM (Poptávky)
CRM_URL=https://crm.webtitan.cz/api/v1/leads             # výchozí hodnota
SMTP_HOST=smtp.gmail.com                                 # výchozí hodnota (implicitní TLS)
SMTP_PORT=465                                            # výchozí hodnota
```

Gmail pošle zprávu jen za přihlášený účet nebo za alias přidaný v Gmailu v Nastavení → Účty → „Odesílat poštu
jako“. Když tam `admin@webtitan.cz` není, Gmail odesílatele přepíše na `jan@webtitan.cz` (e-mail přesto dorazí).

## E-mail

- **Příjem** od 18. 11. 2026 přes Google Workspace: schránka `jan@webtitan.cz`, aliasy `kontakt@`, `admin@` a další.
  MX `webtitan.cz → 1 smtp.google.com`, SPF `v=spf1 include:_spf.google.com ~all`.
- **Odesílání** z webu od 20. 11. 2026 přes Gmail: `_mail.php` se přihlásí k `smtp.gmail.com:465` jako `SMTP_USER`
  heslem aplikace. Resend se už nepoužívá – jeho DNS záznamy ve WEDOS (DKIM `resend._domainkey`, SPF/MX pro `send`)
  jdou smazat a `inbound.php` taky.
- Server sám poštu neposílá ani nepřijímá (port 25 je blokovaný), jen se jako klient přihlašuje ke Gmailu (port 465).
- Potvrzení zákazníkovi záměrně neopakuje nic z formuláře (ani jméno, ani zprávu) a jedna adresa dostane nejvýš 2 za den,
  aby formulář nešel zneužít k posílání vlastního textu na cizí adresy. Odpověď na potvrzení jde na jan@ rovnou do schránky.

## Hlídání (UptimeRobot)

`https://webtitan.cz/api/health.php` vrací `OK` (200), nebo `FAIL …` (503):

- `config` – chybí přihlášení ke Gmailu (`SMTP_USER`, `SMTP_PASS`) nebo adresát `MAIL_TO` v `contact.env`
- `leads:N` – N poptávek za poslední 3 dny se nepodařilo doručit (zkouší se znovu při každém volání: první hodinu
  po 4 min, pak po hodině; poptávku, kterou zákazník mezitím odeslal znovu úspěšně, už neposílá)
- `crm:N` – N poptávek se nepodařilo poslat do CRM (zkouší se znovu při každém volání; stejné `externalId`
  `webtitan.cz:<id>` zajistí, že v CRM nevznikne duplicita)
- `inbound:N` – N příchozích e-mailů se ani po 30 min nepodařilo přeposlat
- `db` – databázi nejde otevřít

Opakované odesílání smí trvat nejvýš 20 s (UptimeRobot čeká 30 s); co se nestihne, zkusí další kontrola.

Monitor typu Keyword (hledá `OK`) každých 5 min na tuto adresu + druhý na `https://webtitan.cz/` → upozornění e-mailem
nebo do aplikace v telefonu, když web spadne nebo se poptávka zasekne.

## Nasazení

Po pushi do `main`, který mění `web/`, `scripts/deploy.sh` nebo workflow, se web nasadí automaticky přes GitHub Actions
(`.github/workflows/deploy.yml`) ve dvou úlohách: `build` sestaví web (`npm ci && npm run build` ve `web/`; když
build selže, nenasadí se nic) a předá `web/dist/` jako artefakt; `deploy` ho zkopíruje na server, nastaví vlastníka
a práva a ověří, že stránky i endpointy odpovídají. SSH klíč dostane jen úloha `deploy`, která npm nespouští – kód
z balíčků npm se ke klíči nedostane. Ručně jde workflow spustit v záložce Actions („Run workflow“).

Kontrola `api/health.php` po nasazení selže jen na `config` nebo `db`; nedoručené poptávky (`leads`, `crm`,
`inbound`) jen vypíše jako POZOR – s nasazením nesouvisí.

Běžně se nic ručně nenasazuje: commit a push do `main` stačí. Ruční nasazení z počítače je pro případ, že GitHub
Actions nejede:

```bash
env DEPLOY_HOST=62.240.171.218 DEPLOY_PORT=8794 DEPLOY_USER=wtdeploy bash scripts/deploy.sh
```

Skript nasadí jen commitnutý stav. Když jsou ve `web/` nebo `scripts/` necommitnuté změny, nebo je na GitHubu novější
`main` (nasazení by web vrátilo zpátky), skončí dřív, než cokoli nahraje. Web pak sám sestaví (`npm ci`, `check`,
`build`) s Node podle `web/.nvmrc` – když je výchozí Node v počítači jiný, vezme verzi z nvm (výchozí nemění).
`SKIP_BUILD=1` sestavení přeskočí.

Nasazení kopíruje bez mazání: soubor smazaný z webu je potřeba odstranit i na serveru ručně.

GitHub secrets, které nasazení používá: `SERVER_HOST`, `SERVER_USERNAME`, `SERVER_PORT`, `SSH_PRIVATE_KEY`.
Na serveru se přihlašuje účet `wtdeploy` (jen klíčem); přes sudo smí spustit jediný program
`/usr/local/sbin/webtitan-deploy-install`, který nahraný web nainstaluje do webrootu.

## Starý web

Původní Next.js web (s adminem, MongoDB a Dockerem) je v historii gitu – poslední verze v commitu `f3b2ef5`.
