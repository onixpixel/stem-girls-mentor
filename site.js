// Versiones ?v= en cada import local: GitHub Pages cachea los módulos unos
// 10 minutos y una mezcla de index.html nuevo + site.js viejo dejó los
// botones sin handler en el celular (prueba real 2026-12-27). Al cambiar
// cualquier archivo local, subir este número en TODOS los imports y en
// index.html.
import { App, cleanRouteText } from "./app.js?v=8";
import { CATALOG } from "./data/catalog.js?v=8";
import { guardReply } from "./guard.js?v=8";
import { answeredText, installGroqFallback, mountGroqSettings } from "./fallback.js?v=8";

// Avisa al script clásico de index.html que el módulo sí cargó: su respaldo
// por delegación solo actúa si esto nunca pasa (caché vieja o error).
window.__sgmReady = true;

const $ = (s) => document.querySelector(s);
const T = {
  es: { warn: "Cuídate: no escribas tu nombre, tu escuela, tu casa, tu teléfono ni tu correo.", sub: "¿Te gusta la ciencia? Aquí haces tu camino, paso a paso. Es gratis.", steps: "1. Cuéntame de ti.  2. Toca «Pedir mi ruta».  3. Tu mentora te da ideas. Tú eliges.", about: "1. Cuéntame de ti", age: "¿Cuántos años tienes?", likes: "¿Qué te gusta? (ejemplo: el espacio)", goal: "¿Qué quieres ser? (ejemplo: ingeniera)", hours: "¿Cuántas horas libres tienes cada semana?", send: "2. Pedir mi ruta", route: "Mi ruta", empty: "Aquí vas a ver tu ruta cuando la guardes.", project: "Proyecto para practicar", week: "Mi semana", lib: "Ideas para ti", course: "Clase gratis", opportunity: "Programa o beca", ages: "Edad", place: "¿Dónde?", lastDay: "Último día para entrar", mentor: "3. Habla con tu mentora", safe: "Si tienes menos de 18 años, pide ayuda a una persona adulta. Revisen juntas antes de entrar a un programa.", ready: "Tu mentora ya puede hablar contigo. Escribe abajo.", key: "Falta un paso de una persona adulta: abrir «Para una persona adulta» abajo y tocar «Conectar gratis».", fail: "Tu mentora no pudo cargar. Igual puedes ver las ideas de abajo.", adultTitle: "Para una persona adulta", adultAbout: "Toca «Conectar gratis» una vez. No necesitas saber inglés. Las niñas no tocan esto.", adultConnect: "Conectar gratis", adultMore: "Ver más opciones", adultWait: "Abriendo la conexión gratis… entra con tu correo y acepta. Luego vuelves sola a esta página.", adultNoConnect: "Este botón no se pudo abrir aquí. Prueba en la página pública.", adultDone: "Listo: ya está conectado. Las niñas ya pueden hablar con su mentora.", chatPlaceholder: "Escribe aquí…", chatSend: "Enviar", chatNew: "Chat nuevo", firstMsg: "Hola 💫 Cuéntame qué te gusta y te armo tu primera ruta. Si eres menor de 18, pide ayuda a una persona adulta de confianza.", needAdultMsg: "Falta un paso de una persona adulta: abrir «Para una persona adulta» abajo y tocar «Conectar gratis». Después hablamos.", readyMsg: "¡Listo! Ya podemos hablar.", doneMsg: "¡Listo! Armé ideas para ti. Toca «Guardar mi ruta» para verlas abajo.", tiredMsg: "Estoy cansada, espera un minuto y toca otra vez. Igual puedes tocar «Guardar mi ruta» para ver ideas para ti.", saveRoute: "Guardar mi ruta", saveAsk: "¿Guardo tu ruta?", yes: "Sí, guardar", no: "No", saved: "¡Listo! Tu ruta quedó guardada abajo, en «Mi ruta».", saveError: "No se pudo guardar. Toca otra vez «Guardar mi ruta».", sending: "Enviando… tu mentora está pensando.", notSent: "Todavía no se envió. Revisa abajo: una persona adulta debe tocar «Conectar gratis».", steering: "Escribe algo más…", steeringBtn: "Agregar", newChatTitle: "Empezar de nuevo", ask: (p) => `Tengo ${p.ageRange} años. Me gusta: ${p.interests || "la ciencia"}. Quiero estudiar: ${p.goal || "ingeniería"}. Tengo ${p.hoursPerWeek || 3} horas por semana. Arma mi ruta en español, con palabras fáciles.` },
  en: { warn: "Stay safe: do not type your name, school, home, phone, or email.", sub: "Do you like science? Build your path here, step by step. It is free.", steps: "1. Tell me about you.  2. Tap “Ask for my route”.  3. Your mentor gives you ideas. You choose.", about: "1. Tell me about you", age: "How old are you?", likes: "What do you like? (for example: space)", goal: "What do you want to be? (for example: an engineer)", hours: "How many free hours do you have each week?", send: "2. Ask for my route", route: "My route", empty: "Your route will show here when you save it.", project: "Practice project", week: "My week", lib: "Ideas for you", course: "Free class", opportunity: "Program or scholarship", ages: "Ages", place: "Where?", lastDay: "Last day to join", mentor: "3. Talk to your mentor", safe: "If you are under 18, ask a grown-up for help. Check together before you join a program.", ready: "Your mentor can talk with you now. Type below.", key: "One adult step is missing: open “For a grown-up” below and tap “Connect for free”.", fail: "Your mentor could not load. You can still see the ideas below.", adultTitle: "For a grown-up", adultAbout: "Tap “Connect for free” once. Girls do not touch this.", adultConnect: "Connect for free", adultMore: "See more options", adultWait: "Opening the free connection… sign in with your email and accept. Then you come back here by yourself.", adultNoConnect: "This button could not open here. Try the public page.", adultDone: "Done: it is connected. Girls can now talk to their mentor.", chatPlaceholder: "Type here…", chatSend: "Send", chatNew: "New chat", firstMsg: "Hi! I am your mentor. Tell me what you like and we build your route.", needAdultMsg: "One adult step is missing: open “For a grown-up” below and tap “Connect for free”. Then we can talk.", readyMsg: "Done! We can talk now.", doneMsg: "Done! I made ideas for you. Tap “Save my route” to see them below.", tiredMsg: "I am tired, wait a minute and tap again. You can still tap “Save my route” to see ideas for you.", saveRoute: "Save my route", saveAsk: "Save your route?", yes: "Yes, save it", no: "No", saved: "Done! Your route is saved below, in “My route”.", saveError: "It could not save. Tap “Save my route” again.", sending: "Sending… your mentor is thinking.", notSent: "It did not send yet. Check below: a grown-up must tap “Connect for free”.", steering: "Type a little more…", steeringBtn: "Add", newChatTitle: "Start over", ask: (p) => `I am ${p.ageRange} years old. I like: ${p.interests || "science"}. I want to study: ${p.goal || "engineering"}. I have ${p.hoursPerWeek || 3} hours a week. Build my route in English, with easy words.` },
};
const P = App.page.profile;
let status = null;
// Respaldo Groq: la llave vive solo en este navegador (fallback.js).
const groqUI = mountGroqSettings($("#groq-settings"), { getLang: () => P.lang });

