export type Layer = "skin" | "muscles" | "bones" | "joints" | "organs" | "vessels" | "nerves";
export type View = "front" | "back" | "left" | "right" | "above";
/** "heart", "femur:left", "femur:left@ff8800", or the same as an object. All ids are in "human-body-3d/parts.json". */
export type PartAsk = string | { id: string; side?: "left" | "right" | "both"; color?: string };

export interface PressedPart { id: string; name: string; side: "left" | "right" | null; layer: Layer }
export type Feeling = "ache" | "stabbing" | "burning" | "tingling" | "numb";
/** One marked place. Keep the whole object to show it again later with setPins. */
export interface Pin { id: number; area: string; side: "left" | "right" | null; at: [number, number, number]; feeling: Feeling; /** 0 to 10 */ level: number; /** "Left knee" */ name: string; feelingName: string; /** "M25.562", with the option `codes`; null for a place the official Index does not name. */ code?: string | null }

export type Language = "en" | "es" | "fr" | "de" | "pt" | "it" | "nl";

export interface BodyOptions {
  /** "body" to look at and press, "pain" to mark places on the skin. */
  mode?: "body" | "pain";
  layers?: Layer[] | string;
  /** Parts to color, and to look at. */
  parts?: PartAsk[] | string;
  /** What the rest of the body does while parts are colored. "glass" by default. */
  rest?: "glass" | "solid" | "none";
  /** What the picture is framed on: the colored parts, or the whole body with them in it. "parts" by default. */
  fit?: "parts" | "body";
  /** Names beside the colored parts. */
  labels?: boolean;
  /** 0 to 1: how solid the skin is. */
  skin?: number;
  view?: View;
  zoom?: number;
  spin?: boolean;
  controls?: boolean;
  /** A hex color. The page itself shows through without one. */
  background?: string | null;
  /** One color for all the parts you name, as hex. Without it they keep their natural color on a glass body and are red on a solid one. */
  accent?: string | null;
  /** The color of the skin, as hex. */
  tone?: string;
  /** The pain map's languages, yours first: a patient can choose any of them, and what comes back is always in the first. ["en"] by default. */
  languages?: Language[] | string;
  /** The one it opens in, when that is not the first. */
  lang?: Language;
  /** The pain map writes the ICD-10-CM code behind each place, and gives it with each mark. With a license key; on localhost without one. */
  codes?: "icd-10-cm" | null;
  /** Takes Humanome's name off: https://humanome.co/3d-body-for-websites */
  licenseKey?: string;
  /** The frame's name for screen readers. */
  title?: string;
  onReady?: () => void;
  onPress?: (part: PressedPart, at: [number, number, number]) => void;
  /** Names and text are in the first of `languages`; `language` is the one the person marked it in. */
  onChange?: (pins: Pin[], text: string, language: Language) => void;
  /** The person chose another language. */
  onLanguage?: (language: Language) => void;
  /** The person switched a layer on or off. */
  onLayers?: (layers: Layer[]) => void;
  onTrouble?: (why: string) => void;
}
export interface BodyHandle {
  look(to: { view?: View; parts?: PartAsk[] | string; zoom?: number }): void;
  /** Marks kept earlier, shown again. */
  setPins(pins: Array<Pick<Pin, "at"> & Partial<Pin>>): void;
  /** A PNG as a data address: as the body stands, or from the sides asked for, next to each other. */
  picture(options?: { views?: View[]; width?: number; height?: number }): Promise<string>;
}
export interface Body extends BodyHandle {
  frame: HTMLIFrameElement;
  set(options: Partial<BodyOptions>): void;
  on(handlers: Pick<BodyOptions, "onReady" | "onPress" | "onChange" | "onLanguage" | "onLayers" | "onTrouble">): void;
  destroy(): void;
}
export function createBody(target: string | Element, options?: BodyOptions): Body;
/** The address of the page that draws the body, for an iframe or a web view of your own. */
export function bodyUrl(options?: BodyOptions): string;
