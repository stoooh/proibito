// Apre il sito costruito (cartella out/) in Chrome e controlla ciò che vede chi lo visita.
// Uso: npm run build && npm run controlla
// Con la sottocartella: BASE_PATH=/proibito npm run build && BASE_PATH=/proibito npm run controlla
// Una sola larghezza: npm run controlla -- 375 (oppure 820, 1440).
// Le schermate finiscono in controllo/. Se Chrome non è google-chrome, indicalo con CHROME=percorso.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";

const base = process.env.BASE_PATH || "";
const out = resolve("out");
if (!existsSync(join(out, "index.html")) || !readFileSync(join(out, "index.html"), "utf8").includes(`"${base}/_next/`)) {
  console.log(`In out/ non c'è il sito costruito con BASE_PATH="${base}". Prima: npm run build`);
  process.exit(1);
}
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const falliti = [];
let fatti = 0;
const verifica = (cosa, ok, trovato) => {
  fatti++;
  if (ok) return;
  falliti.push(cosa);
  console.log(`NO  ${cosa}${trovato === undefined ? "" : `: ${JSON.stringify(trovato)}`}`);
};

// ---------- Server che risponde come GitHub Pages ----------
const tipi = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".txt": "text/plain" };
const server = createServer((richiesta, risposta) => {
  const via = decodeURIComponent(new URL(richiesta.url, "http://x").pathname);
  const dentro = via === base || via.startsWith(`${base}/`);
  const file = join(out, via.slice(base.length) || "/");
  const trovato = dentro && (file === out || file.startsWith(out + sep)) && [file, `${file}.html`, join(file, "index.html")].find((f) => extname(f) && existsSync(f));
  const invia = trovato || join(out, "404.html");
  risposta.writeHead(trovato ? 200 : 404, { "content-type": tipi[extname(invia)] ?? "application/octet-stream" });
  risposta.end(readFileSync(invia));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const sito = `http://127.0.0.1:${server.address().port}${base}`;

// ---------- Chrome, guidato con il suo protocollo ----------
const profilo = mkdtempSync(join(tmpdir(), "proibito-"));
const chrome = spawn(process.env.CHROME || "google-chrome", ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${profilo}`, "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const porta = await new Promise((ok, no) => {
  let testo = "";
  chrome.stderr.on("data", (d) => {
    testo += d;
    const m = testo.match(/ws:\/\/127\.0\.0\.1:(\d+)/);
    if (m) ok(m[1]);
  });
  chrome.on("error", no);
  chrome.on("exit", () => no(new Error(`Chrome si è chiuso: ${testo}`)));
});
const scheda = (await fetch(`http://127.0.0.1:${porta}/json`).then((r) => r.json())).find((s) => s.type === "page");
const ws = new WebSocket(scheda.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let numero = 0;
const attese = new Map();
let errori = [];
let scaricati = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) return attese.get(m.id)(m);
  const p = m.params;
  if (m.method === "Runtime.exceptionThrown") errori.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && p.type === "error") errori.push(p.args.map((a) => a.value ?? a.description).join(" "));
  if (m.method === "Network.responseReceived") {
    scaricati.push(p.response.url);
    if (p.response.status >= 400) errori.push(`${p.response.status} ${p.response.url}`);
  }
};
const cdp = (method, params = {}) =>
  new Promise((ok, no) => {
    attese.set(++numero, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
    ws.send(JSON.stringify({ id: numero, method, params }));
  });
const leggi = async (expression) => {
  const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.exception?.description}\n${expression}`);
  return r.result.value;
};
/** Aspetta che una condizione diventi vera, al massimo 6 secondi. */
const finche = async (espressione) => {
  for (let i = 0; i < 60; i++) {
    if (await leggi(espressione)) return true;
    await pausa(100);
  }
  return false;
};
const apri = async (via) => {
  await cdp("Page.navigate", { url: "about:blank" });
  errori = [];
  scaricati = [];
  await cdp("Page.navigate", { url: sito + via });
  await finche("location.href !== 'about:blank' && document.readyState === 'complete'");
  await pausa(300);
};
const schermo = (width, height) => cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
const movimento = (value) => cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value }] });
mkdirSync("controllo", { recursive: true });
const foto = async (nome, intera = false) => writeFileSync(`controllo/${nome}.jpg`, Buffer.from((await cdp("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: intera, ...(intera && { clip: { x: 0, y: 0, scale: 1, width: await leggi("innerWidth"), height: await leggi("document.documentElement.scrollHeight") } }) })).data, "base64"));

// Se Chrome si chiude a metà, le risposte attese non arrivano più: meglio fermarsi.
let finito = false;
chrome.once("exit", () => {
  if (finito) return;
  console.log("NO  Chrome si è chiuso durante il controllo");
  process.exit(1);
});

// ---------- Controlli ----------
const nomiScene = ["negroni", "vino", "pinsa"];

/** Porta la pagina a un punto della scena: 0 = appena arrivata, 1 = finita. */
const vaiAScena = (nome, punto) =>
  leggi(`(() => { const s = document.getElementById("${nome}"); let y = 0; for (let e = s; e; e = e.offsetParent) y += e.offsetTop; scrollTo({ top: y + (s.offsetHeight - innerHeight) * ${punto}, behavior: "instant" }); })()`);
const fotogramma = (nome) => `Number(document.getElementById("${nome}")?.dataset.fotogramma ?? -1)`;
/** L'elemento è dentro lo schermo e non trasparente. */
const siVede = (selettore) =>
  leggi(`(() => { const e = document.querySelector(${JSON.stringify(selettore)}); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && e.checkVisibility({ opacityProperty: true }); })()`);

async function pagine(larghezza) {
  for (const via of ["/", "/menu", "/prenota", "/privacy", "/non-esiste"]) {
    const dove = `${via} a ${larghezza}`;
    await apri(via);
    // Attraversa tutta la pagina, così partono anche le immagini pigre.
    await leggi(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); } })()`);
    await pausa(500);
    verifica(`${dove}: niente scorrimento orizzontale`, await leggi("document.documentElement.scrollWidth <= innerWidth"), await leggi("document.documentElement.scrollWidth"));
    verifica(`${dove}: nessuna immagine rotta`, await leggi("[...document.images].filter((i) => i.checkVisibility()).every((i) => i.complete && i.naturalWidth > 0)"));
    await leggi(`scrollTo({ top: 0, behavior: "instant" })`);
    await foto(`pagina${via.replace("/", "-")}-${larghezza}`, true);
    const veri = errori.filter((e) => !(via === "/non-esiste" && e.startsWith("404") && e.endsWith(via)));
    verifica(`${dove}: nessun errore`, veri.length === 0, veri);
    const link = await leggi("[...document.links].map((a) => a.href).filter((h) => h.startsWith(location.origin) && !h.startsWith(location.href + '#'))");
    const mancanti = await leggi("[...document.links].filter((a) => a.getAttribute('href').startsWith('#')).map((a) => a.hash.slice(1)).filter((id) => !document.getElementById(id))");
    verifica(`${dove}: i link interni alla pagina hanno una meta`, mancanti.length === 0, mancanti);
    for (const l of new Set(link)) {
      const [pagina, ancora] = l.split("#");
      const r = await fetch(pagina);
      const testo = await r.text();
      verifica(`${dove}: il link ${l} funziona`, r.ok && (!ancora || testo.includes(`id="${ancora}"`)));
    }
  }
}