// --- Nada técnico en la vista principal -------------------------------------
// El runtime escribe burbujas del SISTEMA en inglés (saludo inicial, guía sin
// llave, "Connected to OpenRouter. Your new key is saved…", errores 429).
// Antes un regex amplio (API key|LLM|AI provider…) reemplazaba CUALQUIER
// burbuja que lo contuviera por el saludo: en un celular real la burbuja
// "Connected to OpenRouter…" no coincidía y quedó visible, y cada turno que
// fallaba (429 del modelo gratis, sin plan B en ese navegador) se convertía
// en el mismo "¡Hola! Soy tu mentora…" repetido, tapando el error real.
// Ahora SOLO se tocan burbujas del sistema con frases exactas conocidas, y
// cada una se reemplaza por su mensaje simple (nunca por el saludo, salvo el
// saludo inicial antes del primer mensaje de la niña). Una respuesta real de
// la mentora nunca se reemplaza, aunque mencione llaves o modelos.
const SYSTEM_BUBBLES = [
  // Conectado: se muestra una sola vez como "¡Listo! Ya podemos hablar."
  { kind: "ready", re: /^Connected to (OpenRouter|Otari)\. Your new key is saved in this browser/ },
  // Sin llave / llave sin aplicar / falta modelo: paso de persona adulta.
  // Burbuja inicial del runtime: título del sitio + guía en inglés sin llave.
  // Antes el regex anclado al inicio no coincidía por el título y quedaba visible.
  { kind: "greeting", re: /(^|\n)\s*To start, (connect|add) an AI provider\b/ },
  { kind: "adult", re: /(^|\n)\s*⚠️?\s*(Your API key is ready\. Select Save and start|Your model is ready\. Select Save and start|This site needs a model name)/ },
  { kind: "adult", re: /^⚠️?\s*The (OpenRouter|Otari) sign-in (failed|was not finished)/ },
  // Error del modelo (429 y demás): cansada, espera un minuto.
  { kind: "tired", re: /^⚠️.*(has reached its limit|receiving too many requests|Provider returned error|HTTP 429|answered HTTP \d|Backup also failed|The AI provider|is busy or unavailable|did not accept the key|refused the request)/s },
  // Parte interno de un agente ("Planificadora finished; reviewing…"):
  // no es respuesta para la niña; se muestra como listo, una sola vez.
  { kind: "done", re: /^(Planificadora|Planificador|Planner|Buscadora|Buscador|Mentora|Agent|Agente)\b[^\n]{0,160}\b(finished|reviewing|reviewed)\b/i },
  // Saludo inicial del manifiesto, solo antes del primer mensaje de la niña.
  { kind: "greeting", re: /Ask me anything to see the web of agents|website actions connected/ },
];
function systemKind(text) {
  const clean = String(text || "").trim();
  for (const { kind, re } of SYSTEM_BUBBLES) if (re.test(clean)) return kind;
  return null;
}
let adultMoreSummary = null;
function tidyAdultSettings() {
  const adult = $("#adult-settings");
  if (adult) adult.open = false;
  const body = document.querySelector(".ns-settings-body");
  if (!body || body.dataset.tidied) return;
  body.dataset.tidied = "1";
  const more = document.createElement("details");
  more.id = "adult-more";
  adultMoreSummary = document.createElement("summary");
  more.append(adultMoreSummary);
  for (const node of [...body.childNodes]) more.append(node);
  body.append(more);
}
function scrub() {
  const t = T[P.lang];
  if (adultMoreSummary && adultMoreSummary.textContent !== t.adultMore) adultMoreSummary.textContent = t.adultMore;
  const input = $("#ns-input");
  if (input) {
    const steering = /Add guidance|Escribe algo|Type a little/.test(input.placeholder || "");
    const ph = steering ? t.steering : t.chatPlaceholder;
    if (input.placeholder !== ph) input.placeholder = ph;
  }
  const send = $("#ns-send");
  if (send) {
    const steering = /^(Update|Agregar|Add)$/.test(send.textContent.trim());
    const label = steering ? t.steeringBtn : t.chatSend;
    if (send.textContent !== label) send.textContent = label;
    if (send.title !== label) send.title = label;
  }
  const fresh = $("#ns-newchat");
  if (fresh) {
    if (fresh.textContent !== t.chatNew) fresh.textContent = t.chatNew;
    if (fresh.title !== t.newChatTitle) fresh.title = t.newChatTitle;
  }
  // Burbujas: solo sistema exacto. Saludo y "ya podemos hablar" una sola vez;
  // duplicados seguidos del mismo mensaje simple se quitan.
  const seenOnce = new Set();
  let userSeen = false;
  let lastSimple = "";
  let lastUserText = null; // burbuja de la niña anterior sin respuesta entre medio
  for (const bubble of [...document.querySelectorAll("#ns-msgs .ns-msg")]) {
    if (bubble.classList.contains("ns-turn-status")) continue; // línea transitoria del runtime
    if (bubble.classList.contains("user")) {
      userSeen = true; lastSimple = "";
      // Dos burbujas seguidas idénticas de la niña = doble envío, no dos
      // pedidos: se quita la segunda. Si entre medio hubo respuesta de la
      // mentora (aunque sea «cansada»), tocar otra vez sí se muestra.
      const userText = bubble.textContent.trim();
      if (userText && userText === lastUserText) { bubble.remove(); continue; }
      lastUserText = userText;
      continue;
    }
    if (!bubble.classList.contains("bot")) continue;
    lastUserText = null;
    const text = bubble.textContent.trim();
    // Burbuja que quedó en "…" tras responder: el turno terminó (o el plan B
    // ya avisó «Listo») pero el runtime no pintó texto final, solo la
    // herramienta de guardar. No se deja en puntos: mensaje simple una vez.
    // Mientras el turno sigue activo y aún no responde, se respeta (está
    // pensando) salvo que lleve demasiado en puntos.
    if (userSeen && /^[.…\s]+$/.test(text)) {
      const since = Number(bubble.dataset.ellipsisSince || 0) || Date.now();
      bubble.dataset.ellipsisSince = String(since);
      const answered = /^(Listo|Done)\b/.test($("#fallback-status")?.textContent?.trim() || "");
      const active = document.querySelector(".ns-inputbar")?.dataset.turnActive === "true";
      const stuck = Date.now() - since > 30000;
      if ((!active || stuck || (answered && Date.now() - since > 2500)) && lastSimple !== t.doneMsg && !seenOnce.has(t.doneMsg)) {
        bubble.textContent = t.doneMsg;
        bubble.dataset.systemKind = "done";
        seenOnce.add(t.doneMsg);
        lastSimple = t.doneMsg;
      } else if (seenOnce.has(t.doneMsg) || lastSimple === t.doneMsg) {
        bubble.remove();
      }
      continue;
    }
    let kind = systemKind(text);
    if (kind === "greeting" && userSeen) kind = /To start, (connect|add) an AI provider/.test(text) ? "adult" : null;
    if (!kind) {
      // Ya es un mensaje simple nuestro: saludo/listo/adulta una sola vez en
      // todo el chat; «cansada» solo no se duplica seguida (si la niña toca
      // otra vez y vuelve a fallar, el nuevo aviso sí se muestra).
      if ([t.firstMsg, t.readyMsg, t.doneMsg, t.needAdultMsg, t.tiredMsg].includes(text)) {
        const onceOnly = text !== t.tiredMsg;
        if ((onceOnly && seenOnce.has(text)) || lastSimple === text) { bubble.remove(); continue; }
        seenOnce.add(text); lastSimple = text;
      } else lastSimple = "";
      continue;
    }
    const simple = kind === "ready" ? t.readyMsg
      : kind === "done" ? t.doneMsg
      : kind === "tired" ? t.tiredMsg
      : kind === "greeting" ? t.firstMsg
      : t.needAdultMsg;
    if ((kind === "ready" || kind === "greeting" || kind === "done") && seenOnce.has(simple)) { bubble.remove(); continue; }
    // Seguidos idénticos se quitan también si es «cansada»: dos errores 429
    // sin un nuevo pedido entre medio son el mismo turno duplicado. Un
    // reintento real trae primero otra burbuja de la niña y sí se muestra.
    if (lastSimple === simple) { bubble.remove(); continue; }
    seenOnce.add(simple);
    lastSimple = simple;
    if (bubble.textContent !== simple) bubble.textContent = simple;
    bubble.dataset.systemKind = kind;
  }
  for (const el of document.querySelectorAll(".ns-action-status, .ns-llmbadge, .ns-turn-status-text")) {
    if (el.style.display !== "none") el.style.display = "none";
  }
  const saveBtn = $("#save-route-btn");
  if (saveBtn && saveBtn.textContent !== t.saveRoute) saveBtn.textContent = t.saveRoute;
}
let scrubbing = false;
const observer = new MutationObserver(() => {
  if (scrubbing) return;
  scrubbing = true;
  (window.requestAnimationFrame || ((fn) => setTimeout(fn, 0)))(() => { try { scrub(); } finally { scrubbing = false; } });
});
observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title"] });
setInterval(scrub, 500);

