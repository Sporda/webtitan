// Vyrenderuje šablony banner.html a logo.html do PNG ve složce firmy-cz-branding/ a zkontroluje rozměry a průhlednost.
//
// Potřebuje playwright-core a sharp (nejsou v repozitáři) a nainstalovaný Google Chrome:
//   npm install --prefix /tmp/wt-render playwright-core sharp
//   node firmy-cz-branding/zdroj/render.mjs /tmp/wt-render/node_modules
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ZDROJ = path.dirname(fileURLToPath(import.meta.url));
const VYSTUP = path.resolve(ZDROJ, "..");
const ASSETS = path.resolve(VYSTUP, "../web/public/assets");
const moduly = process.argv[2] ? path.resolve(process.argv[2], "..") : ZDROJ;
const require = createRequire(path.join(moduly, "x.js"));
const { chromium } = require("playwright-core");
const sharp = require("sharp");

// Šablony potřebují http (maska z PNG a písma), file:// by je kvůli CORS nenačetl.
const TYPY = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer(async (req, res) => {
  const cesta = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const soubor = cesta.startsWith("/assets/") ? path.join(ASSETS, cesta.slice(8)) : path.join(ZDROJ, cesta);
  if (!soubor.startsWith(ASSETS + path.sep) && !soubor.startsWith(ZDROJ + path.sep)) return res.writeHead(403).end();
  try {
    const data = await readFile(soubor);
    res.writeHead(200, { "content-type": TYPY[path.extname(soubor)] ?? "application/octet-stream" }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const ZAKLAD = `http://127.0.0.1:${server.address().port}`;

// w×h = výsledný rozměr; plátno (vw×vh) se vykreslí v hustotě dpr a sharp ho zmenší (lanczos3).
const UKOLY = [
  { soubor: "branding-2560x640.png", sablona: "banner.html", v: "xl", w: 2560, h: 640 },
  { soubor: "branding-1920x400.png", sablona: "banner.html", v: "l", w: 1920, h: 400 },
  { soubor: "branding-960x240.png", sablona: "banner.html", v: "m", w: 960, h: 240 },
  { soubor: "branding-640x192.png", sablona: "banner.html", v: "s", w: 640, h: 192 },
  { soubor: "logo-200x100.png", sablona: "logo.html", v: "rect", w: 200, h: 100, dpr: 4 },
  { soubor: "logo-square-512.png", sablona: "logo.html", v: "square", w: 512, h: 512 },
  { soubor: "mapy-icon-72x72.png", sablona: "logo.html", v: "icon", w: 72, h: 72, vw: 512, vh: 512, dpr: 1, pruhledne: true },
  { soubor: "mapy-icon-16x16.png", pixely: true, w: 16, h: 16, pruhledne: true },
];

// 16×16 se zmenšením rozmaže (prasklina i T jsou užší než pixel), proto je nakreslená ručně.
// G = zelená helma, W = bílá (T, prasklina), . = nic. Helma 11×14 se vloží na [2,1], kolem dostane bílý lem 1 px.
const IKONA_16 = [
  "....GGG....",
  "...WGGGGG..",
  ".GGGWGGGGG.",
  "GGGGGWGGGGG",
  "GGGGGGWGGGG",
  "GGGGGGGGGGG",
  ".GWWWWWWWG.",
  ".GWWWWWWWG.",
  ".GGGGWGGGG.",
  ".GGGGWGGGG.",
  "GGGGGWGGGGG",
  "GGGGGWGGGGG",
  "GGGGGWGGGGG",
  "..GGGWGGG..",
];
function pixelovaIkona(radky) {
  const S = 16;
  const m = Array.from({ length: S }, () => Array(S).fill("."));
  radky.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== ".") m[y + 1][x + 2] = ch; }));
  const tvar = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y][x] !== ".";
  const buf = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    if (m[y][x] === "G") buf.set([0x1f, 0x3d, 0x34, 255], i);
    else if (m[y][x] === "W" || tvar(x - 1, y) || tvar(x + 1, y) || tvar(x, y - 1) || tvar(x, y + 1)) buf.set([255, 255, 255, 255], i);
    else if (tvar(x - 1, y - 1) || tvar(x + 1, y - 1) || tvar(x - 1, y + 1) || tvar(x + 1, y + 1)) buf.set([255, 255, 255, 140], i); // roh lemu poloprůhledně
  }
  return sharp(buf, { raw: { width: S, height: S, channels: 4 } }).png().toBuffer();
}

