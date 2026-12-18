// ─────────────────────────────────────────────────────────────
// STATIC PAGES CONTENT — About, Privacy, Terms, Disclaimer,
// Cookie Policy, DMCA and FAQ. English is the full authoritative
// text; Urdu/Arabic/French/Spanish are summary translations
// (the English version prevails — noted on each localized page).
// Contact and the HTML sitemap have dedicated components.
// ─────────────────────────────────────────────────────────────

import site from "./site";

export const staticSlugs = [
  "about", "contact", "privacy", "terms", "disclaimer",
  "cookie-policy", "dmca", "faq", "sitemap-page", "changelog",
  "hire-us", "advertise", "roadmap", "status", "brand", "glossary",
  "security", "comparison", "accessibility",
  "student-tools", "youtuber-tools", "business-tools", "pakistan-tools",
];

export const pagesContent = {
  about: {
    en: {
      desc: `Learn about ${site.name}, the all-in-one collection of 555 free online tools with complete guides in six languages.`,
      intro: `${site.tagline} — every tool you need, in one fast, private, free website.`,
      sections: [
        { h: "Our story", body: [`${site.name} was built on a simple idea: the small tools people search for every day — a word counter, a BMI calculator, a QR code generator, an image compressor — should be instant, free and private, without accounts, downloads or clutter.`, `Today ${site.name} offers 555 tools across 12 categories, each on its own dedicated page with a complete step-by-step guide, practical examples and FAQs. The whole site is available in English, Urdu, Arabic, French and Spanish, with light and dark modes, so it is useful and comfortable for everyone.`] },
        { h: "What you will find here", list: ["Smart writing tools — summarizer, paraphraser, grammar checker and essay generator", "Text tools, calculators, finance and health tools for study, work and daily life", "Converters, developer utilities and SEO helpers for professionals", "Image tools and generators — QR codes, barcodes, names, hashtags and more", "A complete guide for every tool in our blog"] },
        { h: "Our principles", list: ["Free first — core tools are free for personal and commercial use, with no watermarks.", "Private by design — every tool runs entirely in your browser; your text and files never leave your device.", "Fast and accessible — lightweight pages, mobile-friendly, keyboard usable, light and dark themes.", "Honest results — calculators show their assumptions, and smart tools remind you to review their output.", "No investment needed to run — the site is built to run free, so it can stay free for you."] },
        { h: "Get in touch", body: [`Have a tool request, found a bug, or want to suggest an improvement? Visit our contact page or email ${site.email}. We read every message and usually reply within 2–3 business days.`] },
      ],
    },
    ur: {
      desc: `${site.name} کے بارے میں جانیں — 555 مفت آن لائن ٹولز اور چھ زبانوں میں مکمل گائیڈز کا آل ان ون مجموعہ۔`,
      intro: `${site.tagline} — آپ کی ضرورت کے تمام ٹولز، ایک تیز، نجی اور مفت ویب سائٹ میں۔`,
      sections: [
        { h: "ہماری کہانی", body: [`${site.name} ایک سادہ خیال پر بنائی گئی: روزمرہ تلاش کیے جانے والے چھوٹے ٹولز — الفاظ گننے والا، BMI کیلکولیٹر، QR کوڈ جنریٹر، امیج کمپریسر — فوری، مفت اور نجی ہونے چاہئیں، بغیر اکاؤنٹ، ڈاؤن لوڈ یا بے ترتیبی کے۔`, `آج ${site.name} 12 زمروں میں 555 ٹولز پیش کرتی ہے، ہر ٹول اپنے مخصوص صفحے پر مکمل مرحلہ وار گائیڈ، عملی مثالوں اور سوالات کے ساتھ۔ پوری سائٹ انگریزی، اردو، عربی، فرانسیسی اور ہسپانوی میں دستیاب ہے، لائٹ اور ڈارک موڈ کے ساتھ۔`] },
        { h: "ہمارے اصول", list: ["پہلے مفت — بنیادی ٹولز ذاتی اور تجارتی استعمال کے لیے مفت، بغیر واٹر مارک کے۔", "نجی ڈیزائن — ہر ٹول مکمل طور پر آپ کے براؤزر میں چلتا ہے؛ آپ کا متن اور فائلیں کبھی آلے سے باہر نہیں جاتیں۔", "تیز اور قابل رسائی — ہلکے صفحات، موبائل دوست، لائٹ اور ڈارک تھیم۔", "ایماندار نتائج — کیلکولیٹرز اپنے مفروضے دکھاتے ہیں اور سمارٹ ٹولز جائزے کی یاد دہانی کراتے ہیں۔"] },
        { h: "رابطہ کریں", body: [`کوئی ٹول چاہیے، خرابی ملی یا بہتری کی تجویز ہے؟ ہمارے رابطہ صفحے پر جائیں یا ${site.email} پر ای میل کریں۔ ہم ہر پیغام پڑھتے ہیں اور عموماً 2 سے 3 کاروباری دنوں میں جواب دیتے ہیں۔`] },
      ],
    },
    ar: {
      desc: `تعرّف على ${site.name}، المجموعة الشاملة التي تضم 555 أداة مجانية عبر الإنترنت مع أدلة كاملة بست لغات.`,
      intro: `${site.tagline} — كل الأدوات التي تحتاجها في موقع واحد سريع وخاص ومجاني.`,
      sections: [
        { h: "قصتنا", body: [`بُني ${site.name} على فكرة بسيطة: الأدوات الصغيرة التي يبحث عنها الناس كل يوم — عدّاد الكلمات وحاسبة مؤشر كتلة الجسم ومولّد رموز QR وضاغط الصور — ينبغي أن تكون فورية ومجانية وخاصة، بلا حسابات أو تنزيلات أو فوضى.`, `اليوم يقدّم ${site.name} 555 أداة في 12 فئة، لكل أداة صفحتها المخصصة مع دليل كامل خطوة بخطوة وأمثلة عملية وأسئلة شائعة. الموقع متاح بالإنجليزية والأردية والعربية والفرنسية والإسبانية، مع الوضعين الفاتح والداكن.`] },
        { h: "مبادئنا", list: ["المجانية أولًا — الأدوات الأساسية مجانية للاستخدام الشخصي والتجاري بلا علامات مائية.", "الخصوصية بالتصميم — كل أداة تعمل بالكامل في متصفحك؛ نصوصك وملفاتك لا تغادر جهازك أبدًا.", "السرعة وإمكانية الوصول — صفحات خفيفة ومتوافقة مع الهاتف وبسمة فاتحة وداكنة.", "نتائج صادقة — الحاسبات تُظهر افتراضاتها والأدوات الذكية تذكّرك بمراجعة مخرجاتها."] },
        { h: "تواصل معنا", body: [`هل تطلب أداة أو وجدت خطأ أو تريد اقتراح تحسين؟ زر صفحة الاتصال أو راسلنا على ${site.email}. نقرأ كل رسالة ونردّ عادة خلال 2–3 أيام عمل.`] },
      ],
    },
    fr: {
      desc: `Découvrez ${site.name}, la collection tout-en-un de 555 outils gratuits en ligne avec des guides complets en six langues.`,
      intro: `${site.tagline} — tous les outils qu'il vous faut, sur un site rapide, privé et gratuit.`,
      sections: [
        { h: "Notre histoire", body: [`${site.name} repose sur une idée simple : les petits outils que l'on cherche chaque jour — compteur de mots, calculatrice IMC, générateur de QR codes, compresseur d'images — doivent être instantanés, gratuits et privés, sans compte, sans téléchargement ni encombrement.`, `Aujourd'hui, ${site.name} propose 555 outils dans 12 catégories, chacun sur sa propre page avec un guide complet pas à pas, des exemples pratiques et une FAQ. Le site est disponible en anglais, ourdou, arabe, français et espagnol, en mode clair et sombre.`] },
        { h: "Nos principes", list: ["Gratuit d'abord — les outils de base sont gratuits pour un usage personnel et commercial, sans filigrane.", "Privé par conception — chaque outil fonctionne entièrement dans votre navigateur ; vos textes et fichiers ne quittent jamais votre appareil.", "Rapide et accessible — pages légères, adaptées au mobile, thèmes clair et sombre.", "Résultats honnêtes — les calculatrices affichent leurs hypothèses et les outils intelligents vous rappellent de relire leurs résultats."] },
        { h: "Nous contacter", body: [`Une demande d'outil, un bug ou une suggestion ? Visitez notre page de contact ou écrivez à ${site.email}. Nous lisons chaque message et répondons généralement sous 2 à 3 jours ouvrés.`] },
      ],
    },
    es: {
      desc: `Conoce ${site.name}, la colección todo en uno de 555 herramientas gratuitas en línea con guías completas en seis idiomas.`,
      intro: `${site.tagline}: todas las herramientas que necesitas en un sitio rápido, privado y gratuito.`,
      sections: [
        { h: "Nuestra historia", body: [`${site.name} nació de una idea sencilla: las pequeñas herramientas que la gente busca cada día —contador de palabras, calculadora de IMC, generador de códigos QR, compresor de imágenes— deben ser instantáneas, gratuitas y privadas, sin cuentas, descargas ni desorden.`, `Hoy ${site.name} ofrece 555 herramientas en 12 categorías, cada una en su propia página con una guía completa paso a paso, ejemplos prácticos y preguntas frecuentes. El sitio está disponible en inglés, urdu, árabe, francés y español, con modo claro y oscuro.`] },
        { h: "Nuestros principios", list: ["Gratis primero: las herramientas básicas son gratuitas para uso personal y comercial, sin marcas de agua.", "Privado por diseño: cada herramienta funciona por completo en tu navegador; tus textos y archivos nunca salen de tu dispositivo.", "Rápido y accesible: páginas ligeras, adaptadas al móvil, temas claro y oscuro.", "Resultados honestos: las calculadoras muestran sus supuestos y las herramientas inteligentes te recuerdan revisar sus resultados."] },
        { h: "Contáctanos", body: [`¿Quieres una herramienta, encontraste un error o quieres sugerir una mejora? Visita nuestra página de contacto o escribe a ${site.email}. Leemos cada mensaje y solemos responder en 2–3 días laborables.`] },
      ],
    },
  },

  changelog: {
    en: {
      desc: `What is new on ${site.name}: version history from the 223-tool launch to the 410-tool master upgrade.`,
      intro: "Every major update to HamzixTech Studio, newest first.",
      sections: [
        { h: "Version 10.1 — Search Fix + Full Audit (December 2026)", list: ["Fixed header search and Ctrl+K palette: the search index is now generated automatically from all 555 tools at build time, so AI tools like AI Image Generator always appear.", "Full A-to-Z audit: every tool, category, language, link, sitemap, robots, 404 page, PWA and AI connection checked and verified.", "Updated old domain references to hamzixtechstudio.dpdns.org everywhere."] },
        { h: "Version 10 — Real AI Tools (December 2026)", list: ["18 new AI tools (555 total): AI Writer, AI Paraphraser, AI Summarizer, AI Translator, AI Chat, Roman Urdu AI Assistant, AI Code Helper, AI Homework Solver, ad copy, blog ideas, resume builder, image describer, AI OCR, document Q&A and summarizer, AI image generator, voice-to-text and text-to-speech.", "Grammar Checker, Caption Generator, Email Writer, Story Generator, Business Name, Slogan and Cover Letter now run on real AI instead of templates.", "Powered by HamzixTech Studio API in English, Urdu, Roman Urdu, Arabic, French and Spanish, with live streaming answers and a fair daily free limit — no sign-up, no API key."] },
      { h: "Version 8 — CloudConvert-Level Converters (December 2026)", list: ["53 new converter tools (537 total): audio (MP3/FLAC/OGG/M4A/AAC/OPUS), video (MKV/MOV/AVI/MP4), image (BMP/TIFF/ICO/AVIF/WebP), archives (ZIP maker/extract, RAR, 7Z), e-books (EPUB), fonts (WOFF/WOFF2), spreadsheets (XLSX/CSV/JSON), documents (DOCX/RTF/Markdown/HTML), PDF redact/EPUB/HTML and PNG/JPG compressors.", "Format hub pages for every format (for example /convert/mp3-converter) linking all conversions from and to it, plus related-conversion links on every converter page.", "Professional converter experience: big drag-and-drop box, automatic format detection, searchable convert-to picker, batch conversion, quality options and progress bars.", "Still 100% free and private: files convert in your browser with no upload, no account and no daily limit — in all 6 languages."] },
        { h: "Version 7 — UI/UX Professional Upgrade (December 2026)", list: ["Header rebuilt: All Tools dropdown now opens on click/tap on mobile and laptop, with keyboard support, active-tab highlighting and search at every screen size.", "23 new tools (484 total): QR and barcode scanners, document scanner, responsive tester, robots/sitemap/schema validators, accessibility checker, password breach checker, validators, mind map, flowchart, kanban, time tracker, Urdu voice typing and more.", "Tool quality: drag-drop, paste and batch processing, consistent copy/download/share, calculator history and print, before/after sliders, Try Sample, and an error boundary on every tool.", "Personalization: favorites export/import, recent searches, auto dark/light from your device, font size and reading mode.", "Security verified again: enforced CSP, camera/microphone only on the tool page with a clear stop button, password checks send only a hash prefix, file validation and honeypot forms."] },
        { h: "Version 6 — Final Upgrade (December 2026)", list: ["51 essential new tools (461 total): Image Enhancer, Photo Editor, PDF Compressor and Annotator, Word/PDF converters, ringtone and voice tools, caption/email/story generators, SEO checkers, JWT encoder, Pakistan calculators, zakat/inheritance, Urdu OCR and Roman Urdu converter.", "New Gear Spark logo (theme-aware SVG) in header, favicon and app icons; mobile menu language list fixed.", "Security hardening: enforced CSP, HSTS, updated framework, honeypot forms, consent mode and security.txt.", "Search Console and AdSense readiness: image sitemap, verification support, ads.txt, CLS-safe ad slots and original blog articles.", "Collections for students, YouTubers, businesses and Pakistan; Hire Us, Advertise, Roadmap, Status, Brand, Glossary and Security pages; star ratings and typo-tolerant search."] },
        { h: "Version 5 — Master Upgrade (December 2026)", list: ["109 brand-new tools added (410 total): developer utilities, image and PDF tools, audio/video analyzers, security tools, writing analyzers, business and maths calculators, and web/network tools — with zero duplicates.", "AOS scroll animations across the site with a safety fallback so content is never hidden.", "Command palette: press Ctrl+K (Cmd+K on Mac) to search all tools instantly, with recent tools and keyboard navigation.", "Every tool now has its own share image, plus a Report a problem button on each tool page.", "Blog RSS feed at /feed.xml, stronger security headers, and a compact single-row mobile header.", "Instant search suggestions in the header; heavy libraries still load only when a tool needs them."] },
        { h: "Version 4 — Contact Fix (December 2026)", body: ["Replaced the placeholder contact email with our real inbox so messages from the contact page reach us."] },
        { h: "Version 3 — Animated UI (December 2026)", list: ["Motion polish: hero entrance, count-up stats, scroll-reveal cards and smooth micro-interactions.", "Accessibility pass: contrast, touch targets and Urdu line-height fixes.", "Performance: each tool page now loads only its own widget code instead of every tool."] },
        { h: "Version 2 — Professional UI (December 2026)", list: ["Full visual redesign with SVG icons and category colours.", "Proper fonts for every language: Inter, Noto Nastaliq Urdu and IBM Plex Sans Arabic.", "Premium light and dark themes and a mobile bottom navigation bar."] },
        { h: "Version 1 — Launch (December 2026)", list: ["223 free tools in 12 categories, each with its own SEO page and complete blog guide.", "Five languages: English, Urdu, Arabic, French and Spanish.", "Dark and light mode, fully responsive, zero investment on free GitHub + Vercel hosting."] },
      ],
    },
    ur: {
      desc: `${site.name} میں نیا کیا ہے: 223 ٹولز کے آغاز سے 410 ٹولز کے ماسٹر اپ گریڈ تک کی تاریخ۔`,
      intro: "HamzixTech Studio کی ہر بڑی اپ ڈیٹ، نئی سے پرانی ترتیب میں۔",
      sections: [
        { h: "ورژن 5 — ماسٹر اپ گریڈ (دسمبر 2026)", list: ["109 بالکل نئے ٹولز شامل (کل 410): ڈویلپر، امیج اور PDF ٹولز، آڈیو/ویڈیو تجزیہ کار، سیکیورٹی ٹولز، تحریری تجزیہ کار، کاروباری اور ریاضی کے کیلکولیٹرز — کوئی نقل نہیں۔", "پوری سائٹ پر AOS اسکرول اینیمیشن، حفاظتی نظام کے ساتھ تاکہ مواد کبھی چھپا نہ رہے۔", "کمانڈ پیلیٹ: Ctrl+K دبا کر تمام ٹولز فوراً تلاش کریں۔", "ہر ٹول کی اپنی شیئر تصویر اور مسئلہ رپورٹ کرنے کا بٹن۔", "بلاگ RSS فیڈ، مضبوط سیکیورٹی ہیڈرز اور موبائل کے لیے کمپیکٹ ہیڈر۔"] },
        { h: "ورژن 4 — رابطہ ای میل کی درستی (دسمبر 2026)", body: ["عارضی ای میل کی جگہ اصل ای میل لگا دیا گیا تاکہ پیغامات ہم تک پہنچیں۔"] },
        { h: "ورژن 3 — اینیمیٹڈ UI (دسمبر 2026)", list: ["حرکت اور اینیمیشن کی بہتری، رسائی (accessibility) کی درستی اور رفتار میں بڑی بہتری۔"] },
        { h: "ورژن 2 — پروفیشنل UI (دسمبر 2026)", list: ["SVG آئیکنز، ہر زبان کے مناسب فونٹس، پریمیم لائٹ/ڈارک تھیم اور موبائل نیویگیشن۔"] },
        { h: "ورژن 1 — آغاز (دسمبر 2026)", list: ["12 زمروں میں 223 مفت ٹولز، ہر ٹول کا اپنا صفحہ اور مکمل گائیڈ، پانچ زبانیں۔"] },
      ],
    },
    ar: {
      desc: `ما الجديد في ${site.name}: سجل الإصدارات من إطلاق 223 أداة إلى ترقية 410 أداة.`,
      intro: "كل تحديث رئيسي في HamzixTech Studio، من الأحدث إلى الأقدم.",
      sections: [
        { h: "الإصدار 5 — الترقية الكبرى (ديسمبر 2026)", list: ["إضافة 109 أدوات جديدة تمامًا (المجموع 410) دون أي تكرار.", "رسوم AOS عند التمرير مع نظام أمان يضمن عدم اختفاء المحتوى أبدًا.", "لوحة أوامر: اضغط Ctrl+K للبحث الفوري في كل الأدوات.", "صورة مشاركة خاصة لكل أداة وزر للإبلاغ عن مشكلة.", "خلاصة RSS للمدونة وترويسات أمان أقوى وترويسة جوال مدمجة."] },
        { h: "الإصدار 4 — إصلاح البريد (ديسمبر 2026)", body: ["استبدال البريد المؤقت ببريدنا الحقيقي لتصلنا الرسائل."] },
        { h: "الإصدار 3 — واجهة متحركة (ديسمبر 2026)", list: ["تحسين الحركة وإمكانية الوصول والأداء بشكل كبير."] },
        { h: "الإصدار 2 — واجهة احترافية (ديسمبر 2026)", list: ["أيقونات SVG وخطوط مناسبة لكل لغة وسمتان فاتحة وداكنة فاخرتان."] },
        { h: "الإصدار 1 — الإطلاق (ديسمبر 2026)", list: ["223 أداة مجانية في 12 فئة، لكل أداة صفحتها ودليلها الكامل، بخمس لغات."] },
      ],
    },
    fr: {
      desc: `Nouveautés de ${site.name} : historique des versions, du lancement de 223 outils à la mise à niveau de 410 outils.`,
      intro: "Chaque mise à jour majeure de HamzixTech Studio, de la plus récente à la plus ancienne.",
      sections: [
        { h: "Version 5 — Mise à niveau majeure (décembre 2026)", list: ["109 nouveaux outils ajoutés (410 au total), sans aucun doublon.", "Animations AOS au défilement avec filet de sécurité pour ne jamais masquer le contenu.", "Palette de commandes : Ctrl+K pour rechercher instantanément parmi tous les outils.", "Image de partage propre à chaque outil et bouton de signalement de problème.", "Flux RSS du blog, en-têtes de sécurité renforcés et en-tête mobile compact."] },
        { h: "Version 4 — Correction de l'e-mail (décembre 2026)", body: ["L'e-mail temporaire a été remplacé par notre vraie adresse."] },
        { h: "Version 3 — Interface animée (décembre 2026)", list: ["Animations, accessibilité et performance nettement améliorées."] },
        { h: "Version 2 — Interface professionnelle (décembre 2026)", list: ["Icônes SVG, polices adaptées à chaque langue, thèmes clair et sombre premium."] },
        { h: "Version 1 — Lancement (décembre 2026)", list: ["223 outils gratuits en 12 catégories, chacun avec sa page et son guide complet, en cinq langues."] },
      ],
    },
    es: {
      desc: `Novedades de ${site.name}: historial de versiones, del lanzamiento con 223 herramientas a la mejora con 410.`,
      intro: "Cada actualización importante de HamzixTech Studio, de la más reciente a la más antigua.",
      sections: [
        { h: "Versión 5 — Mejora mayor (diciembre de 2026)", list: ["109 herramientas nuevas añadidas (410 en total), sin duplicados.", "Animaciones AOS al desplazar con red de seguridad para que el contenido nunca se oculte.", "Paleta de comandos: Ctrl+K para buscar al instante entre todas las herramientas.", "Imagen para compartir propia de cada herramienta y botón para reportar problemas.", "Feed RSS del blog, encabezados de seguridad más fuertes y encabezado móvil compacto."] },
        { h: "Versión 4 — Corrección del correo (diciembre de 2026)", body: ["El correo temporal se sustituyó por nuestro correo real."] },
        { h: "Versión 3 — Interfaz animada (diciembre de 2026)", list: ["Animaciones, accesibilidad y rendimiento muy mejorados."] },
        { h: "Versión 2 — Interfaz profesional (diciembre de 2026)", list: ["Iconos SVG, fuentes adecuadas para cada idioma y temas claro y oscuro premium."] },
        { h: "Versión 1 — Lanzamiento (diciembre de 2026)", list: ["223 herramientas gratuitas en 12 categorías, cada una con su página y guía completa, en cinco idiomas."] },
      ],
    },
  },

  privacy: {
    en: {
      desc: `How ${site.name} handles your data: every tool runs entirely in your browser, nothing you type is uploaded, and we never sell personal information.`,
      intro: `This policy explains what data ${site.name} collects, how it is used, and the choices you have.`,
      sections: [
        { h: "1. Tools that run in your browser", body: [`Every tool on ${site.name} — smart writing tools, text tools, calculators, finance and health tools, converters, developer tools, SEO helpers, image tools and generators — runs entirely in your web browser using JavaScript. Text you type, images you open, passwords you generate and results you download are processed on your own device and are never uploaded to our servers.`] },
        { h: "2. Smart tools", body: ["The smart tools (text summarizer, paraphraser, grammar checker and essay generator) use built-in algorithms that run locally in your browser, exactly like every other tool on this site. The text you submit is never sent to us or to any third-party service, and nothing is stored."] },
        { h: "3. Information collected automatically", body: ["Like most websites, our hosting provider may record standard server logs (IP address, browser type, pages visited, timestamps) for security and performance. If analytics or advertising services are enabled in the future (for example Google Analytics or AdSense, only if the site owner adds them), they may use cookies to measure traffic and show relevant ads. Google AdSense and its partners (including DoubleClick) may use advertising cookies to serve ads based on your visits to this and other websites; you can opt out of personalised advertising at Google Ads Settings (adssettings.google.com) and aboutads.info. Our cookie banner lets you accept or decline non-essential storage, and Google Consent Mode honours that choice."] },
        { h: "4. Local storage on your device", body: ["We use your browser's local storage only to remember your theme (light/dark), your language preference and your cookie choice. This information stays on your device, is not sent to us, and you can clear it at any time in your browser settings. See our Cookie Policy for details."] },
        { h: "5. Contact messages", body: [`If you email us, we use your email address and message only to reply and to improve the site. We do not add you to marketing lists without your consent and never sell your personal information.`] },
        { h: "6. Children's privacy", body: [`${site.name} is a general-audience website and does not knowingly collect personal information from children under 13.`] },
        { h: "7. Your rights", body: [`Depending on where you live, you may have rights to access, correct or delete personal data we hold about you. Because tool data never reaches us, there is usually nothing to delete. For any privacy question, contact ${site.email}.`] },
        { h: "8. Changes to this policy", body: ["We may update this policy from time to time. The “last updated” date at the top will change when we do. Continued use of the site means you accept the updated policy."] },
      ],
    },
    ur: {
      desc: `${site.name} آپ کے ڈیٹا کو کیسے سنبھالتی ہے: ہر ٹول مکمل طور پر آپ کے براؤزر میں چلتا ہے، آپ کا لکھا ہوا کچھ بھی اپ لوڈ نہیں ہوتا اور ہم ذاتی معلومات کبھی نہیں بیچتے۔`,
      intro: "یہ پالیسی بتاتی ہے کہ ہم کون سا ڈیٹا جمع کرتے ہیں، کیسے استعمال کرتے ہیں اور آپ کے پاس کیا اختیارات ہیں۔",
      sections: [
        { h: "براؤزر میں چلنے والے ٹولز", body: [`${site.name} کا ہر ٹول مکمل طور پر آپ کے ویب براؤزر میں چلتا ہے۔ جو متن آپ لکھتے ہیں، جو تصاویر کھولتے ہیں اور جو نتائج ڈاؤن لوڈ کرتے ہیں وہ آپ کے اپنے آلے پر تیار ہوتے ہیں اور کبھی ہمارے سرور پر اپ لوڈ نہیں ہوتے۔ سمارٹ ٹولز بھی مقامی الگورتھم استعمال کرتے ہیں؛ آپ کا متن کسی کو نہیں بھیجا جاتا۔`] },
        { h: "خودکار معلومات اور لوکل اسٹوریج", body: ["ہوسٹنگ فراہم کنندہ سلامتی اور کارکردگی کے لیے معمول کے سرور لاگز رکھ سکتا ہے۔ ہم آپ کے براؤزر کی لوکل اسٹوریج صرف تھیم، زبان اور کوکی انتخاب یاد رکھنے کے لیے استعمال کرتے ہیں؛ یہ معلومات آپ کے آلے پر رہتی ہے۔ اگر مستقبل میں تجزیات یا اشتہارات شامل کیے جائیں تو پالیسی پہلے تازہ کی جائے گی۔"] },
        { h: "آپ کے حقوق", body: [`ہم آپ کی ذاتی معلومات کبھی نہیں بیچتے۔ پرائیویسی کے کسی سوال کے لیے ${site.email} پر رابطہ کریں۔`] },
      ],
    },
    ar: {
      desc: `كيف يتعامل ${site.name} مع بياناتك: كل أداة تعمل بالكامل في متصفحك، ولا يُرفع ما تكتبه، ولا نبيع المعلومات الشخصية أبدًا.`,
      intro: "تشرح هذه السياسة البيانات التي نجمعها وكيفية استخدامها وخياراتك.",
      sections: [
        { h: "أدوات تعمل في متصفحك", body: [`كل أداة في ${site.name} تعمل بالكامل في متصفح الويب لديك. النص الذي تكتبه والصور التي تفتحها والنتائج التي تنزّلها تُعالج على جهازك ولا تُرفع أبدًا إلى خوادمنا. الأدوات الذكية تستخدم أيضًا خوارزميات محلية؛ نصّك لا يُرسل إلى أي جهة.`] },
        { h: "المعلومات التلقائية والتخزين المحلي", body: ["قد يسجّل مزوّد الاستضافة سجلات خادم قياسية للأمان والأداء. نستخدم التخزين المحلي في متصفحك فقط لتذكّر السمة واللغة واختيار ملفات تعريف الارتباط؛ تبقى هذه المعلومات على جهازك. إذا أُضيفت التحليلات أو الإعلانات مستقبلًا فستُحدّث السياسة أولًا."] },
        { h: "حقوقك", body: [`لا نبيع معلوماتك الشخصية أبدًا. لأي سؤال عن الخصوصية راسلنا على ${site.email}.`] },
      ],
    },
    fr: {
      desc: `Comment ${site.name} traite vos données : chaque outil fonctionne entièrement dans votre navigateur, rien de ce que vous tapez n'est envoyé, et nous ne vendons jamais d'informations personnelles.`,
      intro: "Cette politique explique quelles données nous collectons, comment elles sont utilisées et vos choix.",
      sections: [
        { h: "Des outils dans votre navigateur", body: [`Chaque outil de ${site.name} fonctionne entièrement dans votre navigateur web. Le texte que vous tapez, les images que vous ouvrez et les résultats que vous téléchargez sont traités sur votre appareil et ne sont jamais envoyés sur nos serveurs. Les outils intelligents utilisent aussi des algorithmes locaux ; votre texte n'est transmis à personne.`] },
        { h: "Informations automatiques et stockage local", body: ["L'hébergeur peut enregistrer des journaux serveur standard pour la sécurité et la performance. Nous utilisons le stockage local de votre navigateur uniquement pour mémoriser le thème, la langue et le choix de cookies ; ces informations restent sur votre appareil. Si des analyses ou publicités sont ajoutées à l'avenir, la politique sera mise à jour au préalable."] },
        { h: "Vos droits", body: [`Nous ne vendons jamais vos informations personnelles. Pour toute question de confidentialité, écrivez à ${site.email}.`] },
      ],
    },
    es: {
      desc: `Cómo trata ${site.name} tus datos: cada herramienta funciona por completo en tu navegador, nada de lo que escribes se sube y nunca vendemos información personal.`,
      intro: "Esta política explica qué datos recogemos, cómo se usan y tus opciones.",
      sections: [
        { h: "Herramientas en tu navegador", body: [`Cada herramienta de ${site.name} funciona por completo en tu navegador web. El texto que escribes, las imágenes que abres y los resultados que descargas se procesan en tu dispositivo y nunca se suben a nuestros servidores. Las herramientas inteligentes también usan algoritmos locales; tu texto no se envía a nadie.`] },
        { h: "Información automática y almacenamiento local", body: ["El proveedor de alojamiento puede registrar registros estándar del servidor por seguridad y rendimiento. Usamos el almacenamiento local de tu navegador solo para recordar el tema, el idioma y tu elección de cookies; esa información se queda en tu dispositivo. Si en el futuro se añaden análisis o publicidad, la política se actualizará antes."] },
        { h: "Tus derechos", body: [`Nunca vendemos tu información personal. Para cualquier duda de privacidad, escribe a ${site.email}.`] },
      ],
    },
  },

  terms: {
    en: {
      desc: `The terms for using ${site.name} and its free online tools, guides and content.`,
      intro: `By using ${site.name} you agree to these terms. Please read them carefully.`,
      sections: [
        { h: "1. The service", body: [`${site.name} provides free online tools, guides and related content for personal and commercial use. Tools run in your browser; no account is required. We may add, change or remove tools and features at any time.`] },
        { h: "2. Acceptable use", list: ["Use the tools lawfully and do not use them to harm others, break the law, or infringe anyone's rights.", "Do not attempt to disrupt, overload, scrape abusively, or gain unauthorized access to the site or its infrastructure.", "Do not misrepresent automated output (for example paraphrased or summarized text) as professionally verified work."] },
        { h: "3. Your content and outputs", body: ["You keep all rights to the text, images and data you process with our tools, and to the outputs you create, subject to any third-party rights in your input. Because processing happens on your device, we do not receive or store your content."] },
        { h: "4. Accuracy", body: ["We work hard to keep tools accurate and guides helpful, but results are provided “as is” without warranties of any kind. Always verify important calculations and review automated text before relying on it. Health, finance and tax-related tools give general estimates only and are not professional advice — see our Disclaimer."] },
        { h: "5. Intellectual property", body: [`The ${site.name} name, logo, site design, guides and original content are protected by copyright and may not be copied wholesale or republished as your own. Short quotations with attribution and a link are welcome.`] },
        { h: "6. Third-party links and services", body: ["The site may link to third-party websites or, if enabled by the site owner, load third-party analytics or advertising. We are not responsible for third-party content, policies or practices."] },
        { h: "7. Limitation of liability", body: [`To the maximum extent permitted by law, ${site.name} and its operators are not liable for any indirect, incidental or consequential loss arising from use of the site or reliance on its tools and content.`] },
        { h: "8. Changes", body: ["We may update these terms from time to time. The “last updated” date will change when we do, and continued use of the site means you accept the updated terms."] },
        { h: "9. Contact", body: [`Questions about these terms? Email ${site.email}.`] },
      ],
    },
    ur: {
      desc: `${site.name} اور اس کے مفت آن لائن ٹولز، گائیڈز اور مواد کے استعمال کی شرائط۔`,
      intro: `${site.name} استعمال کر کے آپ ان شرائط سے اتفاق کرتے ہیں۔`,
      sections: [
        { h: "خدمت اور قابل قبول استعمال", body: [`${site.name} ذاتی اور تجارتی استعمال کے لیے مفت آن لائن ٹولز اور گائیڈز فراہم کرتی ہے؛ ٹولز آپ کے براؤزر میں چلتے ہیں اور اکاؤنٹ درکار نہیں۔ ٹولز کو قانونی طور پر استعمال کریں، سائٹ کو نقصان پہنچانے یا غیر مجاز رسائی کی کوشش نہ کریں، اور خودکار نتیجے کو پیشہ ورانہ تصدیق شدہ کام کے طور پر پیش نہ کریں۔`] },
        { h: "آپ کا مواد اور درستگی", body: ["جو متن، تصاویر اور ڈیٹا آپ ہمارے ٹولز سے تیار کرتے ہیں اور جو نتائج بناتے ہیں ان کے حقوق آپ کے پاس رہتے ہیں۔ نتائج ”جیسے ہیں“ فراہم کیے جاتے ہیں؛ اہم حساب کتاب کی تصدیق کریں اور خودکار متن کا جائزہ لیں۔ صحت، مالیات اور ٹیکس کے ٹولز صرف عمومی اندازے دیتے ہیں۔"] },
        { h: "ذمہ داری اور تبدیلیاں", body: [`قانون کی زیادہ سے زیادہ اجازت کی حد تک، ${site.name} سائٹ کے استعمال سے پیدا ہونے والے بالواسطہ نقصان کی ذمہ دار نہیں۔ ہم شرائط کو وقتاً فوقتاً تازہ کر سکتے ہیں۔ سوالات کے لیے ${site.email} پر ای میل کریں۔`] },
      ],
    },
    ar: {
      desc: `شروط استخدام ${site.name} وأدواته المجانية عبر الإنترنت وأدلته ومحتواه.`,
      intro: `باستخدامك ${site.name} فأنت توافق على هذه الشروط.`,
      sections: [
        { h: "الخدمة والاستخدام المقبول", body: [`يقدّم ${site.name} أدوات وأدلة مجانية عبر الإنترنت للاستخدام الشخصي والتجاري؛ تعمل الأدوات في متصفحك ولا حاجة إلى حساب. استخدم الأدوات بصورة قانونية، ولا تحاول تعطيل الموقع أو الوصول غير المصرّح به، ولا تقدّم المخرجات الآلية بوصفها عملًا موثّقًا مهنيًا.`] },
        { h: "محتواك والدقة", body: ["تحتفظ بجميع حقوق النصوص والصور والبيانات التي تعالجها بأدواتنا والمخرجات التي تنشئها. تُقدَّم النتائج «كما هي»؛ تحقّق من الحسابات المهمة وراجع النصوص الآلية. أدوات الصحة والمال والضرائب تقدّم تقديرات عامة فقط."] },
        { h: "المسؤولية والتغييرات", body: [`إلى أقصى حد يسمح به القانون، لا يتحمّل ${site.name} مسؤولية الخسائر غير المباشرة الناشئة عن استخدام الموقع. قد نحدّث هذه الشروط من وقت لآخر. للأسئلة راسلنا على ${site.email}.`] },
      ],
    },
    fr: {
      desc: `Les conditions d'utilisation de ${site.name} et de ses outils gratuits en ligne, guides et contenus.`,
      intro: `En utilisant ${site.name}, vous acceptez ces conditions.`,
      sections: [
        { h: "Le service et l'usage acceptable", body: [`${site.name} fournit des outils et guides gratuits en ligne pour un usage personnel et commercial ; les outils fonctionnent dans votre navigateur et aucun compte n'est requis. Utilisez-les légalement, ne tentez pas de perturber le site ni d'y accéder sans autorisation, et ne présentez pas un résultat automatisé comme un travail vérifié professionnellement.`] },
        { h: "Votre contenu et l'exactitude", body: ["Vous conservez tous les droits sur les textes, images et données que vous traitez avec nos outils et sur les résultats que vous créez. Les résultats sont fournis « tels quels » ; vérifiez les calculs importants et relisez les textes automatisés. Les outils santé, finance et impôts ne donnent que des estimations générales."] },
        { h: "Responsabilité et changements", body: [`Dans la mesure maximale permise par la loi, ${site.name} n'est pas responsable des pertes indirectes liées à l'utilisation du site. Nous pouvons mettre à jour ces conditions. Questions : ${site.email}.`] },
      ],
    },
    es: {
      desc: `Los términos para usar ${site.name} y sus herramientas gratuitas en línea, guías y contenido.`,
      intro: `Al usar ${site.name} aceptas estos términos.`,
      sections: [
        { h: "El servicio y el uso aceptable", body: [`${site.name} ofrece herramientas y guías gratuitas en línea para uso personal y comercial; las herramientas funcionan en tu navegador y no se necesita cuenta. Úsalas legalmente, no intentes interrumpir el sitio ni acceder sin autorización, y no presentes un resultado automatizado como trabajo verificado profesionalmente.`] },
        { h: "Tu contenido y la exactitud", body: ["Conservas todos los derechos sobre los textos, imágenes y datos que proceses con nuestras herramientas y sobre los resultados que crees. Los resultados se ofrecen «tal cual»; verifica los cálculos importantes y revisa los textos automatizados. Las herramientas de salud, finanzas e impuestos solo dan estimaciones generales."] },
        { h: "Responsabilidad y cambios", body: [`En la máxima medida permitida por la ley, ${site.name} no es responsable de pérdidas indirectas derivadas del uso del sitio. Podemos actualizar estos términos. Dudas: ${site.email}.`] },
      ],
    },
  },
};