// Confirmación simple en la página (sin <dialog>: showModal puede fallar
// en silencio si ya hay un modal o el navegador lo bloquea, y el botón
// parecía no hacer nada).
function askSave(titles) {
  const t = T[P.lang];
  return new Promise((resolve) => {
    document.querySelector(".save-overlay")?.remove();
    const overlay = document.createElement("div");
    overlay.className = "save-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    const box = document.createElement("div");
    box.className = "save-dialog";
    const h = document.createElement("h2"); h.textContent = t.saveAsk;
    const list = document.createElement("p"); list.textContent = titles.join(" · ");
    const yes = document.createElement("button"); yes.type = "button"; yes.className = "save-yes"; yes.textContent = t.yes;
    const no = document.createElement("button"); no.type = "button"; no.className = "ghost-btn save-no"; no.textContent = t.no;
    const done = (v) => { overlay.remove(); resolve(v); };
    box.append(h, list, yes, no);
    overlay.append(box);
    document.body.append(overlay);
    yes.focus();
    overlay.dataset.ready = "1";
    overlay._done = done;
  });
}

// Botón visible: si el modelo no guarda solo, la niña guarda con un toque.
function routeFromChat() {
  const simpleMsgs = [T.es.firstMsg, T.en.firstMsg, T.es.readyMsg, T.en.readyMsg,
    T.es.doneMsg, T.en.doneMsg, T.es.needAdultMsg, T.en.needAdultMsg, T.es.tiredMsg, T.en.tiredMsg];
  const bots = [...document.querySelectorAll("#ns-msgs .ns-msg.bot")]
    .map((b) => b.textContent.trim())
    .filter((text) => text && !/^[.…\s]+$/.test(text) && !systemKind(text) && !simpleMsgs.includes(text));
  const all = bots.join("\n");
  const allowed = new Set([...App.page.catalog("course").items, ...App.page.catalog("opportunity").items].map((r) => r.id));
  const found = CATALOG.filter((r) => allowed.has(r.id) && all.toLowerCase().includes(r.title.split(":")[0].split("(")[0].trim().toLowerCase()));
  const fits = [...App.page.catalog("course").items.slice(0, 2), ...App.page.catalog("opportunity").items.slice(0, 1)];
  const resources = (found.length ? found : fits).slice(0, 5);
  return {
    resourceIds: resources.map((r) => r.id),
    titles: resources.map((r) => r.title),
    // Nunca la última burbuja entera: puede ser el parte interno de un
    // agente o el aviso de exclusión. cleanRouteText extrae solo el tramo
    // del proyecto/semana o pone el simple según su interés.
    project: cleanRouteText(all, P, "project"),
    weekPlan: cleanRouteText(all, P, "week"),
  };
}
let saving = false;
async function saveRouteFlow() {
  if (saving) return;
  saving = true;
  const note = $("#save-route-note");
  try {
    const route = routeFromChat();
    if (!await askSave(route.titles)) return;
    App.page.saveRoute(route);
    render();
    if (note) note.textContent = T[P.lang].saved;
    $("#route")?.scrollIntoView?.({ behavior: "smooth" });
  } catch (error) {
    console.error(error);
    if (note) note.textContent = T[P.lang].saveError;
  } finally {
    saving = false;
  }
}

