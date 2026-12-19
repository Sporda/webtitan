// Reference: velké karty (Zadání / Řešení / Přínos) a malé náhledy. Jedna reference = jeden záznam;
// stránky si je vybírají podle id (<RefCase id="…" />, <RefThumb id="…" />), takže se úprava propíše všude.
// Texty jsou HTML (&nbsp;). Obrázky jsou v public/assets/projects/.
// Starší projekty, jejichž web dnes vypadá jinak nebo už neběží, mají `archiv`: ukazují se jen na stránce /archiv/
// (bez odkazu na dnešní web) a RefCase s RefThumb je odmítnou – v referencích je nesmí nikdo omylem vrátit.
// Než referenci ukážeš znovu, porovnej živý web s jejím snímkem.
// Karta zakázky, o které je zápis v data/aktuality.ts, na něj odkazuje (karta.aktualita = slug) – čísla v kartě berou
// ze zápisu, nic navíc.
import { AKTUALITY } from "./aktuality";

/** Pro koho jsem projekt vyvíjel (u karty a náhledu se zobrazí „Vyvinuto pro …“ s odkazem). */
export const ZADAVATELE = {
  vujo: { nazev: "VUJO s.r.o.", url: "https://www.vujo.cz/" },
} as const;

export interface Reference {
  id: string;
  /** Soubor v /assets/projects/. */
  obrazek: string;
  /** Vyvinuto pro (agentura), viz ZADAVATELE. */
  pro?: keyof typeof ZADAVATELE;
  /** Velká karta. `demo` = živá ukázka, kterou si návštěvník může proklikat (tlačítko pod kartou, klikací náhled).
   *  `aktualita` = slug zápisu v data/aktuality.ts – karta pod Přínosem odkáže na celý zápis. */
  karta?: { domena: string; alt: string; w: number; h: number; stitek: string; titulek: string; zadani: string; reseni: string; prinos: string; technologie: string; demo?: { url: string; text: string }; aktualita?: string };
  /** Malý náhled. */
  nahled?: { alt: string; nazev: string; popis: string };
  /** Starší projekt (jen /archiv/): stav = web dnes vypadá jinak, nebo už neběží; text = co jsem tehdy dodal. */
  archiv?: { stav: "jinak" | "nebezi"; text: string };
}