pagesContent.disclaimer = {
  en: {
    desc: `Important disclaimer for ${site.name}: tools and guides are for general information and education, not professional financial, medical, legal or tax advice.`,
    intro: "Please read this disclaimer before relying on any result from our tools or guides.",
    sections: [
      { h: "General information only", body: [`All tools, calculators, guides and content on ${site.name} are provided for general information and educational purposes. They are not a substitute for professional advice tailored to your situation.`] },
      { h: "Finance, zakat and tax", body: ["Finance calculators (including zakat, savings, inflation, ROI, mortgage and loan tools) use simplified formulas and the values you enter. Zakat nisab, tax rules, interest rates and prices change and differ by country and school of thought. Consult a qualified scholar, accountant or financial adviser before making religious, tax or investment decisions."] },
      { h: "Health", body: ["Health tools (BMI, calorie, water intake and ideal weight) give population-level estimates only. They do not diagnose, treat or prevent any condition. Talk to a qualified healthcare professional about your personal health."] },
      { h: "Smart writing tools", body: ["Summaries, paraphrases, grammar suggestions and essay outlines are generated by built-in algorithms and can contain errors or change meaning. Always review and edit the output before submitting, publishing or relying on it, and follow your school or workplace rules on automated assistance."] },
      { h: "Accuracy and availability", body: ["We aim for accurate tools and helpful guides, but we do not guarantee that results are error-free, complete or suitable for your purpose, or that the site will always be available. Verify important results independently."] },
      { h: "External links", body: ["Links to other websites are provided for convenience. We do not control or endorse third-party content and are not responsible for it."] },
    ],
  },
  ur: {
    desc: `${site.name} کے لیے اہم دستبرداری: ٹولز اور گائیڈز عمومی معلومات اور تعلیم کے لیے ہیں، پیشہ ورانہ مالی، طبی، قانونی یا ٹیکس مشورہ نہیں۔`,
    intro: "ہمارے ٹولز یا گائیڈز کے کسی نتیجے پر بھروسا کرنے سے پہلے یہ دستبرداری پڑھیں۔",
    sections: [
      { h: "صرف عمومی معلومات", body: [`${site.name} کے تمام ٹولز، کیلکولیٹرز، گائیڈز اور مواد عمومی معلومات اور تعلیمی مقاصد کے لیے ہیں۔ یہ آپ کی صورت حال کے مطابق پیشہ ورانہ مشورے کا متبادل نہیں ہیں۔`] },
      { h: "مالیات، زکوٰۃ، ٹیکس اور صحت", body: ["مالیاتی کیلکولیٹرز سادہ فارمولے اور آپ کی درج کردہ اقدار استعمال کرتے ہیں؛ زکوٰۃ کا نصاب، ٹیکس قوانین اور قیمتیں بدلتی رہتی ہیں، اس لیے مذہبی، ٹیکس یا سرمایہ کاری کے فیصلوں سے پہلے اہل عالم، اکاؤنٹنٹ یا مالی مشیر سے رجوع کریں۔ صحت کے ٹولز صرف عمومی اندازے دیتے ہیں اور کسی بیماری کی تشخیص یا علاج نہیں کرتے۔"] },
      { h: "سمارٹ تحریری ٹولز", body: ["خلاصے، پیرا فریز، گرامر تجاویز اور مضمون کے خاکے بلٹ ان الگورتھم سے بنتے ہیں اور ان میں غلطیاں ہو سکتی ہیں۔ جمع کرانے یا شائع کرنے سے پہلے ہمیشہ نتیجے کا جائزہ لیں اور ترمیم کریں۔"] },
    ],
  },
  ar: {
    desc: `إخلاء مسؤولية مهم لـ${site.name}: الأدوات والأدلة للمعلومات العامة والتعليم، وليست مشورة مهنية مالية أو طبية أو قانونية أو ضريبية.`,
    intro: "يرجى قراءة إخلاء المسؤولية هذا قبل الاعتماد على أي نتيجة من أدواتنا أو أدلتنا.",
    sections: [
      { h: "معلومات عامة فقط", body: [`كل الأدوات والحاسبات والأدلة والمحتوى في ${site.name} للمعلومات العامة والأغراض التعليمية، وليست بديلًا عن مشورة مهنية مخصصة لحالتك.`] },
      { h: "المال والزكاة والضرائب والصحة", body: ["تستخدم الحاسبات المالية صيغًا مبسطة والقيم التي تدخلها؛ نصاب الزكاة وقوانين الضرائب والأسعار تتغير، فاستشر عالمًا مؤهلًا أو محاسبًا أو مستشارًا ماليًا قبل القرارات الدينية أو الضريبية أو الاستثمارية. أدوات الصحة تقدّم تقديرات عامة فقط ولا تشخّص أو تعالج أي حالة."] },
      { h: "أدوات الكتابة الذكية", body: ["تُولَّد الملخصات وإعادة الصياغة واقتراحات القواعد ومخططات المقالات بخوارزميات مدمجة وقد تحتوي على أخطاء. راجع المخرجات وحرّرها دائمًا قبل التقديم أو النشر."] },
    ],
  },
  fr: {
    desc: `Avertissement important pour ${site.name} : les outils et guides sont à titre d'information générale et d'éducation, pas un conseil professionnel financier, médical, juridique ou fiscal.`,
    intro: "Veuillez lire cet avertissement avant de vous fier à un résultat de nos outils ou guides.",
    sections: [
      { h: "Information générale uniquement", body: [`Tous les outils, calculatrices, guides et contenus de ${site.name} sont fournis à titre d'information générale et d'éducation. Ils ne remplacent pas un conseil professionnel adapté à votre situation.`] },
      { h: "Finance, zakat, impôts et santé", body: ["Les calculatrices financières utilisent des formules simplifiées et vos valeurs ; le nisab de la zakat, les règles fiscales et les prix évoluent, consultez donc un savant qualifié, un comptable ou un conseiller financier avant toute décision religieuse, fiscale ou d'investissement. Les outils santé ne donnent que des estimations générales et ne diagnostiquent ni ne traitent aucune condition."] },
      { h: "Outils d'écriture intelligents", body: ["Résumés, reformulations, suggestions grammaticales et plans de rédaction sont générés par des algorithmes intégrés et peuvent contenir des erreurs. Relisez et modifiez toujours le résultat avant de le soumettre ou publier."] },
    ],
  },
  es: {
    desc: `Aviso importante de ${site.name}: las herramientas y guías son para información general y educación, no asesoramiento profesional financiero, médico, legal o fiscal.`,
    intro: "Lee este aviso antes de confiar en cualquier resultado de nuestras herramientas o guías.",
    sections: [
      { h: "Solo información general", body: [`Todas las herramientas, calculadoras, guías y contenidos de ${site.name} se ofrecen con fines informativos y educativos generales. No sustituyen el asesoramiento profesional adaptado a tu situación.`] },
      { h: "Finanzas, zakat, impuestos y salud", body: ["Las calculadoras financieras usan fórmulas simplificadas y tus valores; el nisab del zakat, las normas fiscales y los precios cambian, así que consulta a un erudito cualificado, contable o asesor financiero antes de decisiones religiosas, fiscales o de inversión. Las herramientas de salud solo dan estimaciones generales y no diagnostican ni tratan ninguna condición."] },
      { h: "Herramientas de escritura inteligentes", body: ["Los resúmenes, paráfrasis, sugerencias gramaticales y esquemas se generan con algoritmos integrados y pueden contener errores. Revisa y edita siempre el resultado antes de entregarlo o publicarlo."] },
    ],
  },
};