async function primaSchermata(larghezza) {
  await apri("/");
  await pausa(1200);
  await foto(`home-${larghezza}`);
  const testo = await leggi(`(() => { const t = [...document.querySelectorAll("main :is(h1, p)")]; return t.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.top >= 0 && r.bottom <= innerHeight && e.checkVisibility({ opacityProperty: true }); }).map((e) => e.innerText).join(" | "); })()`);
  for (const parola of ["Cocktail, vino e pinse ad Ariccia", "Dal mercoledì alla domenica", "18:00", "01:00"])
    verifica(`prima schermata a ${larghezza}: si legge "${parola}"`, testo.includes(parola), testo);
}

async function scene(larghezza) {
  await apri("/");
  const immagini = () => new Set(scaricati.filter((u) => u.includes("/scene/")));
  verifica(`home a ${larghezza}: all'apertura scarica solo la prima scena`, [...immagini()].every((u) => u.includes("negroni")), immagini().size);
  for (const nome of nomiScene) {
    const dove = `scena ${nome} a ${larghezza}`;
    await vaiAScena(nome, 0.28);
    verifica(`${dove}: a metà strada è a metà`, await finche(`Math.abs(${fotogramma(nome)} - 19.5) < 3`), await leggi(fotogramma(nome)));
    await foto(`${nome}-meta-${larghezza}`);
    verifica(`${dove}: il link non si tocca finché non si vede`, await leggi(`(() => { const a = document.querySelector("#${nome} [data-voce] a"), r = a.getBoundingClientRect(); return document.elementFromPoint(r.x + 5, r.y + r.height / 2) !== a; })()`));
    await vaiAScena(nome, 0.6);
    verifica(`${dove}: arriva alla fine`, await finche(`${fotogramma(nome)} === 39`), await leggi(fotogramma(nome)));
    await pausa(200);
    verifica(`${dove}: si vedono nome e prezzo`, await siVede(`#${nome} [data-voce]`));
    await foto(`${nome}-fine-${larghezza}`);
    verifica(`${dove}: il link si può toccare`, await leggi(`(() => { const a = document.querySelector("#${nome} [data-voce] a"), r = a.getBoundingClientRect(); return document.elementFromPoint(r.x + 5, r.bottom - 2) === a; })()`));
    // Trascinando di lato il drink si muove e la pagina resta ferma; lasciandolo torna al suo posto.
    const mossa = `Number(document.getElementById("${nome}").dataset.mossa)`;
    const mouse = (type, x) => cdp("Input.dispatchMouseEvent", { type, x, y: Math.round(alto * 0.4), button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
    const alto = await leggi("innerHeight");
    const partenza = Math.round(larghezza * 0.6);
    const prima = await leggi("scrollY");
    await mouse("mousePressed", partenza);
    for (let i = 1; i <= 6; i++) await mouse("mouseMoved", partenza + i * 15);
    verifica(`${dove}: trascinando si muove`, await finche(`${mossa} >= 4`), await leggi(mossa));
    await pausa(400);
    await foto(`${nome}-mosso-${larghezza}`);
    await mouse("mouseReleased", partenza + 90);
    verifica(`${dove}: lasciandolo torna a posto`, await finche(`${mossa} === 0`), await leggi(mossa));
    verifica(`${dove}: trascinando la pagina resta ferma`, (await leggi("scrollY")) === prima);
    await vaiAScena(nome, 0.1);
    verifica(`${dove}: torna indietro`, await finche(`${fotogramma(nome)} >= 0 && ${fotogramma(nome)} < 12`), await leggi(fotogramma(nome)));
  }
}

/** Con il dito: di lato muove il drink, in verticale scorre la pagina. */
async function tocco() {
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
  await apri("/");
  await vaiAScena("negroni", 0.6);
  await finche(`${fotogramma("negroni")} === 39 && !!document.querySelector("#negroni[data-mobile]")`);
  const dito = async (dx, dy) => {
    const punto = (i) => (i === undefined ? [] : [{ x: 180 + (dx * i) / 8, y: 330 + (dy * i) / 8 }]);
    await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: punto(0) });
    for (let i = 1; i <= 8; i++) {
      await cdp("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: punto(i) });
      await pausa(16);
    }
    await pausa(150);
    const mossa = await leggi(`Number(document.getElementById("negroni").dataset.mossa)`);
    await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: punto() });
    return mossa;
  };
  const prima = await leggi("scrollY");
  const mossa = await dito(120, 0);
  verifica("con il dito di lato il drink si muove", mossa >= 4, mossa);
  verifica("con il dito di lato la pagina resta ferma", (await leggi("scrollY")) === prima);
  await finche(`document.getElementById("negroni").dataset.mossa === "0"`);
  await dito(0, -200);
  await pausa(300);
  verifica("con il dito in verticale la pagina scorre", (await leggi("scrollY")) > prima + 50, (await leggi("scrollY")) - prima);
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
}