export const REFERENCE: Reference[] = [
  {
    id: "lyzak",
    obrazek: "Lyzak.webp",
    karta: {
      domena: "lyzak-demo.webtitan.cz",
      alt: "Ukázka systému Lyžák – den odjezdu na lyžařský kurz: odbavení u autobusu, platby a kdo ještě chybí (ukázková data)",
      w: 800,
      h: 400,
      stitek: "Systém pro školu · v&nbsp;ostrém provozu",
      titulek: "Lyžák – kurzy střední školy bez papírů a&nbsp;tabulek",
      zadani: "Střední škola pořádá lyžařské, turistické i&nbsp;vodácké kurzy. Vedoucí kurzu potřebuje mít přihlášky, souhlasy rodičů, platby, zdravotní údaje i&nbsp;odjezd autobusu na jednom místě – bez papírů, tabulek a&nbsp;obvolávání rodičů.",
      reseni: "Webová aplikace s&nbsp;rolemi pro vedení, vedoucího, instruktora a&nbsp;zdravotníka. Rodiče vyplní přihlášku a&nbsp;souhlas přes osobní odkaz z&nbsp;e-mailu, platí QR kódem a&nbsp;platby se s&nbsp;bankou spárují samy. Zdravotní údaje jsou šifrované, žáci se nahrají z&nbsp;Excelu.",
      prinos: "Ráno u&nbsp;autobusu instruktor odbavuje z&nbsp;telefonu a&nbsp;vidí, kdo chybí a&nbsp;proč. Rodiče nepotřebují žádný účet a&nbsp;škola vede v&nbsp;jednom systému všechny čtyři druhy kurzů.",
      technologie: "Laravel · PostgreSQL · šifrování údajů · párování plateb · <a href=\"https://lyzak-demo.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">lyzak-demo.webtitan.cz</a>",
      demo: { url: "https://lyzak-demo.webtitan.cz/", text: "Vyzkoušet demo" },
      aktualita: "lyzak-ostry-provoz",
    },
  },
  {
    id: "markop-okna",
    obrazek: "MarkopOkna.webp",
    karta: {
      domena: "markopokna.cz",
      alt: "Úvodní stránka webu výrobce plastových oken Markop Okna",
      w: 800,
      h: 400,
      stitek: "Modernizace webu · výrobce oken",
      titulek: "Markop Okna – web z&nbsp;roku 2016 zrychlený na 100 bodů, vzhled beze změny",
      zadani: "Web výrobce plastových oken stál na šabloně z&nbsp;roku 2016, která už nedostávala aktualizace. Na mobilu se úvodní stránka načítala osm sekund a&nbsp;u&nbsp;části stránek se neukázalo menu.",
      reseni: "Obsah 24 stránek jsem převedl do bloků WordPressu a&nbsp;postavil novou šablonu změřenou na původním webu. Přepnutí jsem nejdřív vyzkoušel nanečisto a&nbsp;potom zkontroloval všech 270 adres webu.",
      prinos: "Na mobilu má web v&nbsp;testu rychlosti 100 bodů místo 80 a&nbsp;úvodní stránka se načte za 1,7&nbsp;s místo 8. Zákazníci vidí web, jak ho znají – jen rychlejší a&nbsp;s&nbsp;menu, které funguje všude.",
      technologie: "WordPress · vlastní šablona · PHP 8.5 · <a href=\"https://www.markopokna.cz/\" target=\"_blank\" rel=\"noopener\">markopokna.cz</a>",
      demo: { url: "https://www.markopokna.cz/", text: "Otevřít web" },
      aktualita: "markop-okna-rychlejsi-web",
    },
  },
  {
    id: "dev-c-r-m",
    obrazek: "DevCRM.webp",
    karta: {
      domena: "crm.webtitan.cz",
      alt: "Ukázka aplikace DevCRM – přehled poptávek z webu (ukázková data)",
      w: 800,
      h: 400,
      stitek: "Vlastní aplikace",
      titulek: "DevCRM – práce, docházka, zákazníci a&nbsp;faktury v&nbsp;jedné aplikaci",
      zadani: "Malá firma potřebuje mít zakázky, odpracovaný čas, zákazníky a&nbsp;fakturaci na jednom místě – ne v&nbsp;pěti různých nástrojích.",
      reseni: "Webová aplikace s&nbsp;docházkou a&nbsp;výkazy, projekty a&nbsp;úkoly, zákazníky, fakturací a&nbsp;přehledy. Týmové prostory s&nbsp;rolemi a&nbsp;oprávněními, napojení přes API.",
      prinos: "Používám ji sám: poptávky z&nbsp;tohoto webu v&nbsp;ní přistanou automaticky, i&nbsp;s&nbsp;tím, odkud zákazník přišel.",
      technologie: "SvelteKit · PostgreSQL · API · <a href=\"https://crm.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">crm.webtitan.cz</a>",
      demo: { url: "https://crm.webtitan.cz/", text: "Prohlédnout aplikaci" },
    },
  },
  {
    id: "fitness-ural",
    obrazek: "FitnessUral.webp",
    pro: "vujo",
    karta: {
      domena: "fitnessural.cz",
      alt: "Úvodní stránka webu Fitness URAL v Sokolově",
      w: 800,
      h: 400,
      stitek: "Web fitness centra · Sokolov",
      titulek: "Fitness URAL – web se skupinovými lekcemi, trenéry a&nbsp;rezervacemi",
      zadani: "Fitness centrum s&nbsp;posilovnou, skupinovými lekcemi, osobními trenéry a&nbsp;dalšími službami potřebuje web, na kterém se člověk rychle zorientuje a&nbsp;dostane se k&nbsp;rezervaci.",
      reseni: "Web na WordPressu s&nbsp;vlastním doplňkem pro skupinové lekce, trenéry, soutěže a&nbsp;galerie. Lekce jsou propojené s&nbsp;trenéry, kteří je vedou, a&nbsp;odkud se dá rovnou rezervovat. Web jsem nově i&nbsp;zabezpečil – ochrana přihlášení, aktualizace a&nbsp;kontrola serveru.",
      prinos: "Lekce, trenéry i&nbsp;soutěže si fitko upravuje samo v&nbsp;administraci – web je sám propojí a&nbsp;z&nbsp;každé lekce je to k&nbsp;trenérovi i&nbsp;k&nbsp;rezervaci na pár kliknutí.",
      technologie: "WordPress · vlastní plugin · napojení na rezervační systém · <a href=\"https://www.fitnessural.cz/\" target=\"_blank\" rel=\"noopener\">fitnessural.cz</a>",
      aktualita: "fitness-ural-nova-sablona",
    },
  },
  {
    id: "bmp-konfigurator",
    obrazek: "BmpKonfigurator.webp",
    karta: {
      domena: "konfigurator-bmp.webtitan.cz",
      alt: "Ukázka 3D konfigurátoru kontejnerů pro BMP Bohemia",
      w: 800,
      h: 400,
      stitek: "3D konfigurátor · ukázková verze",
      titulek: "BMP Bohemia – konfigurátor kontejnerů s&nbsp;3D náhledem",
      zadani: "Zákazník si má sám sestavit kontejner na míru a&nbsp;hned vidět, jak bude vypadat a&nbsp;kolik zhruba bude stát.",
      reseni: "Konfigurátor v&nbsp;8 krocích – model, rozměry, konstrukce, vrata, zastřešení, barva, příslušenství a&nbsp;souhrn – s&nbsp;3D modelem, který jde otáčet, průběžnou cenou, uloženými konfiguracemi a&nbsp;poptávkou. Česky i&nbsp;německy.",
      prinos: "Poptávka přijde rovnou s&nbsp;hotovou konfigurací – bez dlouhého zjišťování rozměrů a&nbsp;výbavy.",
      technologie: "three.js (3D) · Astro + Svelte · Laravel · PostgreSQL · <a href=\"https://konfigurator-bmp.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">konfigurator-bmp.webtitan.cz</a>",
      demo: { url: "https://konfigurator-bmp.webtitan.cz/", text: "Vyzkoušet konfigurátor" },
    },
  },
  {
    id: "moje-bojovka",
    obrazek: "MojeBojovka.webp",
    karta: {
      domena: "mojevyprava.webtitan.cz",
      alt: "Ukázka webové aplikace Moje bojovka – bojovka na narozeniny na míru dítěte",
      w: 800,
      h: 400,
      stitek: "Vlastní produkt · před spuštěním",
      titulek: "Moje bojovka – bojovka na narozeniny na míru dítěte",
      zadani: "Rodiče chtějí dětem na oslavu připravit hru na hledání pokladu, ale nemají čas ji vymýšlet a&nbsp;chystat.",
      reseni: "Webová aplikace, kde si rodič vybere motiv (piráti, čarodějové, draci, vesmír), zadá jména a&nbsp;věk dětí a&nbsp;místo hry. Po zaplacení dostane personalizovaný PDF balíček s&nbsp;pozvánkami, šiframi, glejty i&nbsp;diplomy.",
      prinos: "Hra je připravená za pár minut a&nbsp;balíček se vyrábí sám – žádná ruční práce s&nbsp;každou objednávkou.",
      technologie: "Astro · Laravel · generování PDF · online platby",
    },
  },
  {
    id: "e-podnikam",
    obrazek: "ePodnikam.webp",
    karta: {
      domena: "ePodnikám – zakázky",
      alt: "Ukázka aplikace ePodnikám – přehled zakázek se stavy (ukázková data)",
      w: 800,
      h: 400,
      stitek: "Firemní systém",
      titulek: "ePodnikám – zakázky, faktury, docházka a&nbsp;sklad pro malé firmy",
      zadani: "Malá firma potřebuje mít zakázky, faktury, docházku, vozidla i&nbsp;sklad na jednom místě – bez Excelu a&nbsp;bez drahého podnikového systému.",
      reseni: "Modulární webová aplikace: zakázky se stavy od poptávky po fakturaci, plán práce podle pracovníků, kontakty s&nbsp;načtením údajů z&nbsp;ARES, faktury, docházka, vozový park a&nbsp;sklad. Každý zaměstnanec vidí jen to, co má.",
      prinos: "Majitel má na jednom místě přehled, co se děje, kdo na čem pracuje a&nbsp;co je potřeba vyfakturovat.",
      technologie: "NestJS · React · PostgreSQL · role a oprávnění · <a href=\"https://epodnikam.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">epodnikam.webtitan.cz</a>",
      demo: { url: "https://epodnikam.webtitan.cz/", text: "Vyzkoušet demo" },
    },
  },
  {
    id: "gprooms",
    archiv: { stav: "jinak", text: "Rezervační systém pro návštěvníky Velké ceny MotoGP v&nbsp;Brně: ubytování, vstupenky a&nbsp;doprava na okruh online, včetně platby." },
    obrazek: "Gprooms.webp",
    pro: "vujo",
    karta: {
      domena: "GP Rooms – rezervace",
      alt: "Ukázka webu GP Rooms – rezervace ubytování a vstupenek na MotoGP v Brně",
      w: 800,
      h: 400,
      stitek: "Rezervační systém",
      titulek: "GP Rooms – ubytování a&nbsp;vstupenky na MotoGP",
      zadani: "Nabídnout návštěvníkům Velké ceny v&nbsp;Brně ubytování, vstupenky a&nbsp;dopravu na okruh online.",
      reseni: "Rezervační systém pro ubytovací zařízení s&nbsp;online platbami.",
      prinos: "Hosté si vyberou, zarezervují a&nbsp;zaplatí sami – bez dlouhého dopisování e-mailem.",
      technologie: "React · Node.js · platby",
    },
  },
  {
    id: "penzion-erp",
    obrazek: "PenzionErp.webp",
    karta: {
      domena: "penzion-demo.webtitan.cz",
      alt: "Ukázka provozního systému pro penzion – dnešní příjezdy, zálohy a upozornění (ukázková data)",
      w: 800,
      h: 400,
      stitek: "Systém pro penziony · klikací demo",
      titulek: "Penzion ERP – rezervace, zálohy, zvonky a&nbsp;topení v&nbsp;jednom systému",
      zadani: "Penzion bez stálé recepce potřebuje mít pod kontrolou rezervace z&nbsp;webu i&nbsp;portálů, zálohy, příjezdy hostů a&nbsp;úklid – a&nbsp;nehlídat to v&nbsp;pěti různých aplikacích.",
      reseni: "Webová aplikace s&nbsp;časovou osou rezervací, zálohami s&nbsp;QR platbou a&nbsp;párováním plateb z&nbsp;banky, PIN kódy a&nbsp;elektronickými zvonky, topením podle obsazenosti, úklidem, zprávami hostům a&nbsp;ceníkem se sezónami.",
      prinos: "Recepce na jedné obrazovce vidí, kdo dnes přijíždí, kdo nezaplatil zálohu a&nbsp;kde zůstalo otevřené okno – a&nbsp;vyřeší to jedním kliknutím.",
      technologie: "Astro · Laravel · PostgreSQL · <a href=\"https://penzion-demo.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">penzion-demo.webtitan.cz</a>",
      demo: { url: "https://penzion-demo.webtitan.cz/", text: "Vyzkoušet demo" },
    },
  },
  {
    id: "vb-porcelan",
    obrazek: "VbPorcelan.webp",
    karta: {
      domena: "vb-porcelan.webtitan.cz",
      alt: "Ukázka e-shopu Bílé zlato – originální porcelán Villeroy & Boch",
      w: 800,
      h: 400,
      stitek: "Novinka · e-shop · ukázková verze",
      titulek: "Bílé zlato – e-shop s&nbsp;porcelánem Villeroy &amp; Boch",
      zadani: "Prodávat nový originální porcelán Villeroy &amp; Boch pod doporučenou cenou výrobce – v&nbsp;e-shopu, který působí stejně elegantně jako samotné zboží.",
      reseni: "E-shop na míru: katalog podle kategorií a&nbsp;kolekcí, filtry, vyhledávání, oblíbené, košík a&nbsp;objednávka, ke které patří administrace. Design si klient vybral ze šesti návrhů. V&nbsp;ukázkové verzi odejde objednávka jako nezávazná poptávka.",
      prinos: "Zákazník si porcelán projde podle kolekcí a&nbsp;objedná na pár kliknutí – majitel má každou objednávku hned v&nbsp;e-mailu i&nbsp;v&nbsp;administraci.",
      technologie: "Laravel · SQLite · automatické testy · <a href=\"https://vb-porcelan.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">vb-porcelan.webtitan.cz</a>",
      demo: { url: "https://vb-porcelan.webtitan.cz/", text: "Projít e-shop" },
    },
    nahled: {
      alt: "E-shop Bílé zlato – porcelán Villeroy & Boch",
      nazev: "Bílé zlato",
      popis: "e-shop s&nbsp;porcelánem",
    },
  },
  {
    id: "dev-duck",
    obrazek: "DevDuck.webp",
    karta: {
      domena: "Dev Duck &amp; crew",
      alt: "Ukázka webu Dev Duck & crew – 3D tištěné postavičky pro programátory",
      w: 800,
      h: 400,
      stitek: "Web vlastní značky",
      titulek: "Dev Duck &amp; crew – web pro 3D tištěné postavičky",
      zadani: "Ověřit zájem o&nbsp;novou značku designových postaviček pro lidi z&nbsp;IT ještě před výrobou první série.",
      reseni: "Výrazný web s&nbsp;představením postaviček, fotkami prvních prototypů z&nbsp;tiskárny, výběrem favorita a&nbsp;čekací listinou se slevou pro první zájemce.",
      prinos: "Zájem se dá změřit dřív, než se zaplatí výroba – podle přihlášek se rozhodne, která postavička půjde do tisku první.",
      technologie: "JavaScript · PHP · čekací listina · <a href=\"https://devduck.webtitan.cz/\" target=\"_blank\" rel=\"noopener\">devduck.webtitan.cz</a>",
      demo: { url: "https://devduck.webtitan.cz/", text: "Otevřít web" },
    },
    nahled: {
      alt: "Web Dev Duck & crew – 3D tištěné postavičky pro programátory",
      nazev: "Dev Duck &amp; crew",
      popis: "web vlastní značky",
    },
  },
  {
    id: "skripta-prokop",
    obrazek: "SkriptaProkop.webp",
    pro: "vujo",
    karta: {
      domena: "Skripta Prokop",
      alt: "Ukázka webu Skripta Prokop – středoškolská skripta",
      w: 800,
      h: 400,
      stitek: "E-learning s&nbsp;prodejem",
      titulek: "Skripta Prokop – prodej studijních materiálů online",
      zadani: "Autor středoškolských skript chtěl své materiály nabízet a&nbsp;prodávat online.",
      reseni: "E-learningová platforma s&nbsp;katalogem skript, uživatelskými účty a&nbsp;online platbami.",
      prinos: "Objednávky, platby a&nbsp;přístup k&nbsp;materiálům řeší web sám – bez ručního vyřizování.",
      technologie: "Platby · uživatelské účty · e-learning",
    },
    nahled: {
      alt: "Web Skripta Prokop – prodej studijních materiálů online",
      nazev: "Skripta Prokop",
      popis: "e-learning s&nbsp;platbami",
    },
  },
  {
    id: "penzion-loket",
    obrazek: "PenzionLoket.webp",
    pro: "vujo",
    karta: {
      domena: "penzionveskale.cz",
      alt: "Úvodní stránka webu Penzion Ve Skále pod hradem Loket",
      w: 800,
      h: 400,
      stitek: "Záchrana webu · penzion v&nbsp;Lokti",
      titulek: "Penzion Ve Skále – z&nbsp;WordPressu 3.9 na 7 a&nbsp;web vypadá jako dřív",
      zadani: "Web penzionu ve třech jazycích s&nbsp;rezervacemi a&nbsp;řízením topení běžel na WordPressu z&nbsp;roku 2014. Po přechodu hostingu na nové PHP místo stránek vypsal chybu.",
      reseni: "Převod na WordPress 7 a&nbsp;PHP 8.5: úpravy šablony, 42 pluginů aktualizovaných, nahrazených nebo odstraněných a&nbsp;ověřené rezervace i&nbsp;napojení topení. Starý web jsem spustil ze zálohy a&nbsp;porovnal s&nbsp;novým obrázek po obrázku.",
      prinos: "Všech 568 stránek v&nbsp;češtině, němčině a&nbsp;angličtině vypadá a&nbsp;funguje jako dřív. Web má od té doby pravidelnou údržbu.",
      technologie: "WordPress 7 · PHP 8.5 · rezervace Previo · <a href=\"https://www.penzionveskale.cz/\" target=\"_blank\" rel=\"noopener\">penzionveskale.cz</a>",
      demo: { url: "https://www.penzionveskale.cz/", text: "Otevřít web" },
      aktualita: "penzion-ve-skale-wordpress-3-na-7",
    },
    nahled: {
      alt: "Web Penzion Ve Skále – ubytování pod hradem Loket",
      nazev: "Penzion Loket",
      popis: "web s&nbsp;rezervacemi",
    },
  },
  {
    id: "kotelna55",
    obrazek: "Kotelna55.webp",
    pro: "vujo",
    nahled: {
      alt: "Web Kotelna 55 – uskupení marketingových agentur",
      nazev: "Kotelna 55",
      popis: "web kreativních agentur",
    },
  },
  {
    id: "g-ptents",
    archiv: { stav: "jinak", text: "E-shop s&nbsp;ubytováním ve stanech u&nbsp;závodních okruhů – Formule&nbsp;1, MotoGP a&nbsp;další akce v&nbsp;Rakousku a&nbsp;Belgii." },
    obrazek: "GPtents.webp",
    pro: "vujo",
    nahled: {
      alt: "E-shop GP Tents",
      nazev: "GP Tents",
      popis: "e-shop",
    },
  },
  {
    id: "rybar-transport",
    obrazek: "RybarTransport.webp",
    pro: "vujo",
    nahled: {
      alt: "Web autodopravy Rybar Transport",
      nazev: "Rybar Transport",
      popis: "web autodopravy",
    },
  },
  {
    id: "firemni-balicek",
    archiv: { stav: "jinak", text: "E-shop s&nbsp;dárkovými balíčky pro firmy: zákazník si balíček sestaví sám a&nbsp;vybere barvu stuhy i&nbsp;krabičky." },
    obrazek: "FiremniBalicek.webp",
    pro: "vujo",
    nahled: {
      alt: "E-shop Firemní balíček – dárkové balíčky pro firmy",
      nazev: "Firemní balíček",
      popis: "e-shop s&nbsp;dárky",
    },
  },
  {
    id: "hostel-loket",
    obrazek: "HostelLoket.webp",
    pro: "vujo",
    nahled: {
      alt: "Web Hostel Loket",
      nazev: "Hostel Loket",
      popis: "web s&nbsp;rezervacemi",
    },
  },
  {
    id: "vyroba-sperku",
    archiv: { stav: "nebezi", text: "E-shop a&nbsp;prezentace zakázkové výroby šperků – zlaté a&nbsp;stříbrné šperky, snubní prsteny a&nbsp;3D návrhy na míru." },
    obrazek: "VyrobaSperku.webp",
    pro: "vujo",
    nahled: {
      alt: "E-shop Výroba šperků",
      nazev: "Výroba šperků",
      popis: "e-shop a&nbsp;prezentace",
    },
  },
];

