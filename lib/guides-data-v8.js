// Blog guide data for v8 converters.
import { converterDefs, buildGuide } from "./converters-v8";
export const guidesV8 = Object.fromEntries(converterDefs.map((d) => [d.slug, buildGuide(d)]));
