// v10 AI tools — powered by HamzixTech Studio API (boss ki apni
// Cloudflare Workers AI API). Definitions live here so tools,
// guides, i18n and the widget stay in sync. No API key ever
// reaches the browser: the API public mode is origin-locked to
// hamzixtechstudio.dpdns.org with per-visitor daily limits.

export const AI_API_URL = (
  process.env.NEXT_PUBLIC_STUDIO_API_URL ||
  "https://hamzixtech-studio-api-v2-pro-github-ready.ah164428565.workers.dev"
).replace(/\/$/, "");

// kind: text (streaming) | vision | docqa | docsum | imagegen | stt | tts
// api: Studio API tool id (for kind=text/vision)
export const aiDefs = [
  { slug: "ai-writer", api: "ai-writer", kind: "text", name: "AI Writer", icon: "✍️", category: "smart-tools", blurb: "Write articles, essays and posts on any topic with real AI", sample: "Benefits of a website for a small shop in Pakistan", placeholder: "Type your topic, e.g. benefits of online shopping…" },
  { slug: "paraphraser", api: "paraphraser", kind: "text", name: "AI Paraphraser", icon: "🔁", category: "smart-tools", blurb: "Rewrite any text in fresh words with real AI, meaning unchanged", sample: "Our shop sells good quality clothes at low prices for everyone.", placeholder: "Paste the text you want rewritten…" },
  { slug: "summarizer", api: "summarizer", kind: "text", name: "AI Summarizer", icon: "📝", category: "smart-tools", blurb: "Turn long articles into a clear summary with key points using AI", sample: "The city council approved a new park on Monday. It will cost 5 million rupees, cover 2 acres, and open next spring with a playground and walking track.", placeholder: "Paste the long text to summarize…" },
  { slug: "translator-ai", api: "translator", kind: "text", name: "AI Translator", icon: "🌐", category: "smart-tools", blurb: "Translate naturally between English, Urdu, Roman Urdu, Arabic, French and Spanish", sample: "Your order has been confirmed and will arrive tomorrow.", placeholder: "Type or paste text to translate…" },
  { slug: "ad-copy-generator", api: "ad-copy", kind: "text", name: "AI Ad Copy Generator", icon: "📣", category: "generators", blurb: "Create scroll-stopping Facebook, Instagram and WhatsApp ad copy with AI", sample: "Ladies suits, Eid sale 40% off, free delivery in Pakistan", placeholder: "Describe your product and offer…" },
  { slug: "code-helper", api: "code-helper", kind: "text", name: "AI Code Helper", icon: "💻", category: "developer-tools", blurb: "Get code, bug fixes and explanations for Laravel, React, Python and more", sample: "Laravel mein image upload validation ka code chahiye", placeholder: "Ask a coding question or paste an error…" },
  { slug: "homework-solver", api: "homework-solver", kind: "text", name: "AI Homework Solver", icon: "🎓", category: "smart-tools", blurb: "Step-by-step homework help for maths, science, English and more", sample: "Solve: 3x + 7 = 22. Explain each step.", placeholder: "Type your homework question…" },
  { slug: "ai-chat", api: "chat", kind: "text", name: "AI Chat", icon: "💬", category: "smart-tools", blurb: "Chat with a smart AI assistant in English, Urdu or Roman Urdu", sample: "Mujhe online karobar shuru karne ke 5 asan steps batao", placeholder: "Ask anything…" },
  { slug: "roman-urdu-ai", api: "roman-urdu", kind: "text", name: "Roman Urdu AI Assistant", icon: "🇵🇰", category: "smart-tools", blurb: "Roman Urdu mein sawal poochho, Roman Urdu mein hi jawab pao", sample: "Website banwane ke kya faide hain? Asan alfaaz mein batao", placeholder: "Apna sawal Roman Urdu mein likhen…" },
  { slug: "image-describe", api: "image-describe", kind: "vision", name: "AI Image Describer", icon: "🖼️", category: "image-tools", blurb: "Upload a photo and AI describes it and answers questions about it", sample: "", placeholder: "Optional: ask a question about the image…" },
  { slug: "ai-ocr", api: "ocr-ai", kind: "vision", name: "AI OCR — Image to Text", icon: "🔤", category: "image-tools", blurb: "Extract text from photos, screenshots and documents with AI vision", sample: "", placeholder: "Optional note for the AI…" },
  { slug: "resume-builder-ai", api: "resume-helper", kind: "text", name: "AI Resume Builder", icon: "📄", category: "generators", blurb: "Turn your experience into a professional resume with AI", sample: "Ahmed Khan, Laravel developer, 3 years, built e-commerce sites, skills PHP MySQL JavaScript", placeholder: "Your name, job, experience and skills…" },
  { slug: "blog-idea-generator", api: "blog-idea", kind: "text", name: "AI Blog Idea Generator", icon: "💡", category: "generators", blurb: "Get SEO blog titles and outlines for any niche with AI", sample: "Online tools website, Pakistan audience", placeholder: "Your niche or topic…" },
  { slug: "document-qa", kind: "docqa", name: "AI Document Q&A", icon: "❓", category: "smart-tools", blurb: "Paste a document and ask questions — AI answers only from your text", sample: "", placeholder: "Paste your document text here…" },
  { slug: "document-summarizer", kind: "docsum", name: "AI Document Summarizer", icon: "📚", category: "smart-tools", blurb: "Summarize long documents, notes and reports with AI", sample: "", placeholder: "Paste the document text here…" },
  { slug: "ai-image-generator", kind: "imagegen", name: "AI Image Generator", icon: "🎨", category: "image-tools", blurb: "Create images from words with AI — free, 2 images per day", sample: "A modern software office in Pakistan, sunset light, digital art", placeholder: "Describe the image you want…" },
  { slug: "voice-to-text-ai", kind: "stt", name: "AI Voice to Text", icon: "🎙️", category: "media-tools", blurb: "Upload a voice note and AI writes it down — Urdu and English", sample: "", placeholder: "" },
  { slug: "text-to-speech-ai", kind: "tts", name: "AI Text to Speech", icon: "🔊", category: "media-tools", blurb: "Turn text into natural AI voice and download the audio", sample: "Welcome to HamzixTech Studio, free online tools for everyone.", placeholder: "Type the text to speak (max 500 characters)…" },
];

