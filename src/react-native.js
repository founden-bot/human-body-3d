import { createElement, forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { Linking } from "react-native";
import { WebView } from "react-native-webview";
import { SITE, bodyUrl, control } from "./core.js";

/** <HumanBody mode="pain" onChange={(pins, text) => ...} style={{ height: 600 }} /> */
export const HumanBody = forwardRef(function HumanBody({ style, ...options }, ref) {
  const view = useRef(null), body = useRef(null), start = useRef(null);
  // Only the first address: later changes go as messages, so the body is not loaded again.
  if (!start.current || start.current.key !== options.licenseKey) start.current = { key: options.licenseKey, uri: bodyUrl(options) };
  body.current ??= control((m) => view.current?.injectJavaScript(`window.postMessage(${JSON.stringify(m)}, "*"); true;`), options);
  useEffect(() => { body.current.listen({ onReady: options.onReady, onPress: options.onPress, onChange: options.onChange, onLanguage: options.onLanguage, onLayers: options.onLayers, onTrouble: options.onTrouble }); body.current.api.set(options); });
  useImperativeHandle(ref, () => ({ look: (to) => body.current.api.look(to), setPins: (pins) => body.current.api.setPins(pins), picture: (o) => body.current.api.picture(o) }), []);
  const hear = useCallback((e) => { try { body.current.heard(JSON.parse(e.nativeEvent.data)); } catch { /* not ours */ } }, []);
  const go = useCallback((r) => { if (r.url === "about:blank" || r.url.startsWith(`${options.site ?? SITE}/embed/body`)) return true; Linking.openURL(r.url); return false; }, [options.site]);
  return createElement(WebView, { ref: view, source: { uri: start.current.uri }, onMessage: hear, onShouldStartLoadWithRequest: go, setSupportMultipleWindows: false, originWhitelist: ["https://*", "http://*"], scrollEnabled: false, bounces: false, androidLayerType: "hardware", style: [{ height: 600, backgroundColor: "transparent" }, style] });
});
export default HumanBody;
