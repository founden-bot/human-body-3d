# human-body-3d

A 3D human body for your website or app. People turn it, press a part and read its name, or mark where it hurts.
For React, React Native (Expo), an HTML tag, plain JavaScript, and any iOS, Android or Flutter app through a web view.

![Three 3D bodies: a pain map with two marks, the muscles, and the heart and lungs inside a glass skeleton](https://raw.githubusercontent.com/founden-bot/human-body-3d/main/images/bodies.jpg)

- **Real anatomy.** 1,838 muscles, bones, joints, organs, vessels and nerves, each a part of its own with a plain name.
- **Show what you mean.** Color any part, left or right, with its name beside it, and turn the rest to glass.
- **A pain map.** People mark where it hurts, how much from 0 to 10, and what it feels like. You get data and a sentence: "Left knee: ache, 6 out of 10."
- **In the patient's language.** The pain map speaks English, Spanish, French, German, Portuguese, Italian and Dutch, and still answers you in yours.
- **Seven layers** to switch on and off: skin, muscles, bones, joints, organs, vessels, nerves.
- **Light on your side.** This package is a few kilobytes and has no dependencies. The body is drawn by a page at humanome.co, so there are no models to host.
- **Private.** The marks people place go to your page or app only. We never receive them.

[Try it and copy the code](https://humanome.co/3d-body-for-websites), or [try the pain map](https://humanome.co/3d-body-for-websites/pain-map).

## Install

```sh
npm install human-body-3d
```

For React Native or Expo:

```sh
npx expo install human-body-3d react-native-webview
```

## React

```jsx
import { HumanBody } from "human-body-3d/react";

<HumanBody
  layers={["bones"]}
  parts={["heart", "left-lung@e9a5a5", "right-lung@e9a5a5"]}
  labels
  onPress={(part) => console.log(part.name, part.side)}
  style={{ height: 600 }}
/>
```

A pain map:

```jsx
<HumanBody mode="pain" onChange={(pins, text) => setPain(text)} style={{ height: 600 }} />
// text: "Left knee: ache, 6 out of 10. Lower back: burning, 3 out of 10."
```

Keep `pins` and you can show the same marks at the next visit:

```jsx
const body = useRef(null);

<HumanBody ref={body} mode="pain" onReady={() => body.current.setPins(lastVisit)} />
```

List the languages people can choose, yours first. They mark the body in theirs, and you read it in yours:

```jsx
<HumanBody mode="pain" languages={["en", "es"]} onChange={(pins, text, language) => setPain(text)} />
// on the body: "Rodilla izquierda"    text: "Left knee: ache, 6 out of 10. Marked in Spanish."    language: "es"
```

With a license key the map can write the ICD-10-CM code behind each place, and hand it to you with each mark:

```jsx
<HumanBody mode="pain" codes="icd-10-cm" licenseKey="hb_..." onChange={(pins, text) => setPain(text)} />
// text: "Left knee: ache, 6 out of 10 (M25.562)."    pins[0].code: "M25.562"
```

On `localhost` it writes them without a key, so you can try it first. A place the official Index does not name, such as the shoulder blade, comes with `code: null`.

It works in Next.js as it is: the component is marked `"use client"`.

## React Native and Expo

```jsx
import { HumanBody } from "human-body-3d/react-native";

<HumanBody mode="pain" onChange={(pins, text) => setPain(text)} style={{ height: 600 }} />
```

The same options, on iPhone and Android. [The example](https://github.com/founden-bot/human-body-3d/blob/main/example/App.js) is a whole screen.

## HTML

One script, one tag. In a form, the marks are sent with the other answers, in words.

```html
<script src="https://humanome.co/body-embed/v1.js" async></script>

<form method="post">
  <human-body mode="pain" name="pain" style="height:600px"></human-body>
  <button>Send</button>
</form>
```

A form made by someone else's form builder? Point the body at a field that is already in it, and the marks are written there:

```html
<human-body mode="pain" fills="#where-it-hurts" style="height:600px"></human-body>
```

Every option is an attribute: `<human-body layers="bones" parts="acl:right,pcl:right@2f7bff" labels="1"></human-body>`.
It sends the events `ready`, `press` and `change`, with what happened in `event.detail`.

No script allowed on your site? A frame does it too:

```html
<iframe src="https://humanome.co/embed/body?layers=muscles,bones" title="3D human body"
  loading="lazy" allow="fullscreen" style="width:100%;height:600px;border:0"></iframe>
```

## Plain JavaScript

```js
import { createBody } from "human-body-3d";

const body = createBody("#body", { parts: ["sciatic-nerve:left"], view: "back", onPress: (part) => console.log(part) });

body.set({ layers: ["muscles", "bones"] });             // change any option
body.look({ parts: ["femur:left"], zoom: 1.4 });        // move the camera
const png = await body.picture({ views: ["front", "back"] });
body.destroy();
```

## WordPress

[The plugin](https://humanome.co/3d-body-for-websites/wordpress) adds a block, a shortcode and a field for Contact Form 7.

## Swift, Kotlin, Flutter

Open the address in a web view and listen. `bodyUrl(options)` writes it, or copy it from [the maker](https://humanome.co/3d-body-for-websites).

**Swift.** Messages arrive as a dictionary under the name `humanome`:

```swift
let set = WKWebViewConfiguration()
set.userContentController.add(self, name: "humanome")   // self: WKScriptMessageHandler
let web = WKWebView(frame: .zero, configuration: set)
web.load(URLRequest(url: URL(string: "https://humanome.co/embed/body?mode=pain")!))

func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
  guard let said = message.body as? [String: Any], said["event"] as? String == "change" else { return }
  pain = said["text"] as? String ?? ""
}
```

**Kotlin.** Messages arrive as JSON, through an interface named `HumanomeBody`:

```kotlin
web.settings.javaScriptEnabled = true
web.addJavascriptInterface(object {
  @JavascriptInterface fun postMessage(said: String) { val m = JSONObject(said); if (m.getString("event") == "change") pain = m.getString("text") }
}, "HumanomeBody")
web.loadUrl("https://humanome.co/embed/body?mode=pain")
```

**Flutter**, with `webview_flutter`: a JavaScript channel named `HumanomeBody` gets the same JSON.

```dart
controller
  ..setJavaScriptMode(JavaScriptMode.unrestricted)
  ..addJavaScriptChannel('HumanomeBody', onMessageReceived: (m) => hear(jsonDecode(m.message)))
  ..loadRequest(Uri.parse('https://humanome.co/embed/body?mode=pain'));
```

The events are `ready`, `press` (`part`), `change` (`pins`, `text`, `language`), `language`, `layers` and `trouble`.
To say something to the body, run `window.postMessage({ humanome: "body", do: "look", view: "back" }, "*")` in the web view.

## Options

| Option | What it takes | Without it |
| --- | --- | --- |
| `mode` | `"body"` to look at and press, `"pain"` to mark places | `"body"` |
| `layers` | any of `skin`, `muscles`, `bones`, `joints`, `organs`, `vessels`, `nerves` | muscles and bones |
| `parts` | parts to color: `"heart"`, `"femur:left"`, `"femur:left@ff8800"`, or `{ id, side, color }` | none |
| `rest` | the body around those parts: `"glass"`, `"solid"` or `"none"` | `"glass"` |
| `fit` | what the picture is framed on: `"parts"` or `"body"` | `"parts"` |
| `labels` | names beside the colored parts | off |
| `skin` | how solid the skin is, 0 to 1 | 1, or 0.35 over other layers |
| `view` | `"front"`, `"back"`, `"left"`, `"right"`, `"above"` | `"front"` |
| `zoom` | 0.3 to 12 | 1 |
| `spin` | turns slowly by itself | off |
| `controls` | the buttons on the body | on |
| `background` | a hex color | your page shows through |
| `accent` | one hex color for all the parts you name | their natural color on a glass body, red on a solid one |
| `tone` | a hex color for the skin | a light skin |
| `languages` | for the pain map: any of `en`, `es`, `fr`, `de`, `pt`, `it`, `nl`, the one you read first | `["en"]` |
| `lang` | the one of them it opens in | the first |
| `codes` | for the pain map, with a license key: `"icd-10-cm"` writes the code behind each place | none |
| `licenseKey` | takes our name off | our name stands in the corner |

## Finding a part

Every part and its id is in `human-body-3d/parts.json`; the 51 areas of the skin a mark can land on are in `human-body-3d/areas.json`.

```js
import parts from "human-body-3d/parts.json" with { type: "json" };

parts.find((p) => p.name === "Sciatic nerve");
// { id: "sciatic-nerve", name: "Sciatic nerve", layer: "nerves", sides: true }
```

## What it costs

Free on any site and in any app, paid ones too, with a small "3D body by Humanome" in the corner.
To take our name off, [a plan is $39 a month or $390 a year](https://humanome.co/3d-body-for-websites#price) for up to 3 sites or apps. You pay by card, get a key at once, and cancel when you like.

## Good to know

- The body needs the internet: it is drawn by a page at humanome.co. A first visit loads about 3 MB for the skin and about 7 MB for the muscles with the bones, and the browser keeps it for a week.
- It needs WebGL, which every current phone and browser has. If a device cannot draw it, the page says so and `onTrouble` is called.
- It shows anatomy. It does not diagnose, and a pain map is a note from a patient, not a medical record of its own.
- The figure is one adult man, standing, in shorts.

## License

The code in this package is under the [MIT license](LICENSE). The 3D body it opens is made from Z-Anatomy and BodyParts3D, under
CC BY-SA 4.0, and is served by humanome.co under [its terms](https://humanome.co/legal/terms).

Something missing or wrong? [Open an issue](https://github.com/founden-bot/human-body-3d/issues) or write to hello@humanome.co.