// Existing tools upgraded from local templates to real AI.
// slug (website) -> Studio API tool id. Widget group "ai" wins
// over the old group because it is registered last.
export const aiUpgrades = {
  "grammar-checker": "grammar-checker",
  "caption-generator": "caption-generator",
  "email-writer": "email-writer",
  "story-generator": "story-generator",
  "business-name-generator": "business-name",
  "slogan-generator": "slogan",
  "cover-letter-generator": "cover-letter",
};

export const aiBySlug = Object.fromEntries(aiDefs.map((d) => [d.slug, d]));

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function buildAiToolEntry(def) {
  return {
    slug: def.slug,
    name: def.name,
    category: def.category,
    icon: def.icon,
    shortDesc: `${def.blurb} — free AI tool, no sign-up, English, Urdu and Roman Urdu.`,
    keywords: [
      def.name.toLowerCase(),
      `${def.name.toLowerCase()} online`,
      `free ${def.name.toLowerCase()}`,
      `${def.name.toLowerCase()} urdu`,
    ],
    intro: `${def.blurb}. This ${def.name} runs on HamzixTech Studio's own AI service, so you get real AI quality without an account, API key or payment. Choose your language — English, Urdu, Roman Urdu, Arabic, French or Spanish — pick a tone and length, and watch the answer appear live. A fair daily free limit keeps the service free for everyone.`,
    howTo: [
      "Type or paste your text in the box above, or click Try Sample.",
      "Choose language, tone and length to match your need.",
      `Click Generate and watch the AI answer appear.`,
      "Copy or download the result and use it anywhere.",
    ],
    features: [
      "Real AI powered by HamzixTech Studio API — not templates",
      "English, Urdu, Roman Urdu, Arabic, French and Spanish",
      "Tone and length controls, live streaming answer",
      "Free with a fair daily limit, no sign-up or API key",
    ],
    faqs: [
      { q: `Is this ${def.name} really free?`, a: "Yes. It is free with a fair daily limit per visitor so the AI service stays free for everyone. No account, no card, no API key." },
      { q: "Which languages does it support?", a: "English, Urdu (Nastaliq), Roman Urdu, Arabic, French and Spanish. Pick the output language before generating." },
      { q: "Is my text private?", a: "Your text is sent to the HamzixTech Studio AI service only to generate your answer. Do not paste passwords, CNIC numbers or other secrets into any AI tool." },
      { q: "What if I reach the daily limit?", a: "The tool will tell you kindly in English and Roman Urdu. The free limit resets the next day." },
    ],
  };
}

