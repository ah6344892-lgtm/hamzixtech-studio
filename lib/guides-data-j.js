// Guide content for master tools batch E (business + image/design):
// who each tool is for, a worked example, pro tips and common
// mistakes. Rendered on each tool's guide page.
export const guidesJ = {
  "quotation-generator": {
    audience: "Freelancers, agencies, contractors and small suppliers who send price quotes to clients and want a professional document instead of a chat message with numbers.",
    example: {
      title: "Quoting a website project",
      input: "Business 'HamzixTech', client 'Ali Traders', items: website Rs 45,000, logo Rs 8,000, maintenance 3 × Rs 5,000, with 10% discount and no tax.",
      output: "Subtotal Rs 68,000, discount Rs 6,800, grand total Rs 61,200 on a print-ready quotation with number, date and validity.",
      note: "Click Print / Save as PDF and choose 'Save as PDF' to send the client a file; nothing is uploaded, so your rates stay private.",
    },
    tips: [
      "Always add a validity date — material and hosting prices change, and an open-ended quote can be accepted months later at a loss.",
      "Write item descriptions with scope ('5-page website, mobile responsive') so the quote doubles as a mini agreement.",
      "State advance and delivery terms in the notes; most payment disputes start from terms that were never written down.",
    ],
    mistakes: [
      "Sending a quotation with no number or date, making follow-ups and revisions impossible to track.",
      "Quoting a single lump sum with no line items, then arguing about what was included when the client asks for extras.",
      "Forgetting tax or delivery charges and absorbing them yourself after the client accepts the total.",
    ],
  },
  "receipt-generator": {
    audience: "Shops, freelancers, tuition centres, landlords and anyone who receives cash or transfers and needs to acknowledge payment properly.",
    example: {
      title: "Receipt for a project advance",
      input: "Received from 'Ahmed Raza': website advance Rs 22,500 plus domain/hosting Rs 7,500, amount received Rs 30,000 by bank transfer.",
      output: "A receipt totalling Rs 30,000 with balance due Rs 0, receipt number, date, method and signature line, ready to print or save as PDF.",
      note: "If only part is paid, enter the smaller received amount and the receipt clearly shows the remaining balance.",
    },
    tips: [
      "Number receipts sequentially and keep the PDFs in one folder — it becomes your simplest sales record.",
      "Describe exactly what the payment covers, including the month for rent or the invoice number for projects.",
      "Send the PDF the same day on WhatsApp or email; a prompt receipt builds trust and prevents 'I already paid' confusion.",
    ],
    mistakes: [
      "Writing only 'received with thanks' with no items, leaving both sides unsure what was actually paid for.",
      "Not recording the payment method, which makes bank reconciliation painful later.",
      "Issuing a receipt before the transfer actually clears in your account.",
    ],
  },
  "payslip-generator": {
    audience: "Small business owners, HR staff and accountants who pay staff monthly and need a clear salary slip without payroll software.",
    example: {
      title: "Monthly slip for a developer",
      input: "Basic Rs 80,000, house rent Rs 20,000, transport Rs 8,000, overtime Rs 6,000; deductions: tax Rs 4,500 and advance recovery Rs 10,000.",
      output: "Gross pay Rs 114,000, total deductions Rs 14,500, net pay Rs 99,500 on a clean A4 payslip with employee details and signature lines.",
      note: "Salary data never leaves the browser; print or save each slip as PDF for the employee's file.",
    },
    tips: [
      "Keep the same earning/deduction labels every month so employees can compare slips and spot changes easily.",
      "Show advances and loan recoveries as separate deduction lines — transparency prevents most salary disputes.",
      "Save a PDF copy per employee per month; banks and embassies often ask for the last 3–6 payslips.",
    ],
    mistakes: [
      "Paying a round figure with no breakup, then being unable to prove tax or advance deductions later.",
      "Forgetting to update the pay period, so two months' slips look identical.",
      "Printing on plain paper without signature or stamp when the slip will be used for a bank loan or visa.",
    ],
  },
  "budget-planner": {
    audience: "Salaried individuals, students and families who want to plan where monthly income goes before it disappears.",
    example: {
      title: "Planning a Rs 150,000 salary",
      input: "Income Rs 150,000 allocated across rent, groceries, bills, transport, eating out, shopping, savings and debt repayment.",
      output: "Planned total, unallocated remainder, and needs/wants/savings bars compared against the 50/30/20 guideline.",
      note: "The planner works in the page only — copy the summary or screenshot it, and track actual spending in the Expense Tracker.",
    },
    tips: [
      "Budget savings as a fixed category paid on salary day, not whatever is left at month end.",
      "Use last month's real spending as the starting amounts instead of optimistic guesses.",
      "Review the plan after the first month and adjust categories that were consistently over or under.",
    ],
    mistakes: [
      "Planning to the exact rupee with no buffer for irregular costs like repairs, gifts or medical bills.",
      "Classifying wants as needs to make the percentages look better.",
      "Making a budget once and never comparing it with actual expenses.",
    ],
  },
  "expense-tracker": {
    audience: "Anyone who reaches month end wondering where the money went — students, freelancers, households and small shopkeepers.",
    example: {
      title: "Tracking a week of spending",
      input: "Groceries Rs 6,500 (Food), petrol Rs 3,000 (Transport), electricity bill Rs 8,200 (Bills), each with today's date.",
      output: "This-month total Rs 17,700, category bars showing Bills as the largest share, and a deletable list of entries saved in the browser.",
      note: "Data lives only in this browser's localStorage on this device; export a CSV backup so clearing browser data does not erase your history.",
    },
    tips: [
      "Log expenses the same day — small cash purchases are forgotten within 48 hours.",
      "Keep categories few and consistent; ten tidy categories beat thirty vague ones.",
      "Export the CSV monthly and compare category totals with your budget plan.",
    ],
    mistakes: [
      "Only recording big expenses while daily small spending — the real leak — goes untracked.",
      "Assuming the data syncs across phone and laptop; it stays in one browser unless exported.",
      "Tracking for three days, stopping, then concluding tracking 'does not work'.",
    ],
  },
  "net-worth-calculator": {
    audience: "Individuals and families who want one honest number for financial health, beyond monthly income.",
    example: {
      title: "A household balance sheet",
      input: "Assets: cash/bank Rs 450,000, investments Rs 600,000, property Rs 8,500,000, vehicle Rs 2,800,000. Liabilities: home loan Rs 3,200,000, car loan Rs 900,000, card Rs 85,000.",
      output: "Total assets Rs 12,350,000, liabilities Rs 4,185,000, net worth Rs 8,165,000 and a debt-to-asset ratio of about 34%.",
      note: "Use realistic resale values, not purchase prices, and include the loans against property and vehicles.",
    },
    tips: [
      "Recalculate every 3–6 months and keep the dated results — the trend is the real report card.",
      "Also note a liquid net worth excluding home and car to see what you could actually access in an emergency.",
      "Attack high-interest debt first; it improves net worth faster than small investments.",
    ],
    mistakes: [
      "Counting the full property value but forgetting the mortgage against it.",
      "Valuing a car at what was paid years ago instead of today's resale price.",
      "Including expected inheritance or future income, which are not assets you own today.",
    ],
  },
  "credit-card-payoff-calculator": {
    audience: "Credit card holders paying minimums or fixed amounts who want to know their real debt-free date and interest cost.",
    example: {
      title: "Clearing a Rs 250,000 balance",
      input: "Balance Rs 250,000, APR 36%, fixed payment Rs 15,000/month, minimum 5% of balance for comparison.",
      output: "Debt-free in about 23 months with roughly Rs 86,000 interest — versus many more years and far more interest on minimum-only payments.",
      note: "The simulation assumes no new spending, fees or rate changes; using the card while paying it down extends everything.",
    },
    tips: [
      "Try payments slightly above your comfort level — even Rs 2,000 extra monthly can cut months and significant interest.",
      "Set the fixed payment as an auto-debit just after salary day so it never depends on willpower.",
      "If APR is very high, ask the bank about balance-transfer or instalment conversion offers before committing.",
    ],
    mistakes: [
      "Paying only the minimum because the bank 'allows' it, without seeing the multi-year interest cost.",
      "Entering the monthly interest rate as APR — multiply a monthly rate by 12 first.",
      "Continuing to spend on the card, so new purchases quietly replace the balance being repaid.",
    ],
  },
  "price-tag-generator": {
    audience: "Shopkeepers, market stall holders, exhibition sellers and online sellers who need consistent, readable price tags.",
    example: {
      title: "Sale tags for earbuds",
      input: "Product 'Wireless Earbuds', old price Rs 6,500, sale price Rs 4,499, shop name, red theme, 12 tags per sheet.",
      output: "Tags showing a 31% discount badge, struck-through old price, bold sale price and shop name, ready to print and cut.",
      note: "Print on thick card at 100% scale; 'fit to page' shrinks tags unevenly between printers.",
    },
    tips: [
      "Keep the sale price the largest element — customers scan tags from a distance.",
      "Use one colour for sale, another for new arrivals, so staff and customers read the shop faster.",
      "Add the shop name to every tag; tags travel home with products and keep advertising.",
    ],
    mistakes: [
      "Showing a discount badge when the 'old price' was never actually charged — misleading and, in many places, unlawful.",
      "Printing on thin paper that curls and fades within days on a sunny counter.",
      "Cramming specifications onto the tag until the price itself is hard to find.",
    ],
  },
  "employee-id-card-generator": {
    audience: "Small companies, schools, clinics, events and security desks that need staff ID cards without a print shop design fee.",
    example: {
      title: "ID card for a new developer",
      input: "Organisation 'HamzixTech', name, designation 'Web Developer', ID HT-014, blood group B+, validity, phone, teal theme and an uploaded photo.",
      output: "A standard-size (85.6 × 54 mm) card preview ready to print on card stock, cut and laminate.",
      note: "The photo is read locally in the browser for preview and print only — it is never uploaded.",
    },
    tips: [
      "Use a plain-background, front-facing photo; ID photos are for recognition, not style.",
      "Include blood group and an emergency contact — genuinely useful in an accident.",
      "Set a validity date and reissue on expiry so ex-employees' cards stop looking current.",
    ],
    mistakes: [
      "Printing at 'fit to page' so cards come out the wrong size for holders.",
      "Putting sensitive data like CNIC or home address on a card worn in public.",
      "Using a group photo crop where the face is tiny and unrecognisable.",
    ],
  },
  "school-timetable-generator": {
    audience: "Teachers, school admins, tuition centres and students building a weekly class or study schedule.",
    example: {
      title: "Class 8-A weekly grid",
      input: "Title, 7 periods with times from 8:00 to 12:50, subjects filled Monday–Saturday with a highlighted break row.",
      output: "A clean colour-accented timetable table ready to print landscape for the classroom wall or save as PDF.",
      note: "Leave free periods blank — they print as dashes — and label break rows 'Break' so they highlight automatically.",
    },
    tips: [
      "Put demanding subjects (maths, science) in morning periods when attention is highest.",
      "Print one copy for the wall and save the PDF to share in the class group.",
      "For personal study plans, use periods as 45-minute focus blocks with real break rows between them.",
    ],
    mistakes: [
      "Scheduling back-to-back heavy subjects with no break, guaranteeing a tired class by period five.",
      "Forgetting period times, so students know the subject but not when it starts.",
      "Making the timetable once and never updating it after teacher or room changes.",
    ],
  },
  "experience-letter-generator": {
    audience: "Employers and HR staff issuing experience/relieving letters, and employees checking what a proper letter should contain.",
    example: {
      title: "Letter for a departing developer",
      input: "Company letterhead details, employee name and designation, joining 15 Jan 2024, last day 15 Dec 2026, duties/conduct paragraph and signatory title.",
      output: "A formal experience letter stating a duration of 2 years 11 months, with signature and stamp space, ready to print on letterhead.",
      note: "It is a standard template, not legal advice — verify dates and designation against HR records before issuing.",
    },
    tips: [
      "Match the designation and dates exactly to the appointment letter and payroll record.",
      "Keep conduct wording factual and positive; vague praise helps no one and negative surprises harm references.",
      "Print on letterhead, sign, stamp, and keep a scanned copy in the employee file.",
    ],
    mistakes: [
      "Issuing the letter with wrong dates that later contradict the employee's payslips or contract.",
      "Forgetting the company stamp, which many verifiers treat as the authenticity check.",
      "Adding salary details the employee did not ask to disclose to future employers.",
    ],
  },
  "resignation-letter-generator": {
    audience: "Employees resigning from a job who want a polite, professional letter that protects references and relationships.",
    example: {
      title: "Resigning with one month's notice",
      input: "Name, designation, company, manager, letter date and a last working day one month later, formal tone, brief positive reason, handover offer ticked.",
      output: "A courteous resignation letter with the notice period calculated (about 30 days), ready to copy, download or print.",
      note: "Talk to your manager first; the letter is the formal record, not the announcement.",
    },
    tips: [
      "Check your contract for the required notice period before choosing the last working day.",
      "Keep the reason brief and positive — detailed grievances belong in an exit interview, not permanent writing.",
      "Offer a concrete handover; it is remembered kindly when references are requested.",
    ],
    mistakes: [
      "Resigning by letter or email before speaking to the manager, who then hears it second-hand.",
      "Writing an angry letter on a bad day that follows you to the next job.",
      "Leaving the last working day vague ('end of next month') instead of an exact date.",
    ],
  },

  "photo-collage-maker": {
    audience: "Social media users, families, event organisers and sellers combining several photos into one shareable image.",
    example: {
      title: "A 2×2 family collage",
      input: "2×2 layout, four photos added in order, 16px white gap.",
      output: "A 1600×1600 px PNG with each photo centre-cropped neatly into its cell, ready for Instagram or Facebook.",
      note: "Photos are arranged on a canvas in your browser and never uploaded.",
    },
    tips: [
      "Choose photos with the subject near the centre — edges are cropped to fill each cell.",
      "Use a gap colour sampled from the photos (or plain white/black) for a designed look.",
      "For product collages, keep backgrounds consistent so the grid looks like one set.",
    ],
    mistakes: [
      "Mixing very dark and very bright photos so one cell dominates the whole collage.",
      "Adding photos in the wrong order and expecting to drag them later — re-add in the order you want.",
      "Downloading then screenshotting the preview, throwing away the full resolution.",
    ],
  },
  "logo-maker": {
    audience: "New businesses, freelancers, YouTube channels and side projects that need a usable logo today.",
    example: {
      title: "A tech startup mark",
      input: "Brand 'HamzixTech', tagline 'Software · Web · AI', rocket emoji icon, stacked layout, transparent background.",
      output: "A 1024×1024 transparent PNG that drops cleanly onto websites, invoices and social profiles.",
      note: "The checkerboard in the preview only marks transparency; the downloaded PNG has a truly transparent background.",
    },
    tips: [
      "Test the logo at tiny size (favicon, profile picture) — if the name is unreadable, shorten the tagline or enlarge the icon.",
      "Pick one strong colour and reuse it everywhere; consistency is what makes a simple logo look like a brand.",
      "Download both transparent and solid-background versions for light and dark surfaces.",
    ],
    mistakes: [
      "Using another company's trademarked character or icon as your mark.",
      "Choosing thin, pale text that disappears on busy backgrounds.",
      "Stretching the PNG non-proportionally in documents, distorting the logo.",
    ],
  },
  "banner-maker": {
    audience: "Facebook page owners, YouTube creators, X users and businesses needing cover images that fit each platform exactly.",
    example: {
      title: "A Facebook page cover",
      input: "Facebook cover preset, headline 'HamzixTech', subtitle with services and city, teal gradient, white text.",
      output: "A 1640×624 PNG at Facebook's recommended resolution, text centred in the safe area.",
      note: "YouTube crops banners differently per device; centred text stays visible on TV, desktop and mobile.",
    },
    tips: [
      "Keep the headline to a few words — banners are glanced at, not read.",
      "Check contrast: white text needs a dark gradient or a dark overlay on photos.",
      "Regenerate per platform preset instead of stretching one banner to every size.",
    ],
    mistakes: [
      "Placing key text at the edges where profile pictures and crops cover it.",
      "Uploading a small image that the platform stretches into blur.",
      "Cramming phone, email, address and services into the subtitle until nothing stands out.",
    ],
  },
  "flyer-maker": {
    audience: "Shops, schools, clinics, event organisers and service providers promoting an offer, class or event locally.",
    example: {
      title: "A weekend sale flyer",
      input: "Kicker 'GRAND OPENING', headline '50% OFF Everything!', date/place/gift detail lines, phone footer, amber theme.",
      output: "An A4-proportioned 1240×1754 PNG to print for the shop window or share on WhatsApp.",
      note: "One headline, essential details, one contact method — that hierarchy is what makes passers-by stop.",
    },
    tips: [
      "Make the headline readable from three metres; detail lines are for people who already stopped.",
      "Include exactly one call to action: call this number, visit this address, or scan/visit this page.",
      "Print a test copy in black and white — if it still reads clearly, the design is strong.",
    ],
    mistakes: [
      "Listing every product and price until the flyer becomes a dense catalogue nobody reads.",
      "Forgetting the date, venue or contact number — the three details people actually need.",
      "Using low-contrast colour pairs (yellow text on white) that vanish in sunlight.",
    ],
  },
  "image-filters": {
    audience: "Anyone fixing a dull photo or adding a mood before posting — sellers, creators, students and families.",
    example: {
      title: "Reviving a flat product photo",
      input: "A washed-out JPG with the Vivid preset (brightness 105%, contrast 115%, saturation 160%).",
      output: "A punchier full-resolution image to download as PNG or JPG, plus the CSS filter string for web use.",
      note: "Processing happens on a canvas locally; the photo is never uploaded.",
    },
    tips: [
      "Start from a preset, then fine-tune one slider at a time so you know what helped.",
      "A touch of contrast usually helps more than heavy saturation, which quickly looks artificial.",
      "Use slight blur to hide number plates, documents or faces before sharing publicly.",
    ],
    mistakes: [
      "Pushing saturation until skin tones turn orange and product colours lie.",
      "Filtering an already-filtered copy repeatedly, compounding quality loss — always start from the original.",
      "Exporting JPG again and again instead of keeping one high-quality master.",
    ],
  },
  "color-shades-generator": {
    audience: "Web and graphic designers, developers and brand owners building a harmonious palette from one brand colour.",
    example: {
      title: "Expanding a teal brand colour",
      input: "Base colour #0F766E pasted as HEX.",
      output: "Ten tints toward white, ten shades toward black and ten tones toward grey, each click-to-copy, plus CSS variables.",
      note: "Use the base for primary buttons, a darker shade for hover, and light tints for backgrounds and borders.",
    },
    tips: [
      "Check text contrast on every swatch you plan to put words on — light tints need dark text.",
      "Copy the CSS variables straight into your stylesheet so the palette stays consistent across pages.",
      "Limit a design to one hue family plus neutrals; rainbow palettes rarely look professional.",
    ],
    mistakes: [
      "Using mid-tone swatches for both background and text, producing unreadable low contrast.",
      "Eyeballing 'close enough' colours per page instead of reusing exact HEX values.",
      "Choosing a base colour that clashes with the logo or existing brand materials.",
    ],
  },
  "print-size-calculator": {
    audience: "Photographers, print-shop customers, designers and anyone about to print a photo or poster.",
    example: {
      title: "How big can a phone photo print?",
      input: "4000×3000 px image at 300 DPI.",
      output: "A sharp print up to 13.3×10 inches (33.9×25.4 cm) — comfortably larger than A4 — with a table for common sizes.",
      note: "DPI is a label dividing pixels by inches; the pixels themselves decide sharpness, and renaming DPI adds no quality.",
    },
    tips: [
      "Use 300 DPI for close-viewed photo prints, 150–200 DPI for posters seen from a distance.",
      "Work backwards from the target print size to check a camera or stock photo has enough pixels before buying.",
      "Leave cropping headroom: straightening and cropping consume pixels from the edges.",
    ],
    mistakes: [
      "Believing a 72 DPI screen image will print sharply because it 'looks fine on the monitor'.",
      "Upscaling a small image in an editor and expecting real detail to appear.",
      "Forgetting aspect ratio — a 4:3 photo cropped to A4's shape loses part of the frame.",
    ],
  },
  "paper-size-converter": {
    audience: "Designers, students, office staff and print customers moving between ISO (A4) and US (Letter) paper worlds.",
    example: {
      title: "Setting up an A4 print canvas",
      input: "300 DPI selected, searching 'A4'.",
      output: "A4 = 210×297 mm = 8.27×11.69 inches = 2480×3508 px at 300 DPI.",
      note: "Pixel size depends entirely on DPI: the same A4 is 595×842 px at 72 DPI for screen mockups.",
    },
    tips: [
      "Design print documents at 300 DPI from the start; enlarging a 72 DPI canvas later only stretches pixels.",
      "Check whether your audience prints A4 or Letter before finalising margins — Letter is wider and shorter.",
      "Remember each A size halves the previous: A3 folded is A4, A4 folded is A5, same proportions.",
    ],
    mistakes: [
      "Asking for 'A4 in pixels' without a DPI, which has no single answer.",
      "Sending a Letter-sized design to an A4 printer and losing content at the edges.",
      "Confusing A5 (half of A4) with US half-letter, which has different proportions.",
    ],
  },
  "emoji-picker": {
    audience: "Anyone writing chats, captions, bios or posts on a computer without an emoji keyboard handy.",
    example: {
      title: "Finding celebration emojis",
      input: "Searching 'party', then clicking the party face, confetti and balloon.",
      output: "Each emoji copied instantly, and the combo tray holding the sequence to copy together into a caption.",
      note: "Emoji artwork differs per platform (Apple, Google, Samsung) but the character is identical everywhere.",
    },
    tips: [
      "Search by concept ('fire', 'heart', 'rocket') instead of scrolling categories.",
      "Build repeated combos (your signature sign-off) in the tray and copy them in one go.",
      "Two or three emojis per caption read as expressive; ten read as spam.",
    ],
    mistakes: [
      "Assuming an emoji looks identical on every phone — check ambiguous ones before professional posts.",
      "Using emojis in formal documents, CVs or legal text where they undermine credibility.",
      "Copying from a screenshot instead of the character, producing a blurry image that cannot be searched or read aloud.",
    ],
  },
  "symbol-picker": {
    audience: "Writers, designers and social media users who need stars, arrows, hearts, currency or math symbols their keyboard hides.",
    example: {
      title: "Making a decorative divider",
      input: "Picking ✿ from Decorative, ─── from typing, then ✿ again into the combo tray.",
      output: "A copyable divider like ✿ ─── ✿ for a bio, caption or document section break.",
      note: "Symbols are monochrome Unicode text that matches your font, unlike colourful emoji pictographs.",
    },
    tips: [
      "Search by name ('arrow', 'rupee', 'check') rather than memorising Alt codes.",
      "Combine a few symbols into a signature divider and reuse it for consistent branding.",
      "Preview symbols in the destination app — a few decorative glyphs fall back to boxes in old fonts.",
    ],
    mistakes: [
      "Using look-alike symbols (× for x, − for -) in code or spreadsheets where they break formulas.",
      "Over-decorating professional documents until the content looks unserious.",
      "Assuming every symbol renders in every font, especially on older Windows systems.",
    ],
  },
  "ascii-art-generator": {
    audience: "Programmers, terminal users, README authors and chat users who want big block-letter banners from plain text.",
    example: {
      title: "A project banner",
      input: "Text 'HAMZIX', fill character '#', 10 letters per line.",
      output: "Five-row block letters spelling HAMZIX, ready to copy into a code comment or README header.",
      note: "ASCII art only aligns in monospace fonts — code editors, terminals and code blocks, not proportional chat text.",
    },
    tips: [
      "Keep banners short (one or two words) so lines stay within terminal and README widths.",
      "Try the █ block fill for a bolder look in documentation, # for classic code comments.",
      "Reduce letters-per-line for mobile viewing so the art does not wrap and break.",
    ],
    mistakes: [
      "Pasting into a proportional font and concluding the art is broken when columns misalign.",
      "Using unsupported characters (accents, Urdu/Arabic script) that render as placeholder dots.",
      "Making lines so long they wrap in the terminal, destroying the letterforms.",
    ],
  },
};