pagesContent["cookie-policy"] = {
  en: {
    desc: `Cookie policy for ${site.name}: we use only essential local storage for theme, language and your cookie choice; no tracking cookies by default.`,
    intro: "This policy explains what cookies and local storage this site uses and how you can control them.",
    sections: [
      { h: "What are cookies and local storage?", body: ["Cookies are small files websites store in your browser. Local storage is a similar browser feature that keeps small pieces of data on your device. Both can remember preferences between visits."] },
      { h: "What we use", list: ["Theme preference (light/dark mode) — essential, stored locally.", "Language preference — essential, stored locally.", "Your cookie-banner choice (accept/decline) — essential, stored locally so we do not ask every visit.", "No advertising or tracking cookies are set by this site itself."] },
      { h: "Third-party cookies", body: ["If the site owner enables optional services such as Google Analytics or Google AdSense in the future, those services may set their own cookies for measurement and advertising. They are not loaded unless the owner adds the relevant IDs, and this policy will be updated if that changes. You can also block third-party cookies in your browser settings."] },
      { h: "Your choices", body: ["Use the cookie banner to accept or decline non-essential storage, and clear cookies/local storage at any time in your browser settings. Declining does not block any tool — every tool works either way."] },
      { h: "Contact", body: [`Questions about cookies? Email ${site.email}.`] },
    ],
  },
  ur: {
    desc: `${site.name} کی کوکی پالیسی: ہم صرف تھیم، زبان اور آپ کے کوکی انتخاب کے لیے ضروری لوکل اسٹوریج استعمال کرتے ہیں؛ بطور ڈیفالٹ کوئی ٹریکنگ کوکیز نہیں۔`,
    intro: "یہ پالیسی بتاتی ہے کہ یہ سائٹ کون سی کوکیز اور لوکل اسٹوریج استعمال کرتی ہے اور آپ انہیں کیسے قابو کر سکتے ہیں۔",
    sections: [
      { h: "ہم کیا استعمال کرتے ہیں", list: ["تھیم کی ترجیح (لائٹ/ڈارک موڈ) — ضروری، مقامی طور پر محفوظ۔", "زبان کی ترجیح — ضروری، مقامی طور پر محفوظ۔", "آپ کا کوکی بینر انتخاب (قبول/انکار) — ضروری، تاکہ ہر بار نہ پوچھا جائے۔", "یہ سائٹ خود کوئی اشتہاری یا ٹریکنگ کوکیز نہیں لگاتی۔"] },
      { h: "آپ کے اختیارات", body: ["کوکی بینر سے غیر ضروری اسٹوریج قبول یا مسترد کریں اور براؤزر سیٹنگز میں کسی بھی وقت کوکیز/لوکل اسٹوریج صاف کریں۔ انکار کرنے سے کوئی ٹول نہیں رکتا — ہر ٹول ویسے بھی چلتا ہے۔"] },
    ],
  },
  ar: {
    desc: `سياسة ملفات تعريف الارتباط في ${site.name}: نستخدم فقط التخزين المحلي الضروري للسمة واللغة واختيارك؛ بلا ملفات تتبع افتراضيًا.`,
    intro: "تشرح هذه السياسة ملفات تعريف الارتباط والتخزين المحلي الذي يستخدمه الموقع وكيفية التحكم فيه.",
    sections: [
      { h: "ما نستخدمه", list: ["تفضيل السمة (الفاتح/الداكن) — ضروري، يُحفظ محليًا.", "تفضيل اللغة — ضروري، يُحفظ محليًا.", "اختيارك في شريط ملفات تعريف الارتباط (قبول/رفض) — ضروري حتى لا نسأل كل مرة.", "هذا الموقع نفسه لا يضع ملفات إعلانية أو تتبعية."] },
      { h: "خياراتك", body: ["استخدم شريط ملفات تعريف الارتباط لقبول التخزين غير الضروري أو رفضه، وامسح ملفات تعريف الارتباط/التخزين المحلي في أي وقت من إعدادات المتصفح. الرفض لا يمنع أي أداة — كل أداة تعمل في الحالتين."] },
    ],
  },
  fr: {
    desc: `Politique de cookies de ${site.name} : nous utilisons uniquement le stockage local essentiel pour le thème, la langue et votre choix ; aucun cookie de suivi par défaut.`,
    intro: "Cette politique explique les cookies et le stockage local utilisés par ce site et comment les contrôler.",
    sections: [
      { h: "Ce que nous utilisons", list: ["Préférence de thème (clair/sombre) — essentielle, stockée localement.", "Préférence de langue — essentielle, stockée localement.", "Votre choix sur la bannière cookies (accepter/refuser) — essentiel, pour ne pas redemander à chaque visite.", "Ce site ne dépose lui-même aucun cookie publicitaire ou de suivi."] },
      { h: "Vos choix", body: ["Utilisez la bannière pour accepter ou refuser le stockage non essentiel, et effacez cookies/stockage local à tout moment dans les réglages de votre navigateur. Refuser ne bloque aucun outil — chacun fonctionne dans les deux cas."] },
    ],
  },
  es: {
    desc: `Política de cookies de ${site.name}: solo usamos almacenamiento local esencial para el tema, el idioma y tu elección; sin cookies de seguimiento por defecto.`,
    intro: "Esta política explica qué cookies y almacenamiento local usa este sitio y cómo controlarlos.",
    sections: [
      { h: "Lo que usamos", list: ["Preferencia de tema (claro/oscuro): esencial, guardada localmente.", "Preferencia de idioma: esencial, guardada localmente.", "Tu elección en el banner de cookies (aceptar/rechazar): esencial, para no preguntar en cada visita.", "Este sitio no coloca por sí mismo cookies publicitarias ni de seguimiento."] },
      { h: "Tus opciones", body: ["Usa el banner para aceptar o rechazar el almacenamiento no esencial y borra cookies/almacenamiento local cuando quieras en los ajustes de tu navegador. Rechazar no bloquea ninguna herramienta: todas funcionan en ambos casos."] },
    ],
  },
};

