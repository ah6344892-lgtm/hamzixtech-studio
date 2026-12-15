// Guide content for the 28 core tools: who each tool is for, a worked
// example, pro tips and common mistakes. Rendered on each tool's guide page.
export const guidesA = {
  "text-summarizer": {
    audience: "Students, researchers and busy professionals who need the main points of a long article, report or set of notes without reading every line.",
    example: {
      title: "Condensing a research article before a class discussion",
      input: "A 2,400-word article about how sleep affects memory, pasted in full with the “medium” length selected.",
      output: "A summary of roughly 350 words keeping the study's key findings — that participants who slept after learning recalled 20–30% more than those who stayed awake — in the author's own sentences and original order.",
      note: "The compression percentage tells you how much was cut, so you can switch to “detailed” if the medium summary dropped a finding you need for the discussion.",
    },
    tips: [
      "Delete headings, reference lists, captions and navigation text before pasting, so the scoring focuses on real sentences instead of boilerplate.",
      "Start with the medium length, then re-run at detailed only if a number, name or conclusion you expected is missing.",
      "Summarize one section at a time for very long documents; a chapter-by-chapter summary preserves structure that a single pass over 20,000 words would flatten.",
    ],
    mistakes: [
      "Pasting only three or four sentences and expecting a meaningful summary — there is almost nothing to compress, so nearly everything comes back.",
      "Feeding in tables, chat logs or dialogue, where meaning lives in layout and turn-taking rather than in complete sentences the scorer can rank.",
      "Quoting the summary in an assignment without checking it against the original; extractive summaries can keep a claim but drop the “however” sentence that qualified it.",
    ],
  },
  "paraphrasing-tool": {
    audience: "Students, bloggers and professionals who have the right idea but need fresher wording for an essay, email or product description.",
    example: {
      title: "Rewriting a repetitive product description",
      input: "“This bag is very strong and it can carry many heavy things easily.” with the standard mode selected.",
      output: "“This bag is extremely durable and it can hold numerous heavy items effortlessly.”",
      note: "Treat the result as a draft: “hold numerous heavy items” is fine, but a human pass might still prefer “carry heavy loads” for a shop page.",
    },
    tips: [
      "Paraphrase one paragraph at a time and read each result aloud; awkward synonym swaps are much easier to hear than to see.",
      "Use formal mode for assignments and cover letters, simple mode when your readers are non-native speakers or younger students.",
      "Protect technical terms, brand names and numbers by checking them after rewriting — a synonym for a precise term can quietly change the meaning.",
    ],
    mistakes: [
      "Assuming reworded text no longer needs a citation; the ideas still belong to the source even when every word has changed.",
      "Running direct quotations, legal clauses or formulas through the tool, where exact wording is the whole point.",
      "Accepting every swap blindly — words like “interest”, “charge” or “current” have multiple meanings, and the wrong synonym can make a sentence nonsense.",
    ],
  },
  "grammar-checker": {
    audience: "Job seekers, students and anyone sending an important email or document who wants a fast proofread for everyday slips.",
    example: {
      title: "Cleaning up a job application email",
      input: "“Dear Sir, i am writing to apply for the the position. Your welcome to contact me any time , i could of attached my CV earlier.”",
      output: "“Dear Sir, I am writing to apply for the position. You're welcome to contact me any time, I could have attached my CV earlier.” plus an issue list naming each fix.",
      note: "The issue-by-issue report is the valuable part: seeing “repeated word” and “could of → could have” teaches you what to watch for next time.",
    },
    tips: [
      "Run this check before your spell checker; fixing spacing and capitalization first makes the remaining spelling flags easier to judge.",
      "Check long documents a few paragraphs at a time so the issue list stays short enough to actually work through.",
      "Pay special attention to flagged word mix-ups like “your/you're” and “their/there” — these are the errors readers notice most in professional writing.",
    ],
    mistakes: [
      "Treating a clean result as proof the writing is perfect; complex tense errors, wrong prepositions and unclear sentences still need a human read.",
      "Pasting code, URLs or lists of names and then “fixing” the false alarms, which can break things that were correct.",
      "Copying the corrected text without reviewing the changes, occasionally accepting a capitalization fix that alters a brand name or acronym.",
    ],
  },
  "essay-generator": {
    audience: "School and college students who know their topic but freeze at the blank page and need a structure to write into.",
    example: {
      title: "Planning an advantages-and-disadvantages essay",
      input: "Topic: “Advantages and disadvantages of online learning”, type: advantages/disadvantages, length: medium.",
      output: "A working title, an opening hook about classrooms moving onto phone screens, a thesis balancing flexibility against isolation, body paragraphs for each side with topic sentences and example prompts, and a conclusion that weighs both sides.",
      note: "The framework tells you what each paragraph must do; your own examples — a recorded lecture you rewatched, a group project that stalled — are what turn it into a real essay.",
    },
    tips: [
      "Make the topic specific and angled: “Should school uniforms be compulsory?” produces a far sharper thesis than “school uniforms”.",
      "Replace every prompt with a concrete example or statistic from your own reading before drafting full sentences; evidence is what earns marks.",
      "Generate frameworks for five likely exam topics and practise filling each in under 30 minutes, so structure becomes automatic under pressure.",
    ],
    mistakes: [
      "Submitting the generated framework itself as the essay; it is scaffolding with starter sentences, not finished work, and teachers can tell.",
      "Choosing a one-word topic and then blaming the outline for being generic — vague input guarantees a vague plan.",
      "Ignoring the required word count when picking a length, ending up with a five-paragraph plan for a 1,500-word assignment that needs developed sub-points.",
    ],
  },
  "word-counter": {
    audience: "Students with word limits, speakers timing a talk, and marketers fitting text into character-limited spaces like meta descriptions and ads.",
    example: {
      title: "Timing a wedding speech",
      input: "A best-man speech draft pasted in full: 650 words across 48 sentences.",
      output: "Reading time about 3 minutes 15 seconds, but speaking time about 5 minutes — the number that matters on the day.",
      note: "At roughly 130 spoken words per minute, trimming 130 words buys back a full minute if the venue gave you a four-minute slot.",
    },
    tips: [
      "For character limits, watch the “with spaces” count — search engines, SMS and ad platforms count spaces, not just letters.",
      "Use speaking time, not reading time, for presentations and videos; people speak far slower than they read silently.",
      "Paste the final version including headings, captions and calls to action, since limits usually apply to everything submitted, not just the body.",
    ],
    mistakes: [
      "Counting only the main text for an assignment whose limit includes the title, abstract or references — always check what your institution includes.",
      "Assuming a 1,000-word script is a five-minute video; at speaking pace it is closer to seven or eight minutes.",
      "Forgetting that hyphenated compounds and numbers may count differently in other tools, so leave a small margin under strict limits.",
    ],
  },
  "case-converter": {
    audience: "Writers fixing headings and Caps Lock accidents, plus programmers converting labels into variable and file names.",
    example: {
      title: "Fixing a heading typed with Caps Lock on",
      input: "“HOW TO RESET YOUR PASSWORD IN FIVE MINUTES” converted with Title Case.",
      output: "“How To Reset Your Password In Five Minutes”, ready to paste back into the document.",
      note: "The same text in camelCase becomes “howToResetYourPasswordInFiveMinutes” if you need it as a JavaScript variable instead.",
    },
    tips: [
      "Use snake_case for database columns and Python variables, kebab-case for URLs and CSS classes, and camelCase for JavaScript — matching the convention of the system you are pasting into.",
      "Sentence case is the safest fix for a whole paragraph typed in capitals, because it only capitalizes sentence starts.",
      "Convert a list of product names to Title Case in one paste instead of retyping each one for a catalogue or menu.",
    ],
    mistakes: [
      "Running Title Case over text with acronyms and brands — “NASA” becomes “Nasa” and “iPhone” becomes “Iphone” unless you fix them afterwards.",
      "Expecting camelCase conversion to preserve meaning when the input contains numbers or symbols, which can produce invalid variable names.",
      "Uppercasing an entire email for emphasis; readers interpret it as shouting, and case changes also break case-sensitive passwords and codes.",
    ],
  },
  "slug-generator": {
    audience: "Bloggers, shop owners and SEO writers who want clean, keyword-rich URLs instead of messy auto-generated ones.",
    example: {
      title: "Turning a blog title into a short URL",
      input: "“10 Best Budget Phones in Pakistan (2026): Expert Picks!” with the word limit set to 6.",
      output: "“10-best-budget-phones-in-pakistan” — lowercase, hyphenated, with the brackets, colon and exclamation mark removed.",
      note: "Dropping “expert picks” and the year keeps the URL short and lets the post stay relevant when you update it next year.",
    },
    tips: [
      "Put the main keyword near the front of the slug, where both readers and search engines weight it most.",
      "Aim for three to six words; long slugs get truncated in search results and are harder to share or type.",
      "Check the slug is not already used by another post before publishing, so your CMS does not silently append “-2”.",
    ],
    mistakes: [
      "Changing the slug of a published, ranking page without setting up a 301 redirect, which breaks every existing link to it.",
      "Stuffing the slug with repeated keywords like “best-cheap-budget-phones-best-deals”, which looks spammy and helps nothing.",
      "Manually adding underscores, capitals or spaces afterwards, undoing the clean format the generator produced.",
    ],
  },
  "lorem-ipsum-generator": {
    audience: "Designers and developers building mockups, templates and prototypes who need realistic-looking placeholder text.",
    example: {
      title: "Filling a landing-page mockup before copy arrives",
      input: "Paragraphs selected, quantity set to 3, classic “Lorem ipsum dolor sit amet” opening enabled.",
      output: "Three paragraphs of Latin-style dummy text with varied sentence lengths that wrap like real body copy in the hero and feature sections.",
      note: "Because the sentences vary in length, you can judge line-height, spacing and column width realistically instead of designing around one repeated line.",
    },
    tips: [
      "Generate about 20% more text than you expect the final copy to be, so the layout survives real content that runs long.",
      "Use exact word counts for buttons, cards and table cells to test where text truncates or overflows.",
      "Vary the amount per card in a grid; identical blocks hide the ragged heights real content will create.",
    ],
    mistakes: [
      "Letting placeholder text reach a live, indexed page, where it looks unprofessional and can be indexed by search engines.",
      "Judging readability or colour contrast using grey dummy text that behaves differently from the final typography.",
      "Designing only for short Latin words and then discovering long real words — German compound nouns are the classic case — break the layout.",
    ],
  },
  "remove-duplicate-lines": {
    audience: "Marketers cleaning email and keyword lists, and anyone merging lists from several sources into one unique set.",
    example: {
      title: "Deduplicating a merged mailing list",
      input: "1,240 email addresses pasted from three spreadsheets, with “ignore case” and “trim whitespace” switched on, so “Ali@Example.com ” and “ali@example.com” count as the same line.",
      output: "1,054 unique addresses in their original order, with a report that 186 duplicate lines were removed.",
      note: "Keeping the first occurrence preserves your original ordering, which matters if the list was ranked by signup date or priority.",
    },
    tips: [
      "Always enable trim-whitespace for data copied from spreadsheets, where trailing spaces make identical entries look different.",
      "Keep a copy of the original list until you have verified the cleaned count makes sense.",
      "For keyword lists, enable ignore-case so “Running Shoes” and “running shoes” do not both survive into your campaign.",
    ],
    mistakes: [
      "Deduplicating case-sensitive data like passwords, access codes or product SKUs with ignore-case on, merging entries that are genuinely different.",
      "Removing duplicates from data where frequency matters — repeated sales rows or survey answers are information, not dirt.",
      "Pasting a comma-separated row and wondering why nothing was removed; the tool compares whole lines, so put one item per line first.",
    ],
  },
  "text-repeater": {
    audience: "Testers filling forms and layouts, teachers making practice material, and anyone building a pattern or repeated message.",
    example: {
      title: "Testing a form's maximum length",
      input: "The word “Test123 ” repeated 100 times with no separator.",
      output: "An 800-character block you can paste into a comment field to confirm it accepts, truncates or rejects input at its stated limit.",
      note: "The live character count means you can dial in an exact length — repeat 63 times for 504 characters — instead of guessing.",
    },
    tips: [
      "Use the new-line separator when generating rows for a spreadsheet or test database, so each repeat lands in its own cell or record.",
      "Repeat a whole multi-line block, such as a sample address, to create realistic bulk test data in one go.",
      "For emoji patterns in posts or designs, repeat with a space separator so the symbols stay evenly spaced and readable.",
    ],
    mistakes: [
      "Using repeated text to spam chats, comments or inboxes; it annoys people and can get accounts restricted.",
      "Pasting a real password or one-time code as the text to repeat, multiplying a secret into clipboards and screenshots.",
      "Choosing no separator for list data, producing one giant line that importing tools treat as a single entry.",
    ],
  },
  "percentage-calculator": {
    audience: "Students checking marks, shopkeepers tracking sales growth, and anyone comparing prices, salaries or statistics.",
    example: {
      title: "Working out sales growth for a monthly report",
      input: "Percentage change mode with an old value of 80 orders and a new value of 100 orders.",
      output: "A 25% increase — the gain of 20 orders measured against the starting 80, not against the new 100.",
      note: "This is the most common percentage trap: 20 is 20% of 100, but growth is always divided by where you started.",
    },
    tips: [
      "Before calculating, say out loud which number is the base — “percent of what?” — and enter that as the reference value.",
      "When a rate moves from 10% to 12%, describe it as up 2 percentage points (a 20% relative rise) to avoid misleading your reader.",
      "Reverse-check big decisions: if 15% of a budget is supposedly 4,500, confirm the full budget really is 30,000.",
    ],
    mistakes: [
      "Dividing by the new value instead of the old one when calculating increase or decrease, which understates growth and overstates falls.",
      "Adding percentages that were calculated on different bases, such as 10% off followed by 10% off equalling 20% off — it is 19%.",
      "Confusing “20% of” with “20% more than”; the first is a fifth of the amount, the second is the full amount plus a fifth.",
    ],
  },
  "age-calculator": {
    audience: "Parents checking school admission eligibility, people filling official forms, and anyone curious about their exact age.",
    example: {
      title: "Checking a child's age on the school cutoff date",
      input: "Date of birth 15 March 2019, with the “age at” date set to 1 September 2026, the school's admission cutoff.",
      output: "Exactly 7 years, 5 months and 17 days old on that date — comfortably above a “must be 6 by September” rule.",
      note: "Using the cutoff date rather than today is the whole trick; eligibility is judged on the school's date, not the day you apply.",
    },
    tips: [
      "Set the “age at” date to the relevant deadline — admission cutoff, exam date, retirement date — instead of accepting today's age.",
      "Double-check day and month order when entering a birth date from documents that use a different format than you are used to.",
      "For leap-day babies, note how your country treats 29 February birthdays in non-leap years before relying on the result for legal forms.",
    ],
    mistakes: [
      "Subtracting birth year from current year and calling that the age, which overstates it by one for anyone whose birthday has not happened yet.",
      "Assuming an age that qualifies in one school, sport or country qualifies everywhere; cutoff rules differ widely.",
      "Entering the date you received a document instead of the actual date of birth when the two differ, as with late-registered births.",
    ],
  },
  "bmi-calculator": {
    audience: "Adults who want a quick screening of whether their weight is in a healthy range for their height.",
    example: {
      title: "Checking where you sit in the healthy range",
      input: "Metric units, height 170 cm, weight 72 kg.",
      output: "A BMI of 24.9 — inside the healthy 18.5–24.9 band, but right at its top edge; the healthy weight range for 170 cm is roughly 53.5–72 kg.",
      note: "Being at the boundary means small changes move the category, so treat the trend over months as more meaningful than today's single number.",
    },
    tips: [
      "Weigh yourself at a consistent time, ideally in the morning, since food and water can shift the result by a kilogram or more.",
      "Pair BMI with waist measurement; fat carried around the abdomen matters more for health than the index alone shows.",
      "Track the number monthly rather than daily — real change is slow, and daily noise just discourages people.",
    ],
    mistakes: [
      "Applying adult BMI categories to children, teenagers or pregnant women, who need age- and stage-specific interpretation.",
      "Treating a high BMI as a diagnosis for muscular athletes, whose extra weight is muscle the formula cannot distinguish from fat.",
      "Entering height as a decimal like 5.7 for 5 feet 7 inches in imperial mode, which silently produces a wrong result.",
    ],
  },
  "loan-emi-calculator": {
    audience: "Anyone about to borrow for a car, home, education or business who wants the true monthly cost before signing.",
    example: {
      title: "Pricing a car loan before visiting the dealer",
      input: "Loan amount $20,000, annual interest rate 8%, tenure 5 years (60 monthly payments).",
      output: "A monthly EMI of about $405.53, total repayment of roughly $24,332, meaning about $4,332 of the cost is interest.",
      note: "Knowing the interest total changes the conversation: a shorter tenure or bigger down payment attacks that $4,332 directly.",
    },
    tips: [
      "Compare loan offers by total interest paid, not by EMI alone — the cheapest monthly payment is often the most expensive loan.",
      "Test a tenure one year shorter; the EMI rise is often modest while the interest saving is surprisingly large.",
      "Ask the lender for the APR including fees, then run that rate here for a fair comparison between banks.",
    ],
    mistakes: [
      "Choosing the longest tenure because the EMI looks comfortable, without noticing total interest can grow by thousands.",
      "Entering a monthly interest rate where the annual rate is expected, producing a wildly wrong payment.",
      "Forgetting processing fees, insurance and taxes that sit on top of the EMI in the actual contract.",
    ],
  },
  "discount-calculator": {
    audience: "Shoppers checking sale prices in the aisle and sellers planning promotions without cutting margins by accident.",
    example: {
      title: "Checking a stacked sale offer",
      input: "A jacket priced at $120 with 40% off, and a further “extra 10% off at checkout” offer.",
      output: "40% off brings it to $72 (saving $48); the extra 10% applies to $72, giving a final price of $64.80 — a 46% total discount, not 50%.",
      note: "Running the calculator twice, once per discount stage, shows exactly how stacked offers multiply rather than add.",
    },
    tips: [
      "For a fast mental check, multiply the price by what remains: 30% off means paying 70%, so $80 × 0.70 = $56.",
      "Use the reverse mode on “was/now” tags to verify the advertised percentage is honest before buying.",
      "Compare final prices including shipping and tax between stores; a bigger discount on a pricier base often loses.",
    ],
    mistakes: [
      "Adding stacked discounts together — 50% off plus 20% off is 60% off in total, never 70%.",
      "Trusting a huge percentage taken off an inflated “original” price the item never really sold at.",
      "Forgetting that tax may be calculated after the discount, so the till total differs slightly from the sale price.",
    ],
  },
  "tip-calculator": {
    audience: "Diners, travellers and groups of friends who want to tip fairly and split a bill without an argument or a napkin calculation.",
    example: {
      title: "Splitting dinner four ways",
      input: "Bill of $86.40, tip set to 18%, split between 4 people.",
      output: "Tip of $15.55, total of $101.95, and $25.49 per person — in practice everyone rounds up to $25.50.",
      note: "Rounding each share up slightly covers the cents cleanly and leaves the server a fraction more, which nobody at the table minds.",
    },
    tips: [
      "Tip on the pre-tax subtotal where that is the local custom, and use the custom percentage field to match it exactly.",
      "Check the bill for an automatic service charge before adding a tip on top of it.",
      "When travelling, look up local tipping norms first — 20% is generous in some countries and expected in others.",
    ],
    mistakes: [
      "Double-tipping because a service charge was already included in the total you entered.",
      "Splitting evenly when one person ordered far more than the rest, which quietly breeds resentment; itemise instead.",
      "Applying your home country's tipping percentage everywhere, overpaying in places where rounding up is the norm.",
    ],
  },
  "compound-interest-calculator": {
    audience: "Savers and new investors who want to see what regular contributions can grow into over years, not months.",
    example: {
      title: "Seeing what $200 a month can become",
      input: "Starting amount $1,000, monthly contribution $200, expected annual return 8%, over 30 years.",
      output: "A future balance of roughly $310,000, of which you contributed $73,000 — compound growth supplied the other roughly $237,000.",
      note: "Run the same numbers for 20 years instead of 30 and the balance drops dramatically; the last decade does the heaviest lifting, which is why starting early matters.",
    },
    tips: [
      "Try increasing the monthly contribution by just $25 in the calculator; over decades that small step often adds five figures.",
      "Use a conservative return rate for planning — around 5–6% after inflation — so the projection is a floor, not a fantasy.",
      "Compare starting now versus in five years at the same contribution to see the real cost of waiting.",
    ],
    mistakes: [
      "Treating the projection as a guarantee; market returns vary year to year and are never the smooth line the calculator draws.",
      "Ignoring taxes, fund fees and inflation, all of which quietly shrink the purchasing power of the final figure.",
      "Entering the return as a decimal (0.08) where a percentage (8) is expected, or the reverse, producing absurd results.",
    ],
  },
  "unit-converter": {
    audience: "Travellers, cooks, students and online shoppers constantly translating between metric and imperial measurements.",
    example: {
      title: "Checking a suitcase against an airline limit",
      input: "Weight conversion from 23 kilograms to pounds, because the airline states its checked-bag limit as 50 lb.",
      output: "23 kg equals about 50.7 lb — slightly over the 50 lb limit, so something needs to move to the hand luggage.",
      note: "Catching a 0.7 lb excess at home is free; discovering it at the check-in desk usually is not.",
    },
    tips: [
      "Use the swap button to sanity-check direction: converting back should return your original number.",
      "For weather, remember temperature does not scale like length — 20°C is 68°F, and doubling Celsius never doubles Fahrenheit.",
      "Round to a sensible precision for the job: millimetres matter for engineering, not for a recipe's cup of flour.",
    ],
    mistakes: [
      "Confusing fluid ounces (volume) with ounces (weight) when following American recipes.",
      "Reading 5.7 feet as 5 feet 7 inches; 0.7 of a foot is about 8.4 inches, not 7.",
      "Mixing up stones and pounds for body weight, or tonnes and US tons for freight, where the gap is large enough to matter.",
    ],
  },
  "json-formatter": {
    audience: "Developers and API users debugging payloads, config files and webhook data that arrive as one unreadable line.",
    example: {
      title: "Making an API response readable",
      input: "A minified response pasted in: {\"user\":{\"id\":4581,\"name\":\"Ali\",\"roles\":[\"admin\",\"editor\"]},\"active\":true}",
      output: "The same data pretty-printed with two-space indentation, so the nested user object and roles array are immediately visible — and a clear “valid JSON” result.",
      note: "If a trailing comma had crept in, the validator would flag it instead, which is usually faster than hunting through the payload by eye.",
    },
    tips: [
      "Format before comparing two payloads in a diff tool; identical data in different layouts looks different until both are pretty-printed.",
      "Minify before embedding JSON in production code or storing it, and note the size saving the tool reports.",
      "Re-validate after any manual edit — one deleted quote while tweaking a value invalidates the whole document.",
    ],
    mistakes: [
      "Pasting a JavaScript object literal with single quotes, unquoted keys or comments and expecting it to validate as JSON; strict JSON allows none of those.",
      "Screenshotting formatted JSON that contains API keys or personal data, even though the formatting itself happened privately in the browser.",
      "Editing numbers with leading zeros or large integers carelessly, which JSON either rejects or silently rounds.",
    ],
  },
  "base64-encoder-decoder": {
    audience: "Developers and support staff who meet Base64 strings in APIs, config files, email headers and data URLs.",
    example: {
      title: "Decoding a mysterious value from a config file",
      input: "The string “T3JkZXIgIzQ1ODEgY29uZmlybWVk” pasted in and decoded.",
      output: "Readable text: “Order #4581 confirmed” — instantly showing the value is a harmless status message, not a key or token.",
      note: "Encoding the same phrase returns the identical Base64 string, which is a quick way to confirm you copied the whole value including any trailing “=” padding.",
    },
    tips: [
      "Check for “=” padding at the end when copying; a truncated string is the most common reason decoding fails or garbles.",
      "Decode the middle segment of a JWT here to inspect its claims during debugging — just remember that reading it does not verify its signature.",
      "Expect encoded output to be about a third longer than the input when estimating storage or payload sizes.",
    ],
    mistakes: [
      "Treating Base64 as encryption and using it to “protect” passwords; anyone can decode it in seconds, as this very tool shows.",
      "Encoding an already-encoded string a second time, then wondering why one decode still shows gibberish.",
      "Pasting URL-safe Base64 (with “-” and “_” instead of “+” and “/”) into a standard decoder without converting the alphabet first.",
    ],
  },
  "url-encoder-decoder": {
    audience: "Marketers building tracking links and developers debugging redirects, search parameters and API requests.",
    example: {
      title: "Making a search term safe for a link",
      input: "The query value “red shoes & bags” encoded in component mode for use after ?q= in a shop URL.",
      output: "“red%20shoes%20%26%20bags”, so the ampersand no longer splits the query into a second, broken parameter.",
      note: "Decoding a suspicious tracking link the same way reveals its real destination parameters before you click or share it.",
    },
    tips: [
      "Encode only the dynamic values — search terms, names, redirect targets — and leave the ://, ? and & structure of the URL untouched.",
      "Decode an unfamiliar encoded link once to inspect where it really points before using it in a campaign.",
      "Keep the encoded form in emails and documents, where spaces and special characters often break clickable links.",
    ],
    mistakes: [
      "Encoding an entire URL in component mode, turning https:// into https%3A%2F%2F and producing a link that goes nowhere.",
      "Double-encoding, so a space becomes %2520 and the receiving site searches for the literal text “%20”.",
      "Using “+” for spaces in a URL path, where it means a literal plus sign; “+” only means space inside query strings.",
    ],
  },
  "uuid-generator": {
    audience: "Developers seeding databases, writing tests and building APIs that need unique identifiers on the spot.",
    example: {
      title: "Seeding fifty test user records",
      input: "Quantity set to 50, hyphens kept, lowercase selected, then Generate.",
      output: "Fifty version-4 UUIDs such as “3f8a2c1e-7b4d-4e9a-a1c2-5d6f7a8b9c0d”, ready to copy as primary keys for the seed data.",
      note: "Generating the batch in one go guarantees no repeats within the set, unlike copying a single UUID and editing digits by hand.",
    },
    tips: [
      "Generate a fresh UUID per record rather than deriving IDs from names or emails, which leak personal data and collide when people share names.",
      "Store UUIDs in a native uuid column type where your database offers one; it indexes far more efficiently than a 36-character text field.",
      "Keep the standard hyphenated lowercase format unless a system explicitly demands otherwise — it is what most parsers expect.",
    ],
    mistakes: [
      "Using a UUID as a password or secret token just because it looks random; IDs get logged and shared in URLs, secrets must not.",
      "Expecting random UUIDs to sort in creation order like auto-increment numbers; v4 values are deliberately unordered.",
      "Truncating a UUID to its first block for a “short ID” without checking collisions, which become likely surprisingly fast.",
    ],
  },
  "password-generator": {
    audience: "Anyone creating or updating accounts who wants a strong, unique password without inventing one themselves.",
    example: {
      title: "Securing a primary email account",
      input: "Length set to 16, with uppercase, numbers and symbols enabled and ambiguous characters excluded.",
      output: "A password in the style of “T7$kQ9!mR2#vX8pL” with a strength meter showing it would take an impractical time to brute-force.",
      note: "Never use a printed example like the one above — generate your own, save it in a password manager, and turn on two-factor authentication as well.",
    },
    tips: [
      "Use at least 16 characters for email, banking and your password manager itself; length beats clever substitutions every time.",
      "Generate a different password for every account, so one site's breach cannot unlock the rest of your life.",
      "Exclude look-alike characters (0/O, 1/l) for passwords you may need to read aloud or type on a TV or console.",
    ],
    mistakes: [
      "Reusing one strong password everywhere, which turns a single leak into total compromise.",
      "Storing generated passwords in a notes app, screenshot or email draft instead of a proper password manager.",
      "Shortening a generated password to fit a site's outdated maximum length without checking whether symbols are even accepted there.",
    ],
  },
  "color-converter": {
    audience: "Web designers and developers translating brand colours between design tools, CSS and frameworks.",
    example: {
      title: "Converting a brand colour for CSS",
      input: "The HEX value #4F46E5 from a brand guideline, pasted into the converter.",
      output: "RGB 79, 70, 229 and HSL 243, 75%, 59%, with a preview swatch confirming it is the indigo you expected.",
      note: "The HSL form is the practical win: raising lightness from 59% to 70% gives a matching hover shade, and dropping it to 45% gives an active state.",
    },
    tips: [
      "Design shade scales in HSL by holding hue and saturation steady and stepping lightness in even increments.",
      "Copy the exact format your codebase already uses — mixing HEX, RGB and HSL for the same colour makes future rebrands painful.",
      "Use the picker to nudge a colour visually, then read off the precise values instead of guessing hex digits.",
    ],
    mistakes: [
      "Assuming the converted colour will print the same; screens use RGB light, printers use CMYK ink, and vivid blues and greens shift noticeably.",
      "Forgetting opacity — HEX, RGB and HSL here describe the solid colour, so add an alpha channel separately for overlays.",
      "Picking text and background colours that look distinct to you but fail contrast for low-vision or colour-blind readers; always check the pairing.",
    ],
  },
  "image-compressor": {
    audience: "Website owners, sellers and anyone emailing photos who needs smaller files without visibly worse images.",
    example: {
      title: "Shrinking a product photo for a shop page",
      input: "A 4.8 MB camera photo of a product, quality slider set to 75, WebP output selected.",
      output: "A 620 KB WebP file — about 87% smaller — that looks identical to the original at normal viewing size.",
      note: "Comparing the before/after preview at 100% zoom on edges and text is how you confirm 75 is safe for this image rather than guessing.",
    },
    tips: [
      "Resize oversized dimensions first, then compress; a 4000px photo displayed at 800px wastes most of its bytes before quality even matters.",
      "Stay in the 70–85 quality range for photos — below that, artefacts appear around faces, edges and gradients.",
      "Choose WebP for websites for the smallest files, and JPEG when the image must open in older software or be emailed.",
    ],
    mistakes: [
      "Compressing an already-compressed image repeatedly, stacking artefacts each time instead of returning to the original.",
      "Saving screenshots, diagrams or images with small text as low-quality JPEG, where letters turn fuzzy; PNG or WebP keeps them crisp.",
      "Compressing a transparent logo to JPEG and discovering the transparent background has become a white box.",
    ],
  },
  "image-resizer": {
    audience: "Sellers, creators and website owners who need images at exact pixel sizes for listings, thumbnails and banners.",
    example: {
      title: "Preparing a marketplace listing photo",
      input: "A 2400 × 2400 px product photo, target width set to 800 px with aspect ratio locked.",
      output: "An 800 × 800 px image that matches the marketplace's recommended size and uploads far faster than the original.",
      note: "With the ratio locked, entering the width filled in the height automatically, so the product is not stretched or squashed.",
    },
    tips: [
      "Resize to the size the image will actually display at — or double it for retina screens — and no larger.",
      "Keep aspect ratio locked unless you deliberately want a crop; unlocking it stretches faces and products visibly.",
      "Download as PNG or WebP when the image has transparency, and JPEG for ordinary photos to keep files small.",
    ],
    mistakes: [
      "Enlarging a small image to meet a size requirement and expecting sharpness; upscaling cannot invent detail that was never captured.",
      "Resizing a wide banner into a square by force instead of cropping it, distorting everything in the frame.",
      "Re-saving the same JPEG through several edits, losing a little quality on every save instead of working from the original.",
    ],
  },
  "qr-code-generator": {
    audience: "Cafés, shops, event organisers and professionals putting scannable links on menus, posters, packaging and cards.",
    example: {
      title: "Putting a menu link on café tables",
      input: "The menu URL https://example.com/menu entered as the content, download size set to 1024 px.",
      output: "A crisp black-and-white QR code PNG that opens the menu when scanned with any phone camera, with no watermark and no expiry.",
      note: "Printing it at about 4 × 4 cm and test-scanning the proof from a seated customer's distance confirms the size works before you print fifty table cards.",
    },
    tips: [
      "Use a short, stable URL you control, so the printed code keeps working even if the destination page is redesigned.",
      "Keep strong contrast and a clear white border around the code; scanners need that quiet zone to find the pattern.",
      "Test with both an iPhone and an Android phone, in the lighting where the code will actually be scanned.",
    ],
    mistakes: [
      "Printing the code too small or on glossy, reflective material, so cameras cannot focus on it in real conditions.",
      "Linking to a huge PDF or a page behind a login, which makes the scan feel broken even though the code worked.",
      "Changing the destination URL after printing; a static code permanently encodes the original address, so plan the link first.",
    ],
  },
  "random-number-generator": {
    audience: "Teachers picking students, organisers running draws and raffles, and players who need a fair, unpredictable number.",
    example: {
      title: "Drawing three raffle winners",
      input: "Minimum 1, maximum 250 (the number of tickets sold), quantity 3, with “unique numbers” switched on.",
      output: "Three different winning ticket numbers, for example 42, 187 and 9, with no chance of the same ticket winning twice.",
      note: "Unique mode is what makes this a proper draw; without it, the same number could legitimately appear twice and cause an argument.",
    },
    tips: [
      "Double-check the range is inclusive and matches your tickets — 1 to 250 for 250 tickets, not 0 to 250.",
      "Generate in front of participants or screen-share the draw; visible randomness prevents disputes about fairness.",
      "Use unique mode for lottery-style picks and team selection, and duplicates-allowed mode for dice-like games where repeats are natural.",
    ],
    mistakes: [
      "Re-rolling until a preferred number appears, which quietly turns a fair draw into a rigged one.",
      "Forgetting unique mode in a raffle and announcing the same winner twice.",
      "Using generated numbers as passwords, PINs or security codes; they are meant to be seen, not kept secret.",
    ],
  },
};
