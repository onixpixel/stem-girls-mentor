import { App } from "./app.js";
import { CATALOG } from "./data/catalog.js";
import { guardReply } from "./guard.js";
import { answeredText, installGroqFallback, mountGroqSettings } from "./fallback.js";

const $ = (s) => document.querySelector(s);
const T = {
  es: { warn: "Cuídate: no escribas tu nombre, tu escuela, tu casa, tu teléfono ni tu correo.", sub: "¿Te gusta la ciencia? Aquí haces tu camino, paso a paso. Es gratis.", steps: "1. Cuéntame de ti.  2. Toca «Pedir mi ruta».  3. Tu mentora te da ideas. Tú eliges.", about: "1. Cuéntame de ti", age: "¿Cuántos años tienes?", likes: "¿Qué te gusta? (ejemplo: el espacio)", goal: "¿Qué quieres ser? (ejemplo: ingeniera)", hours: "¿Cuántas horas libres tienes cada semana?", send: "2. Pedir mi ruta", route: "Mi ruta", empty: "Aquí vas a ver tu ruta cuando la guardes.", project: "Proyecto para practicar", week: "Mi semana", lib: "Ideas para ti", course: "Clase gratis", opportunity: "Programa o beca", ages: "Edad", place: "¿Dónde?", lastDay: "Último día para entrar", mentor: "3. Habla con tu mentora", safe: "Si tienes menos de 18 años, pide ayuda a una persona adulta. Revisen juntas antes de entrar a un programa.", ready: "Tu mentora ya puede hablar contigo. Escribe abajo.", key: "Falta un paso de una persona adulta: abrir «Para una persona adulta» abajo y tocar «Conectar gratis».", fail: "Tu mentora no pudo cargar. Igual puedes ver las ideas de abajo.", adultTitle: "Para una persona adulta", adultAbout: "Toca «Conectar gratis» una vez. No necesitas saber inglés. Las niñas no tocan esto.", adultConnect: "Conectar gratis", adultMore: "Ver más opciones", adultWait: "Abriendo la conexión gratis… entra con tu correo y acepta. Luego vuelves sola a esta página.", adultNoConnect: "Este botón no se pudo abrir aquí. Prueba en la página pública.", adultDone: "Listo: ya está conectado. Las niñas ya pueden hablar con su mentora.", chatPlaceholder: "Escribe aquí…", chatSend: "Enviar", chatNew: "Chat nuevo", firstMsg: "¡Hola! Soy tu mentora. Primero, una persona adulta abre «Para una persona adulta» y toca «Conectar gratis». Después escribe qué te gusta y armamos tu ruta.", ask: (p) => `Tengo ${p.ageRange} años. Me gusta: ${p.interests}. Quiero estudiar: ${p.goal}. Tengo ${p.hoursPerWeek} horas por semana. Arma mi ruta en español, con palabras fáciles.` },
  en: { warn: "Stay safe: do not type your name, school, home, phone, or email.", sub: "Do you like science? Build your path here, step by step. It is free.", steps: "1. Tell me about you.  2. Tap “Ask for my route”.  3. Your mentor gives you ideas. You choose.", about: "1. Tell me about you", age: "How old are you?", likes: "What do you like? (for example: space)", goal: "What do you want to be? (for example: an engineer)", hours: "How many free hours do you have each week?", send: "2. Ask for my route", route: "My route", empty: "Your route will show here when you save it.", project: "Practice project", week: "My week", lib: "Ideas for you", course: "Free class", opportunity: "Program or scholarship", ages: "Ages", place: "Where?", lastDay: "Last day to join", mentor: "3. Talk to your mentor", safe: "If you are under 18, ask a grown-up for help. Check together before you join a program.", ready: "Your mentor can talk with you now. Type below.", key: "One adult step is missing: open “For a grown-up” below and tap “Connect for free”.", fail: "Your mentor could not load. You can still see the ideas below.", adultTitle: "For a grown-up", adultAbout: "Tap “Connect for free” once. Girls do not touch this.", adultConnect: "Connect for free", adultMore: "See more options", adultWait: "Opening the free connection… sign in with your email and accept. Then you come back here by yourself.", adultNoConnect: "This button could not open here. Try the public page.", adultDone: "Done: it is connected. Girls can now talk to their mentor.", chatPlaceholder: "Type here…", chatSend: "Send", chatNew: "New chat", firstMsg: "Hi! I am your mentor. First, a grown-up opens “For a grown-up” and taps “Connect for free”. Then type what you like and we build your route.", ask: (p) => `I am ${p.ageRange} years old. I like: ${p.interests}. I want to study: ${p.goal}. I have ${p.hoursPerWeek} hours a week. Build my route in English, with easy words.` },
};
const P = App.page.profile;
let status = null;
// Respaldo Groq: la llave vive solo en este navegador (fallback.js).
const groqUI = mountGroqSettings($("#groq-settings"), { getLang: () => P.lang });

