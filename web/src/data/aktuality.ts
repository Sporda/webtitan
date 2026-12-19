// Aktuality: krátké zápisy „co jsem kde udělal“ – údržba webů, modernizace, nové funkce, spuštění.
// Rozcestník /aktuality/, stránka zápisu (src/pages/aktuality/<slug>/index.astro, text uvnitř <Aktualita slug="…">),
// pás „Aktuality“ na úvodní stránce (tři nejnovější) a sitemapa se skládají odsud.
// Pořadí = nejnovější nahoře. Texty jsou HTML (&nbsp;).
// Školy a jiné instituce bez jejich souhlasu nejmenovat a nepsat, co bylo před mým zásahem špatně nastavené
// (to je informace pro útočníka) – jen co je teď zavedené.
import type { SluzbaId } from "./sluzby";
import { plain } from "../lib/text";

export interface Aktualita {
  slug: string;
  /** Datum zápisu (RRRR-MM-DD). */
  datum: string;
  /** Pro koho / na čem (štítek na kartě a nad nadpisem). */
  projekt: string;
  /** Druh práce: Údržba, Modernizace, Nová funkce, Spuštění, Správa IT. */
  druh: string;
  /** Nadpis (h1, karta, headline). */
  titulek: string;
  /** Krátký název do drobečkové navigace. */
  nazev: string;
  /** Perex: karta a úvod zápisu (a popis pro vyhledávače, když chybí `popis`). */
  perex: string;
  /** Popis pro vyhledávače (meta description), nejvýš 160 znaků – delší Google ořízne. Bez něj se vezme perex. */
  popis?: string;
  /** Výsledek v číslech nahoře v zápisu (2–3 položky). */
  cisla: { hodnota: string; popis: string }[];
  /** Odkaz na výsledek: web klienta nebo klikací demo. */
  odkaz?: { url: string; text: string };
  /** Služba, ke které zápis patří: výzva pod textem a kontaktní sekce. Zápis se ukáže i v sekci „Z praxe“ na její stránce. */
  sluzba: SluzbaId;
  /** Další služby, na jejichž stránce se zápis ukáže v sekci „Z praxe“ (components/Praxe.astro). */
  tez?: SluzbaId[];
}

