/** What the page of the body is asked for in its address, and in messages while it is open. https://humanome.co/3d-body-for-websites */
export const SITE = "https://humanome.co";
const WORDS = ["mode", "layers", "skin", "parts", "rest", "fit", "labels", "view", "zoom", "spin", "controls", "background", "accent", "tone", "languages", "lang", "codes", "key"];

const part = (p) => (typeof p === "string" ? p : `${p.id}${p.side ? `:${p.side}` : ""}${p.color ? `@${String(p.color).replace(/^#/, "")}` : ""}`);
const list = (v) => (Array.isArray(v) ? v : [v]);
const word = (k, v) => (v === null || v === undefined || v === "" ? null : k === "parts" ? list(v).map(part).join(",") : k === "layers" || k === "languages" ? list(v).join(",") : v === true ? "1" : v === false ? "0" : k === "background" || k === "accent" || k === "tone" ? String(v).replace(/^#/, "") : String(v));

/** Options as the page of the body reads them: every value a word, null for one that is not asked for. */
export function words(options = {}) {
  const o = { ...options, key: options.licenseKey ?? options.key };
  return Object.fromEntries(WORDS.map((k) => [k, word(k, o[k])]));
}
/** The address of the page that draws the body: for an iframe, or for a web view in an app. */
export function bodyUrl(options = {}) {
  // Written by hand: React Native's own URLSearchParams cannot do it.
  const q = Object.entries(words(options)).filter(([, v]) => v !== null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  return `${options.site ?? SITE}/embed/body${q ? `?${q}` : ""}`;
}
/** Only the words that changed, so an unchanged body is not drawn again. */
export function changes(before, after) {
  const a = words(before), b = words(after);
  return Object.fromEntries(WORDS.filter((k) => k !== "key" && a[k] !== b[k]).map((k) => [k, b[k]]));
}
export const look = (to = {}) => ({ humanome: "body", do: "look", ...to, ...(to.parts ? { parts: list(to.parts).map(part) } : {}) });

/** The way to one open body, whatever carries the messages. */
export function control(send, options) {
  const pictures = new Map();
  let ready = false, waiting = [], now = options, count = 0;
  const say = (m) => (ready ? send(m) : void waiting.push(m));
  return {
    api: {
      set(next) { const all = { ...now, ...next }, changed = changes(now, all); now = all; if (Object.keys(changed).length) say({ humanome: "body", do: "set", options: changed }); },
      look(to) { say(look(to)); },
      setPins(pins) { say({ humanome: "body", do: "pins", pins }); },
      picture(o = {}) { return new Promise((resolve) => { const id = String(++count); pictures.set(id, resolve); say({ humanome: "body", do: "picture", id, ...o }); }); },
    },
    heard(m) {
      if (!m || m.humanome !== "body") return;
      if (m.event === "ready") { ready = true; const first = waiting; waiting = []; first.forEach(send); now.onReady?.(); }
      else if (m.event === "press") now.onPress?.(m.part, m.at);
      else if (m.event === "layers") now.onLayers?.(m.layers);
      else if (m.event === "change") now.onChange?.(m.pins, m.text, m.language);
      else if (m.event === "language") now.onLanguage?.(m.language);
      else if (m.event === "trouble") now.onTrouble?.(m.why);
      else if (m.event === "picture") { pictures.get(m.id)?.(m.picture); pictures.delete(m.id); }
    },
    listen(next) { now = { ...now, ...next }; },
  };
}