const prohlizec = await chromium.launch({ channel: "chrome" });
const vysledky = [];
try {
  for (const u of UKOLY) {
    const vw = u.vw ?? u.w;
    const vh = u.vh ?? u.h;
    let snimek;
    let info = null;
    if (u.pixely) {
      snimek = await pixelovaIkona(IKONA_16);
    } else {
      const stranka = await prohlizec.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: u.dpr ?? 2 });
      await stranka.goto(`${ZAKLAD}/${u.sablona}?v=${u.v}`, { waitUntil: "networkidle" });
      info = await stranka.evaluate(() => window.pripraveno);
      snimek = await stranka.screenshot({ type: "png", omitBackground: !!u.pruhledne });
      await stranka.close();
    }

    const cil = path.join(VYSTUP, u.soubor);
    await sharp(snimek)
      .resize(u.w, u.h, { kernel: "lanczos3", fit: "fill" })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(cil);

    // Kontrola: přesný rozměr, alfa kanál a průhledné rohy u ikon, obsah uvnitř bezpečné zóny.
    const meta = await sharp(cil).metadata();
    const { data, info: raw } = await sharp(cil).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alfa = (x, y) => data[(y * raw.width + x) * 4 + 3];
    const rohy = [alfa(0, 0), alfa(raw.width - 1, 0), alfa(0, raw.height - 1), alfa(raw.width - 1, raw.height - 1)];
    let pruhlednych = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] === 0) pruhlednych++;
    const okraj = info && {
      vlevo: Math.round(info.obsah.x), vpravo: Math.round(vw - info.obsah.x - info.obsah.w),
      nahore: Math.round(info.obsah.y), dole: Math.round(vh - info.obsah.y - info.obsah.h),
    };
    const chyby = [];
    if (meta.width !== u.w || meta.height !== u.h) chyby.push(`rozměr ${meta.width}×${meta.height}`);
    if (u.pruhledne && (!meta.hasAlpha || rohy.some((a) => a !== 0))) chyby.push(`průhlednost: alfa ${meta.hasAlpha}, rohy ${rohy}`);
    if (okraj && Object.values(okraj).some((o) => o < 0)) chyby.push(`obsah přetéká ${JSON.stringify(okraj)}`);
    if (info?.fonty && !u.pruhledne && !info.fonty.some((f) => f.startsWith("Unbounded"))) chyby.push("nenačetlo se písmo Unbounded");
    // Firmy.cz zamítá branding s textem nebo logem.
    if (u.sablona === "banner.html" && info.text) chyby.push(`banner obsahuje text: „${info.text}“`);
    vysledky.push({
      soubor: u.soubor,
      rozmer: `${meta.width}×${meta.height}`,
      alfa: meta.hasAlpha ? `ano (${Math.round((pruhlednych / (raw.width * raw.height)) * 100)} % průhledných px)` : "ne",
      velikost: `${((await stat(cil)).size / 1024).toFixed(1)} kB`,
      "okraje obsahu (px plátna)": okraj ? `L ${okraj.vlevo} · P ${okraj.vpravo} · N ${okraj.nahore} · D ${okraj.dole}` : "pixelová kresba",
      kontrola: chyby.length ? `CHYBA: ${chyby.join("; ")}` : "OK",
    });
    if (u.v === "rect") console.log("Načtená písma:", [...new Set(info.fonty)].join(", "));
  }
} finally {
  await prohlizec.close();
  server.close();
}
console.table(vysledky);
if (vysledky.some((r) => r.kontrola !== "OK")) process.exitCode = 1;
