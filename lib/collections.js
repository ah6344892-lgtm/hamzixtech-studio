// Curated tool collections (use-case landing pages for SEO + UX).
export const collections = [
  {
    slug: "student-tools",
    name: "Student Tools",
    tagline: "Study smarter: GPA, percentage, notes, citations and exam prep",
    description:
      "Free tools every student needs: GPA and CGPA calculators, percentage and marks tools, word counter, summarizer, grammar checker, flashcards, Pomodoro timer, resume builder and PDF tools for assignments — all private and free in your browser.",
    tools: ["gpa-calculator","cgpa-calculator","marks-percentage-calculator","percentage-calculator","word-counter","text-summarizer","grammar-checker","paraphrasing-tool","essay-generator","flashcard-maker","pomodoro-timer","resume-builder","pdf-compressor","jpg-to-pdf-converter","image-to-text-ocr","urdu-ocr","typing-speed-test","scientific-calculator","age-calculator","mdcat-aggregate-calculator","ecat-aggregate-calculator","online-notepad","whiteboard-tool","todo-list"],
  },
  {
    slug: "youtuber-tools",
    name: "YouTuber & Creator Tools",
    tagline: "Titles, thumbnails, captions, subtitles and earnings calculators",
    description:
      "Creator toolkit: YouTube title and hook generators, thumbnail maker and text, caption and hashtag generators, subtitle maker, video speed and reverse effects, voice changer, engagement and earnings calculators — free, no sign-up.",
    tools: ["youtube-title-generator","video-hook-generator","youtube-thumbnail-maker","thumbnail-text-generator","youtube-thumbnail-downloader","caption-generator","hashtag-generator","subtitle-generator","video-speed-changer","reverse-video","voice-changer","ringtone-maker","mp4-to-mp3-converter","mp4-to-gif-converter","youtube-earnings-calculator","engagement-rate-calculator","cpm-calculator","channel-name-generator","instagram-bio-generator","screenshot-beautifier","photo-editor","image-enhancer"],
  },
  {
    slug: "business-tools",
    name: "Business Tools",
    tagline: "Invoices, quotations, profit, tax and marketing calculators",
    description:
      "Run your business smarter: invoice, quotation and receipt generators, profit margin, break-even, markup and commission calculators, salary and payslip tools, GST and income tax calculators, plus a website quote calculator from HamzixTech.",
    tools: ["invoice-generator","quotation-generator","receipt-generator","payslip-generator","profit-margin-calculator","break-even-calculator","markup-calculator","commission-calculator","salary-calculator","gst-calculator","pakistan-income-tax-calculator","quote-calculator","business-name-generator","logo-maker","banner-maker","flyer-maker","whatsapp-link-generator","utm-builder","customer-acquisition-cost-calculator","customer-lifetime-value-calculator","cash-flow-calculator","bill-splitter"],
  },
  {
    slug: "pakistan-tools",
    name: "Pakistan Tools",
    tagline: "Zakat, prayer times, solar, UPS, PTA tax, bills and local calculators",
    description:
      "Tools made for Pakistan: zakat and inheritance calculators, prayer times, qibla direction, Hijri calendar, Ramadan countdown, solar panel and UPS backup calculators, PTA mobile tax, token tax, gas and electricity bills, MDCAT/ECAT aggregates, CNIC checker and mobile network finder.",
    tools: ["zakat-calculator","advanced-zakat-calculator","islamic-inheritance-calculator","fitrana-calculator","prayer-times","qibla-direction","hijri-calendar-converter","ramadan-eid-countdown","hajj-savings-planner","solar-panel-calculator","ups-battery-backup-calculator","pta-mobile-tax-calculator","vehicle-token-tax-calculator","gas-bill-calculator","electricity-bill-calculator","construction-cost-calculator","mdcat-aggregate-calculator","ecat-aggregate-calculator","cnic-format-checker","mobile-network-finder","gold-price-calculator","pakistan-income-tax-calculator","roman-urdu-converter","urdu-ocr","marla-kanal-converter"],
  },
];
export const getCollection = (slug) => collections.find((c) => c.slug === slug);

// ─────────────────────────────────────────────────────────────
// CATEGORY INTRO CONTENT (SEO) — real editorial intros for the
// 12 category pages, in English + Urdu + Roman Urdu summaries.
// Coordinator: render getCategoryIntro(slug, locale) under the
// category hero (intro paragraphs + "who it is for" list) and
// use internalLinks for cross-link blocks. Freshness date:
// ─────────────────────────────────────────────────────────────
export const CONTENT_UPDATED = "2026-12-16";

