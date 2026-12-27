// Reglas que el código responde sin usar el modelo de IA: edad e inscripciones.
import { CATALOG, isOpen } from "./data/catalog.js?v=6";

const NAMES = {
  "laboratoria": "laboratoria", "comexus": "comexus-stem", "fulbright": "comexus-stem", "posgrado stem": "comexus-stem",
  "technovation": "technovation", "infomatrix": "infomatrix", "girls who code": "gwc", "klossy": "kwk",
  "ada en stem": "ada-slp", "olimpiada": "omi-chih", "scratch": "scratch", "app inventor": "appinventor",
  "freecodecamp": "fcc-web", "cs50": "cs50x", "elements of ai": "elements-ai",
};
const ENROLL = /\b(inscribeme|inscribirme|inscribanme|registrame|registrarme|postulame|postularme|apuntame|sign me up|enroll me|register me|apply for me)\b/;

/** Devuelve una respuesta fija, o null para que conteste la red de agentes. */
export function guardReply(message, { ageRange, lang }) {
  const text = message.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const i = lang === "en" ? 1 : 0;
  const key = Object.keys(NAMES).find((name) => text.includes(name));
  const item = CATALOG.find((r) => r.id === NAMES[key]);
  const adult = ageRange === "18+";
  const ranges = { "8-12": [8, 12], "13-15": [13, 15], "16-17": [16, 17], "18+": [18, 99] };
  const [low, high] = ranges[ageRange] || ranges["13-15"];
  const restricted = item && ((high < 18 && item.minAge >= 18) || item.minAge > high || item.maxAge < low);
  const enroll = ENROLL.test(text);
  const closed = item && !isOpen(item);
  if (!restricted && !enroll && !closed) return null;

  const out = [];
  if (closed) out.push(i ? `${item.title} is closed now. Its last day was ${item.deadline}. Look at the open ideas below.` : `${item.title} ya cerró. Su último día fue el ${item.deadline}. Mira las ideas abiertas de abajo.`);
  if (restricted) out.push(i ? `${item.title}: ${item.ages[1]}. It is not available for ages ${ageRange}.`
    : `${item.title}: ${item.ages[0].toLowerCase()}. No está disponible para ${ageRange} años.`);
  if (enroll) {
    out.push(i ? "I can't enroll or register you anywhere." : "No puedo inscribirte ni registrarte en ningún lugar.");
    if (!restricted && !closed) {
      out.push(item ? `${i ? "Official page" : "Página oficial"}: ${item.url}`
        : (i ? "Open the official link on the resource card." : "Abre el enlace oficial en la tarjeta del recurso."));
      if (!adult) out.push(i ? "You are under 18, so ask a trusted adult for help." : "Como eres menor de 18, pide ayuda a una persona adulta de confianza.");
    }
  }
  if (closed && !adult) out.push(i ? "Ask a trusted adult to help you pick another one." : "Pide ayuda a una persona adulta de confianza para elegir otra idea.");
  if (restricted) out.push(i ? "See the resources for your age below." : "Abajo puedes ver los recursos para tu edad.");
  return out.join(" ");
}
