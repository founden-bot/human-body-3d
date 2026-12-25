import type { CSSProperties, ForwardRefExoticComponent, RefAttributes } from "react";
import type { BodyHandle, BodyOptions } from "./index";
export interface HumanBodyProps extends BodyOptions { style?: CSSProperties; className?: string }
export const HumanBody: ForwardRefExoticComponent<HumanBodyProps & RefAttributes<BodyHandle>>;
export default HumanBody;
export type * from "./index";