// Envío real del chat: UN solo disparo y a esperar la evidencia.
//
// Causa de la duplicación vista el 2026-12-27 (perfil x2, «cansada» x2):
// el runtime valida el modelo de forma asíncrona (fetch a /models) ANTES de
// vaciar la caja y pintar la burbuja de la niña, y no bloquea un segundo
// envío mientras valida. La versión anterior tocaba Enviar, esperaba 700 ms,
// no veía evidencia si la validación tardaba más (modelo saturado/red lenta)
// y disparaba Enter como reintento: dos turnos idénticos, dos burbujas y
// dos errores 429. Ahora se toca Enviar una sola vez y se espera a que
// aparezca la burbuja (o el aviso de persona adulta si falta la llave).
// Nunca se reintenta a ciegas: si no hay evidencia, no se sabe si el turno
// va en camino, y reenviar es justo lo que duplicaba.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(selector, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const el = $(selector);
    if (el) return el;
    await sleep(200);
  }
  return null;
}
let sending = false;
let lastRouteText = "";
let lastRouteAt = 0;
let pendingScheduledText = "";
// Si pidió su ruta antes de conectar, al conectar se reenvía sola una vez.
let pendingRoute = "";
try { pendingRoute = sessionStorage.getItem("sgm-pending-route") || ""; } catch {}
function setPendingRoute(text) {
  pendingRoute = text || "";
  try {
    if (pendingRoute) sessionStorage.setItem("sgm-pending-route", pendingRoute);
    else sessionStorage.removeItem("sgm-pending-route");
  } catch {}
}
function turnActive() {
  return document.querySelector(".ns-inputbar")?.dataset.turnActive === "true";
}
function countBubbles(selector, match) {
  return [...document.querySelectorAll(selector)].filter(match).length;
}
async function sendToChat(text, { fromPending = false } = {}) {
  if (sending) return false;
  // El reenvío pendiente ya viene en camino: un toque manual con el mismo
  // texto en esa ventana no manda otro turno.
  if (!fromPending && pendingScheduledText && pendingScheduledText === text) return false;
  const note = $("#save-route-note");
  // Doble toque mientras la mentora trabaja en el mismo pedido: el runtime
  // lo tomaría como «steering» y pintaría otra burbuja idéntica.
  if (text === lastRouteText && Date.now() - lastRouteAt < 30000 && turnActive()) {
    if (note) note.textContent = T[P.lang].sending;
    return false;
  }
  sending = true;
  try {
    const input = await waitFor("#ns-input");
    const sendBtn = await waitFor("#ns-send");
    if (!input || !sendBtn) { if (note) note.textContent = T[P.lang].fail; return false; }
    // Sin llave en ESTE navegador no se toca Enviar: el runtime solo
    // agregaría el aviso técnico y el pedido queda pendiente para
    // reenviarse solo, una vez, al conectar.
    for (let i = 0; i < 15 && status === null; i++) await sleep(200);
    if (status === "key" || status === "fail") {
      setPendingRoute(text);
      if (note) note.textContent = status === "key" ? T[P.lang].notSent : T[P.lang].fail;
      if (status === "key") {
        const adult = $("#adult-settings");
        if (adult) { adult.open = true; adult.scrollIntoView?.({ behavior: "smooth" }); }
      }
      return false;
    }
    if (note) note.textContent = T[P.lang].sending;
    const userBefore = countBubbles("#ns-msgs .ns-msg.user", (b) => b.textContent.trim() === text);
    const adultBefore = countBubbles("#ns-msgs .ns-msg.bot",
      (b) => systemKind(b.textContent) === "adult" || b.textContent.trim() === T[P.lang].needAdultMsg);
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
    if (setter) setter.call(input, text); else input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.focus();
    sendBtn.click(); // único disparo: jamás Enter de reintento
    // Esperar la evidencia. La validación del modelo puede tardar segundos
    // con el modelo saturado; la burbuja llega cuando el turno arranca.
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline) {
      const userNow = countBubbles("#ns-msgs .ns-msg.user", (b) => b.textContent.trim() === text);
      if (userNow > userBefore) {
        lastRouteText = text;
        lastRouteAt = Date.now();
        setPendingRoute("");
        if (note) note.textContent = "";
        scrub();
        return true;
      }
      const adultNow = countBubbles("#ns-msgs .ns-msg.bot",
        (b) => systemKind(b.textContent) === "adult" || b.textContent.trim() === T[P.lang].needAdultMsg);
      if (adultNow > adultBefore) {
        // El runtime bloqueó el envío por falta de llave/modelo: no salió,
        // queda pendiente y se avisa en simple.
        setPendingRoute(text);
        if (note) note.textContent = T[P.lang].notSent;
        const adult = $("#adult-settings");
        if (adult) { adult.open = true; adult.scrollIntoView?.({ behavior: "smooth" }); }
        scrub();
        return false;
      }
      await sleep(200);
    }
    // Sin evidencia en 20 s: el turno puede seguir validando. No se
    // reintenta ni se deja pendiente (eso duplicaría al conectar/recargar);
    // se recuerda el pedido para frenar un doble toque mientras trabaja.
    lastRouteText = text;
    lastRouteAt = Date.now();
    if (note) note.textContent = T[P.lang].sending;
    scrub();
    return false;
  } finally {
    sending = false;
  }
}

