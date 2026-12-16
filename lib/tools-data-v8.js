// v8 CloudConvert-level converters (53 tools). Definitions live in
// lib/converters-v8.js so tools, guides, i18n and hubs stay in sync.
import { converterDefs, buildToolEntry } from "./converters-v8";
export const extraToolsV8 = converterDefs.map(buildToolEntry);