export const categoryIntros = {
  "smart-tools": {
    en: { intro: ["Smart tools help you read, write and study faster: summarise long articles into key points, paraphrase sentences in your own words, catch grammar and punctuation mistakes, and outline essays before you write them. They use fast built-in algorithms that run entirely in your browser — no account, no API key, and your text is never uploaded, which makes them safe for assignments, office documents and personal notes."], who: ["Students summarising chapters and checking assignments", "Professionals polishing emails and reports", "Bloggers drafting and rewording content"] },
    ur: "سمارٹ ٹولز لمبے مضامین کا خلاصہ، جملوں کی نئی عبارت، گرامر کی جانچ اور مضمون کا خاکہ بنانے میں مدد کرتے ہیں — سب کچھ آپ کے براؤزر میں، نجی اور مفت۔",
    "roman-urdu": "Smart tools lambay mazameen ka khulasa, jumlon ki nayi ibarat, grammar check aur essay outline banane mein madad karte hain — sab kuch aap ke browser mein, private aur free.",
  },
  "text-tools": {
    en: { intro: ["Everyday text utilities for writers, students and office work: count words and characters, convert letter case, clean extra spaces and duplicate lines, extract emails and URLs, sort lists, and convert between Morse code, binary and plain text. Paste your text, get the result instantly, and copy it back — nothing leaves your device."], who: ["Writers and students checking length limits", "Office staff cleaning lists and data", "Anyone fixing messy copied text"] },
    ur: "روزمرہ کے ٹیکسٹ ٹولز: الفاظ گننا، کیس بدلنا، اضافی اسپیس اور ڈپلیکیٹ لائنیں صاف کرنا، ای میلز نکالنا اور لسٹیں ترتیب دینا — فوری اور نجی۔",
    "roman-urdu": "Rozmarra ke text tools: alfaaz ginna, case badalna, extra spaces aur duplicate lines saaf karna, emails nikalna aur lists sort karna — fori aur private.",
  },
  calculators: {
    en: { intro: ["Accurate calculators for school, money and daily decisions: percentages, GPA and grades, salary and tax estimates, loan EMI, age and date differences, fractions, areas and a full scientific calculator. Each one shows clear results with the inputs you entered, supports saving recent calculations on your device, and can print a clean summary for records."], who: ["Students checking GPA, percentages and aggregates", "Families planning loans, salaries and budgets", "Teachers and offices verifying figures quickly"] },
    ur: "اسکول، پیسے اور روزمرہ فیصلوں کے درست کیلکولیٹرز: فیصد، GPA، تنخواہ، قرض کی قسط، عمر اور تاریخ کا فرق — واضح نتائج کے ساتھ۔",
    "roman-urdu": "School, paisay aur rozmarra faislon ke durust calculators: percentage, GPA, salary, loan EMI, age aur date difference — wazeh results ke saath.",
  },
  "finance-tools": {
    en: { intro: ["Plan your money with confidence: calculate zakat on cash, gold and business assets, set savings goals, compare investment returns, work out profit margins and see how inflation changes the value of your rupees over time. Built with Pakistani users in mind — PKR-friendly inputs, zakat nisab options and local tax estimators — while staying free and private in your browser."], who: ["Anyone calculating zakat correctly", "Shopkeepers and freelancers pricing for profit", "Families saving for goals, Hajj or education"] },
    ur: "زکوٰۃ، بچت کے اہداف، سرمایہ کاری کا منافع اور مہنگائی کا اثر — پاکستانی صارفین کے لیے PKR دوست مالیاتی کیلکولیٹرز۔",
    "roman-urdu": "Zakat, bachat ke ahdaaf, investment profit aur mehngai ka asar — Pakistani users ke liye PKR-friendly finance calculators.",
  },
  "health-tools": {
    en: { intro: ["Simple health estimators for everyday planning: BMI and ideal weight ranges, daily calorie needs, water intake, sleep cycles and heart-rate zones. These tools give general, population-level guidance to start healthier habits — they do not diagnose or treat any condition, so always talk to a qualified doctor about personal health decisions."], who: ["Anyone starting a fitness or diet routine", "Students learning how BMI and calories work", "Families planning healthier daily habits"] },
    ur: "BMI، کیلوریز، پانی کی مقدار اور نیند کے چکر جیسے سادہ صحت کے اندازے — عمومی رہنمائی کے لیے، طبی مشورے کا متبادل نہیں۔",
    "roman-urdu": "BMI, calories, pani ki miqdaar aur neend ke cycle jaisay saada health estimates — aam rehnumai ke liye, tibbi mashwaray ka badal nahi.",
  },
  converters: {
    en: { intro: ["Fast, accurate unit conversions with a dedicated page for every pair: kilograms to pounds, centimetres to inches, Celsius to Fahrenheit, kilometres to miles, marla and kanal for Pakistani property, data sizes, currencies and time zones. Type a value and see the converted result instantly, in both directions."], who: ["Students and engineers converting units", "Property buyers checking marla/kanal sizes", "Travellers and online shoppers comparing prices"] },
    ur: "تیز اور درست یونٹ تبدیلیاں: کلو سے پاؤنڈ، سینٹی میٹر سے انچ، مرلہ و کنال، کرنسی اور ٹائم زون — دونوں سمتوں میں فوری نتیجہ۔",
    "roman-urdu": "Tez aur durust unit conversions: kilo se pound, cm se inch, marla/kanal, currency aur time zone — dono directions mein fori result.",
  },
  "developer-tools": {
    en: { intro: ["Private utilities for developers and designers: format and validate JSON, encode Base64 and URLs, generate UUIDs and strong passwords, test regex, decode JWTs, hash text, convert timestamps and build cron expressions, .env, Dockerfile and nginx configs. Code you paste is processed locally — safe for tokens, configs and client data you would never upload to a random website."], who: ["Web developers debugging APIs and data", "DevOps engineers writing configs", "Students learning programming concepts"] },
    ur: "ڈویلپرز کے نجی ٹولز: JSON فارمیٹ، Base64، JWT، regex، پاس ورڈ اور کنفگ جنریٹرز — آپ کا کوڈ کبھی اپ لوڈ نہیں ہوتا۔",
    "roman-urdu": "Developers ke private tools: JSON format, Base64, JWT, regex, password aur config generators — aap ka code kabhi upload nahi hota.",
  },
  "seo-tools": {
    en: { intro: ["Free SEO helpers for website owners, bloggers and shopkeepers going online: generate meta tags, preview how your page looks on Google, check keyword density and readability, build robots.txt and sitemaps, and create schema markup. Practical checks you can run in minutes, with plain-language explanations instead of agency jargon."], who: ["Bloggers and YouTubers growing search traffic", "Small businesses launching websites", "Freelancers auditing client sites"] },
    ur: "ویب سائٹ مالکان اور بلاگرز کے لیے مفت SEO ٹولز: میٹا ٹیگز، گوگل پریویو، کی ورڈ کثافت، robots.txt اور سائٹ میپ۔",
    "roman-urdu": "Website owners aur bloggers ke liye free SEO tools: meta tags, Google preview, keyword density, robots.txt aur sitemap.",
  },
  "image-tools": {
    en: { intro: ["Compress, resize, crop, enhance and convert JPG, PNG, WebP and SVG images directly in your browser — plus watermarking, meme and thumbnail makers, colour palettes, gradients and favicon generation. Your photos are never uploaded, so family pictures, CNIC scans and client designs stay private, with before/after previews on quality tools."], who: ["Creators making thumbnails and social posts", "Students compressing photos for forms and portals", "Shopkeepers preparing product images"] },
    ur: "تصاویر کمپریس، ری سائز، بہتر اور تبدیل کریں — براہ راست براؤزر میں، بغیر اپ لوڈ کے، تاکہ نجی تصاویر نجی رہیں۔",
    "roman-urdu": "Tasaveer compress, resize, enhance aur convert karein — seedha browser mein, baghair upload ke, taake private photos private rahein.",
  },
  generators: {
    en: { intro: ["Create what you need in one click: QR codes and barcodes, business and channel names, usernames, hashtags, captions, passwords, invoices, quotations, certificates and ID cards. Every generator is free with no watermark, and outputs are yours for personal and commercial use."], who: ["Businesses needing QR codes, invoices and logos", "Creators generating names, captions and hashtags", "Teachers making certificates and worksheets"] },
    ur: "ایک کلک میں QR کوڈ، بارکوڈ، کاروباری نام، ہیش ٹیگز، انوائس اور سرٹیفکیٹ بنائیں — مفت، بغیر واٹر مارک کے۔",
    "roman-urdu": "Ek click mein QR code, barcode, business names, hashtags, invoice aur certificate banayein — free, baghair watermark ke.",
  },
  "media-tools": {
    en: { intro: ["Convert and edit audio and video without uploading: MP4 to MP3, WAV to MP3, video to GIF, trim clips, record your voice, change speed and make ringtones. Files are processed with in-browser engines, so private recordings and family videos never reach a server — large files work best on a computer."], who: ["Creators preparing Shorts, Reels and podcasts", "Students converting lecture recordings", "Anyone making ringtones and GIFs"] },
    ur: "آڈیو اور ویڈیو تبدیل و ترمیم کریں بغیر اپ لوڈ کے: MP4 سے MP3، ویڈیو سے GIF، ٹرمنگ اور رِنگ ٹون — نجی ریکارڈنگز محفوظ۔",
    "roman-urdu": "Audio aur video convert/edit karein baghair upload ke: MP4 se MP3, video se GIF, trimming aur ringtone — private recordings mehfooz.",
  },
  "pdf-tools": {
    en: { intro: ["Complete PDF handling in your browser: merge, split, compress, rotate and delete pages, extract text, convert between PDF, JPG and Word, add page numbers, watermarks and signatures, and protect files with passwords. Documents are never uploaded — ideal for CNIC copies, contracts, assignments and office files that must stay confidential."], who: ["Students submitting assignments and forms", "Offices handling contracts and records", "Job seekers preparing application PDFs"] },
    ur: "PDF کے مکمل ٹولز براؤزر میں: مرج، اسپلٹ، کمپریس، متن نکالنا اور دستخط — دستاویزات کبھی اپ لوڈ نہیں ہوتیں۔",
    "roman-urdu": "PDF ke mukammal tools browser mein: merge, split, compress, text nikalna aur signature — documents kabhi upload nahi hotay.",
  },
};

