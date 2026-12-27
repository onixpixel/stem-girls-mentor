import { App } from "./app.js";
import { CATALOG } from "./data/catalog.js";
import { guardReply } from "./guard.js";
import { answeredText, installGroqFallback, mountGroqSettings } from "./fallback.js";

const $ = (s) => document.querySelector(s);
const T = {
  es: { warn: "No escribas datos personales: ni tu nombre, escuela, dirección, teléfono ni correo.", sub: "Cuéntanos qué te gusta y arma tu camino en ciencia y tecnología.", about: "Sobre ti", age: "Tu edad", likes: "¿Qué te gusta?", goal: "¿Qué quieres estudiar?", hours: "Horas libres a la semana", send: "Pasar al chat", route: "Mi ruta", empty: "Aquí se pegará tu ruta cuando la guardes.", project: "Proyecto", week: "Mi semana", lib: "Recursos para tu edad", course: "Curso", opportunity: "Convocatoria", ages: "Edad", place: "Lugar", mentor: "Habla con tu mentora", safe: "No escribas tu nombre, escuela ni dirección. Si eres menor de 18, pide a una persona adulta que configure la llave y revise antes de inscribirte. Tus mensajes van al proveedor de IA que elijas.", ready: "Tu mentora está lista.", key: "Falta la llave de IA: ábrela en los ajustes de abajo.", fail: "La mentora no cargó. Los recursos siguen disponibles.", ask: (p) => `Tengo ${p.ageRange} años. Me gusta: ${p.interests}. Quiero estudiar: ${p.goal}. Tengo ${p.hoursPerWeek} horas por semana. Arma mi ruta en español.` },
  en: { warn: "Do not type personal data: no name, school, address, phone or email.", sub: "Tell us what you love and build your path into science and technology.", about: "About you", age: "Your age", likes: "What do you like?", goal: "What do you want to study?", hours: "Free hours per week", send: "Send to chat", route: "My route", empty: "Your saved route will be pinned here.", project: "Project", week: "My week", lib: "Resources for your age", course: "Course", opportunity: "Opportunity", ages: "Ages", place: "Where", mentor: "Talk to your mentor", safe: "Don't type your name, school or address. If you are under 18, ask an adult to set up the key and check before you sign up. Your messages go to the AI provider you choose.", ready: "Your mentor is ready.", key: "AI key needed: add it in the settings below.", fail: "The mentor could not load. Resources are still available.", ask: (p) => `I am ${p.ageRange} years old. I like: ${p.interests}. I want to study: ${p.goal}. I have ${p.hoursPerWeek} hours a week. Build my route in English.` },
};
const P = App.page.profile;
let status = null;
// Respaldo Groq: la llave vive solo en este navegador (fallback.js).
const groqUI = mountGroqSettings($("#groq-settings"), { getLang: () => P.lang });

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
