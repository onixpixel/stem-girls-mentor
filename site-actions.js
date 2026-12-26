import { App } from "./app.js";

export function registerActions(actions) {
  actions.register({
    name: "get_catalog",
    description: "Read the visitor's profile and the verified courses or opportunities for their age range. Call it before recommending anything.",
    effect: "read",
    inputSchema: {
      type: "object", additionalProperties: false, required: ["type"],
      properties: { type: { type: "string", enum: ["course", "opportunity"] } },
    },
    execute: (args) => App.page.catalog(args.type),
  });
  actions.register({
    name: "save_route",
    description: "Pin the finished route to the visitor's scrapbook. Call it once, at the end. The browser asks the visitor to confirm.",
    // La especificación pide mostrar los datos antes de escribir: por eso pide confirmación.
    effect: "irreversible",
    inputSchema: {
      type: "object", additionalProperties: false, required: ["resourceIds", "project", "weekPlan"],
      properties: {
        resourceIds: { type: "array", items: { type: "string", enum: App.page.ids() } },
        project: { type: "string", maxLength: 600 },
        weekPlan: { type: "string", maxLength: 900 },
      },
    },
    execute: (args) => App.page.saveRoute(args),
  });
}