pagesContent.dmca = {
  en: {
    desc: `DMCA and copyright policy for ${site.name}: how to report alleged copyright infringement and how we respond.`,
    intro: `We respect intellectual property rights. This page explains how to send a copyright (DMCA) notice to ${site.name}.`,
    sections: [
      { h: "Our content", body: [`The guides, text, design and original content on ${site.name} are created by us. Tool names of third-party products, where mentioned for explanation, belong to their respective owners. If you believe any content on this site infringes your copyright, please notify us as below and we will review it promptly.`] },
      { h: "How to send a DMCA notice", body: [`Email ${site.email} with the subject “DMCA Notice” and include:`], list: ["Your full name, address, phone number and email address.", "Identification of the copyrighted work you claim has been infringed.", "The exact URL(s) on this site where the allegedly infringing material appears.", "A statement that you have a good-faith belief the use is not authorized by the copyright owner, its agent, or the law.", "A statement, under penalty of perjury, that the information in your notice is accurate and that you are the copyright owner or authorized to act on their behalf.", "Your physical or electronic signature."] },
      { h: "What happens next", body: ["We review valid notices promptly. If material is found to infringe, we will remove or disable access to it and, where appropriate, notify the person who provided it. Repeat infringers may be blocked from contributing or contacting us."] },
      { h: "Counter-notice", body: [`If you believe material was removed by mistake or misidentification, email ${site.email} with the subject “DMCA Counter-Notice”, your contact details, identification of the removed material and its former URL, a statement under penalty of perjury that you believe it was removed in error, and your consent to the jurisdiction of the appropriate courts.`] },
      { h: "User-processed content", body: ["Our tools process text and images locally in each visitor's browser; we do not host, store or publish what visitors type or open. If a visitor uses a tool output in a way that infringes your rights, that use happens outside this site — please contact the person who published it."] },
    ],
  },
  ur: {
    desc: `${site.name} کی DMCA اور کاپی رائٹ پالیسی: مبینہ کاپی رائٹ خلاف ورزی کی اطلاع کیسے دیں اور ہم کیسے جواب دیتے ہیں۔`,
    intro: "ہم دانشورانہ املاک کے حقوق کا احترام کرتے ہیں۔ یہ صفحہ بتاتا ہے کہ کاپی رائٹ (DMCA) نوٹس کیسے بھیجیں۔",
    sections: [
      { h: "DMCA نوٹس کیسے بھیجیں", body: [`موضوع ”DMCA Notice“ کے ساتھ ${site.email} پر ای میل کریں اور شامل کریں: اپنا نام اور رابطے کی تفصیلات، کاپی رائٹ شدہ کام کی شناخت، اس سائٹ پر مبینہ خلاف ورزی والے مواد کا درست URL، نیک نیتی کا بیان، حلف کے تحت درستگی کا بیان، اور آپ کے دستخط۔`] },
      { h: "اس کے بعد کیا ہوتا ہے", body: ["ہم درست نوٹسز کا فوری جائزہ لیتے ہیں۔ اگر مواد خلاف ورزی ثابت ہو تو ہم اسے ہٹا دیں گے یا اس تک رسائی بند کر دیں گے۔ اگر آپ سمجھتے ہیں کہ مواد غلطی سے ہٹایا گیا تو ”DMCA Counter-Notice“ موضوع کے ساتھ ای میل کریں۔ ہمارے ٹولز متن اور تصاویر ہر زائر کے براؤزر میں مقامی طور پر تیار کرتے ہیں؛ ہم زائرین کا مواد میزبانی یا محفوظ نہیں کرتے۔"] },
    ],
  },
  ar: {
    desc: `سياسة DMCA وحقوق النشر في ${site.name}: كيفية الإبلاغ عن انتهاك مزعوم لحقوق النشر وكيف نرد.`,
    intro: "نحترم حقوق الملكية الفكرية. تشرح هذه الصفحة كيفية إرسال إشعار حقوق نشر (DMCA).",
    sections: [
      { h: "كيفية إرسال إشعار DMCA", body: [`راسلنا على ${site.email} بموضوع «DMCA Notice» وأدرج: اسمك وبيانات الاتصال، وتحديد العمل المحمي بحقوق النشر، وعنوان URL الدقيق للمادة المزعوم انتهاكها على هذا الموقع، وبيان حسن النية، وبيانًا تحت طائلة الحنث باليمين بصحة المعلومات، وتوقيعك.`] },
      { h: "ما يحدث بعد ذلك", body: ["نراجع الإشعارات الصحيحة بسرعة. إذا ثبت الانتهاك فسنزيل المادة أو نعطّل الوصول إليها. إذا اعتقدت أن المادة أُزيلت بالخطأ فراسلنا بموضوع «DMCA Counter-Notice». أدواتنا تعالج النصوص والصور محليًا في متصفح كل زائر؛ نحن لا نستضيف محتوى الزوار ولا نخزّنه."] },
    ],
  },
  fr: {
    desc: `Politique DMCA et droits d'auteur de ${site.name} : comment signaler une violation présumée et comment nous répondons.`,
    intro: "Nous respectons les droits de propriété intellectuelle. Cette page explique comment envoyer un avis de droits d'auteur (DMCA).",
    sections: [
      { h: "Comment envoyer un avis DMCA", body: [`Écrivez à ${site.email} avec l'objet « DMCA Notice » en incluant : votre nom et coordonnées, l'identification de l'œuvre protégée, l'URL exacte du contenu présumé contrefaisant sur ce site, une déclaration de bonne foi, une déclaration sous peine de parjure que les informations sont exactes, et votre signature.`] },
      { h: "Et ensuite ?", body: ["Nous examinons rapidement les avis valides. Si le contenu est contrefaisant, nous le retirerons ou en désactiverons l'accès. Si vous pensez qu'un retrait est une erreur, écrivez avec l'objet « DMCA Counter-Notice ». Nos outils traitent textes et images localement dans le navigateur de chaque visiteur ; nous n'hébergeons ni ne stockons leur contenu."] },
    ],
  },
  es: {
    desc: `Política DMCA y de derechos de autor de ${site.name}: cómo denunciar una presunta infracción y cómo respondemos.`,
    intro: "Respetamos los derechos de propiedad intelectual. Esta página explica cómo enviar un aviso de derechos de autor (DMCA).",
    sections: [
      { h: "Cómo enviar un aviso DMCA", body: [`Escribe a ${site.email} con el asunto «DMCA Notice» e incluye: tu nombre y datos de contacto, identificación de la obra protegida, la URL exacta del material presuntamente infractor en este sitio, una declaración de buena fe, una declaración bajo pena de perjurio de que la información es exacta y tu firma.`] },
      { h: "Qué ocurre después", body: ["Revisamos los avisos válidos con prontitud. Si el material infringe derechos, lo retiraremos o desactivaremos el acceso. Si crees que una retirada fue un error, escribe con el asunto «DMCA Counter-Notice». Nuestras herramientas procesan textos e imágenes localmente en el navegador de cada visitante; no alojamos ni guardamos su contenido."] },
    ],
  },
};

