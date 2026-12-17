// ─────────────────────────────────────────────────────────────
// TOOLS DATABASE
// Every entry below automatically gets:
//   • its own page at /tools/<slug>
//   • its own SEO title, description, keywords, canonical URL
//   • JSON-LD structured data (WebApplication, FAQ, Breadcrumb)
//   • a sitemap.xml entry
// To add a new tool: copy an entry, change the fields, then add
// its widget in components/ToolWidget.js (or widgets-a/b.js).
// Expansion tools live in lib/tools-data-a.js and tools-data-b.js.
// ─────────────────────────────────────────────────────────────

import { extraToolsA } from "./tools-data-a";
import { extraToolsB } from "./tools-data-b";
import { extraToolsC } from "./tools-data-c";
import { extraToolsD } from "./tools-data-d";
import { extraToolsE } from "./tools-data-e";
import { extraToolsF } from "./tools-data-f";
import { extraToolsG } from "./tools-data-g";
import { extraToolsH } from "./tools-data-h";
import { extraToolsI } from "./tools-data-i";
import { extraToolsJ } from "./tools-data-j";
import { extraToolsK } from "./tools-data-k";
import { extraToolsL } from "./tools-data-l";
import { extraToolsM } from "./tools-data-m";
import { extraToolsN } from "./tools-data-n";
import { extraToolsO } from "./tools-data-o";
import { extraToolsV7 } from "./tools-data-v7";
import { extraToolsV8 } from "./tools-data-v8";
import { extraToolsV10 } from "./tools-data-v10";

export const categories = [
  {
    slug: "smart-tools",
    name: "Smart Tools",
    icon: "🧠",
    tagline: "Summarize, paraphrase, check grammar and draft essays",
    description:
      "Free smart writing tools that summarize long articles, paraphrase sentences, check grammar and build essay outlines — using fast built-in algorithms that run entirely in your browser. No account, no API key and no cost, ever.",
  },
  {
    slug: "text-tools",
    name: "Text Tools",
    icon: "✍️",
    tagline: "Count, convert and clean up any text",
    description:
      "Everyday text utilities for writers, students and marketers: count words and characters, convert letter case, generate URL slugs, extract emails and URLs, sort lines, convert Morse code and binary, and clean up messy text — all instantly in your browser.",
  },
  {
    slug: "calculators",
    name: "Calculators",
    icon: "🧮",
    tagline: "Percentages, BMI, loans, GPA, dates and more",
    description:
      "Accurate online calculators for school, money and daily life: percentages, GPA and grades, salary, mortgage, age, BMI, loan EMI, discounts, fractions, quadratic equations and a full scientific calculator. Enter your numbers and get clear results with the math explained.",
  },
  {
    slug: "finance-tools",
    name: "Finance Tools",
    icon: "💰",
    tagline: "Zakat, savings goals, ROI and investment math",
    description:
      "Plan your money with free finance calculators: work out zakat due on your wealth, set a savings goal, measure investment ROI and profit margins, average stock purchases and see how inflation changes the value of money over time.",
  },
  {
    slug: "health-tools",
    name: "Health Tools",
    icon: "❤️",
    tagline: "Calories, water intake, BMI and ideal weight",
    description:
      "Simple health estimators for everyday planning: daily calorie needs (BMR and TDEE), how much water to drink, BMI and ideal weight ranges. These tools give general guidance only and are not a substitute for medical advice.",
  },
  {
    slug: "converters",
    name: "Converters",
    icon: "🔄",
    tagline: "Convert units, weights, temperatures and data sizes",
    description:
      "Fast, accurate converters with a dedicated page for every conversion: kilograms to pounds, centimetres to inches, Celsius to Fahrenheit, kilometres to miles, data storage sizes and time units — plus an all-in-one unit converter.",
  },
  {
    slug: "developer-tools",
    name: "Developer Tools",
    icon: "💻",
    tagline: "JSON, Base64, hashes, regex, JWT and more",
    description:
      "Handy utilities for developers and designers: format JSON, encode Base64 and URLs, generate UUIDs and strong passwords, test regex, decode JWTs, create SHA hashes, convert timestamps, CSV and Markdown, and calculate subnets — privately, right in your browser.",
  },
  {
    slug: "seo-tools",
    name: "SEO Tools",
    icon: "📈",
    tagline: "Meta tags, keyword density, SERP preview and robots.txt",
    description:
      "Free SEO helpers for website owners and bloggers: generate meta tags, check keyword density, preview how your page looks on Google, build a robots.txt file and measure readability — no sign-up and no cost.",
  },
  {
    slug: "image-tools",
    name: "Image Tools",
    icon: "🖼️",
    tagline: "Compress, resize, crop and convert images privately",
    description:
      "Compress, resize, crop, rotate and convert JPG, PNG and WebP images directly in your browser, plus CSS design helpers for gradients, shadows, border radius and color palettes. Your files never leave your device.",
  },
  {
    slug: "generators",
    name: "Generators",
    icon: "🎲",
    tagline: "QR codes, barcodes, names, hashtags and ideas",
    description:
      "Create scannable QR codes and barcodes, generate business names, usernames, hashtags, headlines and slogans, roll dice, flip coins and pick random names and colors. Free, instant and ready to copy or download.",
  },
  {
    slug: "media-tools",
    name: "Media Tools",
    icon: "🎬",
    tagline: "Convert video and audio, trim, record and make GIFs",
    description:
      "Convert MP4 to MP3, WebM to MP4, MP4 to GIF and more, trim audio and video, record your voice and compress clips — every file is processed 100% in your browser, so private media is never uploaded to a server.",
  },
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    icon: "📄",
    tagline: "Merge, split, rotate and convert PDF documents",
    description:
      "Merge PDFs, split pages, delete or rotate pages, extract text and turn images into PDFs — all privately in your browser with no upload, no sign-up and no page limits.",
  },
];

export const getCategory = (slug) => categories.find((c) => c.slug === slug);

// Helper so entries stay short. `widget` is the key used by
// components/ToolWidget.js; it defaults to the slug.
const t = (o) => ({ widget: o.slug, ...o });

