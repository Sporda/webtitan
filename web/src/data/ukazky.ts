// Ukázky: klikací dema a návrhy vzhledu. Jedno místo pro úvodní stránku (mozaika v úvodu, sekce „Ukázky“ a „Návrhy
// vzhledu“), stránku Vývoj aplikací a Správu IT (components/Ukazky.astro).
// Obrázky jsou v public/assets/ukazky/: <obrazek>-1600.webp a <obrazek>-800.webp (dema), <obrazek>-1600.webp
// a <obrazek>-640.webp (návrhy). Snímek dema: 1440×900 při 2× bez lišty „Chci takový systém“, převést přes cwebp
// (-q 80 -resize 1600 0, -q 78 -resize 800 0). Texty jsou HTML (&nbsp;).

export interface Demo {
  id: string;
  /** Obor – štítek na kartě a v mozaice v úvodu. */
  obor: string;
  titulek: string;
  /** Jedna dvě věty, co demo ukazuje. */
  text: string;
  url: string;
  /** Adresa do lišty prohlížeče nad snímkem. */
  domena: string;
  obrazek: string;
  alt: string;
  /** false = demo je připravené, ale ještě neběží na serveru – nikde se neukazuje. Po nasazení přepnout na true. */
  online: boolean;
  /** Jeden systém ve více vzhledech (kroužky): malé náhledy s odkazem na každý vzhled. */
  vzhledy?: { pismeno: string; nazev: string; obrazek: string; url: string }[];
}

/** Pořadí = pořadí na webu (nejnovější první). Sudý počet → mřížka 2×N, lichý → první karta přes celou šířku. */
export const DEMA: Demo[] = [
  {
    id: "krouzky",
    obor: "Kroužky a&nbsp;tábory",
    titulek: "Parta. – jeden systém, tři vzhledy",
    text: "Přihlášky, docházka, platby od rodičů, čekací listina na tábory a&nbsp;portál pro rodiče. Ze tří návrhů vzhledu se nedal vybrat jeden, tak má systém všechny tři – přepínají se jedním kliknutím.",
    url: "https://krouzky-demo.webtitan.cz/",
    domena: "krouzky-demo.webtitan.cz",
    obrazek: "demo-krouzky-b",
    alt: "Systém pro kroužky a tábory Parta. – přehled dne klubu, platby, tábory a uvolněné místo pro náhradníka (ukázková data)",
    online: false,
    vzhledy: [
      { pismeno: "A", nazev: "Rozvrh", obrazek: "demo-krouzky-a", url: "https://krouzky-demo.webtitan.cz/a" },
      { pismeno: "B", nazev: "Odpoledne v&nbsp;klubu", obrazek: "demo-krouzky-b", url: "https://krouzky-demo.webtitan.cz/b" },
      { pismeno: "C", nazev: "Tábor", obrazek: "demo-krouzky-c", url: "https://krouzky-demo.webtitan.cz/c" },
    ],
  },
  {
    id: "autoservis",
    obor: "Autoservis",
    titulek: "Matice. – dílna, zakázky a&nbsp;přezouvání",
    text: "Plán zvedáků, zakázkový list, pneuhotel a&nbsp;online objednání přezutí. Zákazník dostane SMS s&nbsp;odkazem a&nbsp;nalezené opravy schválí z&nbsp;mobilu po položkách, i&nbsp;s&nbsp;fotkami.",
    url: "https://autoservis-demo.webtitan.cz/",
    domena: "autoservis-demo.webtitan.cz",
    obrazek: "demo-autoservis",
    alt: "Systém pro autoservis Matice. – přehled dne v dílně, zvedáky, opravy ke schválení a přezouvání (ukázková data)",
    online: true,
  },
  {
    id: "svj",
    obor: "SVJ",
    titulek: "Patro – správa domu pro výbor SVJ",
    text: "Platby a&nbsp;párování výpisu z&nbsp;banky, upomínky, faktury, plán oprav, revize, shromáždění i&nbsp;hlasování per rollam. Vlastníci mají vlastní portál s&nbsp;QR platbou.",
    url: "https://svj-demo.webtitan.cz/",
    domena: "svj-demo.webtitan.cz",
    obrazek: "demo-svj",
    alt: "Systém pro SVJ Patro – přehled pro výbor: platby, plán oprav, úkoly na dnešek a revize (ukázková data)",
    online: true,
  },
  {
    id: "itsprava",
    obor: "Správa IT školy",
    titulek: "Dohled nad sítí a&nbsp;požadavky školy",
    text: "Zdraví sítě, stovky zařízení, zálohy, Wi-Fi, bezpečnostní nálezy a&nbsp;požadavky učitelů na jednom místě. Vychází ze systému, který skutečně používá jedna základní škola.",
    url: "https://itsprava-demo.webtitan.cz/",
    domena: "itsprava-demo.webtitan.cz",
    obrazek: "demo-itsprava",
    alt: "Systém pro správu IT školy – zdraví sítě, zařízení online, požadavky, zálohy a dostupnost služeb (ukázková data)",
    online: true,
  },
  {
    id: "penzion",
    obor: "Penzion",
    titulek: "Penzion ERP – rezervace, zálohy a&nbsp;zvonky",
    text: "Časová osa rezervací, zálohy s&nbsp;QR platbou a&nbsp;párováním z&nbsp;banky, PIN kódy ke dveřím, topení podle obsazenosti a&nbsp;úklid. Recepce vše vyřeší z&nbsp;jedné obrazovky.",
    url: "https://penzion-demo.webtitan.cz/",
    domena: "penzion-demo.webtitan.cz",
    obrazek: "demo-penzion",
    alt: "Provozní systém pro penzion – dnešní příjezdy, zálohy k úhradě a upozornění (ukázková data)",
    online: true,
  },
];

