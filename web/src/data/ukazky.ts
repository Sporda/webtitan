// Ukázky: klikací dema a návrhy vzhledu. Jedno místo pro přehlídku dem v úvodu (components/Reel.astro – úvodní stránka,
// Vývoj aplikací, Správa IT) a sekci „Návrhy vzhledu“ na úvodní stránce.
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
  /** Hlavní barva dema – v přehlídce v úvodu jí za snímkem svítí záře (hex). */
  zare: string;
  /** false = demo je připravené, ale ještě neběží na serveru – nikde se neukazuje. Po nasazení přepnout na true. */
  online: boolean;
}

/**
 * Pořadí = pořadí na webu (nejnovější první). Sudý počet → mřížka 2×N, lichý → první karta přes celou šířku.
 * Tři systémy pro kroužky a tábory běží na jedné doméně (krouzky-demo.webtitan.cz/a, /b, /c) – navenek jsou samostatné.
 */
export const DEMA: Demo[] = [
  {
    id: "lyzak",
    obor: "Školy",
    titulek: "Lyžařský kurz – odjezd, platby a&nbsp;dokumenty",
    text: "Ráno u&nbsp;autobusu: kdo ještě chybí a&nbsp;proč, bezinfekčnost podepsaná v&nbsp;mobilu rodiče, platby s&nbsp;QR a&nbsp;párováním z&nbsp;banky, půjčovna, družstva podle pokynu MŠMT a&nbsp;léky u&nbsp;zdravotnice. Instruktor odbavuje a&nbsp;přepočítává družstvo z&nbsp;telefonu.",
    url: "https://lyzak-demo.webtitan.cz/",
    domena: "lyzak-demo.webtitan.cz",
    obrazek: "demo-lyzak",
    zare: "#7fd0ff",
    alt: "Systém pro školní lyžařský kurz – odpočet do odjezdu autobusu, kdo ještě chybí, kontrola podle předpisů a počasí na 6 dní (ukázková data)",
    online: true,
  },
  {
    id: "krouzky-rozvrh",
    obor: "Kroužky pro děti",
    titulek: "Rozvrh kroužků – docházka, lektoři a&nbsp;omluvenky",
    text: "Kroužek, který právě běží, se soupiskou a&nbsp;docházkou, rozvrh dne podle hal a&nbsp;kluboven a&nbsp;aplikace pro lektory u&nbsp;hřiště. Omluvenky systém sám najde ve zprávách rodičů.",
    url: "https://krouzky-demo.webtitan.cz/a",
    domena: "krouzky-demo.webtitan.cz/a",
    obrazek: "demo-krouzky-a",
    zare: "#35c9a5",
    alt: "Systém Rozvrh kroužků – běžící fotbal s docházkou, rozvrh dne podle míst a zpráva rodiče s omluvenkou (ukázková data)",
    online: true,
  },
  {
    id: "krouzky-platby",
    obor: "Spolky a&nbsp;kluby",
    titulek: "Platby a&nbsp;rodiče – kancelář malého spolku",
    text: "Platby kroužků s&nbsp;QR a&nbsp;párováním z&nbsp;banky, upomínky bez poplatku, potvrzení pro zaměstnavatele a&nbsp;pojišťovnu, karty dětí a&nbsp;rodin a&nbsp;zprávy rodičům. Pro spolek, kde vedoucí dělá všechno sama.",
    url: "https://krouzky-demo.webtitan.cz/b",
    domena: "krouzky-demo.webtitan.cz/b",
    obrazek: "demo-krouzky-b",
    zare: "#ff8f6b",
    alt: "Systém Platby a rodiče – dnešek v klubu, platby kroužků, tábory a uvolněné místo pro náhradníka (ukázková data)",
    online: true,
  },
  {
    id: "krouzky-tabory",
    obor: "Letní tábory",
    titulek: "Letní tábory – přihlášky, stany a&nbsp;čekací listina",
    text: "Tábořiště shora se stany, ošetřovnou a&nbsp;programem, přihlášky s&nbsp;čekací listinou a&nbsp;uvolněné místo, které si náhradník přijme z&nbsp;SMS. Systém hlídá i&nbsp;zákon: zotavovací akci, posudky a&nbsp;ohlášení KHS.",
    url: "https://krouzky-demo.webtitan.cz/c",
    domena: "krouzky-demo.webtitan.cz/c",
    obrazek: "demo-krouzky-c",
    zare: "#c6ec5a",
    alt: "Systém Letní tábory – mapa tábořiště se stany, přehled turnusu a nové přihlášky (ukázková data)",
    online: true,
  },
  {
    id: "autoservis",
    obor: "Autoservis",
    titulek: "Matice. – dílna, zakázky a&nbsp;přezouvání",
    text: "Plán zvedáků, zakázkový list, pneuhotel a&nbsp;online objednání přezutí. Zákazník dostane SMS s&nbsp;odkazem a&nbsp;nalezené opravy schválí z&nbsp;mobilu po položkách, i&nbsp;s&nbsp;fotkami.",
    url: "https://autoservis-demo.webtitan.cz/",
    domena: "autoservis-demo.webtitan.cz",
    obrazek: "demo-autoservis",
    zare: "#ffb13d",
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
    zare: "#e8a85b",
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
    zare: "#4cc3ff",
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
    zare: "#ff7a45",
    alt: "Provozní systém pro penzion – dnešní příjezdy, zálohy k úhradě a upozornění (ukázková data)",
    online: true,
  },
];

/** Dema, která běží (jen ta se ukazují). */
export const demaOnline = (ids?: string[]) => DEMA.filter((d) => d.online && (!ids || ids.includes(d.id)));

/** Krátký název systému pro odkaz: část titulku před pomlčkou („Letní tábory – …“ → „Letní tábory“). */
export const nazevDema = (d: Demo) => d.titulek.split(" – ")[0];

export interface Navrh {
  pismeno: string;
  nazev: string;
  obrazek: string;
  vybrany?: boolean;
  /** Samostatný systém, který z tohoto návrhu vznikl (když se postavily všechny tři). */
  demo?: string;
}
export interface SadaNavrhu {
  projekt: string;
  obor: string;
  /** Které demo z DEMA z vybraného návrhu vzniklo (odkaz „Hotový systém“, jen když demo běží). */
  demo?: string;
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
    projekt: "Kroužky a tábory",
    obor: "z&nbsp;každého návrhu samostatný systém",
    navrhy: [
      { pismeno: "A", nazev: "Rozvrh", obrazek: "navrh-krouzky-a", vybrany: true, demo: "krouzky-rozvrh" },
      { pismeno: "B", nazev: "Odpoledne v&nbsp;klubu", obrazek: "navrh-krouzky-b", vybrany: true, demo: "krouzky-platby" },
      { pismeno: "C", nazev: "Tábor", obrazek: "navrh-krouzky-c", vybrany: true, demo: "krouzky-tabory" },
    ],
  },
];

/** Systémy, které ze sady návrhů vznikly: jeden u sady, nebo jeden u každého návrhu. */
export const demaSady = (s: SadaNavrhu) => (s.demo ? [s.demo] : s.navrhy.flatMap((n) => (n.demo ? [n.demo] : [])));

// Překlep v id dema u sady návrhů shodí build – jinak by odkaz „Hotový systém“ potichu chyběl.
for (const s of NAVRHY) {
  const ids = demaSady(s);
  if (!ids.length) throw new Error(`Návrhy ${s.projekt}: chybí demo`);
  for (const id of ids) if (!DEMA.some((d) => d.id === id)) throw new Error(`Návrhy ${s.projekt}: neznámé demo „${id}“`);
}
