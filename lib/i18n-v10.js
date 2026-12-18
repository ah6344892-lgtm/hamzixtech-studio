// Name + description translations for v10 AI tools (5 languages).
import { aiDefs, buildAiI18n } from "./ai-tools-v10";
const all = aiDefs.map((d) => [d.slug, buildAiI18n(d)]);
const pick = (lang) => Object.fromEntries(all.map(([slug, v]) => [slug, v[lang]]));
export const toolsV10Ur = pick("ur");
export const toolsV10Ar = pick("ar");
export const toolsV10Fr = pick("fr");
export const toolsV10Es = pick("es");
// Roman Urdu names (buildAiI18n keeps the English name for these);
// the description prefix is swapped to match the localized name.
const romanNames = {
  "ai-writer": "AI Mazmoon Likhnay Wala Tool",
  "paraphraser": "AI Jumlay Naye Andaz Mein Likhnay Wala Tool",
  "summarizer": "AI Khulasa Bananay Wala Tool",
  "translator-ai": "AI Tarjuma Karnay Wala Tool",
  "ad-copy-generator": "AI Ishtehari Copy Bananay Wala Tool",
  "code-helper": "AI Code Madadgar",
  "homework-solver": "AI Homework Hal Karnay Wala Tool",
  "ai-chat": "AI Guftagu (Chat) Tool",
  "roman-urdu-ai": "Roman Urdu AI Madadgar",
  "image-describe": "AI Tasveer ki Tafseel Batanay Wala Tool",
  "resume-builder-ai": "AI Resume Bananay Wala Tool",
  "blog-idea-generator": "AI Blog Khayalat Bananay Wala Tool",
  "document-qa": "AI Dastaveez Sawal Jawab Tool",
  "document-summarizer": "AI Dastaveez ka Khulasa Bananay Wala Tool",
  "ai-image-generator": "AI Tasveer Bananay Wala Tool",
  "voice-to-text-ai": "AI Aawaz se Text Bananay Wala Tool",
  "text-to-speech-ai": "AI Text ko Aawaz Mein Badalnay Wala Tool",
};
export const toolsV10Roman = Object.fromEntries(
  Object.entries(pick("roman-urdu")).map(([slug, entry]) => {
    const name = romanNames[slug];
    if (!name) return [slug, entry];
    return [slug, { name, desc: entry.desc.replace(/^[^:]+:/, `${name}:`) }];
  })
);