export const AKTUALITY: Aktualita[] = [
  {
    slug: "sprava-it-skoly-vzdalena-plocha",
    datum: "2026-12-17",
    projekt: "Správa IT školy",
    druh: "Nová funkce",
    titulek: "Správa IT školy: vzdálená plocha z&nbsp;prohlížeče a&nbsp;požadavky přímo od učitelů",
    nazev: "Vzdálená plocha ve Správě IT",
    perex: "Do systému, ve kterém spravuji IT jedné základní školy, přibyla vzdálená plocha. Na počítač ve škole se teď připojíte z&nbsp;prohlížeče, bez AnyDesku. A&nbsp;požadavky typu „nejde projektor“ zakládají učitelé a&nbsp;vedení sami.",
    popis: "Do Správy IT jedné základní školy přibyla vzdálená plocha z prohlížeče bez AnyDesku a učitelé teď zakládají požadavky sami.",
    cisla: [
      { hodnota: "0", popis: "programů k&nbsp;instalaci – stačí prohlížeč" },
      { hodnota: "60&nbsp;s", popis: "platí jednorázový lístek k&nbsp;připojení" },
      { hodnota: "5", popis: "rolí: správce, vedení, učitel, žákovské účty, vzdálený přístup" },
    ],
    odkaz: { url: "https://itsprava-demo.webtitan.cz/", text: "Vyzkoušet demo" },
    sluzba: "app",
    tez: ["it"],
  },
  {
    slug: "fitness-ural-nova-sablona",
    datum: "2026-12-17",
    projekt: "Fitness URAL",
    druh: "Modernizace",
    titulek: "Fitness URAL: web bez Avady, vzhled zůstal stejný",
    nazev: "Fitness URAL bez Avady",
    perex: "Web sokolovského fitness centra běžel na šabloně Avada, kterou už nešlo bezpečně aktualizovat. Obsah jsem převedl do bloků WordPressu a&nbsp;vzhled postavil znovu ve vlastní šabloně – návštěvník rozdíl nepozná, majitel ano.",
    popis: "Web sokolovského fitness centra přešel ze šablony Avada na vlastní šablonu: vzhled zůstal stejný a jde zase bezpečně aktualizovat.",
    cisla: [
      { hodnota: "91", popis: "stránek a&nbsp;příspěvků převedených do bloků WordPressu" },
      { hodnota: "108", popis: "adres zkontrolovaných po přepnutí" },
      { hodnota: "1&nbsp;min", popis: "byl web mimo provoz – jen při nahrání databáze" },
    ],
    odkaz: { url: "https://www.fitnessural.cz/", text: "Otevřít web" },
    sluzba: "web",
  },
  {
    slug: "udrzba-webu-prosinec-2026",
    datum: "2026-12-16",
    projekt: "4 weby na WordPressu",
    druh: "Údržba",
    titulek: "Prosincová údržba čtyř webů: zálohy, WordPress 7.2 a&nbsp;kontrola každé stránky",
    nazev: "Údržba webů – prosinec 2026",
    perex: "Markop Okna, Fitness URAL, Penzion Ve Skále a&nbsp;Sokolov Ubytování mají domluvenou pravidelnou údržbu. V&nbsp;prosinci to znamenalo zálohu, přechod na WordPress 7.2, aktualizace pluginů a&nbsp;kontrolu, že se na webu nic nezměnilo.",
    popis: "Prosincová údržba čtyř webů na WordPressu: zálohy, přechod na WordPress 7.2, aktualizace pluginů a kontrola každé stránky.",
    cisla: [
      { hodnota: "4", popis: "weby zálohované a&nbsp;aktualizované" },
      { hodnota: "588", popis: "stránek Penzionu Ve Skále ve třech jazycích zkontrolovaných po aktualizaci" },
      { hodnota: "1,5&nbsp;s", popis: "trvalo přepsání 2&nbsp;329 souborů na serveru penzionu" },
    ],
    sluzba: "srv",
  },
  {
    slug: "sprava-site-zakladni-skoly",
    datum: "2026-12-16",
    projekt: "Základní škola",
    druh: "Správa IT",
    titulek: "Školní síť pod dohledem: zálohy, aktualizace serverů a&nbsp;dvoufázové přihlášení",
    nazev: "Správa sítě základní školy",
    perex: "Od listopadu spravuji síť a&nbsp;servery jedné základní školy. Za první měsíc: zdokumentovaná síť, zabezpečený router, aktualizované servery, noční zálohy a&nbsp;přehled o&nbsp;všem v&nbsp;jednom systému.",
    popis: "První měsíc správy sítě základní školy: zdokumentovaná síť, zabezpečený router, aktualizované servery a noční zálohy.",
    cisla: [
      { hodnota: "2FA", popis: "u&nbsp;správy routeru i&nbsp;přihlášení do Správy IT" },
      { hodnota: "1×&nbsp;za noc", popis: "záloha databáze školních systémů" },
      { hodnota: "1", popis: "místo pro zařízení, požadavky i&nbsp;zálohy" },
    ],
    sluzba: "it",
  },
  {
    slug: "lyzak-ostry-provoz",
    datum: "2026-12-09",
    projekt: "Lyžák",
    druh: "Spuštění",
    titulek: "Lyžák běží naostro: kurzy střední školy bez papírů a&nbsp;tabulek",
    nazev: "Lyžák naostro",
    perex: "Z&nbsp;klikacího dema se stal ostrý systém. Jedna střední škola v&nbsp;něm vede lyžařské i&nbsp;další kurzy: přihlášky, souhlasy rodičů, platby, zdravotní údaje i&nbsp;odjezd autobusu.",
    popis: "Lyžák běží naostro: střední škola v něm vede kurzy – přihlášky, souhlasy rodičů, platby, zdravotní údaje i odjezd autobusu.",
    cisla: [
      { hodnota: "4", popis: "druhy kurzů: lyžák, turisťák, vodák a&nbsp;jiný pobyt" },
      { hodnota: "0", popis: "účtů pro rodiče – stačí osobní odkaz z&nbsp;e-mailu" },
      { hodnota: "1", popis: "soubor z&nbsp;Excelu a&nbsp;žáci jsou v&nbsp;systému" },
    ],
    odkaz: { url: "https://lyzak-demo.webtitan.cz/", text: "Vyzkoušet demo" },
    sluzba: "app",
  },
  {
    slug: "markop-okna-rychlejsi-web",
    datum: "2026-11-19",
    projekt: "Markop Okna",
    druh: "Modernizace",
    titulek: "Markop Okna: web z&nbsp;roku 2016 zrychlený na 100 bodů, vzhled beze změny",
    nazev: "Rychlejší web Markop Okna",
    perex: "Web výrobce oken stál na šabloně Avada z&nbsp;roku 2016. Na mobilu se pomalu načítal a&nbsp;menu se u&nbsp;části stránek neukázalo. Po přechodu na novou šablonu vypadá stejně, ale na mobilu má v&nbsp;testu rychlosti plný počet bodů.",
    popis: "Web výrobce oken z roku 2016 jsem převedl na novou šablonu. Vypadá stejně, ale na mobilu má v testu rychlosti plný počet bodů.",
    cisla: [
      { hodnota: "80 → 100", popis: "průměrné skóre rychlosti na mobilu (Lighthouse)" },
      { hodnota: "8 → 1,7&nbsp;s", popis: "načtení úvodní stránky na mobilu (LCP)" },
      { hodnota: "−35&nbsp;%", popis: "dat, která si stránka stahuje" },
    ],
    odkaz: { url: "https://www.markopokna.cz/", text: "Otevřít web" },
    sluzba: "web",
  },
  {
    slug: "penzion-ve-skale-wordpress-3-na-7",
    datum: "2026-11-19",
    projekt: "Penzion Ve Skále",
    druh: "Modernizace",
    titulek: "Penzion Ve Skále: z&nbsp;WordPressu 3.9 na 7 a&nbsp;web vypadá jako dřív",
    nazev: "Penzion Ve Skále na WordPressu 7",
    perex: "Web penzionu pod hradem Loket běžel na WordPressu z&nbsp;roku 2014 a&nbsp;PHP 5.3. Když hosting přešel na nové PHP, web přestal fungovat. Převedl jsem ho na současné verze tak, aby ve všech třech jazycích vypadal a&nbsp;fungoval jako předtím.",
    popis: "Web penzionu pod hradem Loket přestal fungovat po přechodu hostingu na nové PHP. Převedl jsem ho z WordPressu 3.9 na 7 beze změny vzhledu.",
    cisla: [
      { hodnota: "3.9 → 7", popis: "verze WordPressu – z&nbsp;roku 2014 na současnou" },
      { hodnota: "568", popis: "stránek porovnaných se starým webem obrázek po obrázku" },
      { hodnota: "42", popis: "pluginů aktualizovaných, nahrazených nebo odstraněných" },
    ],
    odkaz: { url: "https://www.penzionveskale.cz/", text: "Otevřít web" },
    sluzba: "srv",
    tez: ["web"],
  },
];