// La sección de ajustes del runtime viene en inglés y con muchas opciones.
// Queda escondida en «Para una persona adulta» (cerrada): se ve solo la
// explicación corta y un botón grande. Todo lo demás (Otari, proveedores,
// campo de llave) se mueve, sin borrar nodos, a «Ver más opciones» cerrado,
// así los IDs y botones del runtime siguen funcionando igual.
let adultMoreSummary = null;
function tidyAdultSettings() {
  const adult = $("#adult-settings");
  // Cerrada siempre al cargar. Va al final de la página con CSS (order),
  // sin mover el nodo: el runtime busca sus botones dentro de #agent-app.
  if (adult) adult.open = false;
  const body = document.querySelector(".ns-settings-body");
  if (!body || body.dataset.tidied) return;
  body.dataset.tidied = "1";
  const more = document.createElement("details");
  more.id = "adult-more";
  adultMoreSummary = document.createElement("summary");
  more.append(adultMoreSummary);
  // Se mueve todo el cuerpo de ajustes a «Ver más opciones»: nada se borra.
  for (const node of [...body.childNodes]) more.append(node);
  body.append(more);
}
function refreshAdult() {
  const t = T[P.lang];
  if (adultMoreSummary) adultMoreSummary.textContent = t.adultMore;
  // Textos visibles del chat en el idioma elegido, sin tocar su lógica.
  const input = $("#ns-input");
  if (input) input.placeholder = t.chatPlaceholder;
  const send = $("#ns-send");
  if (send) send.textContent = t.chatSend;
  const fresh = $("#ns-newchat");
  if (fresh) fresh.textContent = t.chatNew;
  const first = document.querySelector("#ns-msgs .ns-msg.bot");
  if (first && /connect an AI provider|Ask me anything|AI provider key|Soy tu mentora|I am your mentor/.test(first.textContent)) {
    first.textContent = t.firstMsg;
  }
}
$("#adult-connect")?.addEventListener("click", () => {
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
  refreshAdult();
  const route = App.page.route;
  if (!route) return;
  const note = (title, text) => { const el = document.createElement("article"); el.className = "card"; const h = document.createElement("h3"); h.textContent = title; const p = document.createElement("p"); p.textContent = text; el.append(h, p); return el; };
  $("#route").replaceChildren(...route.resources.map(card), note(t.project, route.project), note(t.week, route.weekPlan));
}

const form = $("#profile");
form.addEventListener("input", () => { Object.assign(P, Object.fromEntries(new FormData(form))); render(); });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#ns-input");
  if (!input) return;
  input.value = T[P.lang].ask(P);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
});
$("#lang").addEventListener("click", () => { P.lang = P.lang === "es" ? "en" : "es"; render(); });
document.addEventListener("route-saved", render);
// El navegador puede recordar el formulario al recargar: se lee desde el inicio.
Object.assign(P, Object.fromEntries(new FormData(form)));
render();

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

try {
  const { boot } = await import("./runtime/index.js");
  const base = new URL("./", import.meta.url).href;
  const { engine } = await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: base + "runtime/sandbox-worker.js" });
  tidyAdultSettings();
  refreshAdult();
  // Se revisa cada segundo: la llave puede guardarse o borrarse sin recargar.
  installGroqFallback(engine, {
    onAnswered: (model, backup) => {
      const el = $("#fallback-status");
      if (el && model) el.textContent = answeredText(model, backup, P.lang);
    },
  });
  const check = () => {
    status = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo") ? "key" : "ready";
    const text = T[P.lang][status];
    if ($("#status").textContent !== text) $("#status").textContent = text;
    const note = $("#adult-status");
    if (note && status === "ready" && note.textContent !== T[P.lang].adultDone) {
      note.textContent = T[P.lang].adultDone;
    }
  };
  // Cada mensaje al modelo lleva los datos del formulario.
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
}
render();
