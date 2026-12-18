// Úvod hlavní stránky: snímky, které se v úvodu samy střídají (index.astro, src/scripts/hero.js).
// Pořadí = pořadí v úvodu. První snímek je penzion demo a musí zůstat první: jeho obrázky mají v index.astro
// přednačtení a jsou hlavní obsah stránky (LCP).
// Obrázky: snímek dema nebo webu 1440×900 při 2× v public/assets/ukazky/<obrazek>-1600.webp a -800.webp (jako
// přehlídka dem), pozadí v public/assets/uvod/ (<pozadi>-1920.webp a <pozadi>-mobil-900.webp na výšku pro telefon).
// Snímek bez fotky na pozadí má tmavou plochu jemně tónovanou barvou ton. Texty jsou HTML (&nbsp; za předložkami).
import { DEMA } from "./ukazky";

export interface SnimekUvodu {
  id: string;
  /** Název v liště pod snímkem. */
  stitek: string;
  /** Řádek nad titulkem: co to je a kde. */
  druh: string;
  titulek: string;
  odkaz: { url: string; text: string; ven?: boolean };
  /** Soubor v assets/ukazky bez -1600.webp (u penzionu jsou snímky zvlášť v assets/uvod). */
  obrazek: string;
  alt: string;
  /** Fotka na pozadí úvodu (assets/uvod/<pozadi>-1920.webp) a její pozice; bez ní tmavá plocha s tónem. */
  pozadi?: { soubor: string; pozice: string; poziceMobil: string };
  ton: string;
  /** Výřez snímku na telefonu (object-position) – snímek na šířku se tam ořízne. */
  vyrez?: string;
  /** Výsledek v číslech na skleněné kartičce přes snímek. */
  cislo?: { hodnota: string; popis: string };
}

const demo = (id: string) => DEMA.find((d) => d.id === id)!;
const penzion = demo("penzion"), lyzak = demo("lyzak"), itsprava = demo("itsprava");

export const UVOD_SNIMKY: SnimekUvodu[] = [
  {
    id: "penzion",
    stitek: "Penzion",
    druh: "Živé demo · rezervace a&nbsp;provoz",
    titulek: "Příjezdy, zálohy a&nbsp;úklid penzionu na&nbsp;jedné obrazovce",
    odkaz: { url: penzion.url, text: "Vyzkoušet demo", ven: true },
    obrazek: "penzion",
    alt: penzion.alt,
    pozadi: { soubor: "chata", pozice: "center 70%", poziceMobil: "center 62%" },
    ton: penzion.zare,
  },
  {
    id: "lyzak",
    stitek: "Lyžák",
    druh: "Ve škole od 9.&nbsp;prosince · kurzy a&nbsp;pobyty",
    titulek: "Přihlášky, platby a&nbsp;odjezd autobusu bez papírů",
    odkaz: { url: lyzak.url, text: "Vyzkoušet demo", ven: true },
    obrazek: lyzak.obrazek,
    alt: lyzak.alt,
    pozadi: { soubor: "svah", pozice: "center 40%", poziceMobil: "center 45%" },
    ton: lyzak.zare,
    vyrez: "left top",
  },
  {
    id: "itsprava",
    stitek: "Správa IT",
    druh: "Nová funkce · správa IT školy",
    titulek: "Vzdálená plocha a&nbsp;požadavky učitelů v&nbsp;jednom systému",
    odkaz: { url: itsprava.url, text: "Vyzkoušet demo", ven: true },
    obrazek: itsprava.obrazek,
    alt: itsprava.alt,
    ton: itsprava.zare,
    vyrez: "left top",
  },
  {
    id: "markop",
    stitek: "Markop Okna",
    druh: "Modernizace webu · markopokna.cz",
    titulek: "Stejný vzhled, úvodní stránka na&nbsp;mobilu za&nbsp;1,7&nbsp;s místo 8",
    odkaz: { url: "/aktuality/markop-okna-rychlejsi-web/", text: "Jak jsem to udělal" },
    obrazek: "web-markop-okna",
    alt: "Web Markop Okna po modernizaci – úvodní stránka výrobce plastových oken s nabídkou produktů",
    ton: "#5b8fd8",
    vyrez: "30% top",
    cislo: { hodnota: "100", popis: "skóre rychlosti na&nbsp;mobilu, dřív 51" },
  },
  {
    id: "fitness",
    stitek: "Fitness URAL",
    druh: "Nová šablona · fitnessural.cz",
    titulek: "Z&nbsp;placené šablony do&nbsp;vlastní: vzhled zůstal, závislost na&nbsp;licenci ne",
    odkaz: { url: "/aktuality/fitness-ural-nova-sablona/", text: "Jak přechod proběhl" },
    obrazek: "web-fitness-ural",
    alt: "Web Fitness URAL – úvodní stránka s fotkou trenérek a odkazem na rozvrhy a rezervace",
    ton: "#ff4d63",
    vyrez: "center top",
    cislo: { hodnota: "108/108", popis: "adres po přepnutí v&nbsp;pořádku" },
  },
];