// Delegación en document: funciona aunque el runtime re-renderice botones.
document.addEventListener("click", (event) => {
  if (event.target.closest?.("#save-route-btn")) { saveRouteFlow(); return; }
  if (event.target.closest?.(".save-yes")) { document.querySelector(".save-overlay")?._done?.(true); return; }
  if (event.target.closest?.(".save-no")) { document.querySelector(".save-overlay")?._done?.(false); return; }
  if (event.target.closest?.("#adult-connect")) {
    const t = T[P.lang];
    const real = $("#ns-connect-openrouter");
    const note = $("#adult-status");
    if (!real) {
      if (note) note.textContent = t.adultNoConnect;
      const more = $("#adult-more");
      if (more) more.open = true;
      return;
    }
    if (note) note.textContent = t.adultWait;
    real.click();
    return;
  }
  if (event.target.closest?.("#lang")) {
    P.lang = P.lang === "es" ? "en" : "es";
    App.page.persistRoute();
    render();
  }
});
document.addEventListener("submit", (event) => {
  if (event.target.id !== "profile") return;
  event.preventDefault();
  Object.assign(P, Object.fromEntries(new FormData(event.target)));
  sendToChat(T[P.lang].ask(P));
  $("#ns-input")?.scrollIntoView?.({ behavior: "smooth" });
});

