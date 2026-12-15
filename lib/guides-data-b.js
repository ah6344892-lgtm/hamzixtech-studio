// Guide content for the tools in lib/tools-data-a.js (extraToolsA).
// Keyed by tool slug: who it is for, a worked example, pro tips and
// common mistakes. Rendered on each tool's guide page.

export const guidesB = {
  "reverse-text": {
    audience: "Puzzle makers, social media creators and anyone hiding a playful message in a post, username or game chat.",
    example: {
      title: "Hiding a spoiler in a group chat",
      input: "The butler did it (character reversal)",
      output: "ti did reltub ehT",
      note: "Friends paste the reversed text back into the tool to reveal the spoiler only when they choose to — reversing twice restores the original exactly.",
    },
    tips: [
      "Use word-order reversal instead of character reversal when you want a sentence that still reads word by word, for example when restructuring a headline.",
      "Reverse a single word to check for palindromes or to invent a pronounceable username like 'nova' becoming 'avon'.",
      "Test right-to-left layout handling in your app by reversing a string with numbers and punctuation mixed in.",
    ],
    mistakes: [
      "Expecting the result to look like a mirror image — reversal changes character order, it does not flip letter shapes.",
      "Reversing a URL or email address and expecting it to still work; the reversed version is just plain text.",
      "Forgetting which mode you used, then failing to decode a message because word reversal and character reversal give different results.",
    ],
  },
  "remove-extra-spaces": {
    audience: "Students, office workers and data-entry staff cleaning text copied from PDFs, emails and web pages.",
    example: {
      title: "Tidying a paragraph copied from a PDF",
      input: "The  quarterly   report  shows\\n\\n\\nstrong  growth in  every region.",
      output: "The quarterly report shows strong growth in every region.",
      note: "Double and triple spaces collapse to one and the blank lines disappear, so the paragraph pastes cleanly into a report.",
    },
    tips: [
      "Clean names and addresses before importing them into a spreadsheet or CRM so 'John  Smith' and 'John Smith' are not treated as two people.",
      "Watch the before-and-after character count — a big drop usually means hidden tabs or non-breaking spaces were lurking in the source.",
      "Run this before a word count or plagiarism check so stray spacing does not distort the numbers.",
    ],
    mistakes: [
      "Turning on line trimming for code, poetry or indented lists, which strips indentation you actually wanted to keep.",
      "Expecting it to fix spelling, grammar or the space before a full stop — it only normalises whitespace.",
      "Cleaning the only copy of a document instead of a duplicate, leaving no original to fall back on.",
    ],
  },
  "find-and-replace": {
    audience: "Writers, marketers and template users who need to rename a product, person or placeholder everywhere at once.",
    example: {
      title: "Renaming a product through a user manual",
      input: "Find: QuickNote  Replace: NoteFlow  (whole-word on, in a 40-page manual)",
      output: "All 63 occurrences updated; the match count confirms none were missed.",
      note: "Whole-word matching stops 'QuickNotes' in an old screenshot caption from being half-renamed — check those separately.",
    },
    tips: [
      "Search for the old term once more after replacing; a zero match count is proof the rename is complete.",
      "Leave the replacement empty to delete a repeated phrase, then run Remove Extra Spaces to close the gaps.",
      "Use case-sensitive mode when replacing variable names or codes so 'ID' does not touch the word 'id' in prose.",
    ],
    mistakes: [
      "Replacing 'cat' without whole-word matching and turning 'category' and 'education' into nonsense.",
      "Forgetting capitalised variants — 'Monday' and 'monday' are different searches unless you run both.",
      "Bulk-replacing in the only copy of a contract or manuscript with no backup to undo a bad swap.",
    ],
  },
  "sort-lines-alphabetically": {
    audience: "Teachers, librarians, shop owners and anyone organising class lists, bibliographies, keywords or inventory names.",
    example: {
      title: "Alphabetising a class register",
      input: "Zara Ahmed\\nBilal Khan\\nAyesha Noor\\nBilal Khan",
      output: "Ayesha Noor, Bilal Khan, Zara Ahmed (with duplicate removal on)",
      note: "The duplicate Bilal Khan line is removed during the sort, leaving a clean register of three names.",
    },
    tips: [
      "Turn on natural sorting for filenames so 'photo2' comes before 'photo10', matching how people file things.",
      "Use case-insensitive sorting when a list mixes 'apple' and 'Banana' so capitals do not all jump to the top.",
      "Sort a keyword list before uploading it to an ad platform — duplicates and near-duplicates become obvious side by side.",
    ],
    mistakes: [
      "Pasting comma-separated items and expecting them to sort — the tool sorts lines, so put one item per line first.",
      "Sorting 'Firstname Surname' lists and wondering why they are not ordered by surname; reformat to 'Surname, Firstname' first.",
      "Leaving blank lines in the list, which pile up at the top and look like missing entries.",
    ],
  },
  "extract-emails": {
    audience: "Anyone pulling contact addresses out of their own email threads, documents, signatures or chat logs.",
    example: {
      title: "Collecting RSVP addresses from an email thread",
      input: "A long thread where replies come from sara.ahmed@example.com, (omar.k@example.org) and sara.ahmed@example.com again.",
      output: "omar.k@example.org and sara.ahmed@example.com — two unique addresses, one per line.",
      note: "Brackets around an address are stripped and the duplicate is removed, so the list pastes straight into a spreadsheet.",
    },
    tips: [
      "Paste an entire exported mailbox or chat log at once — scanning is local, so private correspondence never leaves your device.",
      "Sort the extracted list alphabetically afterwards to spot near-duplicates like a personal and work address for the same person.",
      "Check plus-tagged addresses such as name+news@example.com; they are valid and often reveal which list someone signed up through.",
    ],
    mistakes: [
      "Harvesting addresses to send unsolicited bulk marketing, which can break anti-spam laws like GDPR and CAN-SPAM.",
      "Expecting obfuscated addresses written as 'name [at] domain dot com' to be detected — they are deliberately not machine-readable.",
      "Assuming every extracted address is current; old threads contain people who have long since changed jobs.",
    ],
  },
  "extract-urls": {
    audience: "Researchers, students and marketers gathering links from notes, chat exports, documents or page source code.",
    example: {
      title: "Pulling sources out of research notes",
      input: "Notes mixing prose with https://example.com/report, www.example.org/data and the same report link repeated twice.",
      output: "Two unique URLs, one per line, with trailing punctuation removed.",
      note: "The repeated link appears once, giving a clean source list for a bibliography or link-checking pass.",
    },
    tips: [
      "Paste a page's view-source HTML to collect every href link on it, including ones hidden behind buttons and images.",
      "Extract links from a competitor's sitemap or newsletter to build a quick content inventory.",
      "Run the list through Sort Lines Alphabetically to group links by domain and spot duplicates with different tracking parameters.",
    ],
    mistakes: [
      "Expecting bare domains like example.com with no www. or https:// to be found — they are skipped to avoid false positives.",
      "Trusting a truncated link that originally contained spaces or brackets; check anything that looks cut short.",
      "Forgetting that shortened links hide their destination — expand them before citing or sharing.",
    ],
  },
  "remove-punctuation": {
    audience: "Students, data analysts and writers preparing clean word lists, spelling lists or datasets from raw text.",
    example: {
      title: "Preparing a vocabulary list from a story",
      input: "Don't panic! The well-known guide said, 'Stay calm, and carry on.'",
      output: "Dont panic The wellknown guide said Stay calm and carry on (with apostrophes and hyphens off)",
      note: "With 'keep apostrophes' and 'keep hyphens' switched on instead, Don't and well-known stay readable for a classroom word list.",
    },
    tips: [
      "Strip punctuation before a word-frequency count so 'word,' and 'word' are counted as the same word.",
      "Keep apostrophes for anything humans will read; turn them off only for strict machine-readable datasets.",
      "Clean hashtags and usernames for a search index so '#Sale!' and 'sale' match the same query.",
    ],
    mistakes: [
      "Running it on prices or measurements and turning 3.14 into 314 and 1,000 into 1000 without noticing.",
      "Removing punctuation from the only copy of an essay, destroying sentence structure you still needed.",
      "Assuming it also lowercases text or removes extra spaces — pair it with those tools for a full clean-up.",
    ],
  },
  "morse-code-converter": {
    audience: "Scouts, radio hobbyists, puzzle hunters and teachers introducing codes and signalling.",
    example: {
      title: "Encoding a camp signal",
      input: "HELLO",
      output: ".... . .-.. .-.. ---",
      note: "Letters are separated by single spaces; add a slash between words, as in .... .. / - .... . .-. . for 'hi there', so the decoder knows where words end.",
    },
    tips: [
      "Learn letters by their sound rhythm rather than counting dots — E, T, A and N cover a surprising share of real messages.",
      "Use SOS (... --- ...) as a memory anchor: three short, three long, three short works with a torch, whistle or tapping.",
      "Keep messages short and use common abbreviations; Morse rewards brevity because every character costs time.",
    ],
    mistakes: [
      "Writing letters with no spaces between them, which makes the code ambiguous and often undecodable.",
      "Confusing similar patterns like B (-...) and D (-..) when copying by hand — group letters carefully.",
      "Expecting lowercase, accents or emojis to have Morse equivalents; the code covers letters, numbers and basic punctuation only.",
    ],
  },
  "text-to-binary": {
    audience: "Computer science students, teachers and anyone making coding puzzles, posters or geeky gifts.",
    example: {
      title: "Turning a greeting into binary for a poster",
      input: "HI",
      output: "01001000 01001001",
      note: "H is character code 72 and I is 73; each is shown as a full 8-bit byte with leading zeros so the string can be split back into letters.",
    },
    tips: [
      "Convert a name or short phrase for a T-shirt, mug or classroom poster, keeping the spaces between bytes so it stays decodable.",
      "Compare uppercase and lowercase letters — 'A' is 01000001 while 'a' is 01100001, a single bit apart.",
      "Use the character-by-character breakdown to teach how text becomes numbers before it becomes bits.",
    ],
    mistakes: [
      "Dropping the leading zeros and then being unable to split a continuous binary string back into bytes.",
      "Expecting an emoji to fit in one byte — UTF-8 encodes it as several bytes, so the output is much longer.",
      "Treating the binary as a number to calculate with; here each byte represents a character, not a quantity.",
    ],
  },
  "binary-to-text": {
    audience: "Puzzle solvers, CTF players, students and anyone who has been handed a string of 0s and 1s to decode.",
    example: {
      title: "Decoding a message from a puzzle hunt",
      input: "01001000 01001001",
      output: "HI",
      note: "Each 8-bit group becomes one character: 01001000 is 72 (H) and 01001001 is 73 (I). The same string without spaces decodes identically.",
    },
    tips: [
      "Count the total bits first — if the length is not a multiple of 8, a digit was lost while copying and the tail will garble.",
      "If the output is gibberish, try regrouping from a different offset; one missing leading zero shifts every byte after it.",
      "Flagged invalid groups pinpoint exactly where a hand-copied code went wrong instead of failing the whole message.",
    ],
    mistakes: [
      "Pasting binary that actually represents a number, then wondering why it decodes to symbols — use the Binary/Hex Converter for numeric values.",
      "Including stray characters like the letter O instead of zero, which breaks the byte groups around them.",
      "Assuming strange symbols mean the tool failed; they usually mean the original data was not plain text.",
    ],
  },
  "caesar-cipher": {
    audience: "Teachers, escape-room designers and friends exchanging secret notes that are fun rather than truly secure.",
    example: {
      title: "Encoding a treasure-hunt clue",
      input: "MEET AT THE PARK with a shift of 3",
      output: "PHHW DW WKH SDUN",
      note: "Each letter moves three places along the alphabet and wraps around at Z; the solver needs the shift number, shared separately, to decode it.",
    },
    tips: [
      "Use shift 13 (ROT13) for spoilers online, since encoding and decoding are the same operation.",
      "Share the shift as part of the puzzle — a clock time, a room number — instead of sending it with the message.",
      "Show students the all-25-shifts view to demonstrate why frequency analysis breaks this cipher in seconds.",
    ],
    mistakes: [
      "Using a Caesar cipher to protect anything real; with only 25 possible shifts it offers no security at all.",
      "Encoding in one direction and decoding with the same shift instead of reversing it, producing double-scrambled text.",
      "Expecting numbers and punctuation to shift too — they pass through unchanged, which can leak clues like dates.",
    ],
  },
  "palindrome-checker": {
    audience: "Word-game players, teachers, writers and the simply curious testing words, phrases and dates.",
    example: {
      title: "Testing a classic phrase",
      input: "Never odd or even",
      output: "Palindrome — ignoring spaces and case, it reads 'neveroddoreven' in both directions.",
      note: "Switch off the ignore options and the same phrase fails the strict test, which shows how much the verdict depends on the rules you choose.",
    },
    tips: [
      "Try palindromic dates like 02/02/2020 and numbers like 12321 — the checker handles digits as happily as letters.",
      "Use it to vet a brand or product name; palindromic names like 'civic' and 'kayak' are memorable and logo-friendly.",
      "Challenge students to build the longest sentence palindrome they can, checking each attempt instantly.",
    ],
    mistakes: [
      "Forgetting that a single letter or an empty input trivially counts as a palindrome.",
      "Assuming a phrase that sounds symmetrical is one — 'Was it a car or a cat I saw' works, most near-misses do not.",
      "Testing with punctuation ignored, then quoting the result as if it held character for character.",
    ],
  },
  "character-counter": {
    audience: "Marketers, writers and social media managers fitting copy into SMS, post, title-tag and meta-description limits.",
    example: {
      title: "Checking a promotional text message",
      input: "Sale ends Friday!",
      output: "17 characters including spaces, 15 without, 3 words — comfortably inside a 160-character SMS.",
      note: "Spaces count towards most platform limits, so the with-spaces figure is the one to watch when trimming.",
    },
    tips: [
      "Draft meta descriptions to about 155 characters and title tags to about 55 so search results do not truncate them.",
      "Leave a small safety margin under any limit, because emojis can count as two or more characters on some platforms.",
      "Use the sentence and paragraph counts to spot copy that is one giant block and needs breaking up.",
    ],
    mistakes: [
      "Counting only letters and forgetting that spaces and punctuation consume the same budget.",
      "Assuming every platform counts alike — a combined family emoji can be several characters in one glyph.",
      "Trimming to the exact limit, then adding a link or hashtag afterwards that pushes the post over.",
    ],
  },
  "gpa-calculator": {
    audience: "College and university students tracking semester results, scholarship thresholds and honours eligibility.",
    example: {
      title: "Working out a semester GPA",
      input: "A in a 3-credit course, B+ in a 4-credit course, A- in a 3-credit course",
      output: "GPA 3.63 — (12.0 + 13.2 + 11.1) quality points divided by 10 credits.",
      note: "The 4-credit B+ pulls the average more than the 3-credit courses, which is why credit weighting matters more than a simple grade average.",
    },
    tips: [
      "Run 'what-if' scenarios before finals: enter your expected grades to see which course moves your GPA most.",
      "Combine every semester's courses in one list for a cumulative GPA, since the weighting handles the maths automatically.",
      "Prioritise high-credit courses when study time is scarce — a grade step there is worth more quality points.",
    ],
    mistakes: [
      "Averaging letter grades equally and ignoring credit hours, which overstates small courses.",
      "Assuming every institution uses the same scale; some award 4.33 for an A+ or weight honours classes to 5.0.",
      "Including pass/fail or withdrawn courses that your institution excludes from GPA entirely.",
    ],
  },
  "grade-calculator": {
    audience: "Students who want to know their current course standing and exactly what they need on the final exam.",
    example: {
      title: "Finding the final-exam score needed for an A",
      input: "Assignments 85% (30% weight), midterm 78% (30% weight), final worth 40%, target grade 85%",
      output: "You need 90.25% on the final — you have banked 48.9 of the 85 points, leaving 36.1 to earn from the final's 40.",
      note: "If the required score came out above 100%, that target would be unreachable and the next letter grade down would be the realistic goal.",
    },
    tips: [
      "Check the needed score for several target grades so you know what a B, as well as an A, requires.",
      "Enter a dropped lowest quiz by simply leaving it out, keeping the category weight unchanged.",
      "Recalculate after every graded item; early in term, small assignments still have outsized leverage on the final you will need.",
    ],
    mistakes: [
      "Entering weights that do not add up to 100%, which quietly skews every result.",
      "Treating a category average as a single score when items inside it carry different weights.",
      "Panicking over a required score above 100% instead of re-targeting the next grade down and planning for that.",
    ],
  },
  "salary-calculator": {
    audience: "Job seekers comparing offers, freelancers setting rates and employees sense-checking a pay rise.",
    example: {
      title: "Comparing an hourly offer with a salaried one",
      input: "$28 per hour, 40 hours a week, 52 weeks a year",
      output: "$1,120 a week, about $4,853 a month, $58,240 a year before tax.",
      note: "Reduce the weeks to 48 if the role has four weeks of unpaid leave — the annual figure drops to $53,760, which changes the comparison.",
    },
    tips: [
      "Convert every offer to the same period before comparing; hourly, monthly and annual figures side by side mislead.",
      "Freelancers should price from the annual salary they want, then add a margin for unpaid holidays, sick days and admin time.",
      "Model part-time scenarios by lowering hours per week to see the true cost of a four-day week.",
    ],
    mistakes: [
      "Treating gross pay as take-home pay; tax, pension and other deductions still come out.",
      "Assuming 52 paid weeks in a contract that only pays for weeks actually worked.",
      "Forgetting overtime, bonuses and benefits, which can make a lower headline salary the better package.",
    ],
  },
  "sales-tax-calculator": {
    audience: "Shoppers estimating checkout totals, sellers pricing tax-inclusive goods and staff filing expense reports.",
    example: {
      title: "Adding tax to a purchase",
      input: "Price $180, sales tax rate 8.25%",
      output: "Tax $14.85, grand total $194.85.",
      note: "In reverse mode, a $194.85 receipt total at 8.25% extracts back to the $180 pre-tax price for your expense claim.",
    },
    tips: [
      "Use reverse mode on receipts to recover the net price and tax portion for bookkeeping and VAT returns.",
      "Check the rate for your exact city or state — combined local rates often differ from the headline state rate.",
      "Remember some categories like groceries or medicine are taxed at reduced rates or exempt entirely.",
    ],
    mistakes: [
      "Removing tax by subtracting the percentage from the total; $107 including 7% tax is $100 net, not $99.51.",
      "Applying one region's rate to a purchase taxed in another, especially for online orders.",
      "Quoting customers a tax-inclusive price calculated with the wrong rounding, creating penny mismatches at checkout.",
    ],
  },
  "profit-margin-calculator": {
    audience: "Shop owners, e-commerce sellers and freelancers pricing products and services profitably.",
    example: {
      title: "Pricing a handmade candle",
      input: "Cost $42 per unit including materials and packaging, selling price $70",
      output: "Profit $28 per unit, a 40% margin and a 66.7% markup.",
      note: "The same $28 is 40% of the price but 66.7% of the cost — quoting the markup when a partner expects the margin overstates profitability.",
    },
    tips: [
      "Use reverse mode to price from a target margin: enter cost and desired margin to get the exact shelf price.",
      "Fold shipping, payment fees and packaging into the cost figure or the margin will flatter you.",
      "Compare your margin with typical figures for your industry rather than chasing a universal 'good' number.",
    ],
    mistakes: [
      "Confusing margin with markup and setting prices that quietly lose money after discounts.",
      "Calculating margin on the product cost alone while ignoring rent, wages and other overheads it must also cover.",
      "Offering a 40% discount on a product with a 40% margin and assuming you break even — you actually sell below cost.",
    ],
  },
  "roi-calculator": {
    audience: "Marketers, business owners and investors judging whether a campaign, purchase or investment paid off.",
    example: {
      title: "Judging a two-year equipment purchase",
      input: "$4,000 invested, $5,200 returned over 2 years",
      output: "Net profit $1,200, total ROI 30%, annualised return about 14.0% per year.",
      note: "The annualised figure is what lets you compare this fairly against a six-month campaign that returned 10%.",
    },
    tips: [
      "Always annualise before comparing opportunities with different timeframes; raw ROI hides slow returns.",
      "Include every cost — fees, maintenance, ad spend and your own time at a fair rate — or ROI flatters the project.",
      "Use ROI to rank repeat decisions, like which ad channel earned another month of budget.",
    ],
    mistakes: [
      "Celebrating a 50% return that took ten years; annualised, it is only about 4.1% a year.",
      "Counting revenue as the return instead of profit after costs, inflating the percentage.",
      "Ignoring risk and liquidity — a high ROI you cannot exit is not automatically better than a modest, safe one.",
    ],
  },
  "mortgage-calculator": {
    audience: "First-time buyers and movers estimating monthly payments before talking to a lender or estate agent.",
    example: {
      title: "Estimating payments on a family home",
      input: "$350,000 property, $70,000 deposit, 6.5% interest, 30-year term",
      output: "Loan of $280,000 with monthly principal-and-interest payments of about $1,770 and roughly $357,000 total interest over the term.",
      note: "Property taxes, home insurance and any mortgage insurance come on top of that $1,770, so budget extra each month.",
    },
    tips: [
      "Test a 20% deposit against a smaller one — crossing that threshold often removes mortgage insurance and unlocks better rates.",
      "Compare a 15-year and 30-year term to see the interest saving weighed against the higher monthly payment.",
      "Check whether voluntary overpayments are penalty-free; a longer term plus overpayments keeps flexibility if income drops.",
    ],
    mistakes: [
      "Treating the principal-and-interest figure as the full monthly housing cost and forgetting taxes and insurance.",
      "Stretching to the maximum a lender will approve rather than a payment that survives a rate rise or job change.",
      "Comparing loans by monthly payment alone when different terms hide very different total interest bills.",
    ],
  },
  "simple-interest-calculator": {
    audience: "Students learning the I = PRT formula and borrowers checking short-term loans, car finance or late fees.",
    example: {
      title: "Cost of a short-term loan",
      input: "Principal $5,000, annual rate 6%, term 18 months",
      output: "Interest $450, total to repay $5,450.",
      note: "The 18 months convert to 1.5 years in the formula: 5000 × 0.06 × 1.5 = 450, charged only on the original amount.",
    },
    tips: [
      "Use it to verify a hire-purchase or payday-style quote before signing; the arithmetic should match the paperwork.",
      "Convert months to years carefully — 9 months is 0.75 in the formula, not 9.",
      "Compare with compound interest for longer terms to see how much the compounding snowball adds.",
    ],
    mistakes: [
      "Entering the rate as 6 instead of 6% in a hand calculation and getting interest a hundred times too large.",
      "Assuming a mortgage or credit card uses simple interest; both compound or amortise, costing more over time.",
      "Forgetting arrangement fees and charges, which sit outside the interest figure but still leave your pocket.",
    ],
  },
  "date-difference-calculator": {
    audience: "Anyone counting down to an event, checking a contract length, notice period or how long ago something happened.",
    example: {
      title: "Counting down to a launch date",
      input: "Start 1 March 2026, end 16 December 2026",
      output: "290 days — 41 weeks and 3 days, or 9 months and 15 days.",
      note: "Leap years and differing month lengths are handled for you, which is where mental date arithmetic usually slips.",
    },
    tips: [
      "Turn on inclusive counting for bookings and notice periods where both the first and last day count.",
      "Use the weeks figure for pregnancy milestones, training plans and project sprints.",
      "Check warranty and returns windows by measuring from the purchase date to today.",
    ],
    mistakes: [
      "Counting hotel nights as days of a trip — a Friday-to-Monday stay is 3 nights but 4 calendar days.",
      "Assuming every month has 30 days when a deadline falls across February or a 31-day month.",
      "Mixing up date formats (03/04 as 3 April or March 4) and measuring the wrong span entirely.",
    ],
  },
  "time-calculator": {
    audience: "Shift workers, payroll staff, athletes, video editors and cooks adding or subtracting hours, minutes and seconds.",
    example: {
      title: "Totalling a working day with overtime",
      input: "7 hours 45 minutes plus 2 hours 35 minutes of overtime",
      output: "10 hours 20 minutes — the 80 minutes carry as 1 hour 20, not as a decimal.",
      note: "For payroll, that is 10.33 decimal hours, which multiplies cleanly by an hourly wage.",
    },
    tips: [
      "Use duration mode for night shifts: 22:00 to 06:00 correctly gives 8 hours across midnight.",
      "Convert to decimal hours for timesheets — 7 hours 30 minutes is 7.5, not 7.30.",
      "Add video or podcast segment lengths to check a total runtime before publishing.",
    ],
    mistakes: [
      "Adding times as decimals, so 1.45 plus 1.30 becomes 2.75 instead of 3 hours 15 minutes.",
      "Writing 90 minutes as 1.90 hours on a timesheet and underpaying or overpaying by half an hour.",
      "Forgetting unpaid breaks when totalling a shift from clock-in to clock-out.",
    ],
  },
  "area-calculator": {
    audience: "DIYers, gardeners, decorators and students measuring rooms, plots, fabric and materials.",
    example: {
      title: "Ordering flooring for a bedroom",
      input: "Rectangle 5.2 m by 3.8 m",
      output: "Area 19.76 square metres; order about 21.7 square metres with a 10% allowance for cuts and waste.",
      note: "The perimeter, 18 m, is shown too — useful for skirting boards or edging around the same room.",
    },
    tips: [
      "Split an L-shaped room into two rectangles, calculate each, and add them together.",
      "Add roughly 10% extra for tiles, turf and flooring to cover cuts, breakage and awkward corners.",
      "Measure a circle's diameter across the middle, then halve it before entering the radius.",
    ],
    mistakes: [
      "Entering the diameter where the radius belongs, which quadruples a circle's calculated area.",
      "Mixing units — length in metres and width in feet produces a meaningless hybrid number.",
      "Ordering exactly the calculated area with no waste allowance and running short mid-job.",
    ],
  },
  "fraction-calculator": {
    audience: "Students checking homework, teachers preparing examples and cooks scaling recipes written in fractions.",
    example: {
      title: "Adding recipe quantities",
      input: "2 3/4 cups plus 1 5/6 cups",
      output: "4 7/12 cups (55/12), about 4.58 cups.",
      note: "The working shows both fractions converted to twelfths — 33/12 + 22/12 — which is the step to learn for exams.",
    },
    tips: [
      "Check the step-by-step working, not just the answer, so the method sticks for the next question.",
      "Use mixed numbers for recipes and improper fractions for algebra; the calculator accepts and returns both.",
      "Glance at the decimal equivalent to sanity-check that the fraction answer is the right size.",
    ],
    mistakes: [
      "Adding numerators and denominators straight across, turning 1/3 + 1/4 into 2/7 instead of 7/12.",
      "Forgetting to flip the second fraction when dividing — division means multiply by the reciprocal.",
      "Leaving an answer unsimplified, like 6/8, when the question expects lowest terms, 3/4.",
    ],
  },
  "quadratic-equation-solver": {
    audience: "Algebra and physics students, and anyone modelling projectile paths, profit curves or break-even points.",
    example: {
      title: "Solving a factorisable quadratic",
      input: "2x² - 5x - 3 = 0, so a = 2, b = -5, c = -3",
      output: "Discriminant 49, roots x = 3 and x = -0.5.",
      note: "A positive discriminant means two real roots — the parabola crosses the x-axis at both values, which you can verify by substitution.",
    },
    tips: [
      "Rearrange the equation into ax² + bx + c = 0 form before reading off the coefficients, signs included.",
      "Check the discriminant first: negative means no real roots, so do not waste time hunting for x-intercepts.",
      "Use the vertex for optimisation questions, like the peak height of a thrown ball or maximum profit.",
    ],
    mistakes: [
      "Dropping the negative sign on b or c when copying coefficients, which changes both roots.",
      "Entering a = 0 and expecting quadratic behaviour; that is a linear equation with one solution.",
      "Forgetting the ± in the formula and reporting only one of the two roots.",
    ],
  },
  "prime-number-checker": {
    audience: "Maths students, puzzle fans and the curious checking primality, factors and factorisations.",
    example: {
      title: "Testing a number that looks prime",
      input: "221",
      output: "Not prime — 221 = 13 × 17, so its prime factorisation is 13 × 17.",
      note: "221 fools many people because it is not divisible by 3, 5, 7 or 11; checking divisors up to its square root, about 14.9, catches the factor 13.",
    },
    tips: [
      "Only test divisors up to the square root of the number — beyond that, factors repeat in reverse.",
      "Use the next-prime finder to generate primes for a sieve exercise or a coding challenge.",
      "Remember 2 is the only even prime; every other even number is composite by definition.",
    ],
    mistakes: [
      "Calling 1 a prime number; it has only one divisor, so it is neither prime nor composite.",
      "Assuming every odd number is prime — 9, 15, 21, 25 and 27 are all composite.",
      "Stopping divisibility tests at 5 and missing factors like 7, 11 or 13 in numbers like 221.",
    ],
  },
  "roman-numeral-converter": {
    audience: "Students, writers, quiz setters and anyone decoding clock faces, chapters, monarchs or film copyright years.",
    example: {
      title: "Reading a film copyright year",
      input: "MMXXVI",
      output: "2026 — MM is 2000, XX is 20 and VI is 6.",
      note: "Going the other way, 49 becomes XLIX: XL is 40 (50 minus 10) and IX is 9 (10 minus 1), never IL.",
    },
    tips: [
      "Break long numerals into thousands, hundreds, tens and ones to read them at a glance.",
      "Use Roman numerals for front-matter page numbers, chapter headings and sequel titles where convention expects them.",
      "Double-check a tattoo or engraving design here first — a wrong numeral is permanent.",
    ],
    mistakes: [
      "Writing 4 as IIII or 9 as VIIII in formal contexts; the subtractive forms IV and IX are standard.",
      "Inventing shortcuts like IL for 49 or IC for 99, which were never valid Roman forms.",
      "Expecting a numeral for zero — the Roman system has none, which is one reason arithmetic with it was painful.",
    ],
  },
  "number-to-words": {
    audience: "Anyone writing cheques, contracts, invoices or forms that require an amount spelled out in English.",
    example: {
      title: "Writing a cheque amount",
      input: "12540.75 in currency mode",
      output: "Twelve thousand five hundred forty and 75/100.",
      note: "Banks generally honour the written words over the figures if the two disagree, so the wording is the part to get right.",
    },
    tips: [
      "Copy the wording exactly onto the cheque or contract, then re-read the digits against it once.",
      "Use ordinal mode for rankings and anniversaries — twenty-third, not twenty-three.",
      "Check hyphenation for compound numbers like forty-five; it is the detail most often fumbled by hand.",
    ],
    mistakes: [
      "Writing 'one thousand two hundred and fifty' for 1,250 but entering 1,520 in figures, creating a mismatch the bank will query.",
      "Forgetting the cents entirely, so the words describe a smaller amount than the figures.",
      "Mixing British 'and' usage inconsistently within one document; pick a style and keep it.",
    ],
  },
  "binary-hex-converter": {
    audience: "Programmers, electronics hobbyists and students moving between binary, octal, decimal and hexadecimal.",
    example: {
      title: "Reading a colour channel value",
      input: "Decimal 255",
      output: "Binary 11111111, octal 377, hexadecimal FF.",
      note: "That is why #FF5733 starts with FF — the red channel is at its maximum 255, written as two hex digits.",
    },
    tips: [
      "Remember each hex digit is exactly 4 bits, so converting long binary strings is just grouping by four.",
      "Use octal for Unix permissions: chmod 755 decodes digit by digit into read, write and execute bits.",
      "Recognise 0x and 0b prefixes in code as hex and binary markers, not part of the value.",
    ],
    mistakes: [
      "Typing the letter O or digits beyond the base — 8 and 9 do not exist in octal, and only 0 and 1 exist in binary.",
      "Confusing hex FF (255) with the decimal number 55 or with a percentage.",
      "Losing leading zeros in a byte, so 00001111 and 1111 look identical but represent different widths in a register.",
    ],
  },
  "scientific-calculator": {
    audience: "Students, engineers and scientists needing trig, logarithms, powers, roots and constants beyond basic arithmetic.",
    example: {
      title: "Checking a trig-and-log expression",
      input: "sin(30) + log(1000) in degree mode",
      output: "0.5 + 3 = 3.5.",
      note: "In radian mode sin(30) is about -0.988, giving roughly 2.01 instead — the mode indicator is the first thing to check when an answer looks impossible.",
    },
    tips: [
      "Use brackets generously so the order of operations matches your intention, especially with fractions and powers.",
      "Keep intermediate values in memory keys instead of retyping rounded numbers, which compounds rounding error.",
      "Review the expression line before pressing equals; most wrong answers are typing slips, not maths errors.",
    ],
    mistakes: [
      "Calculating trig in radians when the question is in degrees, or the reverse — the classic scientific-calculator trap.",
      "Using log (base 10) where ln (base e) is required in growth and decay problems.",
      "Forgetting that -3² evaluates as -(3²) = -9, while (-3)² = 9; brackets decide which you mean.",
    ],
  },
  "zakat-calculator": {
    audience: "Muslims estimating their annual zakat on savings, gold, silver and business assets above the nisab threshold.",
    example: {
      title: "Estimating zakat on savings and gold",
      input: "Cash and savings 12,000, gold worth 6,500, debts due now 1,500 (in your own currency)",
      output: "Net qualifying wealth 17,000; at 2.5% the estimated zakat is 425, assuming the wealth is above nisab and held for a lunar year.",
      note: "Whether you are above nisab depends on the current gold or silver threshold, so check that figure before treating 425 as due.",
    },
    tips: [
      "Fix one date each lunar year as your zakat anniversary and value everything you hold on that day.",
      "Value gold and inventory at today's market price, not what you originally paid for them.",
      "Keep a simple record of what you included each year so next year's estimate starts from a consistent base.",
    ],
    mistakes: [
      "Including your home, car and personal belongings, which are not zakatable assets.",
      "Forgetting money owed to you that you realistically expect to recover, which generally does count.",
      "Treating the estimate as a ruling for complex cases like pensions or shares — consult a qualified scholar for those.",
    ],
  },
  "savings-goal-calculator": {
    audience: "Anyone saving towards a deposit, wedding, car or emergency fund who needs a realistic monthly amount.",
    example: {
      title: "Saving for a house deposit top-up",
      input: "Target $12,000, already saved $2,000, 20 months to go, 4% annual interest",
      output: "About $478 a month — slightly less than the $500 a month that dividing $10,000 by 20 would suggest, because interest covers the difference.",
      note: "Stretching to 24 months drops the monthly amount further; the calculator lets you trade time against affordability.",
    },
    tips: [
      "Automate the monthly transfer for the day after payday so the goal is funded before spending starts.",
      "Test a higher-yield account in the interest field to see whether switching is worth the effort.",
      "Re-run the numbers after any windfall or missed month instead of guessing whether you are still on track.",
    ],
    mistakes: [
      "Ignoring interest entirely on long goals and over-saving early while under-saving later.",
      "Setting a monthly amount that leaves no buffer, then raiding the goal at the first unexpected bill.",
      "Saving at 4% while carrying card debt at 20% — clearing expensive debt usually beats saving, beyond a small emergency cushion.",
    ],
  },
  "inflation-calculator": {
    audience: "Savers, retirees and planners who want to see what today's money will actually buy in the future.",
    example: {
      title: "What idle cash loses in 14 years",
      input: "$10,000 held as cash, inflation averaging 5% a year, 14 years",
      output: "Purchasing power of about $5,051 in today's terms — prices have risen roughly 98%, nearly doubling.",
      note: "The balance still reads $10,000; it is the buying power that halved, which is why the real return (interest minus inflation) is what matters.",
    },
    tips: [
      "Compare your savings rate with inflation: earning 3% while inflation is 5% means losing about 2% of buying power a year.",
      "Use the reverse direction to restate a grandparent's house price or salary in today's money for a fair comparison.",
      "Test both a 2% central-bank-target scenario and a higher one so long-term plans are not built on a single guess.",
    ],
    mistakes: [
      "Adding inflation linearly — 5% for 14 years is not 70%, it compounds to about 98%.",
      "Assuming future inflation will match one unusual year; long-run averages are the safer planning input.",
      "Judging an investment by its nominal return without subtracting inflation to get the real return.",
    ],
  },
  "stock-average-calculator": {
    audience: "Investors who have bought the same shares in several lots and need their true average cost and break-even price.",
    example: {
      title: "Averaging two purchases of the same stock",
      input: "50 shares at $120, then 75 shares at $96",
      output: "125 shares costing $13,200 in total, an average of $105.60 per share — your break-even before fees and tax.",
      note: "The average sits closer to $96 than to the $108 midpoint because the cheaper purchase was the larger one.",
    },
    tips: [
      "Add brokerage fees to each purchase cost for an honest break-even, especially on small trades.",
      "Enter the current market price to see unrealised profit or loss against your blended average.",
      "Keep your broker's cost-basis records as the official source for tax; this is a planning check.",
    ],
    mistakes: [
      "Averaging the two prices equally when the quantities differ, which misstates your real cost.",
      "Averaging down repeatedly into a falling stock purely to lower the break-even, without asking why it fell.",
      "Forgetting stock splits and dividend reinvestments, which change share count and cost basis.",
    ],
  },
  "crypto-profit-calculator": {
    audience: "Crypto traders who want net profit after exchange fees, not just the headline price move.",
    example: {
      title: "Closing a small token trade",
      input: "Buy 200 coins at $2.40, sell at $3.10, exchange fee 0.1% on each side",
      output: "Net profit about $138.90 on roughly $480.48 spent — a return of about 28.9%, with break-even just above $2.40.",
      note: "Fees are charged twice, once buying and once selling, so the break-even sell price always sits slightly above your buy price.",
    },
    tips: [
      "Preview an open position by entering the current price as the sell price before deciding to exit.",
      "Check your exchange's actual fee tier; maker and taker rates often differ and change the net result.",
      "Record every trade's prices, quantities and fees as you go — reconstructing them at tax time is miserable.",
    ],
    mistakes: [
      "Quoting the gross percentage gain while ignoring fees on both sides of the trade.",
      "Forgetting withdrawal and network fees, which matter on small balances moved between wallets.",
      "Assuming profit is tax-free; most countries tax crypto gains, with rules that vary by holding period.",
    ],
  },
  "calorie-calculator": {
    audience: "Adults estimating daily energy needs for maintaining, losing or gaining weight — as general information, not medical advice.",
    example: {
      title: "Maintenance calories for a lightly active adult",
      input: "Female, 32 years old, 165 cm, 68 kg, light activity",
      output: "BMR about 1,390 calories a day; maintenance (TDEE) about 1,912, so a 500-calorie deficit target is roughly 1,412 a day.",
      note: "Treat this as a starting estimate: track your weight trend for a few weeks and adjust, because individual needs vary around any formula.",
    },
    tips: [
      "Choose the activity level for your whole week, not your best workout day — most people overestimate it.",
      "Aim for a moderate deficit of around 500 calories a day, roughly 0.5 kg a week, rather than crash targets.",
      "Recalculate after losing or gaining several kilograms, since a smaller body needs fewer calories.",
    ],
    mistakes: [
      "Eating at your BMR figure, which is the energy for complete rest, not for a functioning day.",
      "Picking 'athlete' activity for a desk job with two gym sessions, inflating the target by hundreds of calories.",
      "Following a generic target during pregnancy, illness or with a medical condition instead of getting personal advice.",
    ],
  },
  "water-intake-calculator": {
    audience: "Anyone who wants a personalised daily hydration estimate based on body weight and exercise, rather than the eight-glasses rule.",
    example: {
      title: "Daily water for an active 70 kg adult",
      input: "Weight 70 kg, 60 minutes of exercise a day",
      output: "About 3.15 litres a day — roughly 2.45 litres for body weight plus about 700 ml for the exercise, or around 13 glasses of 250 ml.",
      note: "Food counts too: fruit, vegetables, soups and other drinks all contribute, so you do not need to drink the full amount as plain water.",
    },
    tips: [
      "Spread intake through the day with a bottle you refill a known number of times instead of forcing it all at once.",
      "Drink more in hot weather, at altitude or during long exercise, and replace electrolytes on very long sessions.",
      "Use pale-yellow urine and drinking to thirst as everyday cross-checks on the estimate.",
    ],
    mistakes: [
      "Forcing water far beyond thirst, which in extremes can dangerously dilute blood sodium.",
      "Counting only plain water and ignoring the fluid in food and other drinks, then over-drinking to compensate.",
      "Following generic targets with a kidney, heart or liver condition, where a doctor's fluid guidance takes priority.",
    ],
  },
  "ideal-weight-calculator": {
    audience: "Adults who want a healthy weight range for their height from established clinical formulas, as general information only.",
    example: {
      title: "Estimates for a man of 178 cm",
      input: "Male, height 178 cm (about 5 feet 10 inches)",
      output: "Devine formula about 73 kg, with the healthy BMI range spanning roughly 59 to 79 kg; the other formulas land within a few kilograms of 73.",
      note: "The spread between formulas is the honest answer — healthy weight is a range shaped by muscle and frame, not one magic number.",
    },
    tips: [
      "Compare all four formulas and the BMI range together instead of fixating on a single estimate.",
      "Pair weight with waist circumference for a fuller picture of health than scales alone give.",
      "Use the range to set a gradual, sustainable goal rather than chasing the lowest figure shown.",
    ],
    mistakes: [
      "Treating the Devine figure as a pass-or-fail target when it was designed for drug dosing, not body image.",
      "Ignoring muscle mass — a trained athlete can sit above every estimate while being very healthy.",
      "Planning major weight change from a calculator alone, especially with existing conditions or during pregnancy.",
    ],
  },
  "kg-to-lbs-converter": {
    audience: "Travellers checking baggage limits, gym-goers reading plates and anyone whose weight is quoted in the other unit.",
    example: {
      title: "Checking a suitcase against a 23 kg limit",
      input: "23 kg",
      output: "50.7 lbs — so a bathroom scale reading 52 lbs means the bag is about 0.6 kg over the limit.",
      note: "Going the other way, 180 lbs is about 81.6 kg, handy for gym totals and medical forms.",
    },
    tips: [
      "For a quick mental check, multiply kilograms by 2.2; use the exact 2.20462 factor when a limit is tight.",
      "Weigh luggage at home in whichever unit your scale shows and convert before the airport, not at check-in.",
      "Convert stones to pounds first (1 stone = 14 lbs) if a UK weight needs to become kilograms.",
    ],
    mistakes: [
      "Multiplying by 2 instead of 2.20462 and underestimating a 23 kg bag by more than 4 lbs.",
      "Confusing pounds of mass with pounds sterling in international shopping and shipping quotes.",
      "Rounding early in a multi-step conversion, then compounding the error into a final figure.",
    ],
  },
  "cm-to-inches-converter": {
    audience: "Shoppers, crafters and anyone converting heights, screen sizes and clothing measurements between metric and imperial.",
    example: {
      title: "Converting a height for a form",
      input: "175 cm",
      output: "68.9 inches, which is 5 feet 8.9 inches — usually written as 5'9\".",
      note: "The conversion is exact by definition: 1 inch equals precisely 2.54 cm, so there is no approximation to worry about.",
    },
    tips: [
      "For TV and monitor sizes, remember the inch figure is the diagonal; convert width and height separately before fitting furniture.",
      "Use the fraction display to match tape-measure readings like 5 3/8 inches when cutting material.",
      "Check clothing size charts in both units — a 2 cm difference can be a whole size in fitted garments.",
    ],
    mistakes: [
      "Dividing centimetres by 2.5 for speed and accumulating error over large measurements.",
      "Reading 5.9 feet as 5 feet 9 inches; 0.9 of a foot is 10.8 inches, so 5.9 feet is about 5'11\".",
      "Converting a screen diagonal and assuming the width equals that number.",
    ],
  },
  "celsius-to-fahrenheit-converter": {
    audience: "Travellers reading foreign forecasts, cooks following overseas recipes and students checking temperature conversions.",
    example: {
      title: "Checking a fever and an oven setting",
      input: "37°C body temperature and a 200°C recipe temperature",
      output: "98.6°F for the body, and 392°F for the oven — most recipes round that to 400°F.",
      note: "The familiar 180°C cake setting is 356°F, conventionally written as 350°F or gas mark 4.",
    },
    tips: [
      "For weather, double the Celsius figure and add 30 for a close Fahrenheit estimate: 20°C is about 70°F.",
      "Anchor on reference points: 0°C = 32°F freezing, 20°C = 68°F room temperature, 100°C = 212°F boiling.",
      "Use the exact formula for cooking and science, where the mental shortcut is not precise enough.",
    ],
    mistakes: [
      "Applying the doubling trick to oven temperatures, where its error grows large enough to burn food.",
      "Forgetting the +32 step, turning 100°C into 180°F instead of 212°F.",
      "Assuming a 10-degree rise means the same in both scales — 10°C of warming is 18°F of warming.",
    ],
  },
  "km-to-miles-converter": {
    audience: "Runners, drivers and travellers translating race distances, road signs, speeds and odometer readings.",
    example: {
      title: "Making sense of a marathon distance",
      input: "42.195 km",
      output: "26.22 miles — the classic 26.2-mile marathon; a 10K is 6.21 miles and a 5K is 3.11 miles.",
      note: "For driving, 100 km/h converts to about 62 mph, which is why many speed limits pair those numbers.",
    },
    tips: [
      "Use the Fibonacci trick for mental maths: 5 km is about 3 miles, 8 km about 5, 13 km about 8.",
      "Convert pace carefully — minutes per kilometre and minutes per mile differ by the same 1.609 factor.",
      "Check whether a car's fuel economy is quoted per 100 km or per gallon before comparing across countries.",
    ],
    mistakes: [
      "Multiplying kilometres by 1.6 to get miles, which actually converts the other way and inflates the distance.",
      "Treating a 10K race as 10 miles when planning training or pacing.",
      "Assuming a speed limit sign is in your home unit when driving abroad.",
    ],
  },
  "data-storage-converter": {
    audience: "Anyone puzzling over drive capacities, file sizes, download speeds and the gap between advertised and shown space.",
    example: {
      title: "Why a new drive looks smaller than advertised",
      input: "500 GB drive (decimal, as manufacturers count it)",
      output: "About 465.7 GiB as Windows reports it — no space is missing, the units are defined differently.",
      note: "Manufacturers divide by 1000 at each step; operating systems traditionally divide by 1024, and the gap grows with drive size.",
    },
    tips: [
      "Watch the capitalisation: MB is megabytes, Mb is megabits, and a byte is 8 bits — vital for download-time estimates.",
      "A 100 Mb/s connection downloads at most 12.5 MB per second, so a 1 GB file takes at least about 80 seconds.",
      "Use binary units (GiB, MiB) when matching RAM and operating-system figures, decimal for storage marketing.",
    ],
    mistakes: [
      "Accusing a drive maker of short-changing you when 1 TB showing as about 931 GiB is just unit definitions.",
      "Estimating download time by dividing file megabytes by connection megabits without the factor of 8.",
      "Mixing 1000-based and 1024-based conversions in one calculation and ending up with a size that matches neither system.",
    ],
  },
  "time-unit-converter": {
    audience: "Payroll staff, video editors, project planners and anyone handed a duration in the wrong unit.",
    example: {
      title: "Turning a video length into hours",
      input: "5,400 seconds",
      output: "90 minutes, or 1.5 hours — and 100,000 minutes works out to about 69.4 days.",
      note: "Years here use 365.25 days to include leap years, so long spans stay accurate on average.",
    },
    tips: [
      "Convert decimal hours for timesheets by multiplying the fraction by 60: 2.75 hours is 2 hours 45 minutes.",
      "Express project estimates in the unit your audience thinks in — weeks for managers, hours for the team doing the work.",
      "Use seconds for anything under a minute in editing and sports timing, where fractions of a minute hide detail.",
    ],
    mistakes: [
      "Reading 1.5 hours as 1 hour 50 minutes instead of 1 hour 30.",
      "Treating a month as exactly 30 days in contracts or deadlines; count real calendar dates for those.",
      "Forgetting leap years over long spans, which shifts a multi-year conversion by several days.",
    ],
  },
};
