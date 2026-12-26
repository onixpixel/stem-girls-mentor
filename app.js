import { CATALOG } from "./data/catalog.js";

/** Lo que la página sabe: el perfil de la niña y su ruta. No pide nombre. */
export class App {
  static page = {
    profile: { ageRange: "13-15", interests: "", goal: "", hoursPerWeek: 3, lang: "es" },
    route: null,
    ages: { "8-12": [8, 12], "13-15": [13, 15], "16-17": [16, 17], "18+": [18, 99] },

    // Solo devuelve recursos que sirven para TODO el rango de edad.
    catalog(type) {
      const [low, high] = this.ages[this.profile.ageRange];
      // Menores: nunca recursos solo para adultas. El agente debe decir el requisito de edad.
      const fits = (r) => r.minAge <= high && r.maxAge >= low;
      const items = CATALOG.filter((r) => r.type === type && fits(r));
      // Se informan aparte para que el agente pueda decir por qué no aplican.
      const notForThisAge = CATALOG.filter((r) => r.type === type && !fits(r))
        .map((r) => ({ title: r.title, ages: r.ages[this.profile.lang === "en" ? 1 : 0] }));
      return { profile: this.profile, items, notForThisAge };
    },
    ids() { return CATALOG.map((r) => r.id); },
    saveRoute({ resourceIds, project, weekPlan }) {
      const resources = CATALOG.filter((r) => resourceIds.includes(r.id));
      this.route = { resources, project, weekPlan };
      globalThis.document?.dispatchEvent(new CustomEvent("route-saved", { detail: this.route }));
      return { ok: true, saved: resources.length };
    },
  };
}
