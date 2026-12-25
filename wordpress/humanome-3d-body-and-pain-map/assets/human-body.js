/* human-body-3d, https://humanome.co/3d-body-for-websites */
var HumanBody3D = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    bodyUrl: () => bodyUrl,
    createBody: () => createBody
  });

  // scripts/body-embed/package/src/core.js
  var SITE = "https://humanome.co";
  var WORDS = ["mode", "layers", "skin", "parts", "rest", "fit", "labels", "view", "zoom", "spin", "controls", "background", "accent", "tone", "languages", "lang", "codes", "key"];
  var part = (p) => typeof p === "string" ? p : `${p.id}${p.side ? `:${p.side}` : ""}${p.color ? `@${String(p.color).replace(/^#/, "")}` : ""}`;
  var list = (v) => Array.isArray(v) ? v : [v];
  var word = (k, v) => v === null || v === void 0 || v === "" ? null : k === "parts" ? list(v).map(part).join(",") : k === "layers" || k === "languages" ? list(v).join(",") : v === true ? "1" : v === false ? "0" : k === "background" || k === "accent" || k === "tone" ? String(v).replace(/^#/, "") : String(v);
  function words(options = {}) {
    const o = { ...options, key: options.licenseKey ?? options.key };
    return Object.fromEntries(WORDS.map((k) => [k, word(k, o[k])]));
  }
  function bodyUrl(options = {}) {
    const q = Object.entries(words(options)).filter(([, v]) => v !== null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
    return `${options.site ?? SITE}/embed/body${q ? `?${q}` : ""}`;
  }
  function changes(before, after) {
    const a = words(before), b = words(after);
    return Object.fromEntries(WORDS.filter((k) => k !== "key" && a[k] !== b[k]).map((k) => [k, b[k]]));
  }
  var look = (to = {}) => ({ humanome: "body", do: "look", ...to, ...to.parts ? { parts: list(to.parts).map(part) } : {} });
  function control(send, options) {
    const pictures = /* @__PURE__ */ new Map();
    let ready = false, waiting = [], now = options, count = 0;
    const say = (m) => ready ? send(m) : void waiting.push(m);
    return {
      api: {
        set(next) {
          const all = { ...now, ...next }, changed = changes(now, all);
          now = all;
          if (Object.keys(changed).length) say({ humanome: "body", do: "set", options: changed });
        },
        look(to) {
          say(look(to));
        },
        setPins(pins) {
          say({ humanome: "body", do: "pins", pins });
        },
        picture(o = {}) {
          return new Promise((resolve) => {
            const id = String(++count);
            pictures.set(id, resolve);
            say({ humanome: "body", do: "picture", id, ...o });
          });
        }
      },
      heard(m) {
        if (!m || m.humanome !== "body") return;
        if (m.event === "ready") {
          ready = true;
          const first = waiting;
          waiting = [];
          first.forEach(send);
          now.onReady?.();
        } else if (m.event === "press") now.onPress?.(m.part, m.at);
        else if (m.event === "layers") now.onLayers?.(m.layers);
        else if (m.event === "change") now.onChange?.(m.pins, m.text, m.language);
        else if (m.event === "language") now.onLanguage?.(m.language);
        else if (m.event === "trouble") now.onTrouble?.(m.why);
        else if (m.event === "picture") {
          pictures.get(m.id)?.(m.picture);
          pictures.delete(m.id);
        }
      },
      listen(next) {
        now = { ...now, ...next };
      }
    };
  }

  // scripts/body-embed/package/src/index.js
  function createBody(target, options = {}) {
    const box = typeof target === "string" ? document.querySelector(target) : target;
    if (!box) throw new Error(`human-body-3d: there is no element ${target}`);
    const page = box.ownerDocument, view = page.defaultView, frame = page.createElement("iframe");
    frame.src = bodyUrl(options);
    frame.title = options.title ?? (options.mode === "pain" ? "3D body to mark pain on" : "3D human body");
    frame.loading = "lazy";
    frame.allow = "fullscreen";
    frame.style.cssText = "display:block;width:100%;height:100%;border:0;background:transparent;color-scheme:light";
    const from = options.site ?? SITE, c = control((m) => frame.contentWindow?.postMessage(m, from), options);
    const hear = (e) => {
      if (e.source === frame.contentWindow && e.origin === from) c.heard(e.data);
    };
    view.addEventListener("message", hear);
    box.appendChild(frame);
    return { ...c.api, frame, on: c.listen, destroy() {
      view.removeEventListener("message", hear);
      frame.remove();
    } };
  }

  // scripts/body-embed/package/src/element.js
  var NAMES = { layers: "layers", parts: "parts", skin: "skin", rest: "rest", fit: "fit", labels: "labels", view: "view", zoom: "zoom", spin: "spin", controls: "controls", background: "background", accent: "accent", tone: "tone", mode: "mode", languages: "languages", lang: "lang", codes: "codes", "license-key": "licenseKey", title: "title", site: "site" };
  var SWITCHES = ["labels", "spin", "controls"];
  function fill(selector, text) {
    let fields = [];
    try {
      fields = document.querySelectorAll(selector);
    } catch {
      console.warn(`human-body: fills="${selector}" is not a CSS selector.`);
    }
    for (const f of fields) {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), "value")?.set?.call(f, text);
      for (const type of ["input", "change"]) f.dispatchEvent(new Event(type, { bubbles: true }));
    }
  }
  function defineHumanBody(tag = "human-body") {
    if (typeof HTMLElement === "undefined" || customElements.get(tag)) return;
    customElements.define(tag, class extends HTMLElement {
      static get observedAttributes() {
        return Object.keys(NAMES);
      }
      options() {
        const o = {};
        for (const [a, k] of Object.entries(NAMES)) if (this.hasAttribute(a)) {
          const v = this.getAttribute(a);
          o[k] = SWITCHES.includes(a) ? !/^(0|false|no|off)$/i.test(v) : v;
        }
        return o;
      }
      connectedCallback() {
        if (this.body) return;
        if (getComputedStyle(this).display === "inline") this.style.display = "block";
        if (!this.style.height && this.clientHeight < 2) this.style.height = "600px";
        const tell = (type, detail) => this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true }));
        this.body = createBody(this, {
          ...this.options(),
          onReady: () => tell("ready"),
          onPress: (part2, at) => tell("press", { part: part2, at }),
          onLayers: (layers) => tell("layers", { layers }),
          onTrouble: (why) => tell("trouble", { why }),
          onLanguage: (language) => tell("language", { language }),
          onChange: (pins, text, language) => {
            const name = this.getAttribute("name");
            if (name) {
              this.field ?? (this.field = this.appendChild(Object.assign(document.createElement("input"), { type: "hidden" })));
              this.field.name = name;
              this.field.value = text;
            }
            const into = this.getAttribute("fills");
            if (into) fill(into, text);
            tell("change", { pins, text, language });
          }
        });
      }
      disconnectedCallback() {
        this.body?.destroy();
        this.body = null;
      }
      attributeChangedCallback(a, was, now) {
        if (!this.body || was === now) return;
        if (a === "license-key" || a === "site") {
          this.disconnectedCallback();
          this.connectedCallback();
          return;
        }
        const k = NAMES[a];
        this.body.set({ [k]: this.options()[k] });
      }
      look(to) {
        this.body?.look(to);
      }
      setPins(pins) {
        this.body?.setPins(pins);
      }
      picture(o) {
        return this.body ? this.body.picture(o) : Promise.reject(new Error("The body is not on the page."));
      }
    });
  }
  defineHumanBody();
  return __toCommonJS(stdin_exports);
})();
