import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { BodyHandle, BodyOptions } from "./index";
export interface HumanBodyProps extends BodyOptions { style?: StyleProp<ViewStyle> }
export const HumanBody: ForwardRefExoticComponent<HumanBodyProps & RefAttributes<BodyHandle>>;
export default HumanBody;
export type * from "./index";