export const faqItems = {
  en: [
    { q: "Are all tools really free?", a: "Yes. Every tool is completely free with no sign-up, no watermark and no usage limit. Tools run in your browser, so there are no server or API costs to pass on to you." },
    { q: "Is my data private?", a: "Yes. Text, images, passwords and calculations are processed entirely in your browser and never uploaded. We only store your theme, language and cookie choice locally on your device." },
    { q: "Do I need an account or installation?", a: "No. Open any tool page and use it immediately on phone, tablet or computer. You can also add the site to your home screen like an app." },
    { q: "Which languages are available?", a: "English, Urdu, Arabic, French and Spanish. Use the language switcher in the header; Urdu and Arabic display right-to-left." },
    { q: "Is there a dark mode?", a: "Yes. Use the sun/moon toggle in the header. The site follows your device preference first and remembers your choice." },
    { q: "Where can I learn how to use a tool?", a: "Every tool has a complete guide in our blog with step-by-step instructions, a practical example, pro tips, common mistakes and FAQs. Each tool page links to its guide." },
    { q: "Can I use results commercially?", a: "Yes, outputs are yours for personal and commercial use. Review smart-tool text (summaries, paraphrases, grammar, essays) before publishing, and check important calculations." },
    { q: "How do I request a tool or report a bug?", a: `Use the contact page or email ${site.email}. Include the tool name and what happened; we usually reply within 2–3 business days.` },
    { q: "Are health and finance results professional advice?", a: "No. They are general estimates for education and planning. Consult qualified professionals for medical, financial, tax or religious decisions. See our Disclaimer." },
    { q: "Why is a smart tool's answer not perfect?", a: "Smart tools use fast built-in algorithms in your browser instead of paid AI services, which keeps them free and private. They are great for drafts and quick checks, but always review the output." },
  ],
};

pagesContent.changelog["roman-urdu"] = {
  desc: `${site.name} mein naya kya hai: 223 tools ke launch se 410 tools ke master upgrade tak ki tareekh.`,
  intro: "HamzixTech Studio ki har bari update, nayi se purani tarteeb mein.",
  sections: [
    { h: "Version 5 — Master Upgrade (December 2026)", list: ["187 bilkul naye tools shamil (kul 410), koi duplicate nahi: developer, image, PDF, audio/video, security, writing, business/maths, Pakistan ke local tools (solar, UPS, MDCAT, namaz ke auqaat, qibla), YouTube/social makers, games aur mazeed.", "Roman Urdu chhati language ke tor par shamil — poori website ab Roman Urdu mein bhi.", "AOS scroll animations, Ctrl+K command palette, har tool ki apni share image, blog RSS feed, report button, security headers aur PWA install/offline support.", "Accessibility toolbar (text size, high contrast), embed widgets aur compact mobile header."] },
    { h: "Version 4 — Contact Fix (December 2026)", body: ["Placeholder email ki jagah asal email laga diya gaya."] },
    { h: "Version 3 — Animated UI (December 2026)", list: ["Animations, accessibility aur performance mein bari behtari."] },
    { h: "Version 2 — Professional UI (December 2026)", list: ["SVG icons, har language ke fonts, premium light/dark themes."] },
    { h: "Version 1 — Launch (December 2026)", list: ["12 categories mein 223 free tools, har tool ka apna page aur complete guide."] },
  ],
};


