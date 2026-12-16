// Name + description translations for v8 converters (5 languages).
import { converterDefs, buildI18n } from "./converters-v8";
const all = converterDefs.map((d) => [d.slug, buildI18n(d)]);
const pick = (lang) => Object.fromEntries(all.map(([slug, v]) => [slug, v[lang]]));
export const toolsV8Ur = pick("ur");
export const toolsV8Ar = pick("ar");
export const toolsV8Fr = pick("fr");
export const toolsV8Es = pick("es");
export const toolsV8Roman = pick("roman-urdu");