const coreTools = [
  // ───────────────────────── SMART TOOLS ─────────────────────────
  t({
    slug: "text-summarizer",
    name: "Text Summarizer",
    category: "smart-tools",
    icon: "📝",
    shortDesc: "Turn long articles and notes into a short summary of the key sentences.",
    keywords: ["text summarizer", "summarize article online", "summary generator", "paragraph summarizer", "free summarizer tool"],
    intro:
      "Reading a 3,000-word article just to find the main points wastes time. This free Text Summarizer scores every sentence by how central its words are to the whole text, then keeps the most important sentences in their original order — so you get a faithful short summary of reports, research papers, news stories and study notes in seconds, entirely in your browser.",
    howTo: [
      "Paste the article, essay or notes you want to summarize into the box.",
      "Choose a summary length: short, medium or detailed.",
      "Click \u201cSummarize\u201d — the key sentences are picked instantly.",
      "Copy the summary, or try a different length to see more or fewer points.",
    ],
    features: [
      "Extractive summary: keeps the author's own key sentences, nothing invented",
      "Three length options for quick briefs or detailed overviews",
      "Shows original vs summary word count and compression percentage",
      "100% private and free — your text never leaves your browser",
    ],
    faqs: [
      { q: "How does this summarizer work without AI?", a: "It uses a classic extractive algorithm: sentences containing the text's most frequent meaningful words score highest, and the top sentences are kept in reading order. It is fast, free and private, though it cannot rewrite ideas in new words like a human or a large AI model." },
      { q: "What types of text summarize best?", a: "Factual, well-structured text works best: articles, reports, essays, meeting notes and study material with clear sentences. Poetry, dialogue and very short texts (under 4–5 sentences) have little to compress." },
      { q: "Is my text uploaded anywhere?", a: "No. The summary is calculated locally in your browser, so even confidential notes stay on your device. There is no account, no API key and no usage limit." },
    ],
  }),
  t({
    slug: "paraphrasing-tool",
    name: "Paraphrasing Tool",
    category: "smart-tools",
    icon: "🔁",
    shortDesc: "Rewrite sentences with fresh synonyms while keeping the meaning.",
    keywords: ["paraphrasing tool", "rewrite sentences", "reword text online", "sentence rewriter", "paraphrase generator"],
    intro:
      "Stuck with a sentence that sounds repetitive or too close to your source? This free Paraphrasing Tool swaps common words for natural synonyms and lightly restructures phrases, giving you a fresh version to polish in your own voice — handy for essays, emails, product descriptions and social posts, with standard, formal and simple modes.",
    howTo: [
      "Paste the sentence or paragraph you want to rewrite.",
      "Pick a mode: standard, formal or simple English.",
      "Click \u201cParaphrase\u201d to generate the rewritten version.",
      "Copy the result and adjust any words so it sounds like you.",
    ],
    features: [
      "Built-in synonym dictionary with standard, formal and simple modes",
      "Preserves capitalization, punctuation and paragraph breaks",
      "Highlights how many words were changed",
      "Free and private — rewriting happens in your browser, no sign-up",
    ],
    faqs: [
      { q: "Is this as good as an AI paraphraser?", a: "It is a basic synonym-based rewriter, so it changes wording rather than fully restructuring sentences. That makes it fast, free and private, but you should always read the result and smooth awkward phrases yourself." },
      { q: "Will paraphrased text pass plagiarism checks?", a: "Changing words does not make someone else's ideas yours. In academic work you must still cite the original source; use this tool to express ideas in your own words, not to disguise copying." },
      { q: "Which mode should I choose?", a: "Formal suits academic and business writing, simple replaces hard words with easy ones for general readers, and standard is a safe all-rounder for blogs and everyday text." },
    ],
  }),
  t({
    slug: "grammar-checker",
    name: "Grammar Checker",
    category: "smart-tools",
    icon: "✅",
    shortDesc: "Catch capitalization, spacing, repeated-word and punctuation mistakes instantly.",
    keywords: ["grammar checker", "check grammar online", "punctuation checker", "capitalization checker", "proofreading tool"],
    intro:
      "Small mistakes can make a professional email or essay look careless. This free Grammar Checker scans your writing with built-in proofreading rules — sentence capitalization, double spaces, repeated words, missing spaces after punctuation, common word mix-ups and more — then shows a corrected version plus a list of everything it found, all privately in your browser.",
    howTo: [
      "Paste your email, essay or paragraph into the box.",
      "Click \u201cCheck Grammar\u201d.",
      "Review the list of issues found and the corrected text.",
      "Copy the fixed version back into your document.",
    ],
    features: [
      "Detects capitalization, spacing, repeated words and punctuation errors",
      "Flags common mistakes like \u201cyour welcome\u201d and \u201ccould of\u201d",
      "Shows an issue-by-issue report, not just a corrected blob",
      "Free, unlimited and private — text never leaves your device",
    ],
    faqs: [
      { q: "What kinds of errors does it catch?", a: "Rule-based checks cover sentence-start capitalization, the pronoun \u201cI\u201d, double spaces, repeated words (\u201cthe the\u201d), spaces before punctuation, missing space after full stops, unbalanced brackets/quotes and a list of common word mistakes. Deep grammar issues like complex tense errors still need a human read-through." },
      { q: "Does it check spelling?", a: "It flags a set of very common misspellings and word mix-ups, but it is not a full dictionary spell checker. Pair it with your browser or document editor's spellcheck for best results." },
      { q: "Is there a word limit or cost?", a: "No cost and no account. Very long documents are best checked a few paragraphs at a time so the issue list stays easy to review." },
    ],
  }),
  t({
    slug: "essay-generator",
    name: "Essay Generator",
    category: "smart-tools",
    icon: "🎓",
    shortDesc: "Build a structured essay outline and draft framework for any topic.",
    keywords: ["essay generator", "essay outline generator", "essay maker", "write essay online", "essay structure tool"],
    intro:
      "A blank page is the hardest part of any essay. This free Essay Generator turns your topic into a structured framework — a working title, introduction hook, thesis statement, body-paragraph plan with topic sentences and supporting-point prompts, and a conclusion — so you always know what to write next, whether it is a school assignment, an argument essay or exam practice.",
    howTo: [
      "Type your essay topic, for example \u201cAdvantages and disadvantages of online learning\u201d.",
      "Choose the essay type and length.",
      "Click \u201cGenerate Essay Framework\u201d.",
      "Copy the outline and fill each section with your own examples and voice.",
    ],
    features: [
      "Complete structure: title, hook, thesis, body plan and conclusion",
      "Argumentative, descriptive and advantages/disadvantages formats",
      "Writing prompts inside each paragraph so you never get stuck",
      "Free and instant — generated in your browser, no sign-up",
    ],
    faqs: [
      { q: "Does it write the whole essay for me?", a: "It generates a detailed outline and draft framework with starter sentences and prompts, not a finished essay to submit. You add the evidence, examples and wording — which is exactly the part teachers want to see from you." },
      { q: "What topics work best?", a: "Clear, specific topics work best. \u201cShould school uniforms be compulsory?\u201d gives a sharper framework than just \u201cschool\u201d. Adding an angle (advantages, causes, solutions) helps the generator pick the right structure." },
      { q: "Can I use it for exam preparation?", a: "Yes — generate frameworks for common topics, practise filling them in under time pressure, and you will walk into the exam already knowing a reliable essay structure." },
    ],
  }),

  // ───────────────────────── TEXT TOOLS ─────────────────────────
  t({
    slug: "word-counter",
    name: "Word Counter",
    category: "text-tools",
    icon: "🔢",
    shortDesc: "Count words, characters, sentences and reading time instantly.",
    keywords: ["word counter", "character counter", "count words online", "word count tool", "reading time calculator"],
    intro:
      "Whether you are fitting an essay into a 500-word limit, writing a meta description under 160 characters, or timing a speech, you need exact counts. This Word Counter updates live as you type — words, characters with and without spaces, sentences, paragraphs and estimated reading and speaking time.",
    howTo: [
      "Paste or type your text into the box.",
      "Watch the counts update instantly as you edit.",
      "Check reading time (200 words/min) and speaking time (130 words/min).",
      "Use “Clear” to start over with new text.",
    ],
    features: [
      "Live counting — no button to press",
      "Words, characters, sentences and paragraphs in one view",
      "Reading and speaking time estimates for presentations",
      "Runs entirely in your browser; text is never uploaded",
    ],
    faqs: [
      { q: "How are words counted?", a: "Any sequence of characters separated by spaces or line breaks counts as one word, which matches how Word and Google Docs count in almost all cases." },
      { q: "What reading speed is used?", a: "Reading time assumes about 200 words per minute, a comfortable average for adults. Speaking time assumes roughly 130 words per minute, typical for presentations." },
      { q: "Is there a text length limit?", a: "No practical limit — the counter runs locally in your browser, so even book-length text is counted instantly and privately." },
    ],
  }),
  t({
    slug: "case-converter",
    name: "Case Converter",
    category: "text-tools",
    icon: "Aa",
    shortDesc: "Convert text to UPPERCASE, lowercase, Title Case, camelCase and more.",
    keywords: ["case converter", "uppercase converter", "lowercase converter", "title case converter", "camelcase converter"],
    intro:
      "Retyping a heading in Title Case or fixing text typed with Caps Lock on is tedious. The Case Converter transforms your text into UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, kebab-case and more with one click — handy for writers, students and programmers alike.",
    howTo: [
      "Paste or type your text.",
      "Click the case style you want, such as Title Case or camelCase.",
      "The converted text appears instantly.",
      "Copy the result with one click.",
    ],
    features: [
      "Nine styles including Title, Sentence, camelCase and snake_case",
      "Instant conversion with copy button",
      "Perfect for headings, variable names and fixing Caps Lock text",
      "Private — conversion happens in your browser",
    ],
    faqs: [
      { q: "What is the difference between camelCase and PascalCase?", a: "camelCase starts with a lowercase letter (myVariableName) and is common in JavaScript. PascalCase starts uppercase (MyVariableName) and is used for class and component names." },
      { q: "Does Title Case capitalize small words like “of” and “the”?", a: "This converter capitalizes every word for simplicity and predictability. For strict editorial title case, you may want to lowercase articles manually afterwards." },
      { q: "Can I convert large documents?", a: "Yes — conversion is instant and local, so long articles or code files convert without waiting or uploading anything." },
    ],
  }),
  t({
    slug: "slug-generator",
    name: "URL Slug Generator",
    category: "text-tools",
    icon: "🔗",
    shortDesc: "Create clean, SEO-friendly URL slugs from any title.",
    keywords: ["slug generator", "url slug generator", "seo friendly url", "permalink generator", "slugify online"],
    intro:
      "A clean URL slug like /best-running-shoes helps both Google and humans understand your page. The Slug Generator converts any title into a lowercase, hyphen-separated, URL-safe slug — removing accents, punctuation and extra spaces — so your blog posts and product pages get tidy, rank-friendly addresses.",
    howTo: [
      "Type or paste your page title.",
      "The slug is generated instantly as you type.",
      "Optionally limit the number of words to keep URLs short.",
      "Copy the slug into your CMS or website.",
    ],
    features: [
      "Removes accents and special characters automatically",
      "Optional word limit for short, focused URLs",
      "Live preview while you type",
      "Ideal for WordPress, Shopify and custom websites",
    ],
    faqs: [
      { q: "What makes a good URL slug?", a: "Short, descriptive and keyword-focused: 3–6 words separated by hyphens, all lowercase, no stop-word stuffing. For example, “how-to-bake-bread” beats “the-complete-guide-to-how-you-can-bake-bread-at-home”." },
      { q: "Should I change slugs on existing pages?", a: "Only with care — changing a URL breaks existing links unless you set up a 301 redirect to the new address. Choose good slugs before publishing whenever possible." },
      { q: "Does it handle non-English titles?", a: "Accented Latin characters are converted to plain letters (é → e). Characters from other scripts are removed, so transliterate the title first for best results." },
    ],
  }),
  t({
    slug: "lorem-ipsum-generator",
    name: "Lorem Ipsum Generator",
    category: "text-tools",
    icon: "📄",
    shortDesc: "Generate placeholder paragraphs, sentences or words for designs.",
    keywords: ["lorem ipsum generator", "placeholder text generator", "dummy text", "lipsum generator"],
    intro:
      "Designers and developers need realistic placeholder text to judge layouts before real content arrives. This Lorem Ipsum Generator creates classic Latin dummy text as paragraphs, sentences or word counts — copy it straight into mockups, templates and prototypes without the distraction of readable copy.",
    howTo: [
      "Choose paragraphs, sentences or words.",
      "Set how many you need.",
      "Click “Generate” for fresh placeholder text.",
      "Copy the result into your design or code.",
    ],
    features: [
      "Paragraphs, sentences or exact word counts",
      "Classic “Lorem ipsum dolor sit amet” opening option",
      "Randomized sentences so layouts look natural",
      "One-click copy for Figma, HTML or documents",
    ],
    faqs: [
      { q: "Why use Lorem Ipsum instead of real text?", a: "Readable text distracts reviewers into reading content instead of judging layout, spacing and typography. Latin placeholder text keeps the focus on design." },
      { q: "Is Lorem Ipsum real Latin?", a: "It is scrambled Latin derived from Cicero’s “de Finibus Bonorum et Malorum” (45 BC). It looks like Latin but does not form meaningful sentences." },
      { q: "Can I use it in client work?", a: "Yes, it is standard practice in mockups — just remember to replace it with real content before launch, and never let it reach a live, indexed page." },
    ],
  }),
  t({
    slug: "remove-duplicate-lines",
    name: "Remove Duplicate Lines",
    category: "text-tools",
    icon: "🧹",
    shortDesc: "Clean lists by removing repeated lines, keeping the first occurrence.",
    keywords: ["remove duplicate lines", "dedupe list online", "unique lines tool", "remove duplicates from list"],
    intro:
      "Email lists, keyword lists and log files often hide repeated lines that skew results and waste effort. This tool scans your list and removes every duplicate, keeping the first occurrence and original order — with options to ignore case and trim spaces — then shows exactly how many lines were removed.",
    howTo: [
      "Paste your list, one item per line.",
      "Choose options: ignore case and/or trim whitespace.",
      "Click “Remove Duplicates”.",
      "Copy the cleaned, unique list.",
    ],
    features: [
      "Preserves original order and first occurrence",
      "Case-insensitive matching option (Apple = apple)",
      "Trims stray spaces before comparing",
      "Shows before/after line counts",
    ],
    faqs: [
      { q: "Does it sort my list?", a: "No — your original order is preserved, which matters for ranked lists. Only later duplicates are removed." },
      { q: "Are blank lines kept?", a: "Multiple blank lines count as duplicates of each other, so at most one blank line remains. Remove it manually if you need none." },
      { q: "How large a list can I clean?", a: "Tens of thousands of lines are handled instantly in your browser, since nothing is uploaded to a server." },
    ],
  }),
  t({
    slug: "text-repeater",
    name: "Text Repeater",
    category: "text-tools",
    icon: "🔂",
    shortDesc: "Repeat any text or emoji many times, with custom separators.",
    keywords: ["text repeater", "repeat text online", "text multiplier", "emoji repeater"],
    intro:
      "Need the same line 100 times for testing, a pattern of emojis, or repeated text for a form or game? The Text Repeater multiplies any text as many times as you like, with your choice of separator — new lines, spaces or nothing — and counts the result so you know exactly what you are copying.",
    howTo: [
      "Type the text or emoji to repeat.",
      "Set how many times to repeat it (up to 10,000).",
      "Choose a separator: new line, space or none.",
      "Copy the repeated output.",
    ],
    features: [
      "Repeat up to 10,000 times instantly",
      "New line, space or no separator",
      "Works with emojis and symbols too",
      "Live character count of the output",
    ],
    faqs: [
      { q: "What is text repeating used for?", a: "Testing forms and layouts, filling sample data, creating patterns, and playful messages. Please do not use it to spam people or platforms." },
      { q: "Why is there a 10,000 limit?", a: "Extremely large outputs can freeze browsers and clipboards. 10,000 repeats already covers virtually every legitimate need." },
      { q: "Can I repeat multi-line text?", a: "Yes — paste multiple lines and the whole block is repeated as one unit, separated the way you choose." },
    ],
  }),

  // ───────────────────────── CALCULATORS ─────────────────────────
  t({
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "calculators",
    icon: "％",
    shortDesc: "Find percentages, percentage change, increases and decreases.",
    keywords: ["percentage calculator", "percent calculator", "percentage change calculator", "percent increase", "what percent of"],
    intro:
      "Percentages show up everywhere — exam marks, discounts, salary raises, business growth. This Percentage Calculator handles the three questions people actually ask: what is X% of Y, X is what percent of Y, and the percentage increase or decrease between two numbers, with instant answers as you type.",
    howTo: [
      "Pick the type of percentage problem you have.",
      "Enter the two numbers.",
      "Read the answer instantly — no button needed.",
      "Switch modes to solve a different kind of problem.",
    ],
    features: [
      "Three modes: percent of, what percent, and percent change",
      "Instant results while you type",
      "Handles decimals and negative changes correctly",
      "Great for marks, discounts, growth and statistics",
    ],
    faqs: [
      { q: "How do I calculate a percentage increase?", a: "Subtract the old value from the new value, divide by the old value, then multiply by 100. Going from 80 to 100 is (20 ÷ 80) × 100 = a 25% increase." },
      { q: "What is the difference between percent and percentage points?", a: "If a rate rises from 10% to 12%, that is a rise of 2 percentage points, but a 20% relative increase. News reports often confuse the two." },
      { q: "Can percentages be more than 100%?", a: "Yes. 150% of 200 is 300 — anything above 100% simply means more than the whole reference amount." },
    ],
  }),
  t({
    slug: "age-calculator",
    name: "Age Calculator",
    category: "calculators",
    icon: "🎂",
    shortDesc: "Calculate exact age in years, months and days from a birth date.",
    keywords: ["age calculator", "calculate age from date of birth", "how old am i", "age in days", "birthday countdown"],
    intro:
      "“How old am I exactly?” is trickier than subtracting years, because months and leap years matter. The Age Calculator works out your precise age in years, months and days, your total days lived, and how many days remain until your next birthday — useful for forms, eligibility checks and pure curiosity.",
    howTo: [
      "Select your date of birth.",
      "Optionally change the “age at” date (today by default).",
      "See your exact age in years, months and days.",
      "Check total days lived and days to your next birthday.",
    ],
    features: [
      "Exact age in years, months and days",
      "Total days, weeks and months lived",
      "Countdown to your next birthday",
      "Calculate age at any past or future date",
    ],
    faqs: [
      { q: "How is exact age calculated?", a: "The calculator counts full years first, then full months since your last birthday, then remaining days — the same way age is stated on official documents." },
      { q: "Can I calculate age for a future date?", a: "Yes. Set the “age at” date to any future date to see how old someone will be then — handy for school admission or retirement planning." },
      { q: "Why do some calculators differ by a day?", a: "Differences come from how leap days and month lengths are handled. This calculator uses real calendar dates, so results match official age calculations." },
    ],
  }),
  t({
    slug: "bmi-calculator",
    name: "BMI Calculator",
    category: "calculators",
    icon: "⚖️",
    shortDesc: "Check your Body Mass Index and healthy weight range instantly.",
    keywords: ["bmi calculator", "body mass index calculator", "healthy weight calculator", "bmi chart", "am i overweight"],
    intro:
      "Body Mass Index is a quick screening number that relates your weight to your height. Enter both — in metric or imperial units — and this BMI Calculator shows your BMI, which category it falls into, and the healthy weight range for your height, so you can have an informed conversation about your health.",
    howTo: [
      "Choose metric (kg/cm) or imperial (lb/ft-in) units.",
      "Enter your height and weight.",
      "See your BMI and category instantly.",
      "Compare with the healthy weight range for your height.",
    ],
    features: [
      "Metric and imperial units",
      "WHO categories: underweight, normal, overweight, obese",
      "Healthy weight range for your exact height",
      "Visual scale showing where you fall",
    ],
    faqs: [
      { q: "What is a healthy BMI range?", a: "For most adults, a BMI between 18.5 and 24.9 is considered the healthy range. Below 18.5 is underweight, 25–29.9 overweight, and 30 or above obese." },
      { q: "Is BMI accurate for athletes?", a: "Not always. Muscular people can have a high BMI despite low body fat, because BMI cannot distinguish muscle from fat. It is a screening tool, not a diagnosis." },
      { q: "Does BMI apply to children?", a: "Children and teens use age- and sex-specific BMI percentiles instead of adult categories. Ask a pediatrician for interpretation." },
    ],
  }),
  t({
    slug: "loan-emi-calculator",
    name: "Loan EMI Calculator",
    category: "calculators",
    icon: "🏦",
    shortDesc: "Calculate monthly loan payments (EMI), total interest and payoff.",
    keywords: ["emi calculator", "loan calculator", "monthly payment calculator", "loan interest calculator", "mortgage calculator"],
    intro:
      "Before signing for a car, home or personal loan, know exactly what leaves your account each month. The Loan EMI Calculator takes the amount, interest rate and tenure and shows your fixed monthly payment, the total interest you will pay, and the full cost of the loan — so there are no surprises later.",
    howTo: [
      "Enter the loan amount you plan to borrow.",
      "Enter the annual interest rate (APR).",
      "Set the tenure in years or months.",
      "See monthly EMI, total interest and total repayment.",
    ],
    features: [
      "Standard reducing-balance EMI formula used by banks",
      "Monthly payment, total interest and total cost breakdown",
      "Tenure in years or months",
      "Compare offers by changing rate and tenure",
    ],
    faqs: [
      { q: "What formula does the EMI calculator use?", a: "EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), where P is the principal, r the monthly interest rate, and n the number of monthly payments. This is the standard bank formula." },
      { q: "Does a longer tenure save money?", a: "No — a longer tenure lowers the monthly EMI but increases total interest, often substantially. Shorten the tenure if the higher EMI still fits your budget." },
      { q: "Are fees and insurance included?", a: "No. Processing fees, insurance and taxes are extra. Ask your lender for the APR and total cost of credit to compare loans fairly." },
    ],
  }),
  t({
    slug: "discount-calculator",
    name: "Discount Calculator",
    category: "calculators",
    icon: "🏷️",
    shortDesc: "Find sale prices and how much you save with any discount percent.",
    keywords: ["discount calculator", "sale price calculator", "percent off calculator", "how much do i save", "discount percent"],
    intro:
      "A jacket marked 40% off $120 — what do you actually pay? The Discount Calculator answers instantly: enter the original price and discount percentage to see the sale price and your savings, or work backwards to find what percentage discount a sale price represents. Perfect for shopping and for sellers pricing promotions.",
    howTo: [
      "Enter the original price.",
      "Enter the discount percentage.",
      "See the final price and amount saved instantly.",
      "Use the second mode to find the discount % from two prices.",
    ],
    features: [
      "Sale price and savings in one glance",
      "Reverse mode: find discount % from original and sale price",
      "Handles stacked mental math like extra 10% off",
      "Works with any currency — just numbers",
    ],
    faqs: [
      { q: "How do I calculate 30% off?", a: "Multiply the price by 0.30 to get the saving, then subtract. Or multiply by 0.70 directly for the final price: $80 × 0.70 = $56." },
      { q: "Is 50% off then another 20% off equal to 70% off?", a: "No. Discounts multiply: 0.50 × 0.80 = 0.40, so you pay 40% of the original — a 60% total discount, not 70%." },
      { q: "Does it include sales tax?", a: "No, it calculates the discount only. Add your local tax rate to the final price if tax applies after discounts in your region." },
    ],
  }),
  t({
    slug: "tip-calculator",
    name: "Tip Calculator",
    category: "calculators",
    icon: "🧾",
    shortDesc: "Calculate restaurant tips and split the bill fairly between people.",
    keywords: ["tip calculator", "bill splitter", "how much to tip", "split bill calculator", "gratuity calculator"],
    intro:
      "Dinner is done, the bill arrives, and nobody wants to do mental math. The Tip Calculator takes the bill amount, your chosen tip percentage and the number of people, then shows the tip, the total, and exactly what each person owes — including quick-pick tip buttons for common percentages.",
    howTo: [
      "Enter the bill amount before tip.",
      "Pick a tip percentage or type your own.",
      "Enter how many people are splitting.",
      "See tip, total and per-person amounts instantly.",
    ],
    features: [
      "Quick tip buttons: 10%, 15%, 18%, 20%, 25%",
      "Fair per-person split for groups",
      "Custom tip percentage support",
      "Instant updates as you type",
    ],
    faqs: [
      { q: "How much should I tip at a restaurant?", a: "In the US, 15–20% is standard for table service, more for exceptional service. In many other countries 5–10% or rounding up is normal — local custom varies." },
      { q: "Should I tip on the pre-tax or post-tax amount?", a: "Tipping on the pre-tax subtotal is customary, though many people tip on the total for simplicity. The difference is usually small." },
      { q: "How does splitting work with uneven orders?", a: "This calculator splits evenly, which suits shared meals. For very uneven orders, calculate each person’s items plus their share of tip separately." },
    ],
  }),
  t({
    slug: "compound-interest-calculator",
    name: "Compound Interest Calculator",
    category: "calculators",
    icon: "📈",
    shortDesc: "See how savings and investments grow with compound interest.",
    keywords: ["compound interest calculator", "investment growth calculator", "savings calculator", "compound interest formula"],
    intro:
      "Compound interest is why starting early beats saving more later: your earnings start earning too. Enter a starting amount, monthly contribution, interest rate and time period, and this calculator shows your future balance, how much you contributed, and how much growth did the heavy lifting.",
    howTo: [
      "Enter your starting amount (can be zero).",
      "Add a monthly contribution if you save regularly.",
      "Set the expected annual return and years.",
      "See future value, contributions and interest earned.",
    ],
    features: [
      "Monthly contributions with monthly compounding",
      "Breakdown: your money vs. interest earned",
      "Shows the power of starting early",
      "Useful for retirement, education and savings goals",
    ],
    faqs: [
      { q: "What is compound interest?", a: "Interest calculated on both your original money and previously earned interest. Over long periods this snowball effect grows savings far faster than simple interest." },
      { q: "What return rate should I assume?", a: "Savings accounts might pay 2–5%, while diversified stock investments have historically averaged around 7–10% before inflation — but returns are never guaranteed." },
      { q: "Does it account for taxes and inflation?", a: "No. Results are nominal, before taxes, fees and inflation. For realistic planning, use a return rate reduced by expected inflation (often 2–3%)." },
    ],
  }),

  // ───────────────────────── CONVERTERS ─────────────────────────
  t({
    slug: "unit-converter",
    name: "Unit Converter",
    category: "converters",
    icon: "📐",
    shortDesc: "Convert length, weight and temperature between metric and imperial.",
    keywords: ["unit converter", "length converter", "weight converter", "temperature converter", "metric to imperial", "kg to lbs", "cm to inches"],
    intro:
      "Recipes in ounces, distances in miles, weather in Fahrenheit — unit confusion is everywhere. This Unit Converter switches length, weight and temperature between metric and imperial systems with precise formulas, live as you type, so you always get the right number for cooking, travel, study or work.",
    howTo: [
      "Choose a category: length, weight or temperature.",
      "Enter your value and pick the “from” unit.",
      "Pick the “to” unit and read the converted result.",
      "Use the swap button to reverse the conversion.",
    ],
    features: [
      "Length: mm, cm, m, km, inches, feet, yards, miles",
      "Weight: grams, kg, tonnes, ounces, pounds, stones",
      "Temperature: Celsius, Fahrenheit and Kelvin",
      "Precise formulas with live results and swap button",
    ],
    faqs: [
      { q: "How many centimeters are in an inch?", a: "Exactly 2.54 cm per inch — this is the official definition, so conversions between inches and centimeters are exact." },
      { q: "How do I convert Celsius to Fahrenheit?", a: "Multiply by 9/5 and add 32. For example, 25°C × 1.8 + 32 = 77°F. A rough mental shortcut: double it and add 30." },
      { q: "How many pounds are in a kilogram?", a: "One kilogram is about 2.20462 pounds. For a quick estimate, multiply kilograms by 2.2." },
    ],
  }),

  // ───────────────────────── DEVELOPER TOOLS ─────────────────────────
  t({
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "developer-tools",
    icon: "{ }",
    shortDesc: "Beautify, minify and validate JSON with clear error messages.",
    keywords: ["json formatter", "json validator", "json beautifier", "format json online", "json minify", "json parser"],
    intro:
      "A wall of minified JSON is impossible to debug. Paste it here to pretty-print with proper indentation, minify it back for production, or validate it and get a clear error message pointing at the problem — all locally in your browser, so API keys and private payloads never leave your machine.",
    howTo: [
      "Paste your JSON into the input box.",
      "Click “Format” to beautify or “Minify” to compress.",
      "If invalid, read the error describing what is wrong.",
      "Copy the cleaned JSON with one click.",
    ],
    features: [
      "Format with 2-space indentation, or minify to one line",
      "Validation with human-readable error messages",
      "Shows size before and after minifying",
      "100% private — parsing happens in your browser",
    ],
    faqs: [
      { q: "Why does my JSON fail validation?", a: "Common causes: trailing commas, single quotes instead of double quotes, unquoted keys, or comments — none of which are allowed in strict JSON. The error message usually points near the issue." },
      { q: "Is it safe to paste sensitive JSON here?", a: "Yes. Formatting runs entirely in your browser using JavaScript; nothing is sent to a server. You can even disconnect from the internet and it still works." },
      { q: "What is the difference between formatting and minifying?", a: "Formatting adds indentation and line breaks for humans. Minifying removes all unnecessary whitespace to shrink file size for production APIs and storage." },
    ],
  }),
  t({
    slug: "base64-encoder-decoder",
    name: "Base64 Encoder / Decoder",
    category: "developer-tools",
    icon: "🔤",
    shortDesc: "Encode text to Base64 or decode Base64 back to plain text.",
    keywords: ["base64 encode", "base64 decode", "base64 converter online", "encode text base64"],
    intro:
      "Base64 turns binary data and text into safe ASCII characters for APIs, email attachments, data URLs and config files. This tool encodes plain text to Base64 and decodes Base64 back to readable text, with full Unicode support so emojis and non-English characters survive the round trip.",
    howTo: [
      "Paste your text or Base64 string.",
      "Click “Encode” or “Decode”.",
      "Read the result below, or an error if the input is invalid.",
      "Copy the output with one click.",
    ],
    features: [
      "Full Unicode and emoji support (UTF-8 safe)",
      "Clear errors for invalid Base64 input",
      "Instant conversion with copy button",
      "Private — runs entirely in your browser",
    ],
    faqs: [
      { q: "Is Base64 encryption?", a: "No. Base64 is an encoding, not encryption — anyone can decode it instantly. Never use it to protect passwords or secrets." },
      { q: "Why is Base64 output longer than the input?", a: "Base64 represents every 3 bytes of data with 4 characters, so output is about 33% larger. That is the price of using only safe ASCII characters." },
      { q: "Where is Base64 used?", a: "Email attachments (MIME), embedding images in CSS/HTML as data URLs, API authentication headers, and storing binary data in JSON or XML." },
    ],
  }),
  t({
    slug: "url-encoder-decoder",
    name: "URL Encoder / Decoder",
    category: "developer-tools",
    icon: "🌐",
    shortDesc: "Percent-encode URLs and query strings, or decode them back.",
    keywords: ["url encoder", "url decoder", "percent encoding", "encode url online", "decode url"],
    intro:
      "Spaces, ampersands and non-English characters break URLs unless they are percent-encoded. This tool encodes text for safe use in links and query strings, and decodes messy encoded URLs back into readable form — essential when debugging redirects, tracking links and API requests.",
    howTo: [
      "Paste the text or URL to convert.",
      "Choose “Encode” for a full URL or component mode for query values.",
      "Or click “Decode” to make an encoded URL readable.",
      "Copy the result.",
    ],
    features: [
      "Component encoding for query values (encodeURIComponent)",
      "Full-URL encoding that keeps : / ? & intact",
      "Decodes percent-encoded text back to readable form",
      "Error message for malformed encodings",
    ],
    faqs: [
      { q: "What is percent-encoding?", a: "Unsafe characters are replaced by % followed by two hex digits of their UTF-8 bytes. A space becomes %20, and & becomes %26 so it is not mistaken for a parameter separator." },
      { q: "Encode a whole URL or just a part?", a: "Encode only the dynamic parts (search terms, names) with component mode. Encoding a whole URL would also encode its :// and ? characters, breaking the link." },
      { q: "Why does a space sometimes appear as +?", a: "In query strings using application/x-www-form-urlencoded format, spaces are written as +. In path segments, %20 is correct. This decoder handles %20; replace + with space first if needed." },
    ],
  }),
  t({
    slug: "uuid-generator",
    name: "UUID Generator",
    category: "developer-tools",
    icon: "🆔",
    shortDesc: "Generate random version-4 UUIDs, one or many at a time.",
    keywords: ["uuid generator", "guid generator", "random uuid", "uuid v4 generator", "generate uuid online"],
    intro:
      "Databases, APIs and test fixtures constantly need unique identifiers. This UUID Generator creates cryptographically random version-4 UUIDs using your browser’s secure random source — generate one or a batch of up to 100, with uppercase and hyphen options, and copy them straight into your code.",
    howTo: [
      "Choose how many UUIDs you need (1–100).",
      "Toggle uppercase or remove hyphens if required.",
      "Click “Generate”.",
      "Copy one UUID or the whole list.",
    ],
    features: [
      "True random v4 UUIDs via crypto.getRandomValues",
      "Batch generation up to 100 at once",
      "Uppercase and no-hyphen formats",
      "Copy single or all with one click",
    ],
    faqs: [
      { q: "What is a UUID?", a: "A 128-bit identifier written as 32 hex digits in five groups, like 550e8400-e29b-41d4-a716-446655440000. It is designed so independently generated IDs practically never collide." },
      { q: "Can two generated UUIDs ever match?", a: "Theoretically possible but astronomically unlikely — with random v4 UUIDs you would need to generate billions before a collision becomes plausible." },
      { q: "UUID vs GUID — any difference?", a: "They are the same thing. GUID is Microsoft’s name for the same 128-bit identifier format used in Windows and .NET." },
    ],
  }),
  t({
    slug: "password-generator",
    name: "Strong Password Generator",
    category: "developer-tools",
    icon: "🔐",
    shortDesc: "Create strong, random passwords with custom length and characters.",
    keywords: ["password generator", "strong password generator", "random password", "secure password maker"],
    intro:
      "Reused and predictable passwords are the easiest way accounts get hacked. This generator creates strong, truly random passwords using your browser’s cryptographic random source — choose the length, include numbers and symbols, exclude look-alike characters, and check the strength meter before you copy.",
    howTo: [
      "Set the password length (12+ recommended).",
      "Toggle uppercase, numbers and symbols.",
      "Click “Generate” until you like one.",
      "Copy it into your password manager — do not reuse it.",
    ],
    features: [
      "Cryptographically secure randomness (crypto.getRandomValues)",
      "Length from 4 to 64 characters",
      "Optional symbols and exclusion of ambiguous characters (0/O, 1/l)",
      "Strength meter based on entropy",
      "Generated locally — never sent anywhere",
    ],
    faqs: [
      { q: "How long should my password be?", a: "At least 12 characters, ideally 16 or more for important accounts. Length matters more than complexity — a long passphrase beats a short, symbol-heavy password." },
      { q: "Is it safe to generate passwords online?", a: "This generator runs entirely in your browser with no network requests, so passwords never leave your device. Still, store them in a reputable password manager, not a notes file." },
      { q: "Why exclude ambiguous characters?", a: "Characters like 0 and O or 1 and l look identical in many fonts. Excluding them helps when a password must be read aloud or typed manually." },
    ],
  }),
  t({
    slug: "color-converter",
    name: "Color Converter",
    category: "developer-tools",
    icon: "🎨",
    shortDesc: "Convert colors between HEX, RGB and HSL with a visual picker.",
    keywords: ["color converter", "hex to rgb", "rgb to hex", "hex to hsl", "color picker online"],
    intro:
      "Designers hand you a HEX code, CSS wants RGB, and your framework uses HSL. The Color Converter translates any color between HEX, RGB and HSL instantly, with a visual picker and live preview swatch — type a value in any format and the others update, ready to copy into your stylesheet.",
    howTo: [
      "Pick a color with the color picker, or type a HEX value.",
      "See RGB and HSL equivalents update instantly.",
      "Adjust sliders/values to fine-tune the shade.",
      "Copy the format you need for CSS or design tools.",
    ],
    features: [
      "HEX, RGB and HSL conversion in all directions",
      "Visual color picker with large preview",
      "Copy-ready CSS values for each format",
      "Accepts shorthand HEX like #f80",
    ],
    faqs: [
      { q: "What is the difference between HEX, RGB and HSL?", a: "They describe the same color differently: HEX is a compact code (#4f46e5), RGB mixes red/green/blue light, and HSL describes hue, saturation and lightness — often easier for creating shades." },
      { q: "Which format should I use in CSS?", a: "All are supported. HEX is compact, RGB/RGBA suits transparency, and HSL makes generating lighter/darker variants intuitive by changing one number." },
      { q: "Can I convert named colors like “tomato”?", a: "Type the name into the picker’s text field in supported browsers, or look up its HEX (#ff6347 for tomato) and convert from there." },
    ],
  }),

  // ───────────────────────── IMAGE TOOLS ─────────────────────────
  t({
    slug: "image-compressor",
    name: "Image Compressor",
    category: "image-tools",
    icon: "🗜️",
    shortDesc: "Reduce JPG, PNG and WebP file size without visible quality loss.",
    keywords: ["image compressor", "compress image online", "reduce image size kb", "jpg compressor", "png compressor", "compress photo"],
    intro:
      "Large photos slow down websites, bounce off email limits and eat upload quotas. This Image Compressor shrinks JPG, PNG and WebP files right in your browser using canvas re-encoding — drag the quality slider, compare before/after sizes, and download a much lighter image. Your photos are never uploaded anywhere.",
    howTo: [
      "Choose or drop an image (JPG, PNG or WebP).",
      "Move the quality slider — 70–85% is a good balance.",
      "Compare original vs. compressed size and preview.",
      "Download the compressed image.",
    ],
    features: [
      "Quality slider with live size comparison",
      "Before/after preview and percentage saved",
      "Output as JPEG or WebP for maximum savings",
      "100% private: processing happens on your device",
    ],
    faqs: [
      { q: "How much smaller will my image get?", a: "Photos often shrink 50–80% at quality 75 with no visible difference. Already-optimized images shrink less. The tool shows exact before/after sizes before you download." },
      { q: "Are my images uploaded to a server?", a: "No. Compression uses your browser’s canvas API locally. Your images never leave your device, which makes it safe for personal photos and documents." },
      { q: "JPEG or WebP output — which is smaller?", a: "WebP is typically 25–35% smaller than JPEG at the same quality and is supported by all modern browsers. Choose JPEG for maximum compatibility with older software." },
    ],
  }),
  t({
    slug: "image-resizer",
    name: "Image Resizer",
    category: "image-tools",
    icon: "↔️",
    shortDesc: "Resize images to exact pixel dimensions for web, social or print.",
    keywords: ["image resizer", "resize image online", "change image dimensions", "resize photo pixels", "image size changer"],
    intro:
      "Profile pictures, thumbnails and website banners all demand exact pixel sizes. The Image Resizer lets you set width and height precisely — with aspect-ratio locking to avoid stretched photos — preview the result, and download in JPG, PNG or WebP, all privately in your browser.",
    howTo: [
      "Choose or drop your image.",
      "Enter the target width and/or height in pixels.",
      "Keep “lock aspect ratio” on to prevent distortion.",
      "Download the resized image in your chosen format.",
    ],
    features: [
      "Exact pixel dimensions with aspect-ratio lock",
      "Quick presets: 50%, 25% and common social sizes",
      "Download as JPG, PNG or WebP",
      "Private, on-device processing — no uploads",
    ],
    faqs: [
      { q: "Will resizing reduce quality?", a: "Shrinking an image keeps it sharp. Enlarging beyond the original size will look soft or pixelated, because new detail cannot be invented — this tool warns you when upscaling." },
      { q: "What size should website images be?", a: "Match the display size: a banner shown at 1200px wide should be about 1200px (or 2400px for retina screens). Oversized images are the top cause of slow pages." },
      { q: "Can I resize a PNG with transparency?", a: "Yes. Download as PNG or WebP to preserve transparency; JPEG does not support it and will fill transparent areas with white." },
    ],
  }),

  // ───────────────────────── GENERATORS ─────────────────────────
  t({
    slug: "qr-code-generator",
    name: "QR Code Generator",
    category: "generators",
    icon: "▦",
    shortDesc: "Create free QR codes for links, text, Wi-Fi and contact details.",
    keywords: ["qr code generator", "create qr code free", "qr maker", "url to qr code", "wifi qr code"],
    intro:
      "QR codes connect the physical world to your links — menus, posters, business cards, packaging and Wi-Fi sharing. Type any URL or text, choose a size, and download a crisp PNG QR code that scans instantly with any phone camera. Free, no watermark, no expiry — the code is yours forever.",
    howTo: [
      "Enter a URL, text, phone number or Wi-Fi details.",
      "Choose the download size in pixels.",
      "Preview the QR code as it generates.",
      "Download the PNG and print or share it anywhere.",
    ],
    features: [
      "Works for URLs, text, email, phone and Wi-Fi strings",
      "Download sizes from 256px to 1024px PNG",
      "No watermark, no sign-up, codes never expire",
      "Generated locally in your browser",
    ],
    faqs: [
      { q: "Do these QR codes expire?", a: "No. The data is encoded directly into the pattern (a “static” QR code), so it works forever and never depends on a third-party redirect service." },
      { q: "How do I make a Wi-Fi QR code?", a: "Enter text in this format: WIFI:T:WPA;S:YourNetworkName;P:YourPassword;; — phones will offer to join the network when scanned." },
      { q: "What size should I print?", a: "For posters scanned from a distance, print at least 3×3 cm and download the 1024px version. Always test-scan a printed proof before mass printing." },
    ],
  }),
  t({
    slug: "random-number-generator",
    name: "Random Number Generator",
    category: "generators",
    icon: "🎲",
    shortDesc: "Pick random numbers in any range for draws, games and decisions.",
    keywords: ["random number generator", "rng", "random picker", "number generator 1-100", "random draw"],
    intro:
      "Picking a winner, rolling for a game, or choosing a random sample needs numbers nobody can predict or dispute. This Random Number Generator uses your browser’s cryptographic random source to produce fair numbers in any range — one at a time or a full set, with or without duplicates.",
    howTo: [
      "Set the minimum and maximum values.",
      "Choose how many numbers to generate.",
      "Toggle “unique numbers” for draws without repeats.",
      "Click “Generate” and copy the results.",
    ],
    features: [
      "Cryptographically secure randomness — truly unpredictable",
      "Any range, including negative numbers",
      "Generate up to 1,000 numbers at once",
      "Unique mode for raffles and lottery-style picks",
    ],
    faqs: [
      { q: "Are the numbers really random?", a: "Yes. They come from crypto.getRandomValues, the same secure source used for passwords and encryption keys — not the predictable Math.random()." },
      { q: "Can I use it for a giveaway draw?", a: "Yes. Number your entries, set the range, and generate one number (or unique numbers for multiple prizes). Screen-record the draw for transparency." },
      { q: "What if my range is smaller than the count in unique mode?", a: "Unique numbers cannot exceed the range size — for example, you cannot pick 10 unique numbers from 1–5. The tool will ask you to widen the range." },
    ],
  }),
];