// ── v6 pages (English authoritative; other locales fall back) ──
pagesContent["hire-us"] = {"en": {"desc": "Hire HamzixTech for websites, web apps and custom software — React, Laravel, full-stack development from Taunsa, Pakistan, serving clients everywhere.", "intro": "HamzixTech builds modern websites and software solutions: business websites, e-commerce, admin panels, custom tools and AI-powered features.", "sections": [{"h": "What we build", "list": ["Business and portfolio websites that load fast and rank on Google", "E-commerce stores with payments, orders and admin panels", "Custom software: management systems, dashboards, booking and billing", "Laravel + Livewire and React full-stack web applications", "Tool websites and calculators like HamzixTech Studio itself", "SEO setup, speed optimisation and ongoing maintenance"]}, {"h": "How it works", "list": ["Tell us your idea on WhatsApp or email — free consultation, no obligation.", "Get a clear fixed quote with timeline before any work starts.", "We design, build and test; you review progress at every stage.", "Launch, training and support after delivery."]}, {"h": "Get an instant estimate", "body": ["Use our free Website Quote Calculator to estimate your project in PKR, then send the summary to us on WhatsApp (+92 317 6815009) or email ah9596685@gmail.com for a final quote."]}, {"h": "Why HamzixTech", "body": ["We built HamzixTech Studio — 555 free tools in 6 languages — as proof of craft: fast, private, professional software. Your project gets the same care, honest pricing and direct communication with the developer, not a sales team."]}]}};
pagesContent["advertise"] = {"en": {"desc": "Advertise on HamzixTech Studio: reach students, creators, businesses and developers using 555 free tools in 6 languages.", "intro": "Put your product in front of people actively solving problems with free online tools.", "sections": [{"h": "Our audience", "body": ["HamzixTech Studio serves students, YouTubers, freelancers, shop owners, developers and offices — with strong audiences in Pakistan and growing traffic in English, Urdu, Arabic, French, Spanish and Roman Urdu. Visitors arrive with intent: converting, calculating, creating and buying."]}, {"h": "Advertising options", "list": ["Google AdSense placements (once enabled) across tool and guide pages", "Direct sponsorship of a tool category or collection page", "Sponsored blog guides and product mentions with clear disclosure", "Custom tool sponsorship: your brand on a tool our audience uses daily"]}, {"h": "Rules we keep", "list": ["No misleading, adult, gambling or harmful ads — ever.", "Sponsored content is always labelled.", "Ads never block or imitate tool buttons."]}, {"h": "Contact", "body": ["Email ah9596685@gmail.com or WhatsApp +92 317 6815009 with your product, target audience and budget, and we will reply with options."]}]}};
pagesContent["roadmap"] = {"en": {"desc": "HamzixTech Studio roadmap: what we built, what is coming next, and how to request a tool.", "intro": "555 tools is not the finish line. Here is where HamzixTech Studio is heading.", "sections": [{"h": "Recently shipped (v6 Final Upgrade)", "list": ["51 new essential tools including Image Enhancer, PDF Compressor, Resume and caption tools, SEO checkers and Pakistan calculators", "New Gear Spark identity, security hardening and AdSense/Search Console readiness", "Collections for students, YouTubers, businesses and Pakistan", "Original blog articles and a glossary"]}, {"h": "Coming next", "list": ["More Urdu-first tools and deeper Roman Urdu content", "Tool presets and saved workspaces", "Community-requested tools from the feature request inbox", "Performance and accessibility improvements every release"]}, {"h": "Request a tool", "body": ["Email ah9596685@gmail.com with subject 'Tool request' describing what you need and how you would use it. The most requested tools get built first."]}]}};
pagesContent["status"] = {"en": {"desc": "HamzixTech Studio status: all systems operational — tools, blog, search and downloads.", "intro": "Current status of HamzixTech Studio services.", "sections": [{"h": "All systems operational", "list": ["Tools: operational — every tool runs in your browser", "Blog and guides: operational", "Search and command palette: operational", "Downloads and exports: operational", "PWA install and offline page: operational"]}, {"h": "How status works here", "body": ["Because tools run entirely in your browser, there is no tool server to go down. If the site itself is unreachable, it is a hosting or network issue — try again in a few minutes. Report problems to ah9596685@gmail.com."]}]}};
pagesContent["brand"] = {"en": {"desc": "HamzixTech Studio brand and press kit: Gear Spark logo, colours and usage guidelines.", "intro": "The Gear Spark identity: a gear for tools, a spark for smart ideas.", "sections": [{"h": "Logo", "body": ["Download the logo: /logo.svg (SVG, scales to any size) and /favicon.svg. The gear gradient runs from deep indigo (#312e81) through violet (#4f46e5) to cyan (#06b6d4), with a cyan spark at the centre. The centre disc adapts to light and dark backgrounds."]}, {"h": "Colours", "list": ["Indigo: #4f46e5", "Deep indigo: #312e81", "Cyan: #06b6d4", "Spark cyan: #0891b2", "Dark background: #0e0e1c"]}, {"h": "Usage", "list": ["Keep clear space around the logo equal to the spark size.", "Do not recolour, stretch or add effects to the gear.", "Use the name 'HamzixTech Studio' in text; 'HamzixTech' for the company."]}, {"h": "Press contact", "body": ["For interviews, partnerships or media: ah9596685@gmail.com."]}]}};
pagesContent["glossary"] = {"en": {"desc": "Online tools glossary: plain-language definitions of SEO, PDF, image, developer and finance terms in one place.", "intro": "Technical words, explained simply.", "sections": [{"h": "SEO and websites", "list": ["Meta title/description: the headline and summary Google shows for your page.", "Canonical URL: the official version of a page when duplicates exist.", "Hreflang: tags telling Google which language version to show each visitor.", "Sitemap: a file listing your pages so search engines can find them.", "Alt text: a written description of an image for screen readers and search.", "SSL/HTTPS: encryption between browser and website; the padlock in the address bar."]}, {"h": "Images and PDF", "list": ["Compression: reducing file size, sometimes with slight quality loss.", "Upscaling: enlarging an image; quality depends on the source.", "OCR: optical character recognition — turning pictures of text into editable text.", "EXIF: hidden photo metadata such as location and camera settings.", "Vector (SVG): graphics made of shapes that scale without blurring."]}, {"h": "Developer terms", "list": ["JSON: a text format for structured data used by APIs.", "JWT: a signed token proving identity between systems.", "Regex: a pattern language for searching and validating text.", "Hash: a one-way fingerprint of data; small changes change it completely.", "Base64: encoding binary data as safe text."]}, {"h": "Finance terms", "list": ["Nisab: the minimum wealth threshold at which zakat becomes due.", "EMI: equal monthly instalment on a loan.", "ROI: return on investment as a percentage.", "CPM: cost per thousand ad impressions.", "Break-even: the sales level where profit starts."]}]}};
pagesContent["security"] = {"en": {"desc": "HamzixTech Studio security: how we protect visitors, private files, responsible disclosure and our security protections.", "intro": "Your files stay on your device. Here is how we keep it that way.", "sections": [{"h": "Private by design", "body": ["Most tools process text and files locally in your browser, and we do not upload, store or sell your documents, images or calculations. The AI tools send the text you enter to our own Studio API to generate the result, and a few lookup tools (prayer times, DNS, currency, certificate checks) call free public APIs with only the query you type — those pages say so."]}, {"h": "Technical protections", "list": ["Content Security Policy and referrer policy on every page, delivered as meta tags so they are enforced on our static GitHub Pages hosting; scripts are limited to our own site plus named trusted services (Google Analytics/AdSense, Microsoft Clarity, the jsDelivr CDN)", "Pinned CDN library versions with Subresource Integrity hashes where the browser supports them", "HTTPS everywhere via GitHub Pages. Honest limit: clickjacking, HSTS and nosniff protection need host response headers, which GitHub Pages does not offer, so we do not claim them — our header rules are kept ready for a host that supports them", "No accounts, no passwords, no payment data to steal", "No API keys or secrets in our code", "Dependencies kept updated; forms protected with honeypots"]}, {"h": "Responsible disclosure", "body": ["Found a security issue? Email ah9596685@gmail.com with details and steps to reproduce. Please give us reasonable time to fix before publishing. We appreciate and credit responsible reports. Our security.txt is at /.well-known/security.txt."]}, {"h": "Your part", "list": ["Keep your browser updated.", "Never share OTPs or banking passwords with anyone.", "Verify urgent money messages by calling a known number."]}]}};
pagesContent["comparison"] = {"en": {"desc": "Why HamzixTech Studio: 555 free tools in 6 languages, private in-browser processing, no sign-up — compared with typical tools websites.", "intro": "One toolbox instead of fifty bookmarked sites.", "sections": [{"h": "What makes HamzixTech Studio different", "list": ["555 tools across 12 categories — image, PDF, media, SEO, developer, finance, health, generators and more", "Six languages including Urdu, Arabic and Roman Urdu with full right-to-left support", "Every tool has a complete guide with examples, tips and FAQs", "Files processed in your browser — private by design, nothing uploaded", "Pakistan-first tools: zakat, prayer times, solar, PTA tax, MDCAT, bills", "No sign-up, no watermarks, no usage limits"]}, {"h": "Compared with typical tools sites", "list": ["Many sites offer one tool per website; here everything shares one fast, consistent interface.", "Upload-based converters see your files; ours never leave your device.", "English-only sites ignore Urdu and Arabic speakers; we publish in six languages.", "Thin tool pages elsewhere; ours include guides, examples and honest limitations."]}, {"h": "Honest limitations", "body": ["Some heavy AI tasks (background removal, plagiarism checking) need paid servers, so we do not fake them. Where a browser tool has limits, the page says so clearly."]}]}};
pagesContent["student-tools"] = {"en": {"desc": "Free tools every student needs, in one collection. Part of HamzixTech Studio's 555 free tools in 6 languages.", "intro": "Free tools every student needs, in one collection.", "sections": [{"h": "About this collection", "body": ["Free tools every student needs, in one collection. Every tool is free, private and works in your browser with a complete guide."]}]}};
pagesContent["youtuber-tools"] = {"en": {"desc": "Titles, thumbnails, captions, subtitles and earnings tools for creators. Part of HamzixTech Studio's 555 free tools in 6 languages.", "intro": "Titles, thumbnails, captions, subtitles and earnings tools for creators.", "sections": [{"h": "About this collection", "body": ["Titles, thumbnails, captions, subtitles and earnings tools for creators. Every tool is free, private and works in your browser with a complete guide."]}]}};
pagesContent["business-tools"] = {"en": {"desc": "Invoices, quotations, profit and tax tools for businesses. Part of HamzixTech Studio's 555 free tools in 6 languages.", "intro": "Invoices, quotations, profit and tax tools for businesses.", "sections": [{"h": "About this collection", "body": ["Invoices, quotations, profit and tax tools for businesses. Every tool is free, private and works in your browser with a complete guide."]}]}};
pagesContent["pakistan-tools"] = {"en": {"desc": "Zakat, prayer times, solar, bills and local calculators for Pakistan. Part of HamzixTech Studio's 555 free tools in 6 languages.", "intro": "Zakat, prayer times, solar, bills and local calculators for Pakistan.", "sections": [{"h": "About this collection", "body": ["Zakat, prayer times, solar, bills and local calculators for Pakistan. Every tool is free, private and works in your browser with a complete guide."]}]}};

pagesContent["accessibility"] = {"en": {"desc": "HamzixTech Studio accessibility statement: keyboard navigation, contrast, screen readers, RTL languages and how to report barriers.", "intro": "We want everyone to use our 555 free tools comfortably.", "sections": [{"h": "What we do", "list": ["Full keyboard navigation with visible focus outlines", "Colour contrast aimed at WCAG AA in light and dark themes", "Screen-reader labels on controls, results announced politely", "Urdu and Arabic right-to-left layouts with proper fonts", "Accessibility toolbar: text size and high-contrast options", "Reduced-motion support for animations", "Touch targets of at least 44px on mobile"]}, {"h": "Known limitations", "body": ["Some canvas-based tools (drawing, whiteboard, games) are inherently visual; we provide text alternatives where practical. Generated content such as poems and captions should be reviewed with assistive technology of your choice."]}, {"h": "Report a barrier", "body": ["If anything is hard to use with your assistive technology, email ah9596685@gmail.com describing the page and problem. We treat accessibility reports as bugs and fix them in priority order."]}]}};

export function getPageContent(slug, locale) {
  const page = pagesContent[slug];
  if (!page) return null;
  return page[locale] || page.en;
}

// ─────────────────────────────────────────────────────────────
// BATCH 3 — TRUST CONTENT (L): Made by HamzixTech story,
// contact info, testimonials data, freshness date.
// ─────────────────────────────────────────────────────────────
export const PAGES_UPDATED = "2026-12-16";