function card(r) {
  const i = P.lang === "es" ? 0 : 1, t = T[P.lang];
  const el = document.createElement("article");
  el.className = "card";
  const add = (tag, text, cls) => { const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; el.append(n); return n; };
  add("small", t[r.type]);
  add("h3", "");
  const a = document.createElement("a");
  Object.assign(a, { href: r.url, target: "_blank", rel: "noopener", textContent: r.title });
  el.querySelector("h3").append(a);
  add("p", `${t.ages}: ${r.ages[i]}`, "tag");
  add("p", `${t.place}: ${r.region[i]}`, "tag");
  if (r.deadline) add("p", `${t.lastDay}: ${r.deadline}`, "tag");
  add("p", r.note[i]);
  return el;
}

function render() {
  const t = T[P.lang];
  document.documentElement.lang = P.lang;
  document.querySelectorAll("[data-t]").forEach((n) => (n.textContent = t[n.dataset.t]));
  $("#lang").textContent = P.lang === "es" ? "English" : "Español";
  $("#library").replaceChildren(...["course", "opportunity"].flatMap((k) => App.page.catalog(k).items).map(card));
  if (status) $("#status").textContent = t[status];
  groqUI.refresh();
  scrub();
  const route = App.page.route;
  if (!route) return;
  const note = (title, text) => { const el = document.createElement("article"); el.className = "card"; const h = document.createElement("h3"); h.textContent = title; const p = document.createElement("p"); p.textContent = text; el.append(h, p); return el; };
  const notes = [];
  notes.push(note(t.project, cleanRouteText(route.project, P, "project")));
  notes.push(note(t.week, cleanRouteText(route.weekPlan, P, "week")));
  $("#route").replaceChildren(...route.resources.filter((r) => App.page.fitsAge(r)).map(card), ...notes);
}

