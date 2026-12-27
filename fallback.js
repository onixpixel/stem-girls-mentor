// fallback.js — Modelo de respaldo (Groq) para STEM Girls Mentor.
//
// OpenRouter sigue siendo el proveedor principal (⚙ AI model settings). Si una
// llamada al modelo principal falla (por ejemplo HTTP 429, el límite del modelo
// gratis), la misma llamada se reintenta sola en Groq con
// openai/gpt-oss-120b y, si también falla, con openai/gpt-oss-20b. Así los
// agentes, las herramientas (get_catalog / save_route) y las tarjetas de
// "Mi ruta" funcionan igual: solo cambia qué modelo responde cada llamada.
//
// La llave de Groq la pega una persona adulta (Groq exige 18 años o más) y se
// guarda SOLO en el localStorage de este navegador, para este sitio. Nunca va
// en el repo, nunca en la URL y solo se envía a api.groq.com como
// Authorization. Sin llave guardada, el sitio se comporta como antes.

export const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
export const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
export const GROQ_KEY_ITEM = "stem-girls-groq-key-v1";
export const GROQ_KEYS_URL = "https://console.groq.com/keys";

const TEXT = {
  es: {
    title: "Plan B",
    about: "Casi nadie necesita esto. Solo si «Conectar gratis» deja de responder por un rato, una persona adulta (18 años o más) puede pegar aquí una llave gratis de Groq como plan B. Se guarda solo en este navegador. Las niñas no tocan esto.",
    getKey: "Crear el código gratis del plan B",
    label: "Código del plan B",
    placeholder: "Pega aquí el código",
    savedPlaceholder: "Guardado en este navegador",
    save: "Guardar",
    clear: "Borrar",
    saved: "✓ Listo: guardado en este navegador.",
    cleared: "Borrado de este navegador.",
    empty: "Pega primero el código.",
    answered: (model, backup) => backup ? "Listo: tu mentora respondió con el plan B." : "Listo: tu mentora respondió.",
  },
  en: {
    title: "Backup plan",
    about: "Almost nobody needs this. Only if “Connect for free” stops answering for a while, a grown-up (18+) can paste a free Groq key here as a backup. It is stored only in this browser. Girls do not touch this.",
    getKey: "Create the free backup code",
    label: "Backup code",
    placeholder: "Paste the code here",
    savedPlaceholder: "Saved in this browser",
    save: "Save",
    clear: "Delete",
    saved: "✓ Done: saved in this browser.",
    cleared: "Deleted from this browser.",
    empty: "Paste the code first.",
    answered: (model, backup) => backup ? "Done: your mentor answered with the backup plan." : "Done: your mentor answered.",
  },
};

function store() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

/** La llave de Groq guardada en este navegador, o "" si no hay. */
export function getGroqKey() {
  try { return String(store()?.getItem(GROQ_KEY_ITEM) || "").trim(); } catch { return ""; }
}

export function hasGroqKey() {
  return getGroqKey().length > 0;
}

/** Guarda la llave solo en este navegador. Devuelve true si quedó guardada. */
export function saveGroqKey(key) {
  const value = String(key || "").trim();
  if (!value) return false;
  try { store()?.setItem(GROQ_KEY_ITEM, value); } catch { return false; }
  return hasGroqKey();
}

export function clearGroqKey() {
  try { store()?.removeItem(GROQ_KEY_ITEM); } catch { /* nada que borrar */ }
}

/**
 * ¿Vale la pena reintentar en Groq? Sí ante cualquier fallo del proveedor
 * principal (429, 5xx, red, llave/modelo rechazados): el respaldo existe justo
 * para que la ruta no se detenga. No ante una cancelación de la visitante
 * (steering) ni cuando el turno ya venció su plazo: ahí reintentar no ayuda.
 */
export function shouldFallback(error, signal) {
  if (signal?.aborted) return false;
  if (error?.name === "AbortError" || error?.name === "TimeoutError") return false;
  return true;
}

