"use client";
"use strict";
"use client";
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

// scripts/body-embed/package/src/react.js
var react_exports = {};
__export(react_exports, {
  HumanBody: () => HumanBody,
  default: () => react_default
});
module.exports = __toCommonJS(react_exports);
var import_react = require("react");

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

// scripts/body-embed/package/src/react.js
var HumanBody = (0, import_react.forwardRef)(function HumanBody2({ style, className, ...options }, ref) {
  const box = (0, import_react.useRef)(null), body = (0, import_react.useRef)(null), first = (0, import_react.useRef)(options);
  (0, import_react.useEffect)(() => {
    body.current = createBody(box.current, first.current);
    return () => {
      body.current.destroy();
      body.current = null;
    };
  }, [options.licenseKey, options.site]);
  (0, import_react.useEffect)(() => {
    first.current = options;
    body.current?.on({ onReady: options.onReady, onPress: options.onPress, onChange: options.onChange, onLanguage: options.onLanguage, onLayers: options.onLayers, onTrouble: options.onTrouble });
    body.current?.set(options);
  });
  (0, import_react.useImperativeHandle)(ref, () => ({ look: (to) => body.current?.look(to), setPins: (pins) => body.current?.setPins(pins), picture: (o) => body.current ? body.current.picture(o) : Promise.reject(new Error("The body is not on the page.")) }), []);
  return (0, import_react.createElement)("div", { ref: box, className, style: { height: 600, ...style } });
});
var react_default = HumanBody;
