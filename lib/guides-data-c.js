// Guide content for the tools in tools-data-b.js:
// who each tool is for, a worked example, pro tips and common mistakes.

export const guidesC = {
  "html-encoder-decoder": {
    audience: "Developers, technical writers and bloggers who need to show code snippets on a page without the browser rendering them as real tags.",
    example: {
      title: "Showing a button snippet inside a tutorial",
      input: "<button class='buy'>Buy & Save</button>",
      output: "&lt;button class='buy'&gt;Buy &amp; Save&lt;/button&gt;",
      note: "Pasted into the article, the encoded version displays exactly as code text instead of turning into a clickable button.",
    },
    tips: [
      "Encode only the snippet you want readers to see, not the whole page around it.",
      "If you ever encode by hand, replace & first, otherwise you double-encode the entities you just created.",
      "Encode quotes too when the text will sit inside an HTML attribute value, so it cannot break out of the attribute.",
    ],
    mistakes: [
      "Double-encoding text that is already encoded, which leaves readers staring at visible &amp;lt; gibberish.",
      "Encoding an entire page's HTML and then wondering why none of the layout renders.",
      "Assuming encoding alone makes user input safe in links — a javascript: URL still needs separate validation.",
    ],
  },
  "css-minifier": {
    audience: "Owners of small hand-built sites and landing pages who want a lighter stylesheet without setting up a build pipeline.",
    example: {
      title: "Shrinking a product-card stylesheet before upload",
      input: "/* Product card */\n.card {\n  margin: 0 auto;\n  padding: 24px;\n  color: #ffffff;\n}",
      output: ".card{margin:0 auto;padding:24px;color:#ffffff}",
      note: "The rules behave identically, but the file carries no comments or indentation, so it downloads and parses faster.",
    },
    tips: [
      "Keep the readable original as your editable source and treat the minified file as a publish-only copy.",
      "Test pages that use calc() and media queries after minifying, because those rely on certain spaces being preserved.",
      "Minification pairs well with server gzip or Brotli compression — together they shrink CSS far more than either alone.",
    ],
    mistakes: [
      "Editing the minified file directly, then losing changes when you re-minify from the old source.",
      "Minifying a framework stylesheet that your CDN or build tool already minifies, which gains nothing.",
      "Expecting the minifier to remove unused CSS rules — it only strips formatting, not dead selectors.",
    ],
  },
  "javascript-minifier": {
    audience: "Developers shipping small standalone scripts — menus, sliders, form checks — on sites with no bundler setup.",
    example: {
      title: "Compressing a greeting script for a widget",
      input: "// Show a greeting\nfunction greet(name) {\n  console.log('Hello, ' + name);\n}\ngreet('Sara');",
      output: "function greet(name){console.log('Hello, '+name);}greet('Sara');",
      note: "Comments and whitespace are gone, the behaviour is unchanged, and the widget file is noticeably smaller.",
    },
    tips: [
      "Always keep the unminified source; the minified copy is for the server, not for future edits.",
      "Run the page once after swapping in the minified file, especially if your code relies on automatic semicolon insertion.",
      "For anything beyond a small script, graduate to a bundler like esbuild or Terser, which also renames variables and drops dead code.",
    ],
    mistakes: [
      "Thinking minified code hides secrets — anyone can still read it in the browser, just with more effort.",
      "Minifying already-minified library files again and expecting further savings.",
      "Forgetting that a stray missing semicolon can change meaning once line breaks are removed.",
    ],
  },
  "regex-tester": {
    audience: "Developers and data cleaners who need to validate formats or extract patterns from text without trial-and-error inside their app.",
    example: {
      title: "Pulling order IDs out of support emails",
      input: "Pattern: \\bORD-\\d{4}\\b (flag: g)\nText: Order ORD-1042 shipped; ORD-99 is incomplete; reference XORD-7781 is internal.",
      output: "1 match highlighted: ORD-1042",
      note: "The word boundaries and exact digit count reject the incomplete and prefixed lookalikes, confirming the pattern is safe to use.",
    },
    tips: [
      "Paste negative examples — text that must not match — alongside the good ones; catching false positives is half the job.",
      "Anchor patterns with ^ and $ when validating a whole field, so partial matches do not slip through.",
      "Prefer specific character classes like [0-9] or [^,] over .* so matches stop where you intend.",
    ],
    mistakes: [
      "Forgetting to escape the dot in patterns like file.txt, so it matches fileXtxt as well.",
      "Using greedy .* between quotes and swallowing half the line instead of stopping at the first closing quote.",
      "Testing only against perfect input, then discovering real-world data has spaces, capitals or missing parts.",
    ],
  },
  "jwt-decoder": {
    audience: "Developers debugging login and API 401 errors who need to see what claims a token actually carries.",
    example: {
      title: "Finding why an API keeps rejecting a token",
      input: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQyIiwicm9sZSI6ImVkaXRvciIsImV4cCI6MTczNTY4OTYwMH0.signature",
      output: "Header: { alg: HS256, typ: JWT } — Payload: { sub: user_42, role: editor, exp: 1735689600 (1 Jan 2025, 00:00 UTC) }",
      note: "The expiry is in the past, which explains the 401s: the client needs to refresh the token instead of retrying with the stale one.",
    },
    tips: [
      "Check exp, aud and iss first — an expired token, wrong audience or wrong issuer causes most auth surprises.",
      "Compare the token times against your server clock; a few minutes of clock skew can make fresh tokens look expired.",
      "Debug with expired or test-account tokens whenever possible instead of live production credentials.",
    ],
    mistakes: [
      "Treating a decoded payload as proof the token is genuine — decoding never verifies the signature.",
      "Storing sensitive data like passwords or national ID numbers in claims anyone can read.",
      "Pasting a valid token into chats or screenshots, where it works like a password until it expires.",
    ],
  },
  "hash-generator": {
    audience: "Developers, testers and support staff verifying file integrity, comparing checksums or creating cache-key fingerprints.",
    example: {
      title: "Fingerprinting a release name to compare two copies",
      input: "HamzixTech Studio (SHA-256)",
      output: "7fef7f671a7f134bb91ec2459707cd5d1d2a09b6826337ba1feba80ba68279bb",
      note: "If the other copy produces the identical 64-character digest, the text matches byte for byte; one changed character would change the whole hash.",
    },
    tips: [
      "Default to SHA-256 for integrity checks; keep MD5 and SHA-1 only for matching legacy checksums.",
      "Watch for trailing spaces or a final newline in pasted text — they silently produce a completely different hash.",
      "Compare hashes in full rather than eyeballing the first few characters.",
    ],
    mistakes: [
      "Hashing user passwords with fast SHA-256 instead of a slow salted algorithm like bcrypt or Argon2.",
      "Expecting to reverse a hash back into the original text — hashes are one-way by design.",
      "Assuming a matching MD5 proves a file is untampered, when MD5 collisions can be deliberately crafted.",
    ],
  },
  "timestamp-converter": {
    audience: "Developers and analysts reading logs, databases and API responses full of epoch numbers they need as real dates.",
    example: {
      title: "Decoding an expiry value from an API response",
      input: "1735689600",
      output: "1 January 2025, 00:00:00 UTC (shown alongside your local-time equivalent)",
      note: "The token or record expires at New Year midnight UTC, so scheduling the renewal job for 31 December gives a safe margin.",
    },
    tips: [
      "Count the digits: 10 means seconds, 13 means milliseconds — the classic source of dates landing in 1970 or the year 50000.",
      "Use the UTC reading when comparing times across servers and teammates in different timezones.",
      "Convert a planned date back to a timestamp before writing database queries, so the query bounds are exact.",
    ],
    mistakes: [
      "Feeding milliseconds into a field that expects seconds, producing expiry dates decades in the future.",
      "Reading a UTC timestamp as local time and chasing a bug that is really just a timezone offset.",
      "Storing timestamps as formatted date strings, which makes sorting and range queries unreliable later.",
    ],
  },
  "json-to-csv-converter": {
    audience: "Developers and analysts who receive API data as JSON but need to hand it over as a spreadsheet.",
    example: {
      title: "Turning an orders API response into a report",
      input: "[{\"id\": 101, \"customer\": \"Ali, A.\", \"total\": 2499}, {\"id\": 102, \"customer\": \"Sara Khan\", \"total\": 1250}]",
      output: "id,customer,total\n101,\"Ali, A.\",2499\n102,Sara Khan,1250",
      note: "The comma inside the customer name is safely quoted, so the CSV opens in Excel with three clean columns.",
    },
    tips: [
      "Flatten nested objects to just the fields you need before converting; deeply nested JSON makes messy columns.",
      "Keep long IDs and phone numbers as strings in the JSON so Excel does not mangle them into scientific notation.",
      "Glance at the preview for rows with missing keys — empty cells reveal inconsistent API data early.",
    ],
    mistakes: [
      "Pasting a single JSON object instead of an array of objects and expecting multiple rows.",
      "Opening the CSV and letting Excel reformat dates and leading-zero codes, then saving over the original.",
      "Sharing the raw export without checking it for customer emails or other personal fields the report did not need.",
    ],
  },
  "csv-to-json-converter": {
    audience: "Developers seeding databases, mocking APIs or loading spreadsheet data into a JavaScript project.",
    example: {
      title: "Preparing a product price list for a web app",
      input: "sku,name,price\nHT-001,Wireless Mouse,2499\nHT-002,USB-C Cable,899",
      output: "[{\"sku\": \"HT-001\", \"name\": \"Wireless Mouse\", \"price\": 2499}, {\"sku\": \"HT-002\", \"name\": \"USB-C Cable\", \"price\": 899}]",
      note: "The header row became the object keys, so the array can be dropped straight into a seed file or fetch mock.",
    },
    tips: [
      "Clean up header names first — short lowercase keys like unit_price are far nicer to code against than 'Unit Price (PKR)'.",
      "Check whether numeric-looking codes with leading zeros survived as text before importing.",
      "If your Excel uses semicolons as separators, re-export with commas or the whole row becomes one field.",
    ],
    mistakes: [
      "Forgetting the header row, so the first product silently turns into the key names and disappears from the data.",
      "Leaving blank lines at the end of the CSV, which can create empty objects in the output.",
      "Trusting converted types blindly when your database expects prices as decimals and quantities as integers.",
    ],
  },
  "markdown-to-html-converter": {
    audience: "Writers and developers moving README files, docs and blog drafts from Markdown into a CMS or web page.",
    example: {
      title: "Converting a release-notes draft for a website",
      input: "## Version 2.0\n\n- Faster **search**\n- Fixed [login bug](https://example.com/fix)",
      output: "<h2>Version 2.0</h2>\n<ul>\n<li>Faster <strong>search</strong></li>\n<li>Fixed <a href=\"https://example.com/fix\">login bug</a></li>\n</ul>",
      note: "The HTML carries no styling of its own, so it inherits the site theme and matches the surrounding pages.",
    },
    tips: [
      "Keep the Markdown file as your editable master and regenerate HTML whenever the text changes.",
      "Use one top-level heading per page and nest the rest in order; search engines and screen readers rely on that outline.",
      "Write descriptive link text instead of 'click here' — it reads better and helps SEO.",
    ],
    mistakes: [
      "Pasting the HTML into a CMS visual editor, which displays the tags as literal text instead of rendering them.",
      "Forgetting the blank line before a list, so it merges into the paragraph above it.",
      "Expecting GitHub-only syntax like task lists or mentions to render identically everywhere.",
    ],
  },
  "subnet-calculator": {
    audience: "Network admins, homelab builders and certification students planning IP address ranges without binary arithmetic by hand.",
    example: {
      title: "Planning a small office LAN",
      input: "IP address 192.168.10.25 with prefix /26",
      output: "Network 192.168.10.0, broadcast 192.168.10.63, usable hosts 192.168.10.1–192.168.10.62 (62 devices), mask 255.255.255.192",
      note: "A /26 comfortably covers 40 office devices and leaves the rest of the /24 free for guest Wi-Fi and servers.",
    },
    tips: [
      "Size subnets for growth: count today's devices, add headroom, then pick the smallest prefix that fits.",
      "Reserve the first usable addresses for the gateway and servers so static assignments stay predictable.",
      "Document each subnet's purpose as you create it; undocumented ranges become mystery networks within a year.",
    ],
    mistakes: [
      "Assigning the network or broadcast address to a device, which causes unreachable-host headaches.",
      "Creating overlapping subnets for different departments, so routing rules conflict unpredictably.",
      "Giving every segment a /24 by habit and running out of private address space in a growing network.",
    ],
  },
  "ascii-converter": {
    audience: "Students, embedded developers and anyone decoding numeric character data from logs or serial devices.",
    example: {
      title: "Decoding codes captured from a serial device",
      input: "72 101 108 108 111 (decimal)",
      output: "Hello — H=72 (0x48), e=101 (0x65), l=108 (0x6C), l=108 (0x6C), o=111 (0x6F)",
      note: "The device was sending a plain greeting; seeing the hex column too makes it easy to match against a protocol datasheet.",
    },
    tips: [
      "Remember the landmarks: space is 32, A is 65, a is 97 and 0 is 48 — most lookups become mental arithmetic.",
      "Use hex when reading protocol docs and memory dumps, decimal when working with character-code APIs.",
      "Watch for control codes like 10 (newline) and 13 (carriage return) hiding at the end of captured strings.",
    ],
    mistakes: [
      "Expecting accented letters or emoji to fit ASCII — they need Unicode encodings like UTF-8 instead.",
      "Confusing the code for a digit character ('5' is 53) with the numeric value 5.",
      "Mixing decimal and hex values in one list, which decodes into confident-looking nonsense.",
    ],
  },
  "cron-expression-generator": {
    audience: "Anyone scheduling backups, reports or cleanup jobs on a server who does not want to memorise cron field order.",
    example: {
      title: "Scheduling a nightly database backup",
      input: "Daily at 02:30",
      output: "30 2 * * * — runs at 02:30 every day",
      note: "Minute comes before hour in cron, which is exactly the reversal the generator protects you from.",
    },
    tips: [
      "Check the server timezone before trusting the schedule; many servers run on UTC regardless of where you live.",
      "Use step values like */15 in the minute field for quarter-hourly jobs instead of listing 0,15,30,45.",
      "Redirect job output to a log file so silent failures leave evidence you can inspect.",
    ],
    mistakes: [
      "Swapping minute and hour, turning a 02:30 backup into one that runs at 30 minutes past every second hour.",
      "Setting both day-of-month and day-of-week and being surprised cron treats them as OR, not AND.",
      "Forgetting that a job scheduled during a server reboot or maintenance window simply does not run.",
    ],
  },
  "fake-data-generator": {
    audience: "Developers, QA testers and designers who need realistic sample records for forms, seeds and mockups.",
    example: {
      title: "Filling a demo customer table for a screenshot",
      input: "Fields: name, email, city — Count: 3",
      output: "Ayesha Malik, ayesha.malik@example.com, Lahore\nBilal Ahmed, bilal.ahmed@example.com, Karachi\nFatima Noor, fatima.noor@example.com, Islamabad",
      note: "The table looks production-real in the screenshot, yet no actual customer's details are exposed.",
    },
    tips: [
      "Generate more records than you need so pagination, search and sorting can be tested properly.",
      "Include edge cases deliberately — very long names and hyphenated surnames break layouts that average data never will.",
      "Regenerate a fresh batch for public demos so the same fake people do not appear in every screenshot.",
    ],
    mistakes: [
      "Testing with real customer records and leaking them through screenshots, bug reports or shared databases.",
      "Sending mail to generated addresses; they are format samples, not deliverable inboxes.",
      "Assuming fake data proves your validation works — it will not include the malformed inputs real users produce.",
    ],
  },
  "meta-tag-generator": {
    audience: "Bloggers, shop owners and developers launching pages who want search results and social shares to look intentional.",
    example: {
      title: "Preparing tags for a new product landing page",
      input: "Title: Wireless Mouse — 18-Month Battery | HamzixTech\nDescription: A silent-click wireless mouse with USB-C charging and 18-month battery life. Free delivery across Pakistan.\nURL: https://example.com/mouse\nImage: https://example.com/images/mouse-og.jpg",
      output: "<title>Wireless Mouse — 18-Month Battery | HamzixTech</title>\n<meta name=\"description\" content=\"A silent-click wireless mouse with USB-C charging and 18-month battery life. Free delivery across Pakistan.\">\n<meta property=\"og:title\" content=\"Wireless Mouse — 18-Month Battery | HamzixTech\">\n<meta property=\"og:image\" content=\"https://example.com/images/mouse-og.jpg\">\n<meta name=\"twitter:card\" content=\"summary_large_image\">",
      note: "Pasted into the page head, these tags control both the Google snippet and the preview card on Facebook, LinkedIn and X.",
    },
    tips: [
      "Use an og:image around 1200×630 pixels so shares render as a large card instead of a tiny thumbnail.",
      "Write a unique title and description for every important page; duplicated tags make pages compete with each other.",
      "Always use absolute URLs for og:image and og:url — relative paths are ignored by most platforms.",
    ],
    mistakes: [
      "Stuffing the description with keywords until it reads like spam and Google rewrites it anyway.",
      "Updating tags and expecting shares to change instantly, without clearing the platform's cached preview.",
      "Adding a meta keywords tag and expecting ranking help that search engines stopped giving years ago.",
    ],
  },
  "keyword-density-checker": {
    audience: "Bloggers, copywriters and SEO editors sanity-checking a finished draft before it goes live.",
    example: {
      title: "Checking a 900-word article about home coffee",
      input: "Full article draft targeting the phrase 'cold brew coffee'",
      output: "'cold brew coffee' appears 11 times (about 1.2% of words); 'coffee' alone appears 34 times and 'brew' 19 times.",
      note: "The phrase is present in the title, headings and body without dominating, so the draft reads naturally and needs no forced edits.",
    },
    tips: [
      "Check the draft after writing naturally, not while writing — density is a review tool, not a target to chase.",
      "Look at the top phrases list for accidental repetition of any word, not just your target keyword.",
      "Use synonyms and related terms in headings so the topic is clear without repeating one exact phrase.",
    ],
    mistakes: [
      "Forcing an exact percentage by inserting the keyword into sentences where it sounds robotic.",
      "Judging a 150-word product description by the same expectations as a long article.",
      "Ignoring readability entirely — a stuffed page may rank briefly but readers will not stay or buy.",
    ],
  },
  "serp-snippet-preview": {
    audience: "Anyone publishing pages that compete for clicks in Google and wants the title and description to survive truncation.",
    example: {
      title: "Tightening a blog post snippet before publishing",
      input: "Title: The Complete and Ultimate Guide to Saving Money on Your Monthly Electricity Bill in Pakistan This Summer\nDescription: Learn practical ways to cut your electricity bill with fan settings, AC temperatures and appliance habits that actually work.",
      output: "Desktop preview truncates the title after 'Electricity Bill in…' — shortened to 'Cut Your Electricity Bill in Pakistan: 9 Practical Tips' it fits fully on desktop and mobile.",
      note: "The benefit and location now appear before the cut-off point, so searchers see the full promise instead of half a sentence.",
    },
    tips: [
      "Front-load the words searchers care about; the end of a long title is the part that gets trimmed.",
      "Preview at mobile width too, since most searches happen on phones with narrower snippets.",
      "Match the title tag closely to the page's main heading so Google is less likely to rewrite it.",
    ],
    mistakes: [
      "Writing a clever but vague title that never says what the page actually offers.",
      "Repeating the brand name at the start of every title, pushing the useful words past the truncation point.",
      "Treating the description as a ranking lever instead of ad copy whose job is earning the click.",
    ],
  },
  "robots-txt-generator": {
    audience: "Site owners launching or restructuring a website who need crawler rules without risking a syntax error.",
    example: {
      title: "Protecting admin and checkout areas of a small shop",
      input: "Allow all crawlers; block /admin/ and /checkout/; sitemap at https://example.com/sitemap.xml",
      output: "User-agent: *\nDisallow: /admin/\nDisallow: /checkout/\n\nSitemap: https://example.com/sitemap.xml",
      note: "Uploaded to the domain root, this keeps crawlers out of private areas while the sitemap line speeds up discovery of public pages.",
    },
    tips: [
      "After uploading, open yoursite.com/robots.txt in a browser to confirm the live file is the one you generated.",
      "Block parameter-heavy filter and search URLs on shops to stop crawlers wasting time on duplicate pages.",
      "Re-check the file after site migrations — staging rules that block everything have a habit of reaching production.",
    ],
    mistakes: [
      "Writing Disallow: / during development and launching with the whole site hidden from Google.",
      "Treating robots.txt as security; it advertises the paths it blocks and stops nobody with a browser.",
      "Blocking a page in robots.txt to remove it from results, which prevents Google from ever seeing your noindex tag.",
    ],
  },
  "readability-checker": {
    audience: "Bloggers, teachers and support teams who want articles, lessons and help docs that people actually finish.",
    example: {
      title: "Simplifying a dense help article about refunds",
      input: "Refunds are processed subsequent to verification of the returned merchandise condition, following which reimbursement is initiated to the original payment instrument within a period not exceeding fourteen business days.",
      output: "Flesch Reading Ease around 28 (very difficult), grade level roughly 14, average sentence length 31 words.",
      note: "Rewritten as two short sentences — 'We check the returned item first. Then we refund your original payment method within 14 business days.' — the same facts score in the comfortable 65–75 range.",
    },
    tips: [
      "Aim for a Flesch score of 60–70 for general audiences; save lower scores for genuinely technical material.",
      "Split any sentence over about 25 words — it is the single fastest way to lift a score.",
      "Swap formal filler (utilise, subsequent to, in order to) for everyday words (use, after, to).",
    ],
    mistakes: [
      "Chasing a perfect score until the text sounds childish for the audience it serves.",
      "Testing only the introduction while the difficult middle sections drive readers away.",
      "Assuming a good score guarantees clarity — structure, headings and examples matter just as much.",
    ],
  },
  "image-to-base64": {
    audience: "Developers embedding small icons or logos directly in HTML, CSS, emails or single-file demos.",
    example: {
      title: "Inlining a tiny logo in an email template",
      input: "logo.png (4 KB, 120×40 pixels)",
      output: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAAAoCAYAAAD… (about 5.5 KB of text)",
      note: "Used as the img src, the logo renders even when the email client blocks external images, at the cost of a slightly larger message.",
    },
    tips: [
      "Reserve Base64 embedding for images under roughly 10 KB; larger files bloat the page and cannot be cached.",
      "Compress or resize the image first — every saved kilobyte becomes about 1.33 KB of text.",
      "Prefer the full data URI for HTML/CSS and the raw string only when an API specifically asks for it.",
    ],
    mistakes: [
      "Embedding a full-size hero photo and making the page heavier than the separate file ever was.",
      "Pasting the string with accidental line breaks or missing characters, which silently breaks the image.",
      "Using Base64 to 'hide' an image — it is plain encoding that anyone can decode in seconds.",
    ],
  },
  "base64-to-image": {
    audience: "Developers and support staff who receive images trapped as Base64 strings in APIs, databases or copied CSS.",
    example: {
      title: "Checking what a customer actually uploaded",
      input: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9h… (long string from the database)",
      output: "A preview of the decoded 16×16 PNG icon, ready to download as a normal .png file.",
      note: "The preview confirms the upload stored correctly, so the display bug must be in the front-end code, not the data.",
    },
    tips: [
      "Paste the complete string including the data:image prefix if you have it; the format is then detected exactly.",
      "If decoding fails, check for surrounding quotes copied from JSON and remove them.",
      "Download the result before closing the tab if you need it for a bug report or comparison.",
    ],
    mistakes: [
      "Copying only part of a very long string from a truncated log line and expecting a full image.",
      "Feeding Base64-encoded text or PDFs into an image decoder and concluding the data is corrupt.",
      "Sharing decoded customer images beyond the support ticket they belong to.",
    ],
  },
  "image-cropper": {
    audience: "Creators, sellers and anyone framing profile photos, thumbnails or product shots to a platform's exact ratio.",
    example: {
      title: "Cropping a wide photo into a video thumbnail",
      input: "A 4000×3000 photo with the subject standing on the right side; ratio preset 16:9",
      output: "A 4000×2250 image keeping the subject and headline space, with the empty sky and ground removed.",
      note: "At 16:9 the image fills the thumbnail frame with no black bars and no awkward automatic centre-crop.",
    },
    tips: [
      "Crop to the platform ratio yourself instead of letting the platform guess — automatic crops love cutting off heads.",
      "Leave a little breathing room around faces and products; tight crops look cramped at small sizes.",
      "For profile pictures, centre the face in the upper half because circular masks trim the corners.",
    ],
    mistakes: [
      "Cropping a tiny region of a small image and expecting it to stay sharp when displayed large.",
      "Cropping out context a buyer needs, like the size reference next to a product.",
      "Blurring private details in screenshots instead of cropping them out entirely.",
    ],
  },
  "rotate-flip-image": {
    audience: "Anyone fixing sideways phone photos, upside-down scans or mirrored graphics before uploading them.",
    example: {
      title: "Fixing a sideways product photo for a listing",
      input: "A phone photo of a shoe that uploads rotated 90° anticlockwise",
      output: "The same photo rotated 90° clockwise, shoe upright, saved as a corrected file.",
      note: "Because the rotation is baked into the pixels, the listing site can no longer ignore the orientation flag and show it sideways.",
    },
    tips: [
      "Check text in the image after flipping — mirrored lettering is the giveaway that you flipped instead of rotated.",
      "Rotate scans of documents so the top of the page is up; OCR and human readers both thank you.",
      "Fix orientation before cropping, so ratio presets apply to the image as viewers will see it.",
    ],
    mistakes: [
      "Flipping a photo containing logos or number plates, reversing them in a way viewers instantly notice.",
      "Rotating an already-correct image because the thumbnail preview was cached sideways.",
      "Expecting quarter turns to straighten a slightly tilted horizon — that needs fine-angle editing.",
    ],
  },
  "color-palette-generator": {
    audience: "Designers, developers and small business owners exploring a brand or website colour direction.",
    example: {
      title: "Finding a palette for a coffee-shop website",
      input: "Generate, lock a deep espresso brown (#3B2314), shuffle the rest twice",
      output: "#3B2314 espresso, #C08552 caramel, #EFE6DA cream, #7A8B6F sage, #222222 charcoal",
      note: "Cream works as the background, espresso for headings, caramel for buttons and sage as a sparing accent — a complete, balanced scheme.",
    },
    tips: [
      "Lock one colour you are sure about and shuffle around it; fully random palettes are harder to judge.",
      "Assign roles before falling in love: background, text, primary action and accent.",
      "Test your text/background pairs with a contrast checker, aiming for at least 4.5:1 for body text.",
    ],
    mistakes: [
      "Using all five colours at equal strength, which makes the design feel noisy instead of branded.",
      "Choosing colours on a bright monitor and never checking them on a phone in daylight.",
      "Copying a famous competitor's exact scheme in the same industry and inviting trademark trouble.",
    ],
  },
  "gradient-generator": {
    audience: "Front-end developers and designers styling hero sections, buttons and cards with CSS gradients.",
    example: {
      title: "Creating a sunset hero background",
      input: "Linear gradient, angle 135°, from #FF7E5F to #6A3093",
      output: "background: linear-gradient(135deg, #FF7E5F, #6A3093);",
      note: "One line of CSS replaces a background image, scales to any screen and weighs nothing to download.",
    },
    tips: [
      "Add a mid colour stop between distant hues to avoid the muddy grey zone in the middle.",
      "Check white headline text against the lightest part of the gradient, not the average colour.",
      "Keep brand gradients consistent — save the final CSS as a reusable variable or utility class.",
    ],
    mistakes: [
      "Using a huge gradient image file when CSS would render the same effect for free.",
      "Placing body text over a busy multi-colour blend and sacrificing readability for decoration.",
      "Forgetting a solid fallback background colour for very old browsers or failed CSS loads.",
    ],
  },
  "box-shadow-generator": {
    audience: "Developers building card, button and modal interfaces who want depth that looks designed, not default.",
    example: {
      title: "Lifting a pricing card off the page",
      input: "Offset X 0, offset Y 10, blur 30, spread 0, colour black at 15% opacity",
      output: "box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);",
      note: "The soft, downward shadow suggests light from above, making the card feel raised without a harsh outline.",
    },
    tips: [
      "Use a tinted shadow — a dark shade of your background colour — instead of pure black for a richer look.",
      "Layer two shadows, one tight and one wide, for the realistic depth modern interfaces use.",
      "Define two or three shadow levels (resting, hover, modal) and reuse them for consistent elevation.",
    ],
    mistakes: [
      "Cranking opacity so high the shadow looks like a grey border from an old template.",
      "Centring a hard shadow equally on all sides, which reads as a glow rather than lift.",
      "Putting heavy blurred shadows on dozens of elements and hurting scroll performance on cheap phones.",
    ],
  },
  "border-radius-generator": {
    audience: "Designers and developers shaping buttons, cards and images with consistent rounded corners.",
    example: {
      title: "Making a pill-shaped call-to-action button",
      input: "All corners set to 999px on a 48px-tall button",
      output: "border-radius: 999px;",
      note: "Any radius beyond half the height produces fully semicircular ends, so the pill shape survives label changes.",
    },
    tips: [
      "Match inner and outer radii: a card with 16px corners and 8px padding looks best with 8px image corners.",
      "Use asymmetric corners sparingly as a brand accent, like one sharp corner on cards and buttons.",
      "Store your radius scale (small, medium, large) as CSS variables so components stay consistent.",
    ],
    mistakes: [
      "Rounding a wrapper but not clipping the image inside, leaving square photo corners poking out.",
      "Mixing many unrelated radii across one page, which makes the design feel accidental.",
      "Applying huge radii to small elements until text sits awkwardly against curved edges.",
    ],
  },
  "hashtag-generator": {
    audience: "Creators, small shops and social media managers who need relevant hashtag ideas for each post without starting from zero.",
    example: {
      title: "Tagging a bakery's weekend cake post",
      input: "Topic: homemade chocolate cake, Lahore bakery",
      output: "#ChocolateCake #HomeBaking #LahoreFood #CakeLovers #BakingFromScratch #LahoreBakery #DessertTime",
      note: "The mix pairs broad discovery tags with specific local ones, so the post can surface for nearby customers, not just global scrollers.",
    },
    tips: [
      "Curate rather than paste: keep only tags that genuinely describe the post in front of you.",
      "Blend a few broad tags with niche and location tags, where smaller accounts stay visible longer.",
      "Save proven tag sets per content type — product, tutorial, behind-the-scenes — and rotate them.",
    ],
    mistakes: [
      "Copying thirty generic tags like #love and #instagood that say nothing about the content.",
      "Using tags for a trend or topic the post does not actually cover, which reads as spam.",
      "Expecting hashtags alone to create reach when the post itself gives viewers no reason to stop.",
    ],
  },
  "business-name-generator": {
    audience: "Founders, freelancers and shop owners stuck at the naming stage who need fresh directions to shortlist.",
    example: {
      title: "Naming a mobile repair shop",
      input: "Keyword: fix, industry: phone repair, style: modern",
      output: "Fixora, FixPoint Mobile, The Fix Lab, FixNest, RapidFix Studio",
      note: "Fixora and FixNest stand out as brandable; the next step is checking domain, social handles and business registration for both.",
    },
    tips: [
      "Generate several batches and shortlist five to ten names before judging any of them.",
      "Say candidates aloud as if answering the phone — if you must spell it every time, keep looking.",
      "Check the .com or local domain, social handles and trademark registers before printing anything.",
    ],
    mistakes: [
      "Assuming a generated name is legally available just because the generator suggested it.",
      "Choosing a name so narrow ('Lahore Phone Screens') that expansion into other cities or services sounds wrong.",
      "Picking a clever spelling customers cannot type into a search box from memory.",
    ],
  },
  "username-generator": {
    audience: "Gamers, creators and anyone joining a new platform who wants a handle that feels personal, not padded with random digits.",
    example: {
      title: "Finding a gaming handle built around 'falcon'",
      input: "Word: falcon, style: cool",
      output: "FalconByte, SilentFalcon, FalconForge, ItsFalcon, FalconRogue",
      note: "FalconForge is memorable and spellable; checking it on the target platform and claiming matching handles elsewhere keeps the identity consistent.",
    },
    tips: [
      "Generate a shortlist of five and try them in order — availability is only confirmed on the platform itself.",
      "Prefer names friends can spell after hearing once; search boxes punish creative spellings.",
      "Claim the same handle on other platforms early if you might build a public presence later.",
    ],
    mistakes: [
      "Embedding your full real name, birth year or phone digits in a public username.",
      "Copying a famous creator's handle with one letter changed, which looks like impersonation.",
      "Choosing an edgy joke name you will regret when the account becomes your professional face.",
    ],
  },
  "random-name-picker": {
    audience: "Teachers, streamers and team leads who need a visibly fair random choice from a list of people.",
    example: {
      title: "Drawing a giveaway winner live on stream",
      input: "42 entrant names, one per line, remove-winner option on",
      output: "Winner picked: Mahnoor S. — removed from the list, ready to draw the runner-up.",
      note: "Picking on screen with each name equally likely settles fairness questions before they start.",
    },
    tips: [
      "Clean the list first: remove duplicates unless multiple entries per person are part of the rules.",
      "Turn on remove-winner when drawing several prizes so nobody wins twice by accident.",
      "Screenshot or record the draw for giveaways, so the result can be shown if questioned.",
    ],
    mistakes: [
      "Pasting names separated by commas when the picker expects one per line, merging entrants together.",
      "Re-rolling quietly because you dislike the winner, which destroys trust if it ever surfaces.",
      "Running a regulated prize draw without checking local rules on selection and documentation.",
    ],
  },
  "dice-roller": {
    audience: "Board-game and tabletop RPG players, plus teachers demonstrating probability, who need dice they do not physically have.",
    example: {
      title: "Rolling damage in a tabletop RPG session",
      input: "Dice type d6, quantity 3",
      output: "Rolls: 4, 6, 2 — total 12",
      note: "Seeing each die separately matters when rules reroll ones or count sixes, which a total alone would hide.",
    },
    tips: [
      "Pick the exact die size your game calls for — d20 for checks, d100 for percentages, d6 pools for damage.",
      "In class, roll a d6 a hundred times and tally results to show outcomes converging on equal shares.",
      "Agree before rolling what the result decides, so nobody renegotiates after seeing the number.",
    ],
    mistakes: [
      "Treating a streak of low rolls as proof the roller is rigged; streaks are normal in true randomness.",
      "Rolling extra times 'for luck' and counting only the best, which quietly changes the odds.",
      "Using dice to settle decisions with real consequences that deserve actual information.",
    ],
  },
  "coin-flipper": {
    audience: "Friends, teammates and the cheerfully indecisive who need a fair heads-or-tails tiebreaker in one click.",
    example: {
      title: "Deciding who picks the movie",
      input: "Heads: Sara chooses, tails: Ahmed chooses — flip once",
      output: "Heads — Sara chooses tonight's movie.",
      note: "Agreeing what each side means before flipping is what makes the result final instead of arguable.",
    },
    tips: [
      "Call the sides out loud before flipping; it prevents the classic 'I meant the other one' dispute.",
      "Use best-of-three for slightly bigger choices, and track the flip history to keep score honestly.",
      "Notice your gut reaction to the result — disappointment often reveals the option you wanted all along.",
    ],
    mistakes: [
      "Believing tails is 'due' after five heads; every flip is an independent 50/50.",
      "Flipping repeatedly until the coin agrees with you, then calling it fate.",
      "Outsourcing money, health or contract decisions to a coin instead of gathering information.",
    ],
  },
  "random-color-generator": {
    audience: "Designers and developers who want a colour they would never have picked, or distinct colours for charts and labels.",
    example: {
      title: "Breaking out of a blue-and-grey rut for a poster",
      input: "Generate until something surprising appears, then copy its codes",
      output: "Swatch #E4572E — RGB(228, 87, 46), HSL(16, 76%, 54%)",
      note: "The burnt orange becomes the poster's accent; its HSL form makes lighter and darker variants easy to derive.",
    },
    tips: [
      "Generate a batch and screenshot combinations you like before they scroll away.",
      "Use HSL when you need shades: keep hue and saturation, move only lightness.",
      "For chart series, check generated colours are distinguishable for colour-blind viewers too.",
    ],
    mistakes: [
      "Using a random colour for body text without checking contrast against the background.",
      "Picking five random colours for one design and ending up with a palette that fights itself.",
      "Forgetting to copy the code before generating again and losing the colour you liked.",
    ],
  },
  "barcode-generator": {
    audience: "Small shops, warehouses and makers who need scannable labels for stock, shelves or packaging.",
    example: {
      title: "Labelling internal stock bins",
      input: "Code: HT-BIN-014, format: Code 128",
      output: "A crisp Code 128 barcode image encoding HT-BIN-014, ready to download and print on a bin label.",
      note: "Code 128 handles letters and hyphens, making it ideal for internal codes that EAN or UPC formats cannot represent.",
    },
    tips: [
      "Test-print one label and scan it with your actual scanner before printing a full batch.",
      "Keep the white quiet-zone margin around the bars; scanners need it to find the code edges.",
      "For retail products, get officially assigned GS1 numbers instead of inventing EAN or UPC codes.",
    ],
    mistakes: [
      "Stretching the barcode image to fit a label, distorting bar widths until scanners reject it.",
      "Printing tiny barcodes on glossy or curved surfaces where reflections break the scan.",
      "Inventing retail codes that collide with another company's registered product numbers.",
    ],
  },
  "headline-generator": {
    audience: "Bloggers, YouTubers and marketers who need headline angles beyond the first dull title that comes to mind.",
    example: {
      title: "Finding a title for a budgeting article",
      input: "Topic: saving money on a small salary",
      output: "How to Save Money on a Small Salary (Without Feeling Deprived); 7 Small-Salary Saving Habits That Actually Stick; Why Your Budget Keeps Failing — and the Fix",
      note: "The second option promises a specific number and a realistic outcome, so it gets edited to match the article's actual seven habits.",
    },
    tips: [
      "Generate a batch, then combine the strongest halves of two different headlines.",
      "Put the reader's benefit or outcome in the first half, before search results truncate the rest.",
      "Write the headline after the article, so it promises exactly what the content delivers.",
    ],
    mistakes: [
      "Using a clickbait headline the article cannot live up to, trading trust for one click.",
      "Keeping a generated number — '10 tips' — when your post only contains six.",
      "Choosing a vague title like 'Money Tips' that could describe ten thousand other pages.",
    ],
  },
  "slogan-generator": {
    audience: "Small business owners, campaign teams and students who need tagline starting points in a tone that fits their brand.",
    example: {
      title: "Finding a tagline for a home-cleaning service",
      input: "Brand: SparkNest, keyword: home cleaning, tone: friendly",
      output: "SparkNest — A Cleaner Home, A Calmer You; We Clean. You Relax.; Home Sweet Spotless Home",
      note: "'We Clean. You Relax.' wins on brevity and benefit; a quick exact-phrase search checks nobody nearby already uses it.",
    },
    tips: [
      "Shortlist by saying each slogan aloud — rhythm and easy repetition are what make lines stick.",
      "Favour clarity over cleverness while your brand is unknown; hint at what you actually sell.",
      "Search the exact phrase and check trademark registers before printing it on anything.",
    ],
    mistakes: [
      "Adopting a generated line that a competitor in your industry already uses as a trademark.",
      "Choosing a slogan so generic ('Quality You Can Trust') it could belong to any business on earth.",
      "Promising in the tagline what the service cannot deliver, like 'Spotless in 30 Minutes' for whole houses.",
    ],
  },
};