// Překlep v „pro“ shodí build – jinak by se u reference řádek „Vyvinuto pro …“ potichu nevypsal.
// Stejně tak překlep v odkazu na zápis – jinak by karta vedla na 404.
for (const r of REFERENCE) {
  if (r.pro && !Object.hasOwn(ZADAVATELE, r.pro)) throw new Error(`Reference ${r.id}: neznámý zadavatel „${r.pro}“ (doplňte ho do ZADAVATELE)`);
  const z = r.karta?.aktualita;
  if (z && !AKTUALITY.some((a) => a.slug === z)) throw new Error(`Reference ${r.id}: neznámý zápis „${z}“ (data/aktuality.ts)`);
}

/** Aktuální reference pro RefCase a RefThumb. Archivovanou odmítne – ta patří jen na /archiv/. */
export const reference = (id: string): Reference => {
  const r = REFERENCE.find((x) => x.id === id);
  if (!r) throw new Error(`Neznámá reference: ${id}`);
  if (r.archiv) throw new Error(`Reference ${id} je v archivu (web dnes vypadá jinak nebo neběží) – ukazuje se jen na /archiv/`);
  return r;
};

/** Starší projekty pro stránku /archiv/, v pořadí z REFERENCE. */
export const ARCHIV = REFERENCE.filter((r) => r.archiv);