/** Telefoni bassi, con le barre del browser, o girati di lato: nome, prezzo e link devono starci. */
async function schermiPiccoli() {
  for (const [l, a] of [[375, 553], [360, 640], [390, 664], [844, 390], [844, 340], [667, 320]]) {
    await schermo(l, a);
    await apri("/");
    for (const nome of nomiScene) {
      await vaiAScena(nome, 0.6);
      await finche(`${fotogramma(nome)} === 39`);
      await pausa(400);
      const coperti = await leggi(`[...document.querySelectorAll("#${nome} [data-voce] :is(span, a)")].filter((e) => { const r = e.getBoundingClientRect(), v = e.style.pointerEvents; e.style.pointerEvents = "auto"; const sopra = document.elementFromPoint(r.x + 5, r.bottom - 2); e.style.pointerEvents = v; return sopra !== e; }).map((e) => e.innerText)`);
      verifica(`scena ${nome} a ${l}x${a}: nome, prezzo e link non sono coperti`, coperti.length === 0, coperti);
      await foto(`piccolo-${nome}-${l}x${a}`);
    }
  }
}

/** Le categorie visibili adesso, dall'id. */
const categorie = () => leggi(`[...document.querySelectorAll("#categorie > section")].filter((s) => s.checkVisibility({ contentVisibilityAuto: true }) && s.getBoundingClientRect().height > 100).map((s) => s.id).join()`);

