// Name + description translations for v10 AI tools (5 languages).
import { aiDefs, buildAiI18n } from "./ai-tools-v10";
const all = aiDefs.map((d) => [d.slug, buildAiI18n(d)]);
const pick = (lang) => Object.fromEntries(all.map(([slug, v]) => [slug, v[lang]]));
export const toolsV10Ur = pick("ur");
export const toolsV10Ar = pick("ar");
export const toolsV10Fr = pick("fr");
export const toolsV10Es = pick("es");
export const toolsV10Roman = pick("roman-urdu");