// Solo los campos que Groq acepta: fuera extra_content (firma de Gemini) y
// cualquier campo propio del proveedor principal.
function cleanMessages(messages) {
  return (messages || []).map((m) => {
    const out = { role: m.role, content: m.content ?? null };
    if (m.name) out.name = m.name;
    if (m.tool_call_id) out.tool_call_id = m.tool_call_id;
    if (m.tool_calls?.length) {
      out.tool_calls = m.tool_calls.map((tc) => ({
        id: tc.id,
        type: "function",
        function: { name: tc.function?.name || "", arguments: tc.function?.arguments || "{}" },
      }));
    }
    return out;
  });
}

/**
 * Una llamada de chat a Groq con la misma forma que devuelve el runtime
 * (LlmClient.chat): { content, toolCalls, finishReason, usage, model }.
 * Transmite el texto con onContentDelta igual que el proveedor principal.
 */
export async function groqChat({ key, model, messages, tools, signal, onContentDelta, fetchImpl = fetch }) {
  const body = {
    model,
    messages: cleanMessages(messages),
    stream: true,
    // Poco razonamiento: el plan gratis cuenta tokens por minuto y la ruta
    // completa hace varias llamadas de agentes seguidas.
    reasoning_effort: "low",
    include_reasoning: false,
    max_completion_tokens: 2048,
  };
  if (tools?.length) {
    body.tools = tools;
    body.tool_choice = "auto";
  }
  const resp = await fetchImpl(`${GROQ_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
    signal,
  });
  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    let detail = "";
    try { detail = JSON.parse(text)?.error?.message || ""; } catch { detail = text.slice(0, 160); }
    const error = new Error(`Groq (${model}) answered HTTP ${resp.status}${detail ? `: ${detail}` : ""}`);
    error.status = resp.status;
    throw error;
  }
  return readGroqStream(resp, model, signal, onContentDelta);
}

async function readGroqStream(resp, requestedModel, signal, onContentDelta) {
  const reader = resp.body.getReader();
  const cancel = () => reader.cancel(signal?.reason).catch(() => {});
  signal?.addEventListener("abort", cancel, { once: true });
  const dec = new TextDecoder();
  let buf = "";
  let content = "";
  let finishReason = null;
  let usage = null;
  let model = requestedModel;
  const toolCalls = [];
  const handle = (json) => {
    if (json.model) model = json.model;
    if (json.usage) usage = json.usage;
    const choice = json.choices?.[0];
    if (!choice) return;
    const delta = choice.delta || {};
    if (delta.content) {
      content += delta.content;
      if (!signal?.aborted) onContentDelta?.(delta.content);
    }
    for (const tc of delta.tool_calls || []) {
      const idx = Number.isInteger(tc.index) ? tc.index : toolCalls.length;
      if (!toolCalls[idx]) {
        toolCalls[idx] = { id: tc.id || `call_${idx}`, type: "function", function: { name: "", arguments: "" } };
      }
      if (tc.id) toolCalls[idx].id = tc.id;
      if (tc.function?.name) toolCalls[idx].function.name += tc.function.name;
      if (tc.function?.arguments) toolCalls[idx].function.arguments += tc.function.arguments;
    }
    if (choice.finish_reason) finishReason = choice.finish_reason;
  };
  try {
    for (;;) {
      const { value, done } = await reader.read();
      signal?.throwIfAborted();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try { handle(JSON.parse(payload)); } catch { /* línea de control */ }
      }
    }
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
  for (const tc of toolCalls) if (tc && !tc.function.arguments.trim()) tc.function.arguments = "{}";
  return { content, toolCalls: toolCalls.filter(Boolean), finishReason, usage, model };
}

/**
 * Envuelve engine.top.llm.chat: primero el proveedor principal y, si falla y
 * hay llave de Groq guardada, los modelos de respaldo en orden. Todos los
 * agentes locales comparten ese llm (peer_policy cerrado), así que una sola
 * envoltura cubre mentora, cursos, proyectos, becas y planificadora.
 * onAnswered(model, isBackup) avisa qué modelo respondió cada llamada.
 * Devuelve true si la envoltura quedó instalada.
 */
export function installGroqFallback(engine, { onAnswered } = {}) {
  const llm = engine?.top?.llm;
  if (!llm || typeof llm.chat !== "function" || llm.__groqFallback) return false;
  const primary = llm.chat.bind(llm);
  llm.__groqFallback = true;
  llm.chat = async (args) => {
    try {
      const result = await primary(args);
      onAnswered?.(result?.model || args?.model || "", false);
      return result;
    } catch (primaryError) {
      const key = getGroqKey();
      if (!key || !shouldFallback(primaryError, args?.signal)) throw primaryError;
      const failures = [];
      for (const model of GROQ_MODELS) {
        try {
          const result = await groqChat({
            key,
            model,
            messages: args.messages,
            tools: args.tools,
            signal: args.signal,
            onContentDelta: args.onContentDelta,
          });
          onAnswered?.(result.model || model, true);
          return result;
        } catch (error) {
          if (!shouldFallback(error, args?.signal)) throw error;
          failures.push(error.message);
        }
      }
      throw new Error(
        `${primaryError.message} Backup also failed: ${failures.join(" ")}`,
        { cause: primaryError },
      );
    }
  };
  return true;
}

/**
 * La sección "Modelo de respaldo (Groq)" debajo de los ajustes: pegar la
 * llave, guardarla solo en este navegador o borrarla. getLang() devuelve
 * "es" o "en"; refresh() repinta los textos al cambiar el idioma.
 */
export function mountGroqSettings(root, { getLang = () => "es", onChange } = {}) {
  if (!root) return { refresh() {} };
  const doc = root.ownerDocument || document;
  const details = doc.createElement("details");
  details.className = "groq-settings";
  const summary = doc.createElement("summary");
  const about = doc.createElement("p");
  const link = doc.createElement("a");
  Object.assign(link, { href: GROQ_KEYS_URL, target: "_blank", rel: "noopener" });
  const row = doc.createElement("div");
  row.className = "groq-row";
  const label = doc.createElement("label");
  const labelText = doc.createElement("span");
  const input = doc.createElement("input");
  Object.assign(input, { type: "password", autocomplete: "off", spellcheck: false });
  label.append(labelText, input);
  const save = doc.createElement("button");
  save.type = "button";
  const clear = doc.createElement("button");
  clear.type = "button";
  const status = doc.createElement("p");
  status.setAttribute("role", "status");
  row.append(label, save, clear);
  details.append(summary, about, link, row, status);
  root.replaceChildren(details);

  const t = () => TEXT[getLang() === "en" ? "en" : "es"];
  function refresh(message = "") {
    const texts = t();
    summary.textContent = texts.title;
    about.textContent = texts.about;
    link.textContent = texts.getKey;
    labelText.textContent = texts.label;
    input.placeholder = hasGroqKey() ? texts.savedPlaceholder : texts.placeholder;
    save.textContent = texts.save;
    clear.textContent = texts.clear;
    clear.hidden = !hasGroqKey();
    status.textContent = message || (hasGroqKey() ? texts.saved : "");
  }
  save.addEventListener("click", () => {
    if (!saveGroqKey(input.value)) {
      refresh(t().empty);
      return;
    }
    input.value = "";
    refresh(t().saved);
    onChange?.();
  });
  clear.addEventListener("click", () => {
    clearGroqKey();
    input.value = "";
    refresh(t().cleared);
    onChange?.();
  });
  refresh();
  return { refresh: () => refresh() };
}

export function answeredText(model, backup, lang) {
  return TEXT[lang === "en" ? "en" : "es"].answered(model, backup);
}