export const aktualita = (slug: string): Aktualita => {
  const a = AKTUALITY.find((x) => x.slug === slug);
  if (!a) throw new Error(`Neznámá aktualita: ${slug}`);
  return a;
};

// Pořadí podle data (nejnovější první) hlídá build – jinak by úvodní stránka ukázala starší zápis jako nejnovější.
AKTUALITY.forEach((a, i) => {
  const dalsi = AKTUALITY[i + 1];
  if (dalsi && dalsi.datum > a.datum) throw new Error(`Aktuality: „${dalsi.slug}“ (${dalsi.datum}) patří nad „${a.slug}“ (${a.datum})`);
});

/** Zápisy ke službě (`sluzba` nebo `tez`), nejnovější první – sekce „Z praxe“ na stránce služby. */
export const aktualityKeSluzbe = (id: SluzbaId): Aktualita[] => AKTUALITY.filter((a) => a.sluzba === id || a.tez?.includes(id));

/** Popis zápisu pro vyhledávače a sdílení: `popis`, jinak perex (bez HTML). */
export const popisAktuality = (a: Aktualita): string => plain(a.popis ?? a.perex);

// Popis nad 160 znaků by Google ve výsledcích ořízl uprostřed věty – build ho nepustí.
AKTUALITY.forEach((a) => {
  const d = popisAktuality(a);
  if (d.length > 160) throw new Error(`Aktuality: popis „${a.slug}“ má ${d.length} znaků (nejvýš 160) – doplň kratší \`popis\``);
});
