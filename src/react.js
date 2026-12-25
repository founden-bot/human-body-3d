"use client";
import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createBody } from "./index.js";

/** <HumanBody layers={["muscles", "bones"]} parts={["femur:left"]} onPress={(part) => ...} style={{ height: 600 }} /> */
export const HumanBody = forwardRef(function HumanBody({ style, className, ...options }, ref) {
  const box = useRef(null), body = useRef(null), first = useRef(options);
  useEffect(() => {
    body.current = createBody(box.current, first.current);
    return () => { body.current.destroy(); body.current = null; };
  }, [options.licenseKey, options.site]);
  // The newest options and handlers, after every drawing of the component; an unchanged body is left alone.
  useEffect(() => { first.current = options; body.current?.on({ onReady: options.onReady, onPress: options.onPress, onChange: options.onChange, onLanguage: options.onLanguage, onLayers: options.onLayers, onTrouble: options.onTrouble }); body.current?.set(options); });
  useImperativeHandle(ref, () => ({ look: (to) => body.current?.look(to), setPins: (pins) => body.current?.setPins(pins), picture: (o) => (body.current ? body.current.picture(o) : Promise.reject(new Error("The body is not on the page."))) }), []);
  return createElement("div", { ref: box, className, style: { height: 600, ...style } });
});
export default HumanBody;
