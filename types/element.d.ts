import type { BodyHandle } from "./index";
export function defineHumanBody(tag?: string): void;
declare global { interface HTMLElementTagNameMap { "human-body": HTMLElement & BodyHandle } }
