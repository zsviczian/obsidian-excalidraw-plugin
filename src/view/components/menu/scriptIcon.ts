import { ICONS, stringToSVG } from "../../../constants/actionIcons";
import type { ScriptIconMap } from "../../../shared/Scripts";

const scriptIcons = new WeakMap<ScriptIconMap[string], ReturnType<typeof stringToSVG>>();

/** The script engine replaces an entry on icon changes, retiring its cached JSX. */
export function getScriptIcon(script: ScriptIconMap[string] | undefined) {
  if (!script?.svgString) {
    return ICONS.cog;
  }
  let icon = scriptIcons.get(script);
  if (!icon) {
    icon = stringToSVG(script.svgString);
    scriptIcons.set(script, icon);
  }
  return icon;
}