const form = $("#profile");
form.addEventListener("input", () => { Object.assign(P, Object.fromEntries(new FormData(form))); render(); });
document.addEventListener("route-saved", render);
// Si había ruta guardada en este navegador, app.js ya repuso el perfil:
// se rellena el formulario con esos valores en vez de pisarlos con los
// valores por defecto de la página (antes recargar reiniciaba todo).
for (const [name, value] of Object.entries(P)) {
  const field = form.elements.namedItem(name);
  if (field && "value" in field) field.value = value;
}
Object.assign(P, Object.fromEntries(new FormData(form)));
render();
if (App.page.route) $("#save-route-note").textContent = T[P.lang].saved;

// Las reglas de edad e inscripción se revisan antes de que el chat use el modelo.
function intercept(event) {
  const input = $("#ns-input"), msgs = $("#ns-msgs");
  const fromEnter = event.type === "keydown" && event.target === input && event.key === "Enter" && !event.isComposing;
  const fromButton = event.type === "click" && event.target.closest?.("#ns-send");
  if (!(fromEnter || fromButton) || !input || !msgs) return;
  const reply = guardReply(input.value, P);
  if (!reply) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  for (const [who, text] of [["user", input.value], ["bot", reply]]) {
    const bubble = document.createElement("div");
    bubble.className = `ns-msg ${who}`;
    bubble.textContent = text;
    msgs.append(bubble);
  }
  input.value = "";
  msgs.scrollTop = msgs.scrollHeight;
}
document.addEventListener("click", intercept, true);
document.addEventListener("keydown", intercept, true);

