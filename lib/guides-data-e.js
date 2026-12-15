// Guide content for the final gap tools: who each tool is for, a worked
// example, pro tips and common mistakes. Rendered on each tool's guide page.
export const guidesE = {
  "image-to-text-ocr": {
    audience: "Students digitising printed notes, office workers copying details from screenshots, and anyone who needs editable text from a notice, receipt or scanned page without retyping it.",
    example: {
      title: "Copying a printed class notice into a message",
      input: "A straight, well-lit photo of a printed notice reading “Computer Science practical moved to Lab 2 on Friday at 10:00 AM”, with English selected.",
      output: "Editable text with the same wording, ready to paste into a class group message instead of sending a blurry photo everyone has to zoom into.",
      note: "The first run downloads the Tesseract engine and language data, so it is slower; after that, recognition happens locally and the image itself is never uploaded.",
    },
    tips: [
      "Crop tightly to the text block and straighten the photo first — borders, desk edges and tilted lines are a common cause of garbled words.",
      "Match the OCR language to the document: choosing Urdu or Arabic for Nastaliq/Arabic script, rather than English, changes the result completely.",
      "Proofread numbers, dates and names character by character; OCR can read a clean paragraph perfectly yet turn “10:00” into “1O:OO” or swap 5 and S.",
    ],
    mistakes: [
      "Expecting reliable results from handwriting, decorative fonts, low light or a photo taken at an angle — accuracy falls sharply outside clean printed text.",
      "Submitting OCR output in an assignment or official form without checking it, especially punctuation and decimal points that change meaning.",
      "Assuming a scanned PDF page can be dropped in directly; export or screenshot the page as an image first, one page at a time.",
    ],
  },
  "text-to-speech": {
    audience: "Students revising by listening, readers who prefer audio, language learners checking pronunciation, and anyone proofreading writing by ear.",
    example: {
      title: "Proofreading an essay paragraph aloud",
      input: "A 180-word essay paragraph pasted in, an English voice chosen, rate set slightly below normal at about 0.9.",
      output: "The paragraph is read aloud in the device voice, making a repeated word and an over-long sentence obvious in a way silent reading had missed.",
      note: "Playback uses voices already installed on the device or browser, so quality and available languages vary; there is no MP3 download because browsers do not expose the synthesiser for recording.",
    },
    tips: [
      "Slow the rate for study material and proofreading, then speed it up for familiar articles you only need to skim by ear.",
      "Try several voices before judging quality — the default may be robotic while another installed voice on the same device sounds natural.",
      "Paste a few paragraphs at a time for long articles; some browsers cut off very long utterances part-way through.",
    ],
    mistakes: [
      "Expecting the same voice on every phone and computer; the list comes from the operating system and browser, not from the website.",
      "Feeding in tables, code or lists of abbreviations and expecting sensible reading order or pronunciation.",
      "Treating pronunciation as authoritative for names and technical terms, which device voices frequently mispronounce.",
    ],
  },
  "speech-to-text": {
    audience: "Writers drafting hands-free, students taking spoken notes, and anyone who talks faster than they type on a phone keyboard.",
    example: {
      title: "Dictating a first draft of meeting notes",
      input: "English selected, microphone allowed, then speaking: “Action items. Ali will send the invoice by Thursday. Sara will confirm the venue.”",
      output: "Interim words appear while speaking and settle into a transcript that can be copied into a document, with punctuation and capitalisation checked afterwards.",
      note: "Chrome and Edge support the Web Speech API best; Firefox and Safari may have limited or no recognition, and Chrome may send audio to Google's servers for transcription, so never dictate passwords or secrets.",
    },
    tips: [
      "Use a quiet room, keep the microphone close, and speak in complete phrases at a natural pace rather than word by word.",
      "Select the exact language you will speak — English recognition of Urdu speech (or the reverse) produces confident nonsense.",
      "Dictate the rough draft first, then edit; stopping to fix every punctuation mark destroys the speed advantage.",
    ],
    mistakes: [
      "Blaming the tool when the browser simply lacks speech recognition support; the tool reports this, but switching to Chrome or Edge is the real fix.",
      "Dictating in a noisy café or with the laptop microphone across the desk, then trusting names and numbers in the transcript.",
      "Assuming the transcript is private in every browser, when some implementations process speech in the cloud.",
    ],
  },
  "heic-to-jpg-converter": {
    audience: "iPhone owners sharing photos with Windows users, uploading to websites that reject HEIC, or sending pictures to older devices.",
    example: {
      title: "Making an iPhone photo uploadable to a job portal",
      input: "A 3.2 MB IMG_4821.HEIC portrait photo, JPG output selected at quality 90.",
      output: "A standard JPG of roughly similar dimensions that the portal, Windows apps and older phones open without complaint.",
      note: "Conversion runs in the browser, so personal photos are not uploaded; a full-resolution HEIC still takes a few seconds to decode, and very large files can fail on low-memory phones.",
    },
    tips: [
      "Choose JPG for sharing and uploads; reserve PNG for images you will edit further, accepting a much larger file.",
      "Keep quality around 85–92 for photos people will zoom into, and lower it only when a file-size limit forces you to.",
      "Keep the original HEIC as your archive copy — it is smaller and may retain depth or Live Photo data the JPG does not.",
    ],
    mistakes: [
      "Deleting the iPhone original after converting, then discovering the JPG is a smaller, recompressed copy.",
      "Choosing PNG for a whole holiday album and ending up with files several times larger that mailboxes reject.",
      "Expecting a Live Photo's motion or portrait depth edits to survive into a flat JPG; only the still image converts.",
    ],
  },
  "exif-viewer-remover": {
    audience: "Anyone posting photos publicly, selling items online, or sending pictures to strangers who should not receive camera details or a home location.",
    example: {
      title: "Checking a marketplace photo before posting it",
      input: "A JPEG taken at home, dropped into the viewer before listing a used phone for sale.",
      output: "Tags showing the camera make and model, date and time, and a warning that GPS/location data may be present; the cleaned download keeps the picture but strips the metadata block.",
      note: "The cleaned copy is re-encoded locally, so a JPG is recompressed slightly at high quality, while PNG output is lossless but larger.",
    },
    tips: [
      "Check photos taken at home, a child's school or a workplace before sharing them outside trusted circles.",
      "Remember that many social networks strip EXIF on upload, but email, messaging as a document, and direct file sharing often preserve it.",
      "Keep an untouched original in your own archive if you rely on date or location tags to organise your photo library.",
    ],
    mistakes: [
      "Assuming the displayed tag list is every byte of metadata; maker-specific data may not be listed, which is why the cleaned re-encoded copy is the safe one to share.",
      "Expecting PNG or WebP tags to be displayed the same way as JPEG EXIF; those files can be cleaned, but their tags are not shown.",
      "Stripping metadata from a photo you later need as evidence of when or where it was taken.",
    ],
  },
  "image-splitter": {
    audience: "Instagram creators making profile grids and carousels, teachers creating puzzle pieces, and anyone printing one large image across several sheets.",
    example: {
      title: "Turning a poster into a nine-post Instagram grid",
      input: "A square poster image split into 3 rows and 3 columns, with the preview grid checked over the artwork.",
      output: "Nine numbered PNG tiles in reading order that reassemble into the full poster on the profile grid.",
      note: "Instagram displays newest posts first, so profile-grid tiles must be uploaded in reverse order, last piece first.",
    },
    tips: [
      "Start from the highest-resolution image you have; each tile only gets a fraction of the original pixels.",
      "Check the preview for cuts through faces, eyes or text, and nudge the source crop before splitting if a cut lands badly.",
      "Use 1×3 or 3×1 for swipeable carousels and 3×3 for the classic profile grid.",
    ],
    mistakes: [
      "Uploading grid pieces in reading order and ending up with a scrambled profile picture.",
      "Splitting a small image into 10×10 and expecting crisp tiles; the pixels simply are not there.",
      "Forgetting that dimensions which do not divide evenly make the last row or column slightly larger, which matters for print tiling.",
    ],
  },
  "sign-pdf": {
    audience: "Freelancers signing agreements, students submitting forms, and anyone who needs a handwritten signature on a PDF without printing and scanning.",
    example: {
      title: "Signing a freelance agreement from a laptop",
      input: "A signature drawn with the mouse, the agreement PDF selected, page 4 chosen, bottom-right position and a moderate width.",
      output: "A downloaded copy of the agreement with the signature stamped at the foot of the final page, while the original file stays unchanged.",
      note: "This stamps an image of your signature, which suits everyday documents; it is not a cryptographic certificate signature, so check requirements for regulated legal or banking paperwork.",
    },
    tips: [
      "Draw slowly with a finger on a touchscreen or trackpad, and clear and retry until it resembles your pen signature.",
      "Preview the chosen page, position and width before downloading so the signature does not cover text or a date field.",
      "Sign a copy and keep the unsigned original, in case the recipient asks for a correction or a different page signed.",
    ],
    mistakes: [
      "Assuming a stamped signature image satisfies every court, bank or government requirement for digital signatures.",
      "Signing a password-protected PDF without first removing the password using a tool you are entitled to use.",
      "Making the signature huge and semi-covering the terms, which looks unprofessional and can obscure what you agreed to.",
    ],
  },
  "add-page-numbers-to-pdf": {
    audience: "Students submitting theses and assignments, authors preparing e-books, and office staff circulating reports people will reference by page.",
    example: {
      title: "Numbering a 42-page project report",
      input: "The report PDF, bottom-centre position, “3 of 12” style format adapted to the document, starting number 1, and the cover page skipped.",
      output: "A copy where the first content page is numbered cleanly and every following page shows its place in the total, making “see page 27” unambiguous in review comments.",
      note: "Numbers are stamped on top of each page in the browser, so scanned PDFs work too; extremely large files may still strain browser memory.",
    },
    tips: [
      "Skip the cover page and start numbering at the first content page for a professional finish.",
      "Use a custom starting number when your PDF is one chapter of a larger printed document.",
      "Keep numbers in a margin area, away from footnotes and scanned page edges that may be cropped when printed.",
    ],
    mistakes: [
      "Numbering a PDF that already has printed page numbers, creating two conflicting sequences on every page.",
      "Choosing top-centre numbers that collide with running headers or chapter titles.",
      "Forgetting that the stamped total counts every page in the file, including appendices a reader may not expect.",
    ],
  },
  "watermark-pdf": {
    audience: "Businesses sharing draft proposals, teachers distributing sample papers, and anyone sending a document that should visibly say CONFIDENTIAL or DRAFT.",
    example: {
      title: "Marking a quotation as a draft",
      input: "A 6-page quotation PDF, watermark text “DRAFT”, diagonal angle, grey colour and opacity around 20%.",
      output: "Every page carries a large diagonal DRAFT mark that remains visible in screenshots and printouts while the prices underneath stay readable.",
      note: "A watermark discourages casual reuse but is not encryption; a determined recipient with PDF tools could remove it, so pair it with sensible sharing controls.",
    },
    tips: [
      "Keep opacity near 15–30% and test one page at reading size before sending the whole document.",
      "Use specific wording such as “SAMPLE — NOT FOR CONSTRUCTION” when a generic DRAFT might be ignored.",
      "Watermark the copy you send out, never your only master file.",
    ],
    mistakes: [
      "Setting opacity so high the document becomes unreadable, or so low the mark vanishes when printed.",
      "Treating a watermark as security for truly sensitive data instead of controlling who receives the file at all.",
      "Watermarking only the first page in another editor and assuming recipients will not forward the clean remaining pages.",
    ],
  },
  "unlock-pdf": {
    audience: "Owners of PDFs that block printing, copying or editing even though they legitimately possess and may modify the document.",
    example: {
      title: "Restoring printing on your own statement PDF",
      input: "A bank statement PDF that opens normally but refuses to print or copy text, dropped into the unlocker.",
      output: "An unrestricted copy with the same pages and layout that prints and allows text selection.",
      note: "It removes owner restrictions from PDFs that already open; it cannot crack an unknown open-password, and strong encryption or corrupted files may fail to re-save.",
    },
    tips: [
      "Only unlock documents you own or have permission to modify, and keep the original restricted file as received.",
      "Open the unlocked copy and check page count, fonts and tables before deleting or archiving anything.",
      "If unlocking fails, open the PDF with the correct password in a desktop reader and print it to a new PDF instead.",
    ],
    mistakes: [
      "Expecting it to guess or break a password you do not know; that is not what owner-restriction removal does.",
      "Removing protection from copyrighted or employer documents you have no right to alter.",
      "Assuming every encrypted PDF will re-save cleanly, including files with unusual security handlers.",
    ],
  },
  "whois-lookup": {
    audience: "Buyers checking a domain before purchase, site owners verifying expiry dates, and cautious shoppers investigating an unfamiliar store.",
    example: {
      title: "Investigating a too-good-to-be-true shop",
      input: "The shop's domain name entered without “https://” or any page path.",
      output: "Registrar, creation and expiry dates, status codes and name servers from the public RDAP system — in this case a domain created only days earlier, a strong reason for caution.",
      note: "Privacy laws mean the individual owner's name and email are usually redacted; the query itself is sent to the public rdap.org service.",
    },
    tips: [
      "Look at creation date together with expiry date: a brand-new domain claiming a ten-year history deserves questions.",
      "Check status codes such as clientTransferProhibited before planning a transfer, so you know what must be unlocked first.",
      "Compare name servers with the hosting or CDN the site claims to use when verifying ownership claims.",
    ],
    mistakes: [
      "Pasting a full URL with paths and parameters instead of just the domain, which can produce no result.",
      "Expecting personal registrant contact details that registries no longer publish for most domains.",
      "Treating a country-code domain with no RDAP record as unregistered; its registry may simply not publish RDAP data.",
    ],
  },
  "domain-age-checker": {
    audience: "SEO auditors, affiliate marketers, domain buyers, and shoppers deciding whether a website's history matches its story.",
    example: {
      title: "Comparing two supplier websites",
      input: "A supplier domain that claims “serving customers since 2012”, entered for an age check.",
      output: "A registration date from last year, an exact age in years, months and days, and the days remaining before expiry — contradicting the claim unless the business rebranded or moved domains.",
      note: "Data comes live from RDAP via rdap.org, and some country-code domains publish no RDAP record at all.",
    },
    tips: [
      "Use age as one trust signal alongside reviews, contact details and payment methods, never as the only test.",
      "Check the expiry countdown on domains you own so a renewal is not missed during a busy month.",
      "When buying an aged domain, investigate its past content and backlinks; age alone does not make it valuable or clean.",
    ],
    mistakes: [
      "Claiming Google directly ranks older domains higher; age correlates with links and history, but is not itself a confirmed ranking factor.",
      "Condemning a legitimate business whose domain is new because of a rebrand, merger or expired-and-re-registered name.",
      "Entering a subdomain or full page URL and reading a confusing result instead of checking the registrable domain.",
    ],
  },
  "dns-lookup": {
    audience: "Site owners verifying hosting and email setup, marketers adding verification records, and anyone debugging why a domain does not resolve.",
    example: {
      title: "Checking whether email records are live",
      input: "A business domain with the MX record type selected after setting up a new mail provider.",
      output: "The mail exchanger hostnames with their priority values and TTLs, confirming where incoming email is directed.",
      note: "Answers come from Google Public DNS over HTTPS, so the queried domain is sent to Google; avoid looking up sensitive internal hostnames.",
    },
    tips: [
      "Lower a record's TTL a day before a planned migration so the change propagates quickly when you make it.",
      "Check TXT records when a verification service says it cannot find your code, and compare the string character by character.",
      "Look up both A and AAAA records if a site loads for some visitors but not others; a stale IPv6 record is a common culprit.",
    ],
    mistakes: [
      "Declaring a DNS change broken minutes after editing it, while resolvers still cache the old answer until its TTL expires.",
      "Checking the root domain when the record was added on a subdomain such as mail or www.",
      "Confusing MX priority numbers, where the lowest number is tried first, not last.",
    ],
  },
  "my-ip-address": {
    audience: "People troubleshooting connections, allow-listing an address for work systems, verifying a VPN is active, or answering a support agent's questions.",
    example: {
      title: "Confirming a VPN changed your public address",
      input: "Opening the tool before connecting the VPN, noting the public IPv4 address, then reloading after connecting.",
      output: "A different public IP in the VPN server's location, plus browser, language, timezone and screen details that websites can also see.",
      note: "The address is fetched via the ipify service and displayed locally; a missing IPv6 result usually means the network provides IPv4 only.",
    },
    tips: [
      "Check your IP with the VPN both off and on; an unchanged address means the VPN is not routing your traffic.",
      "Give support the public address shown here, not the 192.168.x.x address your router assigns at home.",
      "Remember the timezone and language rows can reveal your approximate region even when a VPN hides your IP.",
    ],
    mistakes: [
      "Sharing your public IP publicly without thinking; it can reveal your approximate location and ISP and invite probing.",
      "Expecting a static address on a home connection, where the ISP may reassign it after a router restart.",
      "Assuming an IP address identifies a person; it identifies a connection, often shared by a whole household or office.",
    ],
  },
  "sitemap-generator": {
    audience: "Small business owners, bloggers and developers launching sites that need a sitemap.xml without installing a plugin or writing XML by hand.",
    example: {
      title: "Creating a sitemap for a 14-page company site",
      input: "Fourteen page URLs pasted one per line, weekly change frequency and priority 0.8 chosen as defaults.",
      output: "A validated sitemap.xml with each URL in proper XML structure, ready to upload to the site root and submit in Google Search Console.",
      note: "One sitemap file may hold up to 50,000 URLs and must stay under 50 MB uncompressed; larger sites need multiple sitemaps and an index.",
    },
    tips: [
      "Include only canonical, indexable pages you actually want in search results — not login, cart or thank-you pages.",
      "Fix any invalid lines the tool flags before generating, usually missing https:// or stray spaces.",
      "Update and resubmit the sitemap after adding an important section, rather than treating it as a one-time launch task.",
    ],
    mistakes: [
      "Listing URLs that redirect or return 404, which wastes crawl attention and signals poor maintenance.",
      "Setting every priority to 1.0; priority is relative within your own site and Google largely ignores it anyway.",
      "Uploading the file somewhere other than the domain root and then submitting a URL that does not resolve.",
    ],
  },
  "schema-markup-generator": {
    audience: "Bloggers, local businesses and site owners who want FAQ dropdowns, article details or business information understood by Google without hand-writing JSON-LD.",
    example: {
      title: "Adding FAQ schema to a services page",
      input: "FAQ type selected, with three real questions and answers copied from the visible page, such as opening hours and whether home delivery is offered.",
      output: "A JSON-LD script block naming the FAQPage type and each question with its accepted answer, ready to paste into the page.",
      note: "Schema makes a page eligible for rich results; Google still decides whether to show them, and the marked-up content must be visible on the page.",
    },
    tips: [
      "Copy questions and answers exactly as visitors see them, including prices and hours, and update both together.",
      "Test the published page with Google's Rich Results Test before assuming the markup is valid.",
      "Use LocalBusiness schema with a consistent name, address and phone format across your site and listings.",
    ],
    mistakes: [
      "Marking up reviews, FAQs or offers that do not appear on the page, which can earn a structured-data manual action.",
      "Expecting guaranteed rich results or ranking boosts from schema alone.",
      "Pasting the snippet into a visible text block so visitors see raw code instead of adding it to the page HTML.",
    ],
  },
  "open-graph-preview": {
    audience: "Marketers, bloggers and shop owners who share links on Facebook and X and want the preview card to earn the click.",
    example: {
      title: "Polishing a product launch post",
      input: "A launch page title, a one-sentence description, the page URL, and a 1200×630 image URL showing the product.",
      output: "Side-by-side Facebook and X card previews plus the complete Open Graph and Twitter Card meta tags to paste into the page head.",
      note: "Facebook caches previews, so after changing tags use the Sharing Debugger to force a rescrape before judging the result.",
    },
    tips: [
      "Design the share image at 1200×630 and keep faces, logos and text away from the edges that some apps crop.",
      "Write the description for a scrolling human, not a search engine: one clear benefit in a single sentence.",
      "Preview with the exact production URL, because relative image paths and staging domains break cards in the wild.",
    ],
    mistakes: [
      "Using a tiny logo or a portrait photo as the share image, producing a blurry or awkwardly cropped card.",
      "Changing the tags and immediately reposting the old cached preview, then concluding the fix failed.",
      "Forgetting Twitter Card tags and losing control of card size and creator attribution on X.",
    ],
  },
  "word-unscrambler": {
    audience: "Scrabble and Words With Friends players, crossword and anagram-puzzle solvers, and students building vocabulary from letter sets.",
    example: {
      title: "Finding the best play from a difficult rack",
      input: "The letters “AELPRST” entered with no length filter.",
      output: "Words grouped by length, longest first — including seven-letter options such as “plaster” and “psalter” — followed by shorter fallbacks like “staple” and “later”.",
      note: "The built-in dictionary works offline and covers common words and forms, but it is not the full official tournament Scrabble list, so rare words may be missing.",
    },
    tips: [
      "Scan the longest group first for bingo-style plays, then check whether a shorter word lands on a premium square for more points.",
      "For a blank tile, try entering the most promising letter in its place and re-run with a different letter if needed.",
      "Use the length filter when a crossword slot needs exactly five letters, instead of scrolling every possibility.",
    ],
    mistakes: [
      "Using an unscrambler in a rated or competitive game whose rules forbid outside help.",
      "Assuming every suggested word is legal in your specific game's dictionary.",
      "Typing the letters already on the board as well as your rack, producing words you cannot actually play.",
    ],
  },
  "synonym-finder": {
    audience: "Essay writers avoiding repetition, copywriters hunting for a sharper verb, and English learners expanding their vocabulary.",
    example: {
      title: "Replacing an overused adjective in a blog post",
      input: "The word “important” entered after noticing it five times in one article.",
      output: "Synonyms and related terms such as “significant”, “essential”, “vital” and “crucial”, each clickable to explore its own alternatives.",
      note: "Results come live from the free Datamuse API, so the search word is sent to api.datamuse.com; suggestions are ranked by meaning similarity and are not all exact synonyms.",
    },
    tips: [
      "Check the replacement in the full sentence for tone — “vital” and “noteworthy” do different jobs even when both replace “important”.",
      "Click through a promising synonym to find a second-level option that fits your register better.",
      "Search the base form of a word (“run”, not “running”) for the widest set of matches.",
    ],
    mistakes: [
      "Swapping in the fanciest synonym everywhere, producing writing that sounds like a thesaurus rather than a person.",
      "Ignoring connotation: “cheap” and “affordable” describe the same price with opposite impressions.",
      "Expecting results for brand names, slang or highly technical terms that Datamuse does not cover.",
    ],
  },
  "dictionary": {
    audience: "Students, writers and English learners who need a meaning, pronunciation, example sentence or synonym without opening a heavy reference site.",
    example: {
      title: "Checking a word before using it in an essay",
      input: "The word “reluctant” entered in the lookup box.",
      output: "Definitions grouped by part of speech, phonetic spelling, an example sentence showing “reluctant to speak”, synonyms such as “unwilling”, and audio pronunciation when available.",
      note: "Entries come from the free Dictionary API at dictionaryapi.dev, blending British and American usage; the looked-up word is sent to that service.",
    },
    tips: [
      "Read the example sentence, not just the definition, to see which preposition the word takes.",
      "Tap a synonym to compare its definition before substituting it in formal writing.",
      "Use the audio button and repeat the word aloud when preparing for a presentation or viva.",
    ],
    mistakes: [
      "Searching an inflected or misspelled form and concluding the word does not exist; try the singular or base form.",
      "Assuming slang, brand names and very new coinages will have entries.",
      "Copying a definition into coursework without attribution or understanding, instead of paraphrasing it in your own words.",
    ],
  },
  "language-translator": {
    audience: "Travellers, students, families messaging across languages, and anyone moving short text between English, Urdu, Arabic, Hindi and other supported languages.",
    example: {
      title: "Translating a message for a relative",
      input: "English to Urdu selected, with the sentence “Please send the documents before Friday so we can submit the application on time.”",
      output: "An Urdu translation ready to copy into a message, with a quality indicator for the match.",
      note: "Translation uses the free MyMemory API with a daily anonymous character limit, and your text is sent to that service — never paste passwords or confidential documents.",
    },
    tips: [
      "Translate short, clear sentences; splitting a long paragraph into simple statements improves accuracy in every language pair.",
      "Translate the result back into the original language as a rough check that the meaning survived.",
      "Keep names, addresses and reference numbers out of the translated text and add them afterwards so they are not altered.",
    ],
    mistakes: [
      "Using machine translation unchecked for legal, medical or official documents where one wrong word matters.",
      "Expecting idioms, poetry and jokes to carry their meaning across literally.",
      "Pasting more than the character limit or retrying repeatedly after the free daily quota is exhausted.",
    ],
  },
  "leave-application-generator": {
    audience: "School and college students, teachers and office employees in Pakistan who need a correctly formatted leave application quickly.",
    example: {
      title: "Writing a two-day sick leave application for school",
      input: "School format selected, student name and class entered, reason “suffering from fever”, and leave dates covering two school days.",
      output: "A respectful application addressed to the principal with subject line, reason, exact dates, automatic day count and a closing with name, class and roll number, ready to copy or print.",
      note: "Many schools still expect a handwritten application; generate the wording here, then copy it neatly by hand if your institution requires that.",
    },
    tips: [
      "Be honest and brief with the reason, and attach a medical certificate for longer sick leave if the school or office asks.",
      "Submit the application before the leave starts whenever the absence is planned, such as a family wedding.",
      "Re-read names, class, designation and dates in the generated text before signing — the structure is correct, but your details must be too.",
    ],
    mistakes: [
      "Leaving placeholder details unchanged, or forgetting to sign the printed or handwritten copy.",
      "Writing a vague reason with no dates, forcing the reader to guess how long you will be away.",
      "Using the school format for an office application, or addressing it to the wrong authority.",
    ],
  },
  "sip-calculator": {
    audience: "First-time investors and salaried savers who want to see what a fixed monthly investment could grow into over 10, 15 or 20 years.",
    example: {
      title: "Projecting a monthly investment over 15 years",
      input: "Monthly investment Rs 25,000, expected annual return 12%, period 15 years, no annual step-up.",
      output: "Total invested Rs 4,500,000 growing to roughly Rs 12.5 million, meaning estimated gains of about Rs 8 million from compounding.",
      note: "This is an educational projection at a constant assumed return, not financial advice or a promise; real market returns vary year to year and can be negative.",
    },
    tips: [
      "Add a 10% annual step-up and compare — raising the contribution with your salary often matters more than chasing a higher return assumption.",
      "Run a conservative 8–10% scenario as well, and plan around that figure rather than the most optimistic one.",
      "Extend the period by five years to see how much of the final amount compounding contributes in the later years.",
    ],
    mistakes: [
      "Treating the maturity value as guaranteed, or ignoring inflation, fund fees and taxes that reduce real purchasing power.",
      "Entering an unrealistic return such as 25% a year because a single good year made it look normal.",
      "Stopping contributions during a market fall, which removes exactly the cheap units a SIP is designed to buy.",
    ],
  },
  "gst-calculator": {
    audience: "Shopkeepers and freelancers preparing invoices, buyers checking tax-inclusive bills, and accountants who need GST added or extracted quickly.",
    example: {
      title: "Adding sales tax to a services invoice",
      input: "Base amount Rs 8,500, rate 18%, “add GST” mode selected.",
      output: "Tax of Rs 1,530 and an invoice total of Rs 10,030, with the base, tax and total shown separately for the invoice lines.",
      note: "Pakistan's standard sales tax rate has generally been 18% for most goods and services, but sector and provincial rates differ — confirm the current rate with FBR or a tax adviser before invoicing.",
    },
    tips: [
      "Use “remove GST” mode on a tax-inclusive bill: Rs 1,180 at 18% splits into a Rs 1,000 base and Rs 180 tax.",
      "For Indian intra-state invoices, use the CGST/SGST split so each half is shown correctly; inter-state sales use IGST at the full rate.",
      "Round the tax line the way your invoicing rules require and keep the base, rate and tax visible on the document.",
    ],
    mistakes: [
      "Calculating tax as a percentage of the inclusive total when removing GST, instead of dividing by 1 plus the rate.",
      "Applying a remembered rate after it has changed, or using one province's rate for a service taxed in another.",
      "Adding GST on top of a price that was already quoted tax-inclusive, charging the customer twice.",
    ],
  },
  "gratuity-calculator": {
    audience: "Employees in Pakistan approaching retirement, resignation or end of contract who want an estimate of their end-of-service gratuity.",
    example: {
      title: "Estimating gratuity after nine years of service",
      input: "Last drawn monthly salary Rs 120,000, service of 9 completed years and 4 additional months.",
      output: "An estimate around Rs 1,080,000 for the nine completed years at 30 days' wages per year, rising to about Rs 1,120,000 if the extra months are pro-rated.",
      note: "Eligibility, minimum service, provident-fund arrangements and provincial labour rules change the real figure, so treat this as an estimate and confirm with HR or a labour adviser — it is not a legal entitlement calculation.",
    },
    tips: [
      "Use your last drawn salary as your employer defines it, and ask whether allowances count toward the gratuity wage.",
      "Ask HR whether you are in an approved gratuity fund or a provident fund, because the two are usually alternatives, not additions.",
      "Keep appointment letters, salary slips and service records; disputes usually turn on documented service length.",
    ],
    mistakes: [
      "Assuming every employer and every contract type qualifies, regardless of establishment coverage or minimum service.",
      "Using your average or starting salary instead of the last drawn salary the formula is based on.",
      "Forgetting that tax treatment of gratuity depends on the fund type and amount under current FBR rules.",
    ],
  },
  "fitrana-calculator": {
    audience: "Heads of household working out Sadqa-e-Fitr for themselves and their dependants before Eid-ul-Fitr.",
    example: {
      title: "Totalling Fitrana for a family of six",
      input: "Six people entered, with an illustrative per-person rate of Rs 350 typed into the editable rate field.",
      output: "A family total of Rs 2,100 to distribute to eligible recipients before the Eid prayer.",
      note: "Rs 350 here is only an example: the actual per-person amount is based on a fixed quantity of wheat, barley, dates or raisins at current prices, is announced each Ramadan, and varies by city — always enter the rate you follow.",
    },
    tips: [
      "Count everyone you are responsible for, including children and dependants, not only earning adults.",
      "Pay early enough in Ramadan that recipients can use it before Eid, rather than at the last moment.",
      "If you follow a higher commodity basis such as dates or raisins, enter that per-person rate instead of the wheat rate.",
    ],
    mistakes: [
      "Using last year's rate without checking this year's announced figure for your area.",
      "Forgetting a newborn or a dependant parent in the headcount.",
      "Assuming the calculator's example rate is an official amount, or that cash payment is accepted under every scholarly view — follow the guidance you trust.",
    ],
  },
  "macro-calculator": {
    audience: "People losing fat, maintaining weight or building muscle who want daily protein, carbohydrate and fat targets instead of calories alone.",
    example: {
      title: "Setting macros for steady fat loss",
      input: "Male, 30 years, 80 kg, 175 cm, moderately active, fat-loss goal, with a 35% protein, 35% carbohydrate and 30% fat split.",
      output: "An estimated target near 2,210 calories a day, split into roughly 193 g protein, 193 g carbohydrate and 74 g fat.",
      note: "Calories are estimated with the Mifflin-St Jeor equation and an activity multiplier, so they are a starting point, not a measurement; this is general fitness information, not medical advice.",
    },
    tips: [
      "Track your weight trend for two to three weeks, then adjust calories by 100–200 a day if it is not moving toward your goal.",
      "Choose a higher-protein split in a deficit to protect muscle and stay full, and pick the split you can actually sustain.",
      "Weigh food for the first couple of weeks; eyeballing portions is where most macro plans quietly fail.",
    ],
    mistakes: [
      "Selecting “very active” for a desk job with two weekly workouts, inflating calories enough to erase the deficit.",
      "Chasing exact gram targets daily instead of judging the weekly average.",
      "Applying adult targets during pregnancy, underweight recovery or a medical condition without professional guidance.",
    ],
  },
  "protein-intake-calculator": {
    audience: "Gym-goers, athletes, older adults protecting muscle, and anyone unsure whether their diet contains enough protein.",
    example: {
      title: "Finding a muscle-gain target at 75 kg",
      input: "Body weight 75 kg with the muscle-gain goal selected.",
      output: "A target around 135 g of protein a day at 1.8 g per kilogram, within a research-based range of roughly 120–165 g, or about 34 g across each of four meals.",
      note: "Targets are estimates from sports-nutrition ranges; people with kidney disease should follow their doctor's protein guidance instead.",
    },
    tips: [
      "Spread protein across three or four meals, anchoring each plate with eggs, chicken, fish, yogurt, lentils or soy.",
      "If you carry significant body fat, aim using goal or lean body weight so the target stays realistic.",
      "Check a normal day's food against the target before buying supplements; many people are closer than they think.",
    ],
    mistakes: [
      "Counting only the shake and ignoring protein from meals, or the reverse — the total is what matters.",
      "Assuming more is always better well beyond the top of the range, displacing other nutrients and budget.",
      "Using pounds in a kilogram field, which roughly doubles the target on paper.",
    ],
  },
  "shoe-size-converter": {
    audience: "Online shoppers ordering imported brands, gift buyers, and anyone translating between US, UK, EU and Pakistani shoe numbering.",
    example: {
      title: "Converting a European size before ordering online",
      input: "Men's sizing selected with EU 44 entered.",
      output: "Approximately UK 9.5–10 and US 10–10.5, corresponding to a foot length of about 28 cm — with the centimetre figure being the number to trust against the brand's own chart.",
      note: "Pakistani sizes generally follow UK numbering, but brands use different lasts and vanity sizing, so every conversion is approximate.",
    },
    tips: [
      "Measure both feet in the evening, heel to longest toe, add about 0.5 cm, and match the centimetre column.",
      "Check the specific brand's size chart when the converted size falls between two options, especially for running shoes.",
      "For gifts, convert from a size the person already wears comfortably in a similar style of shoe.",
    ],
    mistakes: [
      "Assuming a US women's size equals the same number in men's sizing.",
      "Ordering a narrow fashion shoe in your trainer size without allowing for width differences.",
      "Treating the conversion as exact across brands, then blaming the chart when one label runs small.",
    ],
  },
  "cooking-converter": {
    audience: "Home bakers following foreign recipes, cooks scaling dishes, and anyone translating between cups, grams, spoons and millilitres mid-recipe.",
    example: {
      title: "Weighing flour for a cake recipe in cups",
      input: "Ingredient set to flour, amount 1.5 cups, target unit grams.",
      output: "About 180 g of flour, using roughly 120 g per cup — far less than the roughly 300 g that 1.5 cups of granulated sugar would weigh.",
      note: "Conversions use standard ingredient densities; how you scoop flour can shift a cup by 10–20%, which is why weighing is preferred for baking.",
    },
    tips: [
      "Select the exact ingredient before converting cups to grams; density is the whole point of the tool.",
      "Spoon flour into the cup and level it rather than scooping from the bag, which packs in extra weight.",
      "Remember a metric tablespoon is 15 ml and a teaspoon 5 ml, while an Australian tablespoon is 20 ml.",
    ],
    mistakes: [
      "Using one universal “cup equals 240 g” rule for flour, sugar, butter and rice alike.",
      "Confusing fluid ounces of volume with ounces of weight in American recipes.",
      "Scaling a recipe by converting each ingredient in a different unit system and rounding every step.",
    ],
  },
  "time-zone-converter": {
    audience: "Remote workers scheduling calls, families coordinating across countries, and viewers working out when a match or webinar starts locally.",
    example: {
      title: "Scheduling an evening call from Karachi",
      input: "16 December at 8:00 PM in Asia/Karachi, converted first to Europe/London and then to America/New_York.",
      output: "3:00 PM the same day in London and 10:00 AM the same day in New York, a 5-hour and 10-hour difference respectively in December.",
      note: "The converter uses the browser's IANA timezone database, so daylight saving is handled for the exact date; Pakistan stays on UTC+5 year-round while London and New York shift.",
    },
    tips: [
      "Always convert with the actual meeting date, not today's offset, when scheduling weeks ahead across a daylight-saving change.",
      "Share the time with its zone named — “8 PM PKT” — rather than a bare “8 PM” in invitations.",
      "Note the UTC time for recurring meetings spanning several countries, then convert locally for each participant.",
    ],
    mistakes: [
      "Assuming the Karachi–London gap is fixed all year; it changes by an hour when British Summer Time starts and ends.",
      "Forgetting the date can shift: a late-night Karachi time may already be the next morning in East Asia or still the previous evening in the Americas.",
      "Picking a city name that shares a zone name but follows different rules, instead of the participant's actual IANA zone.",
    ],
  },
  "html-minifier": {
    audience: "Web developers and site owners trimming page weight before deployment, especially on hand-written or template-generated HTML.",
    example: {
      title: "Shrinking a hand-written landing page",
      input: "Indented HTML with comments such as a “hero section starts” note, blank lines between blocks, and generous spacing inside tags.",
      output: "The same markup collapsed with comments and excess whitespace removed, with a before/after byte count and percentage saved — typically 10–30% on hand-written pages.",
      note: "Processing is local in the browser, and whitespace-sensitive elements such as pre, textarea and script content are preserved, but the result should still be tested before deployment.",
    },
    tips: [
      "Minify as a deployment step and keep the readable source in your repository for debugging.",
      "Combine minification with gzip or Brotli on the server; the two savings stack.",
      "Spot-check pages with inline scripts, preformatted text and significant spaces between inline elements after minifying.",
    ],
    mistakes: [
      "Editing the minified file directly and losing the readable original.",
      "Expecting HTML minification alone to fix a slow page dominated by huge images and scripts.",
      "Removing comments that carry license notices or conditional instructions other tools rely on.",
    ],
  },
  "xml-formatter": {
    audience: "Developers debugging API responses, sitemaps, RSS feeds and config files that arrive as one unreadable line.",
    example: {
      title: "Reading a one-line product feed",
      input: "A single line of XML containing a catalogue element with nested book, title and price elements and no indentation.",
      output: "The same document pretty-printed with two-space indentation, so each book and its children are visually nested, plus a clear valid-XML result.",
      note: "Parsing happens in the browser, so config files with sensitive values are not uploaded; pretty-printing normalises whitespace-only text between elements.",
    },
    tips: [
      "Format before diffing two XML files, so the comparison shows real data changes rather than layout noise.",
      "When validation fails, look first for an unescaped ampersand, an unquoted attribute or a mismatched closing tag.",
      "Minify only for transfer or storage, and keep a formatted copy for humans.",
    ],
    mistakes: [
      "Pasting HTML with unclosed tags like br or img and expecting XML validation to pass.",
      "Editing element text while formatting and accidentally changing data values, not just indentation.",
      "Ignoring namespaces: identical tag names in different namespaces are different elements, however similar they look.",
    ],
  },
  "color-contrast-checker": {
    audience: "Designers, developers and content creators who need text that stays readable for low-vision users and passes WCAG accessibility checks.",
    example: {
      title: "Fixing grey body text that almost passes",
      input: "Text colour #777777 on a white #FFFFFF background.",
      output: "A contrast ratio of about 4.48:1, just below the WCAG AA requirement of 4.5:1 for normal text; darkening one step to #767676 reaches about 4.54:1 and passes.",
      note: "Large text (18pt and up, or 14pt bold) needs only 3:1 for AA, while AAA raises the bar to 7:1 for normal text.",
    },
    tips: [
      "Test every real pairing — body text, links, buttons, placeholders and text over images — not only the main paragraph style.",
      "If a brand colour fails for body text, reserve it for large headings or backgrounds and use a darker shade for copy.",
      "Use the live preview at small size on a phone in bright light as a reality check beyond the numeric ratio.",
    ],
    mistakes: [
      "Judging contrast by eye on a calibrated monitor in a dark room, where everything looks readable.",
      "Passing the checker with a colour pair, then placing that text over a photo where the background varies.",
      "Relying on colour alone to convey errors or links, which fails users who cannot distinguish the colours.",
    ],
  },
  "gitignore-generator": {
    audience: "Developers starting repositories who do not want node_modules, build folders, editor files or secrets committed to Git.",
    example: {
      title: "Setting up a Next.js project repository",
      input: "Node, Next.js and VS Code templates ticked, plus a custom pattern for local notes.",
      output: "One merged, de-duplicated .gitignore containing rules such as node_modules/, .next/, .env files and editor folders, ready to download into the repository root.",
      note: "Adding a rule does not untrack files already committed; run git rm -r --cached on those paths once, commit, and they will be ignored from then on.",
    },
    tips: [
      "Commit a .env.example with placeholder values so teammates know what to configure, while the real .env stays ignored.",
      "Generate the file before your first commit, when preventing tracked junk is effortless.",
      "Add operating-system rules such as .DS_Store if collaborators work across Mac and Windows.",
    ],
    mistakes: [
      "Naming the file gitignore.txt or placing it in a subfolder, so Git never applies it to the whole project.",
      "Ignoring a file a teammate genuinely needs, such as a shared config template, without providing an example version.",
      "Believing .gitignore protects a secret already pushed to a public repo; rotate that credential immediately.",
    ],
  },
  "readme-generator": {
    audience: "Developers publishing projects on GitHub who want a professional front page without staring at a blank Markdown file.",
    example: {
      title: "Documenting a small open-source utility",
      input: "Project name and one-line description, three features, the tech stack, and install and usage commands.",
      output: "A structured README.md with title, description, feature list, installation and usage sections and a license section, previewed as it will render.",
      note: "The output is plain Markdown you own — generate the structure here, then refine wording and add screenshots or a demo link in your editor.",
    },
    tips: [
      "Lead with what the project does and who it is for in one sentence, before any installation details.",
      "Add a screenshot or short demo near the top; it convinces visitors faster than paragraphs of features.",
      "Only include badges that reflect real, connected services such as a working build status or published version.",
    ],
    mistakes: [
      "Publishing the generated template with placeholder text, dead links or commands you never tested.",
      "Documenting every internal detail while omitting the quick-start a new user actually needs.",
      "Letting the README drift from reality after features, requirements or setup steps change.",
    ],
  },
  "license-generator": {
    audience: "Developers and creators publishing code who need a standard MIT, Apache 2.0 or GPL-3.0 LICENSE file with their name and year inserted.",
    example: {
      title: "Licensing a small JavaScript library",
      input: "MIT selected, copyright holder name and the current year entered.",
      output: "A ready LICENSE file granting use, copying, modification and distribution with the copyright notice preserved, plus a plain-English summary of what that allows.",
      note: "These are standard templates provided for convenience, not legal advice; for commercial or high-stakes projects, verify the full text at opensource.org or gnu.org and consult a lawyer.",
    },
    tips: [
      "Choose MIT for maximum adoption, Apache 2.0 when an explicit patent grant matters, and GPL-3.0 when derivatives must stay open source.",
      "Place the file in the repository root named LICENSE so GitHub detects and displays it automatically.",
      "Check the licenses of dependencies you bundle; your chosen license must be compatible with theirs.",
    ],
    mistakes: [
      "Publishing code with no license and assuming others may use it — by default, copyright reserves those rights.",
      "Changing the license later and assuming it retroactively applies to copies already distributed under the old terms.",
      "Editing the standard license wording yourself, creating a non-standard text nobody can interpret confidently.",
    ],
  },
  "keyboard-tester": {
    audience: "Buyers checking a used or new keyboard, gamers verifying every key, and anyone diagnosing a sticky or dead key.",
    example: {
      title: "Checking a second-hand mechanical keyboard",
      input: "Clicking the page for focus, then pressing each key row by row, including modifiers, arrows and the spacebar.",
      output: "Each pressed key lights up and stays marked as tested with its key value and physical code, revealing one function key that never registers.",
      note: "Windows/Command, Fn and some media keys may be intercepted by the operating system before the browser sees them, which does not prove they are broken.",
    },
    tips: [
      "Work systematically across the board and watch the tested counter, rather than mashing keys at random.",
      "Test key combinations you use in games or shortcuts to check rollover behaviour.",
      "Re-test a suspect key in another app before concluding it is dead, especially for OS-intercepted keys.",
    ],
    mistakes: [
      "Typing a real password into any tester page out of habit, even though presses here are only displayed locally and never sent.",
      "Forgetting the browser window needs focus, then thinking the whole keyboard has failed.",
      "Confusing the character produced with the physical key code when using a non-English layout.",
    ],
  },
  "webcam-test": {
    audience: "Job candidates, students and streamers who want to confirm camera, framing and lighting before an important call.",
    example: {
      title: "Checking your setup before an online interview",
      input: "Clicking Start camera and allowing permission, then sitting in the chair and position you will use for the call.",
      output: "A live preview with the actual resolution, for example 1280×720, showing your face is backlit by a window and sitting too low in the frame.",
      note: "Video is previewed locally and never uploaded or recorded; the camera is released when you click Stop, and snapshots download only if you request one.",
    },
    tips: [
      "Face a window or lamp, raise the camera to eye level, and clean the lens — these improve quality more than settings.",
      "Check what is visible behind you, including documents, screens and other people, before joining.",
      "Test in the same browser and lighting you will use for the real call.",
    ],
    mistakes: [
      "Granting permission, seeing a black screen, and not checking for a closed privacy shutter or another app already using the camera.",
      "Leaving the test running and the camera light on after you finish, instead of clicking Stop.",
      "Judging quality from a tiny preview and missing that the resolution is far below what the camera supports.",
    ],
  },
  "microphone-test": {
    audience: "Anyone joining calls, recording voiceovers or streaming who needs to confirm the microphone works and the level is neither whisper-quiet nor clipping.",
    example: {
      title: "Setting levels before recording a lesson",
      input: "Starting the test, allowing microphone permission, and counting aloud at normal speaking volume from the usual distance.",
      output: "A live meter peaking around -12 dB with a peak readout held on screen, confirming speech sits in the healthy green-to-yellow zone.",
      note: "Audio is analysed locally only to draw the meter — nothing is recorded or uploaded — and the microphone is released immediately on Stop.",
    },
    tips: [
      "Aim for normal speech peaks roughly between -18 and -6 dB, with headroom for laughter or emphasis.",
      "Wear headphones during calls and tests so speaker output does not feed back into the microphone as echo.",
      "Move the microphone closer before raising gain, which also raises room noise.",
    ],
    mistakes: [
      "Testing with a shout, setting levels for that, then speaking normally in the real recording.",
      "Ignoring a constantly red meter; clipped audio cannot be repaired afterwards.",
      "Assuming the correct microphone is selected when a headset, webcam and laptop mic are all connected.",
    ],
  },
  "dead-pixel-test": {
    audience: "Buyers of new monitors, laptops, tablets and phones who want to spot faulty pixels while a return or warranty claim is still easy.",
    example: {
      title: "Inspecting a newly delivered monitor",
      input: "Screen cleaned gently, test started full-screen, then clicking through black, white, red, green, blue and grey while scanning slowly.",
      output: "One bright green dot that stays visible on the black and red screens — a stuck sub-pixel — found on day one rather than after the return window.",
      note: "A dead pixel stays black on every colour, while a stuck pixel is frozen on one colour; return thresholds vary by brand, so check the warranty terms.",
    },
    tips: [
      "Test in a dim room and view each colour for several seconds, scanning in a grid so no corner is skipped.",
      "Clean dust off first, since a speck on the surface mimics a dead pixel perfectly.",
      "Photograph any fault against a solid colour as evidence for the retailer or warranty claim.",
    ],
    mistakes: [
      "Pressing hard on the screen to fix a stuck pixel and damaging the panel; warranty replacement is safer on a new device.",
      "Waiting weeks to test, then discovering the retailer's dead-pixel return period has expired.",
      "Mistaking a stuck pixel that might recover for a dead one, or the reverse, when describing the fault.",
    ],
  },
  "spin-the-wheel": {
    audience: "Teachers picking students, hosts running giveaways and party games, and groups settling small decisions fairly and visibly.",
    example: {
      title: "Drawing three giveaway winners",
      input: "Eight participant names entered one per line, wheel spun on screen, winner removed, then spun twice more.",
      output: "Three different winners chosen one at a time, with the removal step guaranteeing nobody wins twice.",
      note: "The stopping angle uses the browser's random generator, so equal slices have equal chances — and a name entered twice deliberately gets double chance.",
    },
    tips: [
      "Screen-share or record the spin for giveaways so participants can see the draw was fair.",
      "Use remove-winner mode for classroom turns and prize draws, and keep the full list for single decisions.",
      "Keep entries between about 2 and 50 so labels stay readable on the wheel.",
    ],
    mistakes: [
      "Re-spinning because the “wrong” name won, which quietly rigs a supposedly fair draw.",
      "Pasting hundreds of names into the wheel when a list-based picker would be clearer.",
      "Entering the same person under two spellings and giving them an unintended double chance.",
    ],
  },
  "wifi-qr-generator": {
    audience: "Home hosts, cafés, offices and Airbnb owners who want guests online without dictating a long password.",
    example: {
      title: "Making a guest card for the living room",
      input: "Network name “HomeNet-5G”, its WPA2 password, and the security type selected, then the PNG downloaded for printing.",
      output: "A QR code that modern iPhone and Android cameras scan to offer joining the network directly, with no typing.",
      note: "The code is generated in your browser and the password is never sent to a server — but anyone who scans or photographs the printed code can extract that password, so share it only where guests are trusted.",
    },
    tips: [
      "Consider a separate guest network for visitors, so the main password protecting your devices is never printed.",
      "Test the printed code with your own phone before handing it to guests, checking SSID spelling is exact and case-sensitive.",
      "Print it large enough to scan from a normal distance and keep it away from public windows or counters.",
    ],
    mistakes: [
      "Choosing the wrong security type for the router, so phones reject the connection despite a correct password.",
      "Posting a photo of the QR code online, effectively publishing your WiFi password.",
      "Forgetting to regenerate the code after changing the router password, leaving guests with a dead card.",
    ],
  },
  "vcard-qr-generator": {
    audience: "Professionals, shop owners and freelancers putting a scannable contact card on business cards, counters, resumes and email signatures.",
    example: {
      title: "Adding a contact code to a business card",
      input: "Name, mobile number, email, company, job title and website entered in the form.",
      output: "A standard vCard QR code that a phone scans into an “Add to contacts” prompt with every detail already filled in, ready to download as a PNG for print.",
      note: "The code is generated locally from what you type and nothing is stored — but anyone who scans the printed code can read every detail in it, so include only what you are happy to share.",
    },
    tips: [
      "Include the essentials — name, mobile and email — and keep extra fields short so the code stays easy to scan at small print sizes.",
      "Test-scan the printed proof with both an iPhone and an Android phone before ordering a full batch of cards.",
      "Use the international format for your phone number if clients may save it from another country.",
    ],
    mistakes: [
      "Cramming a full postal address and long notes into the code, making it so dense that cameras struggle at business-card size.",
      "Printing a code with an old number or a typo, which then faithfully saves the wrong details into every contact list.",
      "Putting a private personal number on a public counter display instead of a business line.",
    ],
  },
};
