import { CATALOG, isOpen } from "./data/catalog.js?v=6";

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
      this.route = { resources, project: cleanText(project, 1200), weekPlan: cleanText(weekPlan, 1200) };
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
          project: cleanText(this.route.project, 1200),
          weekPlan: cleanText(this.route.weekPlan, 1200),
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
        project: cleanText(saved.project, 1200),
        weekPlan: cleanText(saved.weekPlan, 1200),
      };
      return this.route;
    },
  };
}

// Al cargar el módulo: si ya había una ruta guardada en este navegador,
// queda lista para que site.js la pinte en «Mi ruta» y reponga el perfil.
App.page.restoreRoute();