export const contactInfo = {
  company: "HamzixTech",
  product: "HamzixTech Studio",
  city: "Taunsa",
  country: "Pakistan",
  email: "ah9596685@gmail.com",
  whatsappDisplay: "+92 317 6815009",
  whatsappLink:
    "https://wa.me/923176815009?text=Assalamualaikum%2C%20mujhe%20HamzixTech%20Studio%20ke%20baare%20mein%20kuch%20poochna%20hai",
  facebook: "https://www.facebook.com/122119108139481485",
  responseTime: {
    en: "We usually reply within 1–2 business days (Monday–Saturday, Pakistan time). WhatsApp is fastest for urgent tool problems.",
    ur: "ہم عموماً 1–2 کاروباری دنوں میں جواب دیتے ہیں (پیر–ہفتہ، پاکستانی وقت)۔ فوری مسئلے کے لیے واٹس ایپ تیز ترین ہے۔",
    "roman-urdu": "Hum aam tor par 1–2 business days mein reply karte hain (Mon–Sat, Pakistan time). Urgent tool problem ke liye WhatsApp sab se tez hai.",
  },
  hours: "Monday–Saturday, 9am–9pm PKT",
};

// Testimonial / use-case quotes for TestimonialsSection.
// NOTE (honesty): these are representative use-case quotes with
// role + city only. Replace with real, permissioned user
// feedback as it arrives via the feedback widget / WhatsApp —
// do not present them as verified reviews until then.
export const testimonials = [
  { quote: "MDCAT aggregate, percentage, PDF compress — admission season ke saare kaam ek hi website se ho gaye, woh bhi Roman Urdu mein samajh kar.", name: "Medical aspirant", role: "Student", city: "Multan", placeholder: true },
  { quote: "Invoice aur quotation bana kar WhatsApp par bhej deta hoon. Customer ko professional lagta hai aur payment bhi waqt par mil jati hai.", name: "Shop owner", role: "Retail business", city: "Taunsa", placeholder: true },
  { quote: "Thumbnail text, captions aur hashtags ke liye roz use karta hoon. Files upload nahi hoti, is liye channel ka data private rehta hai.", name: "YouTube creator", role: "Content creator", city: "Lahore", placeholder: true },
  { quote: "Zakat aur bijli ke bill ka hisaab itna asaan pehle kabhi nahi tha. Urdu mein guide parh kar ghar walon ko bhi samjha diya.", name: "Home user", role: "Family budgeting", city: "Karachi", placeholder: true },
];

// About: explicit "Made by HamzixTech, Taunsa, Pakistan" story
// in every language (inserted before the contact section).
const madeBySections = {
  en: { h: "Made by HamzixTech — Taunsa, Pakistan", body: ["HamzixTech Studio is built and maintained by HamzixTech, a software company based in Taunsa, Pakistan, working with clients across Pakistan and beyond on websites, web apps and custom software (React, Laravel and full-stack development). We built this toolbox for the people around us first — students checking aggregates, shopkeepers making invoices, creators preparing thumbnails, families calculating zakat and electricity bills — and then opened it to the world in six languages.", "The same team that builds client software maintains these 555 tools, reads your feedback on WhatsApp (+92 317 6815009) and email (ah9596685@gmail.com), and ships improvements regularly. When you hire HamzixTech, this site is our live portfolio: fast, private, professional software, made in Pakistan."] },
  ur: { h: "HamzixTech کی تیار کردہ — تونسہ، پاکستان", body: ["HamzixTech Studio کو HamzixTech نے بنایا اور سنبھالا ہے — تونسہ، پاکستان کی سافٹ ویئر کمپنی جو ملک بھر کے کلائنٹس کے لیے ویب سائٹس، ویب ایپس اور کسٹم سافٹ ویئر (React، Laravel، فل اسٹیک) بناتی ہے۔ یہ ٹول باکس پہلے اپنے آس پاس کے لوگوں کے لیے بنایا گیا — ایگریگیٹ دیکھنے والے طلبہ، انوائس بنانے والے دکاندار، تھمب نیل تیار کرنے والے کریئیٹرز، زکوٰۃ اور بجلی کا حساب کرنے والے خاندان — پھر چھ زبانوں میں دنیا کے لیے کھول دیا گیا۔", "جو ٹیم کلائنٹ سافٹ ویئر بناتی ہے وہی ان 555 ٹولز کو سنبھالتی ہے، واٹس ایپ (+92 317 6815009) اور ای میل (ah9596685@gmail.com) پر آپ کا فیڈبیک پڑھتی ہے اور باقاعدگی سے بہتری لاتی ہے۔"] },
  ar: { h: "من صنع HamzixTech — تونسا، باكستان", body: ["طوّر HamzixTech Studio فريق HamzixTech، شركة برمجيات مقرها تونسا في باكستان، تعمل مع عملاء في أنحاء باكستان وخارجها على المواقع وتطبيقات الويب والبرمجيات المخصصة (React وLaravel وتطوير متكامل). بُني صندوق الأدوات هذا أولًا للناس من حولنا — الطلاب وأصحاب المتاجر وصنّاع المحتوى والعائلات — ثم فُتح للعالم بست لغات.", "الفريق نفسه الذي يبني برمجيات العملاء يصون هذه الأدوات الـ555 ويقرأ ملاحظاتكم عبر واتساب (+92 317 6815009) والبريد (ah9596685@gmail.com) ويطوّرها باستمرار."] },
  fr: { h: "Créé par HamzixTech — Taunsa, Pakistan", body: ["HamzixTech Studio est développé et maintenu par HamzixTech, une entreprise de logiciels basée à Taunsa, au Pakistan, qui réalise sites web, applications web et logiciels sur mesure (React, Laravel, full-stack) pour des clients dans tout le Pakistan et au-delà. Cette boîte à outils a d'abord été pensée pour les gens d'ici — étudiants, commerçants, créateurs, familles — puis ouverte au monde en six langues.", "La même équipe entretient ces 555 outils, lit vos retours sur WhatsApp (+92 317 6815009) et par e-mail (ah9596685@gmail.com), et publie régulièrement des améliorations."] },
  es: { h: "Hecho por HamzixTech — Taunsa, Pakistán", body: ["HamzixTech Studio está creado y mantenido por HamzixTech, una empresa de software de Taunsa, Pakistán, que desarrolla sitios web, aplicaciones web y software a medida (React, Laravel y full-stack) para clientes de todo Pakistán y más allá. Esta caja de herramientas nació para la gente de aquí —estudiantes, comerciantes, creadores y familias— y luego se abrió al mundo en seis idiomas.", "El mismo equipo mantiene estas 555 herramientas, lee tus comentarios por WhatsApp (+92 317 6815009) y correo (ah9596685@gmail.com) y publica mejoras con regularidad."] },
};
for (const [locale, section] of Object.entries(madeBySections)) {
  const about = pagesContent.about[locale];
  if (about && !about.sections.some((s) => s.h === section.h)) {
    about.sections.splice(Math.max(0, about.sections.length - 1), 0, section);
  }
}

// About in Roman Urdu (was missing; fell back to English).
pagesContent.about["roman-urdu"] = {
  desc: `${site.name} ke baare mein janiye — 555 free online tools aur 6 languages mein mukammal guides ka all-in-one majmua, Made by HamzixTech, Taunsa, Pakistan.`,
  intro: `${site.tagline} — aap ki zaroorat ke tamaam tools, ek tez, private aur free website mein.`,
  sections: [
    { h: "Hamari kahani", body: [`${site.name} ek saada khayal par banayi gayi: rozmarra dhoondhe jaane walay chotay tools — word counter, BMI calculator, QR code generator, image compressor — fori, free aur private honay chahiyein, baghair account, download ya uljhan ke.`, `Aaj ${site.name} 12 categories mein 555 tools deti hai, har tool apne page par mukammal step-by-step guide, practical examples aur FAQs ke saath. Poori site English, Urdu, Arabic, French, Spanish aur Roman Urdu mein hai, light aur dark mode ke saath.`] },
    { h: "Made by HamzixTech — Taunsa, Pakistan", body: ["HamzixTech Studio ko HamzixTech ne banaya aur sambhala hai — Taunsa, Pakistan ki software company jo mulk bhar ke clients ke liye websites, web apps aur custom software (React, Laravel, full-stack) banati hai. Ye toolbox pehle apne aas paas ke logon ke liye banaya gaya — aggregate dekhne walay students, invoice banane walay dukandaar, thumbnail tayyar karne walay creators, zakat aur bijli ka hisaab karne walay khandaan — phir 6 languages mein duniya ke liye khol diya gaya.", "Jo team client software banati hai wohi in 555 tools ko sambhalti hai, WhatsApp (+92 317 6815009) aur email (ah9596685@gmail.com) par aap ka feedback parhti hai aur baqaidagi se behtari laati hai. Jab aap HamzixTech ko hire karte hain, ye site hamara live portfolio hai: tez, private, professional software — Made in Pakistan."] },
    { h: "Hamaray usool", list: ["Pehle free — bunyadi tools personal aur commercial use ke liye free, baghair watermark ke.", "Private by design — har tool mukammal tor par aap ke browser mein chalta hai; aap ka text aur files kabhi device se bahar nahi jaatin.", "Tez aur accessible — halkay pages, mobile-friendly, light aur dark themes.", "Imaandar results — calculators apne assumptions dikhate hain aur smart tools review ki yaad-dehani karate hain."] },
    { h: "Rabta karein", body: [`Koi tool chahiye, kharabi mili ya behtari ki tajweez hai? WhatsApp +92 317 6815009 ya email ${site.email} par rabta karein. Hum aam tor par 1–2 business days mein jawab dete hain (Mon–Sat, Pakistan time).`] },
  ],
};

// Roadmap: point visitors at feature voting (component:
// FeatureRequestVoting in components/tool-page-extras.js).
if (pagesContent.roadmap?.en && !pagesContent.roadmap.en.sections.some((s) => s.h === "Vote for what we build next")) {
  pagesContent.roadmap.en.sections.push({
    h: "Vote for what we build next",
    body: ["Use the feature voting list on this page to vote for planned improvements — batch image tools, more Urdu-first tools, saved workspaces, offline mode and more — or suggest your own tool. Votes are stored on your device and suggestions reach us by email; the most requested tools get built first."],
  });
}

// Collection pages: richer intro sections (were one thin line).
const collectionSections = {
  "student-tools": [
    { h: "Built for Pakistani students", body: ["From MDCAT and ECAT aggregates to GPA, CGPA and marks percentage, these tools answer the questions students actually ask during admission season and exams. Add word counting for assignments, PDF compression for portal uploads, flashcards and a Pomodoro timer for revision, and a resume builder for internships — everything free, private and usable on a phone."] },
    { h: "How to get the most from this collection", list: ["Bookmark the aggregate and percentage calculators during admissions.", "Compress scanned documents before uploading to university portals.", "Use the summarizer and grammar checker on your own drafts — then rewrite in your words."] },
  ],
  "youtuber-tools": [
    { h: "A creator's free toolkit", body: ["Titles, hooks, thumbnails, captions, hashtags, subtitles and earnings estimates — the unglamorous work behind every upload, done in minutes. Whether you run a finance channel, a cooking page or a gaming Shorts feed, these tools help you package videos people click and watch, without paid subscriptions."] },
    { h: "A simple upload workflow", list: ["Draft titles and thumbnail text before filming.", "Generate captions, hashtags and subtitles while the video exports.", "Check CPM and earnings ranges monthly to plan content, not to chase luck."] },
  ],
  "business-tools": [
    { h: "Run the business, skip the paperwork pain", body: ["Invoices, quotations, receipts and payslips that look professional; profit margin, break-even, salary, GST and income-tax calculators that keep pricing honest; and a website quote calculator when you are ready to go online with HamzixTech. Made for Pakistani shops, freelancers and small teams."] },
    { h: "Start here", list: ["Send a written quotation before starting any job.", "Check margin — not just markup — before discounting.", "Keep invoice, receipt and tax records in one monthly folder."] },
  ],
  "pakistan-tools": [
    { h: "Made for Pakistan, in your language", body: ["Zakat and inheritance, prayer times and qibla, solar and UPS sizing for load-shedding, PTA and token tax, gas and electricity bills, MDCAT/ECAT aggregates, CNIC and network checks, marla/kanal conversion and Roman Urdu tools — local problems, solved locally, in English, Urdu and Roman Urdu."] },
    { h: "Most-used this season", list: ["Electricity and gas bill estimators before the bill arrives.", "Solar and UPS calculators before summer load-shedding.", "Zakat calculator with today's gold and silver rates in Ramadan."] },
  ],
};
for (const [slug, sections] of Object.entries(collectionSections)) {
  const page = pagesContent[slug]?.en;
  if (page) page.sections = [...sections, ...page.sections.filter((s) => s.h !== "About this collection")];
}

