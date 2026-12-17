// Blog guide data for v10 AI tools.
import { aiDefs, buildAiGuide } from "./ai-tools-v10";
export const guidesV10 = Object.fromEntries(aiDefs.map((d) => [d.slug, buildAiGuide(d)]));
