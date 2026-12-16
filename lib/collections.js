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
