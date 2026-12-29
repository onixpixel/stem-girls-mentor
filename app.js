import { CATALOG, isOpen } from "./data/catalog.js?v=8";

/** Lo que la página sabe: el perfil de la niña y su ruta. No pide nombre. */

// La ruta guardada vive SOLO en este navegador (localStorage), para que siga
// en «Mi ruta» al recargar. Se guarda lo ya mostrado: ids/títulos del
// catálogo, proyecto, semana y el perfil mínimo no identificable (rango de
// edad, gustos, meta, horas, idioma). Nada de nombre, escuela ni contacto, y
// ninguna llave. Si localStorage falla (modo privado, cuota, bloqueado), la
// página sigue funcionando con la ruta en memoria, como antes.
const ROUTE_KEY = "sgm-route-v1";
const AGE_RANGES = ["8-12", "13-15", "16-17", "18+"];

function storage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}
function cleanText(value, max) {
  return String(value ?? "").slice(0, max);
}
function cleanProfile(profile) {
  const hours = Number(profile?.hoursPerWeek);
  return {
    ageRange: AGE_RANGES.includes(profile?.ageRange) ? profile.ageRange : "13-15",
    interests: cleanText(profile?.interests, 120),
    goal: cleanText(profile?.goal, 120),
    hoursPerWeek: Number.isFinite(hours) ? Math.min(20, Math.max(1, hours)) : 3,
    lang: profile?.lang === "en" ? "en" : "es",
  };
}

// --- Textos de tarjetas: nunca internos de agentes ni exclusiones --------
// El modelo a veces guarda en «project» su propio parte interno
// ("Planificadora finished; reviewing the result…") o el aviso de que un
// programa es para adultas ("Laboratoria es para mayores de 18 años…").
// Eso no es un proyecto para una niña: se quitan esas frases al guardar, al
// restaurar y al pintar, y si no queda nada útil va un proyecto simple
// según su interés (espacio = cohete de agua).
const INTERNAL_RE = /\b(planificadora|planificador|buscadora|buscador|finished|reviewing|reviewed|checking the result|working on it|tool call|function call|save_route|get_catalog|website_[a-z_]+|openrouter|otari|groq|api key|provider|http \d{3}|429|tokens?|llm|gpt-oss|gemma|agent finished|agente (termino|terminó|finalizo|finalizó))\b/i;
const EXCLUSION_RE = /(laboratoria|comexus|fulbright)[^.!?\n]*(mayores de 18|18 anos|18 años|todavia no puedes|todavía no puedes|no esta disponible|no está disponible|not available|adults only|over 18|solo para adultas|sólo para adultas)|todavia no puedes entrar|todavía no puedes entrar|cuando tengas 18|no puedes entrar|no esta disponible para|no está disponible para|not available for ages|is for adults|only for adults/i;