async function menu(larghezza) {
  const dove = `menu a ${larghezza}`;
  await apri("/menu");
  verifica(`${dove}: si apre sulla prima categoria`, (await categorie()) === "promo", await categorie());
  await apri("/menu#pinse");
  verifica(`${dove}: /menu#pinse mostra solo le pinse`, (await categorie()) === "pinse", await categorie());
  verifica(`${dove}: avviso allergeni nella schermata`, await siVede("#categorie > p"));
  verifica(`${dove}: titolo della categoria nella schermata`, await siVede("#titolo-pinse"));
  await foto(`menu-pinse-${larghezza}`);
  await leggi(`document.querySelector('nav a[href="#cocktail"]').click()`);
  await pausa(300);
  verifica(`${dove}: l'indice cambia categoria`, (await categorie()) === "cocktail", await categorie());
  verifica(`${dove}: l'indice segna la categoria`, (await leggi(`document.querySelector("nav [aria-current]").hash`)) === "#cocktail");
  await foto(`menu-cocktail-${larghezza}`);
  await leggi(`document.querySelector("#cocktail > a").click()`);
  await pausa(300);
  verifica(`${dove}: "Continua" apre la categoria seguente`, (await categorie()) === "spina", await categorie());
  verifica(`${dove}: "Continua" riporta in alto`, await siVede("#titolo-spina"));
  await leggi("history.back()");
  await pausa(300);
  verifica(`${dove}: indietro`, (await categorie()) === "cocktail", await categorie());
  // La ricerca nella pagina annuncia così la sezione in cui ha trovato il testo.
  await leggi(`document.getElementById("whisky").dispatchEvent(new Event("beforematch", { bubbles: true }))`);
  await pausa(300);
  verifica(`${dove}: la ricerca del browser apre la categoria trovata`, (await categorie()) === "whisky", await categorie());
  verifica(`${dove}: le altre restano trovabili`, await leggi(`document.getElementById("pinse").getAttribute("hidden") === "until-found"`));

  await leggi("history.back()");
  await pausa(300);
  verifica(`${dove}: indietro dopo la ricerca`, (await categorie()) === "cocktail", await categorie());

  // Da un'altra pagina si torna alla categoria lasciata.
  await leggi(`[...document.links].find((a) => a.pathname.endsWith("/privacy")).click()`);
  await finche(`document.querySelector("h1").innerText === "Privacy"`);
  await leggi("history.back()");
  verifica(`${dove}: indietro da un'altra pagina`, (await finche(`!!document.querySelector("#categorie[data-pronte]")`)) && (await categorie()) === "cocktail", await leggi("location.href"));
  await leggi(`document.querySelector('a[href="#contenuto"]').click()`);
  await pausa(300);
  verifica(`${dove}: "Vai al contenuto" non cambia categoria`, (await categorie()) === "cocktail", await categorie());
  await apri("/menu#pinse");
  await leggi(`document.querySelector('header nav a[href$="/menu"]').click()`);
  await pausa(500);
  verifica(`${dove}: "Menu" nella testata torna alla prima categoria`, (await categorie()) === "promo", await categorie());
  await apri("/menu#pinse");
  await leggi(`scrollTo({ top: 700, behavior: "instant" })`);
  await pausa(300);
  verifica(`${dove}: l'indice resta visibile scorrendo`, await leggi(`(() => { const a = document.querySelector("nav [aria-current]"), r = a.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === a; })()`));

  // Dalla home al menu, con gli stessi prezzi.
  const righe = (dentro) => leggi(`[...document.querySelectorAll("${dentro} li")].map((r) => r.innerText)`);
  await apri("/menu#aperitivo");
  const formule = await righe("#aperitivo");
  await apri("/");
  verifica(`${dove}: l'aperitivo in home ha voci e prezzi del menu`, formule.length > 0 && (await righe("main")).join() === formule.join(), await righe("main"));
  for (const nome of nomiScene) {
    await apri("/");
    const [voce, prezzo] = await leggi(`[...document.querySelectorAll("#${nome} [data-voce] span")].slice(0, 2).map((p) => p.innerText)`);
    const categoria = await leggi(`document.querySelector("#${nome} [data-voce] a").hash.slice(1)`);
    await leggi(`document.querySelector("#${nome} [data-voce] a").click()`);
    verifica(`${dove}: dalla scena ${nome} si apre la sua categoria`, (await finche(`location.pathname.endsWith("/menu") && !!document.querySelector("#categorie[data-pronte]")`)) && (await pausa(400), await categorie()) === categoria, await categorie());
    const testo = await leggi(`document.getElementById("${categoria}").innerText`);
    const nelMenu = testo.replaceAll("\n", " ").split(voce)[1]?.match(/[\d,]+\s€/)?.[0];
    verifica(`${dove}: ${voce} costa ${prezzo} anche nel menu`, nelMenu === prezzo, nelMenu);
  }
}