export const getCategoryIntro = (slug, locale = "en") => {
  const entry = categoryIntros[slug];
  if (!entry) return null;
  if (locale === "en" || !entry[locale]) return { ...entry.en, updated: CONTENT_UPDATED };
  return { intro: [entry[locale]], who: entry.en.who, updated: CONTENT_UPDATED };
};

// Blog articles (lib/articles.js) are English-only: they exist
// solely at /blog/<slug>, with no /ur/blog/<slug> etc. variants
// (generateStaticParams in app/[locale]/blog/[slug] emits them
// for "en" only, and the sitemap lists them once, unprefixed).
// Article links must therefore NEVER go through localePath() —
// doing so produced 85 broken links (17 cross-links × 5
// non-English locales) on category pages. Always link articles
// with this helper, from every locale.
export const articleHref = (slug) => `/blog/${slug}`;

// Internal linking map: category → related collections, blog
// articles and cross-category tools worth linking from category
// and tool pages (SEO + discovery). Slugs verified against
// lib/tools.js and lib/articles.js. Article slugs are
// English-only — render them with articleHref(), not lp().
export const internalLinks = {
  "smart-tools": { collections: ["student-tools"], articles: ["job-application-pakistan-resume-pdf-guide"], tools: ["word-counter", "resume-builder"] },
  "text-tools": { collections: ["student-tools"], articles: ["online-privacy-safety-guide"], tools: ["word-counter", "roman-urdu-converter"] },
  calculators: { collections: ["student-tools", "pakistan-tools"], articles: ["mdcat-ecat-aggregate-guide-pakistan", "how-to-reduce-electricity-bill-pakistan"], tools: ["percentage-calculator", "mdcat-aggregate-calculator"] },
  "finance-tools": { collections: ["business-tools", "pakistan-tools"], articles: ["zakat-guide-calculation-pakistan", "freelancing-pricing-guide-pakistan", "small-business-invoice-profit-gst-pakistan"], tools: ["advanced-zakat-calculator", "profit-margin-calculator"] },
  "health-tools": { collections: ["student-tools"], articles: ["online-privacy-safety-guide"], tools: ["bmi-calculator", "age-calculator"] },
  converters: { collections: ["pakistan-tools"], articles: ["buying-phone-car-pakistan-pta-token-tax-guide"], tools: ["marla-kanal-converter", "currency-converter"] },
  "developer-tools": { collections: ["business-tools"], articles: ["online-privacy-safety-guide"], tools: ["password-generator", "quote-calculator"] },
  "seo-tools": { collections: ["youtuber-tools", "business-tools"], articles: ["youtube-growth-beginners-guide"], tools: ["youtube-title-generator", "hashtag-generator"] },
  "image-tools": { collections: ["youtuber-tools"], articles: ["compress-pdf-and-images-guide"], tools: ["image-compressor", "image-enhancer"] },
  generators: { collections: ["business-tools", "youtuber-tools"], articles: ["small-business-invoice-profit-gst-pakistan", "youtube-growth-beginners-guide"], tools: ["qr-code-generator", "invoice-generator"] },
  "media-tools": { collections: ["youtuber-tools"], articles: ["youtube-growth-beginners-guide"], tools: ["mp4-to-mp3-converter", "caption-generator"] },
  "pdf-tools": { collections: ["student-tools", "business-tools"], articles: ["compress-pdf-and-images-guide", "job-application-pakistan-resume-pdf-guide"], tools: ["pdf-compressor", "jpg-to-pdf-converter"] },
};