// All tools: core set above + expansion sets (tools-data-a through h).
// Every entry gets its own SEO page automatically.
export const tools = [
  ...coreTools,
  ...extraToolsA,
  ...extraToolsB,
  ...extraToolsC,
  ...extraToolsD,
  ...extraToolsE,
  ...extraToolsF,
  ...extraToolsG,
  ...extraToolsH,
  ...extraToolsI,
  ...extraToolsJ,
  ...extraToolsK,
  ...extraToolsL,
  ...extraToolsM,
  ...extraToolsN,
  ...extraToolsO,
  ...extraToolsV7,
  ...extraToolsV8,
  ...extraToolsV10,
].map((tool) => ({ widget: tool.slug, ...tool }));

// ───────────────────────── HELPERS ─────────────────────────

export const getTool = (slug) => tools.find((tool) => tool.slug === slug);

export const toolsByCategory = (categorySlug) =>
  tools.filter((tool) => tool.category === categorySlug);

// Related tools: same category first, then fill from other categories.
export const relatedTools = (tool, count = 6) => {
  const same = tools.filter((x) => x.category === tool.category && x.slug !== tool.slug);
  const rest = tools.filter((x) => x.category !== tool.category);
  return [...same, ...rest].slice(0, count);
};

// Popular tools shown in the footer / homepage highlights.
export const popularSlugs = [
  "word-counter",
  "text-summarizer",
  "password-generator",
  "qr-code-generator",
  "image-compressor",
  "percentage-calculator",
  "bmi-calculator",
  "zakat-calculator",
  "json-formatter",
  "grammar-checker",
  "age-calculator",
  "hashtag-generator",
  "mp4-to-mp3-converter",
  "webm-to-mp4-converter",
  "merge-pdf",
  "image-to-text-ocr",
  "currency-converter",
  "resume-builder",
];