function plain(value) {
  return String(value ?? "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}
function isInternalOrExclusion(sentence) {
  const p = plain(sentence);
  return INTERNAL_RE.test(p) || EXCLUSION_RE.test(p) || EXCLUSION_RE.test(sentence);
}
// Parte el texto en frases (líneas, viñetas, ; y . ! ?) y descarta las
// internas o de exclusión. Lo demás se conserva tal cual.
function cleanSentences(value) {
  const parts = String(value ?? "")
    .replace(/\*\*/g, "")
    .split(/\n+/)
    .flatMap((line) => line.replace(/^[\s\-•*\d.)]+/, "").split(/(?<=[.!?;…])\s+/))
    .map((s) => s.trim().replace(/^[;:.\s]+/, ""))
    .filter(Boolean);
  return parts.filter((s) => !isInternalOrExclusion(s) && !/^[.…\s]+$/.test(s)).join(" ").trim();
}
// Si viene la ruta entera, quédate solo con el tramo del proyecto/semana:
// desde su encabezado hasta el siguiente encabezado conocido.
function extractSection(value, headings) {
  const lines = String(value ?? "").replace(/\*\*/g, "").split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const start = lines.findIndex((l) => headings.test(plain(l)) && l.length < 90);
  if (start < 0) return "";
  const stopRe = /^(mi semana|semana|plan semanal|cursos|clases|programas|convocatorias|becas|ideas|recursos|my week|week plan|courses|programs|scholarships|ideas|resources)\b/;
  const out = [];
  for (let i = start; i < lines.length && out.length < 6; i++) {
    const line = lines[i];
    if (i > start && stopRe.test(plain(line)) && line.length < 90) break;
    // Encabezado con texto en la misma línea: "Proyecto: cohete de agua…"
    out.push(i === start ? line.replace(/^[^:]{0,40}:\s*/, "") : line);
  }
  return out.join(" ").trim();
}

export function defaultProject(profile) {
  const p = cleanProfile(profile);
  const like = plain(`${p.interests} ${p.goal}`);
  const es = p.lang === "es";
  if (/espacio|space|cohete|rocket|aero|astronom|planeta|luna|nasa/.test(like)) {
    return es
      ? "Cohete de agua: con ayuda de una persona adulta, arma un cohete con una botella de plástico, lánzalo en un lugar abierto y anota qué tan alto llegó. Prueba cambiar las aletas y compara."
      : "Water rocket: with a grown-up's help, build a rocket from a plastic bottle, launch it in an open place, and write down how high it went. Try changing the fins and compare.";
  }
  if (/robot/.test(like)) {
    return es
      ? "Robot de cartón: arma un robot con cajas y materiales reciclados, dibuja sus partes y escribe qué haría si pudiera moverse."
      : "Cardboard robot: build a robot from boxes and recycled materials, draw its parts, and write what it would do if it could move.";
  }
  if (/animal|naturaleza|planta|nature|plant/.test(like)) {
    return es
      ? "Diario de la naturaleza: elige una planta o un animal cerca de tu casa, obsérvalo cada semana y dibuja cómo cambia."
      : "Nature journal: pick a plant or animal near your home, watch it each week, and draw how it changes.";
  }
  if (/arte|dibujo|musica|música|art|drawing|music/.test(like)) {
    return es
      ? "Tu primera obra: crea un dibujo o una canción corta sobre lo que te gusta y compártela con tu familia."
      : "Your first piece: make a drawing or a short song about what you like and share it with your family.";
  }
  if (/comput|program|juego|game|codigo|código|app/.test(like)) {
    return es
      ? "Tu primer juego: crea un juego cortito en Scratch con un personaje que se mueva y gane puntos."
      : "Your first game: make a short game in Scratch with a character that moves and earns points.";
  }
  return es
    ? `Proyecto para practicar lo que te gusta: ${p.interests || "ciencia"}. Haz algo pequeño cada semana y anota lo que aprendiste.`
    : `Practice project about what you like: ${p.interests || "science"}. Make something small each week and write down what you learned.`;
}
export function defaultWeek(profile) {
  const p = cleanProfile(profile);
  return p.lang === "es"
    ? `Cada semana: ${p.hoursPerWeek} horas. Un día miras una clase, otro día practicas tu proyecto, otro día juegas y pruebas ideas.`
    : `Each week: ${p.hoursPerWeek} hours. One day watch a class, one day practice your project, one day play and try ideas.`;
}
/** Texto seguro para una tarjeta: sin internos ni exclusiones, o el simple. */
export function cleanRouteText(value, profile, kind = "project") {
  const p = cleanProfile(profile);
  const raw = String(value ?? "");
  let text = "";
  if (kind === "project") {
    // Ruta entera o respuesta larga: solo el tramo del proyecto, nunca todo.
    text = cleanSentences(extractSection(raw, /^(proyecto|project|para practicar|practice)\b/));
    if (text.length < 25) {
      const cleaned = cleanSentences(raw);
      const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
      const hit = sentences.findIndex((s) => /\b(proyecto|cohete|robot|juego|experimento|project|rocket|game|experiment)\b/i.test(plain(s)));
      if (hit >= 0) text = sentences.slice(hit, hit + 2).join(" ");
      // Texto corto y limpio sin palabra clave: es el proyecto tal cual.
      else if (cleaned.length >= 25 && cleaned.length <= 600 && sentences.length <= 4) text = cleaned;
    }
    if (text.length < 25 || text.length > 600) {
      // Corto, vacío o la ruta entera sin tramo claro: proyecto simple.
      if (text.length <= 600 && text.length >= 25) return text;
      return defaultProject(p);
    }
    return text;
  }
  text = cleanSentences(extractSection(raw, /^(mi semana|semana|plan semanal|my week|week)\b/) || raw);
  if (text.length < 25 || text.length > 600 || !/\b(semana|week|hora|hour|lunes|monday|dia|día|day)\b/i.test(plain(text))) {
    return defaultWeek(p);
  }
  return text;
}

export class App {
  static page = {
    profile: { ageRange: "13-15", interests: "", goal: "", hoursPerWeek: 3, lang: "es" },
    route: null,
    ages: { "8-12": [8, 12], "13-15": [13, 15], "16-17": [16, 17], "18+": [18, 99] },

    // ¿Sirve para este rango? Debe cruzar con el rango, no estar vencido y,
    // si el rango es de menores, nunca ser solo para adultas (Laboratoria
    // 18+, Comexus 21+ jamás salen a menores, ni guardadas ni restauradas).
    fitsAge(r, ageRange = this.profile.ageRange) {
      const [low, high] = this.ages[ageRange] || this.ages["13-15"];
      if (high < 18 && r.minAge >= 18) return false;
      return r.minAge <= high && r.maxAge >= low;
    },
    catalog(type) {
      const items = CATALOG.filter((r) => r.type === type && this.fitsAge(r) && isOpen(r));
      return { profile: this.profile, items };
    },
    ids() { return CATALOG.filter((r) => this.fitsAge(r) && isOpen(r)).map((r) => r.id); },
    saveRoute({ resourceIds, project, weekPlan }) {
      // En el orden pedido, sin duplicados y solo recursos abiertos.
      const seen = new Set();
      const resources = [];
      for (const id of resourceIds || []) {
        const resource = CATALOG.find((r) => r.id === id);
        if (resource && this.fitsAge(resource) && isOpen(resource) && !seen.has(id)) { seen.add(id); resources.push(resource); }
      }
      this.route = { resources, project: cleanRouteText(project, this.profile, "project"), weekPlan: cleanRouteText(weekPlan, this.profile, "week") };
      this.persistRoute();
      globalThis.document?.dispatchEvent(new CustomEvent("route-saved", { detail: this.route }));
      return { ok: true, saved: resources.length };
    },
    // Guarda la ruta actual en este navegador. Nunca lanza.
    persistRoute() {
      if (!this.route) return false;
      try {
        storage()?.setItem(ROUTE_KEY, JSON.stringify({
          v: 1,
          resourceIds: this.route.resources.map((r) => r.id),
          titles: this.route.resources.map((r) => r.title),
          project: cleanRouteText(this.route.project, this.profile, "project"),
          weekPlan: cleanRouteText(this.route.weekPlan, this.profile, "week"),
          profile: cleanProfile(this.profile),
          savedAt: new Date().toISOString(),
        }));
        return true;
      } catch { return false; }
    },
    // Recupera la ruta guardada en este navegador, si hay. Nunca lanza.
    // Los recursos vencidos desde que se guardó ya no se muestran.
    restoreRoute() {
      let saved = null;
      try { saved = JSON.parse(storage()?.getItem(ROUTE_KEY) || "null"); } catch { saved = null; }
      if (!saved || typeof saved !== "object") return null;
      const ids = Array.isArray(saved.resourceIds) ? saved.resourceIds : [];
      const titles = Array.isArray(saved.titles) ? saved.titles : [];
      const profile = cleanProfile(saved.profile);
      const seen = new Set();
      const resources = [];
      for (const id of ids) {
        const resource = CATALOG.find((r) => r.id === id);
        if (resource && this.fitsAge(resource, profile.ageRange) && isOpen(resource) && !seen.has(resource.id)) { seen.add(resource.id); resources.push(resource); }
      }
      // Respaldo clásico de index.html: solo pudo guardar títulos.
      if (!resources.length) {
        for (const title of titles) {
          const resource = CATALOG.find((r) => r.title === title);
          if (resource && this.fitsAge(resource, profile.ageRange) && isOpen(resource) && !seen.has(resource.id)) { seen.add(resource.id); resources.push(resource); }
        }
      }
      if (!resources.length) return null;
      Object.assign(this.profile, profile);
      this.route = {
        resources,
        // Rutas guardadas antes también se limpian: nada interno ni de
        // exclusión vuelve a pintarse al recargar.
        project: cleanRouteText(saved.project, profile, "project"),
        weekPlan: cleanRouteText(saved.weekPlan, profile, "week"),
      };
      return this.route;
    },
  };
}

// Al cargar el módulo: si ya había una ruta guardada en este navegador,
// queda lista para que site.js la pinte en «Mi ruta» y reponga el perfil.
App.page.restoreRoute();
