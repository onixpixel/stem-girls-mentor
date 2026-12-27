import { CATALOG, isOpen } from "./data/catalog.js?v=4";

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
      const items = CATALOG.filter((r) => r.type === type && fits(r) && isOpen(r));
      return { profile: this.profile, items };
    },
    ids() { return CATALOG.filter((r) => isOpen(r)).map((r) => r.id); },
    saveRoute({ resourceIds, project, weekPlan }) {
      const resources = CATALOG.filter((r) => resourceIds.includes(r.id) && isOpen(r));
      this.route = { resources, project, weekPlan };
      globalThis.document?.dispatchEvent(new CustomEvent("route-saved", { detail: this.route }));
      return { ok: true, saved: resources.length };
    },
  };
}