/** Con Maiusc+Tab si torna su una scena già coperta dalla successiva. */
async function tastiera(larghezza) {
  await apri("/");
  await leggi(`document.querySelector("#vino [data-voce] a").focus()`);
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9, modifiers: 8 });
  await pausa(400);
  verifica(`tastiera a ${larghezza}: il link a fuoco si vede`, await leggi(`(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return !!a.closest("#negroni") && document.elementFromPoint(r.x + 5, r.y + r.height / 2) === a; })()`));
}

/** Le immagini che si riempiono scorrendo: al massimo 4 MB. Con quelle del trascinamento e le grandi: al massimo 9. */
function peso() {
  const cartella = join(out, "scene");
  const mega = (file) => file.reduce((somma, f) => somma + statSync(join(cartella, f)).size, 0) / 1e6;
  const file = readdirSync(cartella);
  const scorrono = file.filter((f) => /^[a-z]+-\d+\.webp$/.test(f));
  verifica("ci sono tutte le immagini delle scene", scorrono.length === 120 && file.length === 120 + 35 + 16 + 35 + 3, file.length);
  verifica("le immagini che scorrono pesano al massimo 4 MB", mega(scorrono) <= 4, mega(scorrono));
  verifica("tutte le immagini delle scene pesano al massimo 9 MB", mega(file) <= 9, mega(file));
}

async function senzaMovimento(larghezza) {
  await movimento("reduce");
  await apri("/");
  for (const nome of nomiScene) {
    const dove = `senza movimento, ${nome} a ${larghezza}`;
    await vaiAScena(nome, 0);
    verifica(`${dove}: immagine finale`, await finche(`${fotogramma(nome)} === 39`), await leggi(fotogramma(nome)));
    verifica(`${dove}: una sola schermata`, await leggi(`document.getElementById("${nome}").offsetHeight <= innerHeight + 1`));
    verifica(`${dove}: nome e prezzo`, await siVede(`#${nome} [data-voce]`));
    await pausa(200);
    await foto(`fermo-${nome}-${larghezza}`);
  }
  await movimento("no-preference");
}

async function senzaJavaScript() {
  await cdp("Emulation.setScriptExecutionDisabled", { value: true });
  await apri("/");
  for (const nome of nomiScene) {
    await vaiAScena(nome, 0);
    await pausa(400);
    verifica(`senza JavaScript, ${nome}: immagine finale`, await leggi(`(() => { const i = document.querySelector("#${nome} img"); return !!i && i.naturalWidth > 0 && i.src.includes("${nome}-39"); })()`));
    verifica(`senza JavaScript, ${nome}: nome e prezzo`, await siVede(`#${nome} [data-voce]`));
    await foto(`senza-js-${nome}`);
  }
  await apri("/menu");
  verifica("senza JavaScript: il menu mostra tutte le 18 categorie", (await categorie()).split(",").length === 18, await categorie());
  await cdp("Emulation.setScriptExecutionDisabled", { value: false });
}

try {
  for (const d of ["Runtime", "Network", "Page"]) await cdp(`${d}.enable`);
  peso();
  const chiesta = Number(process.argv[2]) || 0;
  for (const [l, a] of [[375, 667], [820, 1180], [1440, 900]]) {
    if (chiesta && chiesta !== l) continue;
    await schermo(l, a);
    await pagine(l);
    await primaSchermata(l);
    await scene(l);
    await menu(l);
    await tastiera(l);
    await senzaMovimento(l);
  }
  if (!chiesta || chiesta === 375) {
    await schermo(375, 667);
    await senzaJavaScript();
    await schermo(375, 667);
    await tocco();
    await schermiPiccoli();
  }
} catch (e) {
  falliti.push(e.message);
  console.log(`NO  controllo interrotto: ${e.stack}`);
} finally {
  finito = true;
  ws.close();
  const chiuso = new Promise((r) => chrome.once("exit", r));
  chrome.kill();
  await chiuso;
  rmSync(profilo, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  server.close();
}
console.log(falliti.length ? `${falliti.length} problemi su ${fatti} controlli` : `Tutto a posto: ${fatti} controlli`);
process.exit(falliti.length ? 1 : 0);