// Localized meta descriptions for pages whose body content is
// English-authoritative: the description shown in search results
// is still in the visitor's language (previously the English
// description repeated on all 6 locale versions).
export const localizedPageDescriptions = {
  "hire-us": {
    ur: "HamzixTech سے ویب سائٹس، ویب ایپس اور کسٹم سافٹ ویئر بنوائیں — React، Laravel اور فل اسٹیک ڈویلپمنٹ، تونسہ، پاکستان سے دنیا بھر کے کلائنٹس کے لیے۔",
    ar: "وظّف HamzixTech لبناء المواقع وتطبيقات الويب والبرمجيات المخصصة — تطوير React وLaravel متكامل من تونسا، باكستان، لعملاء في كل مكان.",
    fr: "Engagez HamzixTech pour vos sites web, applications web et logiciels sur mesure — développement React, Laravel et full-stack depuis Taunsa, Pakistan.",
    es: "Contrata a HamzixTech para sitios web, aplicaciones web y software a medida: desarrollo React, Laravel y full-stack desde Taunsa, Pakistán.",
    "roman-urdu": "HamzixTech se websites, web apps aur custom software banwayein — React, Laravel aur full-stack development, Taunsa, Pakistan se duniya bhar ke clients ke liye.",
  },
  advertise: {
    ur: "HamzixTech Studio پر اشتہار دیں: 6 زبانوں میں 555 مفت ٹولز استعمال کرنے والے طلبہ، کریئیٹرز، کاروباروں اور ڈویلپرز تک پہنچیں۔",
    ar: "أعلن على HamzixTech Studio: صل إلى الطلاب وصنّاع المحتوى والشركات والمطورين الذين يستخدمون 555 أداة مجانية بست لغات.",
    fr: "Faites de la publicité sur HamzixTech Studio : touchez étudiants, créateurs, entreprises et développeurs utilisant 555 outils gratuits en 6 langues.",
    es: "Anúnciate en HamzixTech Studio: llega a estudiantes, creadores, empresas y desarrolladores que usan 555 herramientas gratuitas en 6 idiomas.",
    "roman-urdu": "HamzixTech Studio par advertise karein: 6 languages mein 555 free tools istemal karne walay students, creators, businesses aur developers tak pahunchein.",
  },
  roadmap: {
    ur: "HamzixTech Studio کا روڈ میپ: ہم نے کیا بنایا، آگے کیا آ رہا ہے، اور ٹول کی درخواست کیسے کریں۔",
    ar: "خارطة طريق HamzixTech Studio: ما بنيناه، وما هو قادم، وكيف تطلب أداة جديدة.",
    fr: "Feuille de route de HamzixTech Studio : ce que nous avons construit, ce qui arrive et comment demander un outil.",
    es: "Hoja de ruta de HamzixTech Studio: lo que hemos creado, lo que viene y cómo solicitar una herramienta.",
    "roman-urdu": "HamzixTech Studio ka roadmap: hum ne kya banaya, aagay kya aa raha hai, aur tool ki request kaisay karein.",
  },
  status: {
    ur: "HamzixTech Studio کی حالت: تمام سسٹم چل رہے ہیں — ٹولز، بلاگ، سرچ اور ڈاؤن لوڈز۔",
    ar: "حالة HamzixTech Studio: كل الأنظمة تعمل — الأدوات والمدونة والبحث والتنزيلات.",
    fr: "Statut de HamzixTech Studio : tous les systèmes fonctionnent — outils, blog, recherche et téléchargements.",
    es: "Estado de HamzixTech Studio: todos los sistemas funcionan: herramientas, blog, búsqueda y descargas.",
    "roman-urdu": "HamzixTech Studio ki halat: tamam systems chal rahe hain — tools, blog, search aur downloads.",
  },
  brand: {
    ur: "HamzixTech Studio کا برانڈ اور پریس کٹ: Gear Spark لوگو، رنگ اور استعمال کی ہدایات۔",
    ar: "الهوية البصرية وحقيبة الصحافة في HamzixTech Studio: شعار Gear Spark والألوان وإرشادات الاستخدام.",
    fr: "Kit de marque et presse de HamzixTech Studio : logo Gear Spark, couleurs et règles d'utilisation.",
    es: "Kit de marca y prensa de HamzixTech Studio: logo Gear Spark, colores y normas de uso.",
    "roman-urdu": "HamzixTech Studio ka brand aur press kit: Gear Spark logo, rang aur istemal ki hidayat.",
  },
  glossary: {
    ur: "آن لائن ٹولز کی لغت: SEO، PDF، امیج، ڈویلپر اور فنانس کی اصطلاحات کی سادہ تعریفیں ایک ہی جگہ۔",
    ar: "مسرد الأدوات عبر الإنترنت: تعريفات بسيطة لمصطلحات SEO وPDF والصور والمطورين والتمويل في مكان واحد.",
    fr: "Glossaire des outils en ligne : définitions simples des termes SEO, PDF, image, développeur et finance, au même endroit.",
    es: "Glosario de herramientas en línea: definiciones sencillas de términos de SEO, PDF, imagen, desarrollo y finanzas en un solo lugar.",
    "roman-urdu": "Online tools ki glossary: SEO, PDF, image, developer aur finance ki istilahat ki saada tareefain ek hi jagah.",
  },
  security: {
    ur: "HamzixTech Studio کی سیکیورٹی: ہم زائرین اور نجی فائلوں کی حفاظت کیسے کرتے ہیں، ذمہ دارانہ اطلاع اور ہماری حفاظتی تدابیر۔",
    ar: "أمان HamzixTech Studio: كيف نحمي الزوار والملفات الخاصة، والإفصاح المسؤول وتدابير الحماية لدينا.",
    fr: "Sécurité de HamzixTech Studio : comment nous protégeons visiteurs et fichiers privés, divulgation responsable et nos protections.",
    es: "Seguridad de HamzixTech Studio: cómo protegemos a los visitantes y los archivos privados, divulgación responsable y nuestras protecciones.",
    "roman-urdu": "HamzixTech Studio ki security: hum visitors aur private files ki hifazat kaisay karte hain, zimma-darana ittila aur hamari hifazati tadabeer.",
  },
  comparison: {
    ur: "HamzixTech Studio کیوں: 6 زبانوں میں 555 مفت ٹولز، براؤزر میں نجی پروسیسنگ، بغیر سائن اپ — عام ٹولز ویب سائٹس سے موازنہ۔",
    ar: "لماذا HamzixTech Studio: 555 أداة مجانية بست لغات، معالجة خاصة في المتصفح، بلا تسجيل — مقارنة بمواقع الأدوات المعتادة.",
    fr: "Pourquoi HamzixTech Studio : 555 outils gratuits en 6 langues, traitement privé dans le navigateur, sans inscription — comparé aux sites d'outils classiques.",
    es: "Por qué HamzixTech Studio: 555 herramientas gratuitas en 6 idiomas, procesamiento privado en el navegador, sin registro, comparado con sitios típicos.",
    "roman-urdu": "HamzixTech Studio kyun: 6 languages mein 555 free tools, browser mein private processing, baghair sign-up — aam tools websites se muwazna.",
  },
  accessibility: {
    ur: "HamzixTech Studio کا رسائی بیان: کی بورڈ نیویگیشن، کنٹراسٹ، اسکرین ریڈرز، RTL زبانیں اور رکاوٹوں کی اطلاع کیسے دیں۔",
    ar: "بيان إمكانية الوصول في HamzixTech Studio: التنقل بلوحة المفاتيح والتباين وقارئات الشاشة واللغات RTL وكيفية الإبلاغ عن العوائق.",
    fr: "Déclaration d'accessibilité de HamzixTech Studio : navigation au clavier, contraste, lecteurs d'écran, langues RTL et signalement des obstacles.",
    es: "Declaración de accesibilidad de HamzixTech Studio: navegación con teclado, contraste, lectores de pantalla, idiomas RTL y cómo informar barreras.",
    "roman-urdu": "HamzixTech Studio ka accessibility bayan: keyboard navigation, contrast, screen readers, RTL languages aur rukawaton ki ittila kaisay dein.",
  },
  "student-tools": {
    ur: "ہر طالب علم کے لیے ضروری مفت ٹولز، ایک ہی مجموعے میں۔ HamzixTech Studio کے 6 زبانوں میں 555 مفت ٹولز کا حصہ۔",
    ar: "أدوات مجانية يحتاجها كل طالب، في مجموعة واحدة. جزء من 555 أداة مجانية بست لغات في HamzixTech Studio.",
    fr: "Les outils gratuits indispensables à chaque étudiant, en une collection. Partie des 555 outils gratuits en 6 langues de HamzixTech Studio.",
    es: "Herramientas gratuitas que todo estudiante necesita, en una colección. Parte de las 555 herramientas gratuitas en 6 idiomas de HamzixTech Studio.",
    "roman-urdu": "Har student ke liye zaroori free tools, ek hi collection mein. HamzixTech Studio ke 6 languages mein 555 free tools ka hissa.",
  },
  "youtuber-tools": {
    ur: "کریئیٹرز کے لیے ٹائٹلز، تھمب نیلز، کیپشنز، سب ٹائٹلز اور کمائی کے ٹولز۔ HamzixTech Studio کے 555 مفت ٹولز کا حصہ۔",
    ar: "أدوات العناوين والصور المصغرة والتعليقات والترجمات والأرباح لصنّاع المحتوى. جزء من 555 أداة مجانية في HamzixTech Studio.",
    fr: "Titres, miniatures, légendes, sous-titres et revenus : les outils des créateurs. Partie des 555 outils gratuits de HamzixTech Studio.",
    es: "Títulos, miniaturas, subtítulos, descripciones e ingresos: herramientas para creadores. Parte de las 555 gratuitas de HamzixTech Studio.",
    "roman-urdu": "Creators ke liye titles, thumbnails, captions, subtitles aur kamai ke tools. HamzixTech Studio ke 555 free tools ka hissa.",
  },
  "business-tools": {
    ur: "کاروباروں کے لیے انوائسز، کوٹیشنز، منافع اور ٹیکس ٹولز۔ HamzixTech Studio کے 6 زبانوں میں 555 مفت ٹولز کا حصہ۔",
    ar: "فواتير وعروض أسعار وأدوات الربح والضرائب للشركات. جزء من 555 أداة مجانية بست لغات في HamzixTech Studio.",
    fr: "Factures, devis, profit et taxes : les outils des entreprises. Partie des 555 outils gratuits en 6 langues de HamzixTech Studio.",
    es: "Facturas, cotizaciones, beneficios e impuestos para empresas. Parte de las 555 herramientas gratuitas en 6 idiomas de HamzixTech Studio.",
    "roman-urdu": "Businesses ke liye invoices, quotations, munafa aur tax tools. HamzixTech Studio ke 6 languages mein 555 free tools ka hissa.",
  },
  "pakistan-tools": {
    ur: "پاکستان کے لیے زکوٰۃ، نماز کے اوقات، سولر، بلز اور مقامی کیلکولیٹرز۔ HamzixTech Studio کے 555 مفت ٹولز کا حصہ۔",
    ar: "الزكاة وأوقات الصلاة والطاقة الشمسية والفواتير وحاسبات محلية لباكستان. جزء من 555 أداة مجانية في HamzixTech Studio.",
    fr: "Zakat, horaires de prière, solaire, factures et calculatrices locales pour le Pakistan. Partie des 555 outils gratuits de HamzixTech Studio.",
    es: "Zakat, horarios de oración, solar, facturas y calculadoras locales para Pakistán. Parte de las 555 herramientas gratuitas de HamzixTech Studio.",
    "roman-urdu": "Pakistan ke liye zakat, namaz ke auqaat, solar, bills aur maqami calculators. HamzixTech Studio ke 555 free tools ka hissa.",
  },
  privacy: {
    "roman-urdu": "HamzixTech Studio aap ke data ko kaisay sambhalti hai: zyada tar tools mukammal browser mein chalte hain, aap ka likha hua upload nahi hota, aur hum zaati maloomat kabhi nahi bechte.",
  },
  terms: {
    "roman-urdu": "HamzixTech Studio aur is ke free online tools, guides aur content ke istemal ki sharaait.",
  },
  disclaimer: {
    "roman-urdu": "HamzixTech Studio ke liye ahem dastbardari: tools aur guides aam maloomat aur taleem ke liye hain, pesha-warana maali, tibbi, qanooni ya tax mashwara nahi.",
  },
  "cookie-policy": {
    "roman-urdu": "HamzixTech Studio ki cookie policy: hum sirf theme, zaban aur aap ke cookie intekhab ke liye zaroori local storage istemal karte hain; tracking cookies nahi.",
  },
  dmca: {
    "roman-urdu": "HamzixTech Studio ki DMCA aur copyright policy: mubayyana copyright khilaf-warzi ki ittila kaisay dein aur hum kaisay jawab dete hain.",
  },
};