/** Dema, která běží (jen ta se ukazují). */
export const demaOnline = (ids?: string[]) => DEMA.filter((d) => d.online && (!ids || ids.includes(d.id)));

export interface Navrh {
  pismeno: string;
  nazev: string;
  obrazek: string;
  vybrany?: boolean;
}
export interface SadaNavrhu {
  projekt: string;
  obor: string;
  /** Které demo z DEMA z návrhů vzniklo (odkaz „Hotový systém“, jen když demo běží). */
  demo: string;
  navrhy: Navrh[];
}

/** Pořadí = pořadí na webu. Sady s běžícím demem napřed (mají odkaz „Hotový systém“). */
export const NAVRHY: SadaNavrhu[] = [
  {
    projekt: "Matice.",
    obor: "autoservis",
    demo: "autoservis",
    navrhy: [
      { pismeno: "A", nazev: "Dvůr", obrazek: "navrh-autoservis-a" },
      { pismeno: "B", nazev: "Ráno v&nbsp;dílně", obrazek: "navrh-autoservis-b", vybrany: true },
      { pismeno: "C", nazev: "SPZ", obrazek: "navrh-autoservis-c" },
    ],
  },
  {
    projekt: "Patro",
    obor: "SVJ",
    demo: "svj",
    navrhy: [
      { pismeno: "A", nazev: "Mapa", obrazek: "navrh-svj-a" },
      { pismeno: "B", nazev: "Den", obrazek: "navrh-svj-b", vybrany: true },
      { pismeno: "C", nazev: "Asistent", obrazek: "navrh-svj-c" },
    ],
  },
  {
    projekt: "Parta.",
    obor: "kroužky a&nbsp;tábory",
    demo: "krouzky",
    navrhy: [
      { pismeno: "A", nazev: "Rozvrh", obrazek: "navrh-krouzky-a", vybrany: true },
      { pismeno: "B", nazev: "Odpoledne v&nbsp;klubu", obrazek: "navrh-krouzky-b", vybrany: true },
      { pismeno: "C", nazev: "Tábor", obrazek: "navrh-krouzky-c", vybrany: true },
    ],
  },
];

// Překlep v id dema u sady návrhů shodí build – jinak by odkaz „Hotový systém“ potichu chyběl.
for (const s of NAVRHY) {
  if (!DEMA.some((d) => d.id === s.demo)) throw new Error(`Návrhy ${s.projekt}: neznámé demo „${s.demo}“`);
}
