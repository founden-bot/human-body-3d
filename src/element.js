import { createBody } from "./index.js";

const NAMES = { layers: "layers", parts: "parts", skin: "skin", rest: "rest", fit: "fit", labels: "labels", view: "view", zoom: "zoom", spin: "spin", controls: "controls", background: "background", accent: "accent", tone: "tone", mode: "mode", languages: "languages", lang: "lang", codes: "codes", "license-key": "licenseKey", title: "title", site: "site" };
const SWITCHES = ["labels", "spin", "controls"];

/** Writes into a field some other code made: a form builder's own script hears of it as if it were typed. */
function fill(selector, text) {
  let fields = [];
  try { fields = document.querySelectorAll(selector); } catch { console.warn(`human-body: fills="${selector}" is not a CSS selector.`); }
  for (const f of fields) {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), "value")?.set?.call(f, text);
    for (const type of ["input", "change"]) f.dispatchEvent(new Event(type, { bubbles: true }));
  }
}

/** <human-body layers="muscles,bones" parts="femur:left"></human-body>, and <human-body mode="pain" name="pain"></human-body> in a form. */
export function defineHumanBody(tag = "human-body") {
  if (typeof HTMLElement === "undefined" || customElements.get(tag)) return;
  customElements.define(tag, class extends HTMLElement {
    static get observedAttributes() { return Object.keys(NAMES); }
    options() {
      const o = {};
      for (const [a, k] of Object.entries(NAMES)) if (this.hasAttribute(a)) { const v = this.getAttribute(a); o[k] = SWITCHES.includes(a) ? !/^(0|false|no|off)$/i.test(v) : v; }
      return o;
    }
    connectedCallback() {
      if (this.body) return;
      if (getComputedStyle(this).display === "inline") this.style.display = "block";
      if (!this.style.height && this.clientHeight < 2) this.style.height = "600px";
      const tell = (type, detail) => this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true }));
      this.body = createBody(this, {
        ...this.options(),
        onReady: () => tell("ready"), onPress: (part, at) => tell("press", { part, at }), onLayers: (layers) => tell("layers", { layers }), onTrouble: (why) => tell("trouble", { why }),
        onLanguage: (language) => tell("language", { language }),
        onChange: (pins, text, language) => {
          // In a form, what is marked goes along with the other answers.
          const name = this.getAttribute("name");
          if (name) {
            this.field ??= this.appendChild(Object.assign(document.createElement("input"), { type: "hidden" }));
            this.field.name = name; this.field.value = text;
          }
          const into = this.getAttribute("fills");
          if (into) fill(into, text);
          tell("change", { pins, text, language });
        },
      });
    }
    disconnectedCallback() { this.body?.destroy(); this.body = null; }
    attributeChangedCallback(a, was, now) {
      if (!this.body || was === now) return;
      if (a === "license-key" || a === "site") { this.disconnectedCallback(); this.connectedCallback(); return; }
      const k = NAMES[a]; this.body.set({ [k]: this.options()[k] });
    }
    look(to) { this.body?.look(to); }
    setPins(pins) { this.body?.setPins(pins); }
    picture(o) { return this.body ? this.body.picture(o) : Promise.reject(new Error("The body is not on the page.")); }
  });
}
defineHumanBody();