(async () => {
try {
  const { boot } = await import("./runtime/index.js?v=8");
  const base = new URL("./", import.meta.url || location.href).href;
  const { engine } = await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: base + "runtime/sandbox-worker.js" });
  tidyAdultSettings();
  scrub();
  engine.onActionConfirm = async (items) => {
    const save = items.find((i) => /save_route/.test(i.action));
    const titles = save?.arguments?.resourceIds?.map((id) => CATALOG.find((r) => r.id === id)?.title || id) || [];
    return askSave(titles);
  };
  installGroqFallback(engine, {
    onAnswered: (model, backup) => {
      const el = $("#fallback-status");
      if (el && model) el.textContent = answeredText(model, backup, P.lang);
    },
  });
  let wasReady = false;
  const check = () => {
    status = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo") ? "key" : "ready";
    if (status === "ready" && !wasReady && pendingRoute && !sending && !pendingScheduledText) {
      const text = pendingRoute;
      setPendingRoute(""); // se reclama antes de programar: una sola vez
      pendingScheduledText = text;
      setTimeout(() => {
        pendingScheduledText = "";
        sendToChat(text, { fromPending: true });
      }, 600);
    }
    wasReady = status === "ready";
    const text = T[P.lang][status];
    if ($("#status").textContent !== text) $("#status").textContent = text;
    const note = $("#adult-status");
    if (note && status === "ready" && note.textContent !== T[P.lang].adultDone) {
      note.textContent = T[P.lang].adultDone;
    }
    scrub();
  };
  const send = engine.streamTurn.bind(engine);
  engine.streamTurn = (text, options) => send(
    `[Page form. Age range: ${P.ageRange}. Interests: ${P.interests || "not given"}. Goal: ${P.goal || "not given"}. Hours per week: ${P.hoursPerWeek}. Reply in ${P.lang === "es" ? "Spanish" : "English"}.]\n${text}`,
    options,
  );
  check();
  setInterval(check, 1000);
} catch (error) {
  console.error(error);
  status = "fail";
  render();
}
})();
render();
scrub();