export function buildAiGuide(def) {
  return {
    audience: `Anyone who wants to ${def.blurb.charAt(0).toLowerCase() + def.blurb.slice(1)} — students, freelancers, shopkeepers, office staff and creators in Pakistan and worldwide.`,
    example: {
      title: `Using the ${def.name} for a real task`,
      input: def.sample || "Your text, photo or document, depending on the tool.",
      output: "A polished AI result you can copy or download in seconds.",
      note: "Try the same input in Roman Urdu — the AI answers in natural Pakistani style.",
    },
    tips: [
      "Give clear details: topic, audience and purpose make AI answers much better.",
      "Use tone and length options instead of regenerating many times — it saves your daily limit.",
      "Always read the result once before publishing; AI can make small mistakes.",
    ],
    mistakes: [
      "Pasting passwords or private documents into an AI tool.",
      "Expecting perfect facts without checking names, dates and numbers.",
      "Using up the daily limit on tiny tests — plan your best prompts first.",
    ],
  };
}

const NAMES = {
  "ai-writer": ["AI مصنف", "كاتب AI", "Rédacteur IA", "Escritor IA", "AI Writer"],
  "paraphraser": ["AI پیرا فریزر", "إعادة صياغة AI", "Reformulateur IA", "Parafraseador IA", "AI Paraphraser"],
  "summarizer": ["AI خلاصہ ساز", "ملخص AI", "Résumeur IA", "Resumidor IA", "AI Summarizer"],
  "translator-ai": ["AI مترجم", "مترجم AI", "Traducteur IA", "Traductor IA", "AI Translator"],
  "ad-copy-generator": ["AI اشتہاری کاپی", "نصوص إعلانية AI", "Textes publicitaires IA", "Textos publicitarios IA", "AI Ad Copy Generator"],
  "code-helper": ["AI کوڈ مددگار", "مساعد كود AI", "Assistant code IA", "Ayudante de código IA", "AI Code Helper"],
  "homework-solver": ["AI ہوم ورک حل", "حل الواجبات AI", "Aide aux devoirs IA", "Ayuda con tareas IA", "AI Homework Solver"],
  "ai-chat": ["AI چیٹ", "دردشة AI", "Chat IA", "Chat IA", "AI Chat"],
  "roman-urdu-ai": ["رومن اردو AI", "AI بالأردية الرومانية", "IA ourdou roman", "IA urdu romanizado", "Roman Urdu AI Assistant"],
  "image-describe": ["AI تصویر کی تفصیل", "وصف الصور AI", "Description d'image IA", "Descripción de imágenes IA", "AI Image Describer"],
  "ai-ocr": ["AI تصویر سے متن", "استخراج النص AI", "OCR IA", "OCR IA", "AI OCR"],
  "resume-builder-ai": ["AI ریزیومے ساز", "منشئ السيرة الذاتية AI", "Créateur de CV IA", "Creador de CV IA", "AI Resume Builder"],
  "blog-idea-generator": ["AI بلاگ خیالات", "أفكار مدونة AI", "Idées de blog IA", "Ideas de blog IA", "AI Blog Idea Generator"],
  "document-qa": ["AI دستاویز سوال جواب", "أسئلة المستندات AI", "Questions sur document IA", "Preguntas de documento IA", "AI Document Q&A"],
  "document-summarizer": ["AI دستاویز خلاصہ", "ملخص المستندات AI", "Résumé de document IA", "Resumidor de documentos IA", "AI Document Summarizer"],
  "ai-image-generator": ["AI تصویر ساز", "مولد الصور AI", "Générateur d'images IA", "Generador de imágenes IA", "AI Image Generator"],
  "voice-to-text-ai": ["AI آواز سے متن", "الصوت إلى نص AI", "Voix en texte IA", "Voz a texto IA", "AI Voice to Text"],
  "text-to-speech-ai": ["AI متن سے آواز", "النص إلى كلام AI", "Texte en voix IA", "Texto a voz IA", "AI Text to Speech"],
};

export function buildAiI18n(def) {
  const [ur, ar, fr, es, roman] = NAMES[def.slug] || [def.name, def.name, def.name, def.name, def.name];
  return {
    ur: { name: ur, desc: `${ur}: مفت AI ٹول — اردو، رومن اردو اور انگریزی میں، بغیر سائن اپ، روزانہ کی منصفانہ مفت حد کے ساتھ۔` },
    ar: { name: ar, desc: `${ar}: أداة ذكاء اصطناعي مجانية بست لغات، بلا تسجيل، مع حد يومي مجاني عادل.` },
    fr: { name: fr, desc: `${fr} : outil IA gratuit en 6 langues, sans inscription, avec une limite quotidienne gratuite équitable.` },
    es: { name: es, desc: `${es}: herramienta IA gratuita en 6 idiomas, sin registro, con un límite diario gratuito justo.` },
    "roman-urdu": { name: roman, desc: `${roman}: muft AI tool — Urdu, Roman Urdu aur English mein, baghair sign-up, roz ki munsifana muft had ke saath.` },
  };
}

export { cap };
