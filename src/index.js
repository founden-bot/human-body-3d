import { SITE, bodyUrl, control } from "./core.js";
export { bodyUrl };

/** Puts the 3D body in an element of the page. */
export function createBody(target, options = {}) {
  const box = typeof target === "string" ? document.querySelector(target) : target;
  if (!box) throw new Error(`human-body-3d: there is no element ${target}`);
  // The page the element is in, which in an editor can be a frame of its own.
  const page = box.ownerDocument, view = page.defaultView, frame = page.createElement("iframe");
  frame.src = bodyUrl(options);
  frame.title = options.title ?? (options.mode === "pain" ? "3D body to mark pain on" : "3D human body");
  frame.loading = "lazy";
  frame.allow = "fullscreen";
  // color-scheme: a frame lets the page behind it show through only while both have the same one.
  frame.style.cssText = "display:block;width:100%;height:100%;border:0;background:transparent;color-scheme:light";
  const from = options.site ?? SITE, c = control((m) => frame.contentWindow?.postMessage(m, from), options);
  const hear = (e) => { if (e.source === frame.contentWindow && e.origin === from) c.heard(e.data); };
  view.addEventListener("message", hear);
  box.appendChild(frame);
  return { ...c.api, frame, on: c.listen, destroy() { view.removeEventListener("message", hear); frame.remove(); } };
}
