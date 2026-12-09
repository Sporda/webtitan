// Ukázky hotových webů a e-shopů pro přehlídku v úvodu Tvorby webu a Tvorby e-shopu (components/Reel.astro, prop `dema`).
// Stejný tvar jako dema v data/ukazky.ts, navíc text tlačítka a zadavatel (u webů dělaných pro agenturu).
// Snímky v public/assets/ukazky/ (<obrazek>-1600.webp a -800.webp) pořizuje stejný postup jako u dem: živý web
// 1440×900 při 2×, bez cookie lišty. Ukazuj jen weby, které pořád vypadají tak, jak jsem je udělal – před novým
// snímkem porovnej s náhledem v public/assets/projects/ (GP Rooms, GP Tents a Firemní balíček mají dnes jiný vzhled).
import type { Demo } from "./ukazky";
import { ZADAVATELE } from "./reference";

export interface UkazkaWebu extends Demo {
  /** Text tlačítka pod popisem („Otevřít web“). */
  tlacitko: string;
  /** Vyvinuto pro (agentura), viz ZADAVATELE v reference.ts. */
  pro?: keyof typeof ZADAVATELE;
}

export const WEBY: UkazkaWebu[] = [
  {
    id: "devduck",
    obor: "Vlastní značka",
    titulek: "Dev Duck &amp; crew – web pro 3D tištěné postavičky",
    text: "Výrazný web nové značky postaviček pro lidi z&nbsp;IT: fotky prototypů z&nbsp;tiskárny, výběr favorita a&nbsp;čekací listina se slevou pro první zájemce. Zájem se změří dřív, než se zaplatí výroba.",
    url: "https://devduck.webtitan.cz/",
    domena: "devduck.webtitan.cz",
    obrazek: "web-devduck",
    alt: "Úvod webu Dev Duck & crew – 3D tištěná postavička kachny v ruce před 3D tiskárnou",
    zare: "#2fd0ff",
    online: true,
    tlacitko: "Otevřít web",
  },
  {
    id: "fitness-ural",
    obor: "Fitness centrum",
    titulek: "Fitness URAL – web se skupinovými lekcemi a&nbsp;trenéry",
    text: "Lekce propojené s&nbsp;trenéry, kteří je vedou, soutěže a&nbsp;galerie – a&nbsp;z&nbsp;každé lekce rovnou k&nbsp;rezervaci. Lekce i&nbsp;trenéry si fitko upravuje samo v&nbsp;administraci.",
    url: "https://www.fitnessural.cz/",
    domena: "fitnessural.cz",
    obrazek: "web-fitness-ural",
    alt: "Úvod webu Fitness URAL v Sokolově – tým trenérek a tlačítko Rozvrhy a rezervace",
    zare: "#ff4d63",
    online: true,
    tlacitko: "Otevřít web",
    pro: "vujo",
  },
  {
    id: "kotelna55",
    obor: "Marketingové agentury",
    titulek: "Kotelna 55 – web uskupení marketingových agentur",
    text: "Web agentur, které sídlí v&nbsp;bývalé kotelně: velká ilustrace budovy, černá a&nbsp;růžová z&nbsp;loga a&nbsp;krátký příběh místa. Na první pohled jiný než weby ostatních agentur.",
    url: "https://kotelna55.cz/",
    domena: "kotelna55.cz",
    obrazek: "web-kotelna55",
    alt: "Úvod webu Kotelna 55 – logo, text o bývalé kotelně a ilustrace budovy s komínem na růžovém pozadí",
    zare: "#f0479b",
    online: true,
    tlacitko: "Otevřít web",
    pro: "vujo",
  },
  {
    id: "rybar-transport",
    obor: "Autodoprava",
    titulek: "Rybar Transport – web autodopravy",
    text: "Firemní web mezinárodní a&nbsp;vnitrostátní autodopravy: velké fotky vozového parku a&nbsp;služby od přepravy po pojištění a&nbsp;skladování přehledně na jednom místě.",
    url: "https://rybartransport.eu/",
    domena: "rybartransport.eu",
    obrazek: "web-rybar-transport",
    alt: "Úvod webu autodopravy Rybar Transport – řada modrých nákladních aut",
    zare: "#4f7dff",
    online: true,
    tlacitko: "Otevřít web",
    pro: "vujo",
  },
];

export const ESHOPY: UkazkaWebu[] = [
  {
    id: "bile-zlato",
    obor: "Porcelán",
    titulek: "Bílé zlato – e-shop s&nbsp;porcelánem Villeroy &amp; Boch",
    text: "Katalog podle kategorií a&nbsp;kolekcí, filtry, vyhledávání, oblíbené, košík a&nbsp;objednávka, ke které patří administrace. Design si klient vybral ze šesti návrhů.",
    url: "https://vb-porcelan.webtitan.cz/",
    domena: "vb-porcelan.webtitan.cz",
    obrazek: "eshop-bile-zlato",
    alt: "Úvod e-shopu Bílé zlato – porcelán Villeroy & Boch, kategorie zboží a fotky šálků a talířů (ukázková verze)",
    zare: "#d1ad72",
    online: true,
    tlacitko: "Projít e-shop",
  },
  {
    id: "bmp-konfigurator",
    obor: "Konfigurátor kontejnerů",
    titulek: "BMP Bohemia – konfigurátor kontejnerů s&nbsp;3D náhledem",
    text: "Zákazník si v&nbsp;8 krocích sestaví kontejner na míru, otáčí 3D modelem a&nbsp;vidí průběžnou cenu. Poptávka přijde rovnou s&nbsp;hotovou konfigurací.",
    url: "https://konfigurator-bmp.webtitan.cz/",
    domena: "konfigurator-bmp.webtitan.cz",
    obrazek: "eshop-bmp-konfigurator",
    alt: "Konfigurátor kontejnerů BMP Bohemia – 3D model kontejneru, výběr řady s cenami a orientační cena (ukázková verze)",
    zare: "#3fbf85",
    online: true,
    tlacitko: "Vyzkoušet konfigurátor",
  },
];
