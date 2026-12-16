// Guide content for master tools batch A (developer, image, PDF):
// who each tool is for, a worked example, pro tips and common
// mistakes. Rendered on each tool's guide page.
export const guidesF = {
  "json-schema-validator": {
    audience: "API developers checking request/response payloads against a contract, and anyone debugging why a webhook or config file is being rejected by a strict consumer.",
    example: {
      title: "Catching a bad signup payload before it hits the API",
      input: "A draft 2020-12 schema requiring name and a valid email, with age minimum 0 and role limited to admin/editor/viewer; data { name: \"Ayesha Khan\", age: -3, email: \"not-an-email\", role: \"owner\", extra: true }.",
      output: "Invalid with four errors listed by path: /age below minimum, /email format mismatch, /role not in enum, and the unexpected extra property — each fixable without guessing.",
      note: "Validation runs with ajv in the browser, so real customer payloads can be pasted safely; remote $ref files are not fetched, so inline shared definitions with $defs.",
    },
    tips: [
      "Match the draft selector to your schema's $schema value; items/prefixItems and format behaviour differ between draft-07 and 2020-12.",
      "Add additionalProperties: false during development to catch typos in field names that would otherwise be silently ignored.",
      "Validate one known-good and one known-bad payload whenever you edit a schema — schemas that accept everything are worse than no schema.",
    ],
    mistakes: [
      "Assuming a passing result means the data is correct business-wise; the schema only checks shape and constraints you wrote down.",
      "Pasting a schema with external $ref URLs and expecting them to resolve — inline the referenced definitions instead.",
      "Forgetting that format checks (email, uri) are only as strict as the pattern; confirm addresses by sending mail for real signups.",
    ],
  },
  "json-to-typescript-generator": {
    audience: "Frontend and full-stack developers consuming JSON APIs who want type-safe code without hand-writing interfaces for every response.",
    example: {
      title: "Typing a user API response in seconds",
      input: "A user object with nested address, a tags array, an orders array where only one item has paid, and nickname: null; root name set to User.",
      output: "Exported User, Address and Orders interfaces; paid becomes optional (paid?: boolean), nickname becomes null, and tags becomes string[] — ready to paste into a .ts file.",
      note: "The generator merges array item shapes, so fields missing from some items are marked optional instead of being dropped or forced required.",
    },
    tips: [
      "Use the richest sample you can get — one where optional fields and nested objects are populated — so inferred types cover real cases.",
      "Rename generated interfaces to match your domain (Orders → Order) and keep them next to the API client code.",
      "Regenerate and diff when an API changes; new or vanished fields show up immediately in the interface diff.",
    ],
    mistakes: [
      "Trusting a single sample for optionality: a field present once may still be optional in the API, so add ? where the docs say so.",
      "Leaving empty-array fields as unknown[] in production code instead of checking the API docs for the real item type.",
      "Generating types from error responses or paginated wrappers and using them for the inner data by mistake.",
    ],
  },
  "typescript-to-json-type-generator": {
    audience: "Developers who need mock data, API documentation examples or a JSON Schema derived from interfaces they already have.",
    example: {
      title: "Mock user object for frontend development",
      input: "Address and User interfaces with id, name, email, a role union of admin/editor/viewer, nested address, tags array and createdAt: Date.",
      output: "An example JSON object with a realistic email, role \"admin\", a Lahore address and an ISO date — or, in schema mode, a draft 2020-12 JSON Schema with required fields and the role enum.",
      note: "The last declaration is treated as the root, and references between pasted interfaces are resolved; generics and utility types are reported as unsupported rather than guessed.",
    },
    tips: [
      "Name fields descriptively (email, phone, city) — placeholder values are chosen from field names, so mocks read naturally.",
      "Use schema mode plus the JSON Schema Validator to test real payloads against your interface contract.",
      "Paste only the interfaces you need; huge files with unrelated types slow down reading the output.",
    ],
    mistakes: [
      "Expecting Pick/Omit/Partial or generic wrappers like ApiResponse<T> to be evaluated — expand them manually first.",
      "Shipping the example JSON as seed data without changing placeholder values like sample text.",
      "Forgetting optional fields are included in example output; delete them when testing missing-field handling.",
    ],
  },
  "graphql-query-formatter": {
    audience: "Developers copying GraphQL from logs, minified bundles or chat messages who need it readable for debugging or code review.",
    example: {
      title: "Untangling a minified query from server logs",
      input: "query GetUser($id:ID!){user(id:$id){id name email posts(first:5){title createdAt}}} with a trailing comment.",
      output: "The same query indented with one field per line, arguments spaced readably, and the comment preserved above the operation.",
      note: "Only whitespace changes — field order, aliases and argument order are preserved exactly, so the formatted query is safe to run.",
    },
    tips: [
      "Format before pasting into issues or PRs; reviewers spot wrong fields far faster in indented queries.",
      "Keep comments in queries during development — the formatter preserves them instead of stripping documentation.",
      "Pair with the syntax validator when a query came from an untrusted or truncated source.",
    ],
    mistakes: [
      "Assuming formatted means valid — formatting does not check grammar or schema correctness.",
      "Formatting a query with variables pasted as literal values and then committing secrets that were in the log line.",
      "Expecting fields to be sorted alphabetically; order is preserved on purpose because it can matter for readability and directives.",
    ],
  },
  "graphql-syntax-validator": {
    audience: "Developers writing GraphQL by hand in clients, docs or tests who want instant grammar feedback without a running server.",
    example: {
      title: "Finding the missing brace in a posts query",
      input: "query GetPosts($first: Int = 10) { posts(first: $first) { id title author { name } } with one closing brace missing.",
      output: "An error naming the unclosed selection set with line and column; once fixed, a summary shows 1 operation, 5 fields and 1 variable.",
      note: "This checks grammar only. Unknown fields, wrong argument types and missing required variables are schema errors only your server can report.",
    },
    tips: [
      "Fix the first reported error and re-validate; parsers cannot reliably continue past a grammar mistake.",
      "Validate fragments together with the operations that use them so spread names and type conditions are present.",
      "Use the field/variable counts as a sanity check that nothing was truncated while copying.",
    ],
    mistakes: [
      "Treating a valid result as proof the query will succeed against the real schema.",
      "Pasting a query with ${...} JavaScript interpolation still inside and wondering about the $ errors.",
      "Forgetting commas are insignificant in GraphQL — most syntax errors are braces, colons and variable definitions instead.",
    ],
  },
  "xml-to-yaml-converter": {
    audience: "Developers and sysadmins migrating XML configs, feeds or API responses to YAML-based tooling like Docker, Kubernetes or GitHub Actions.",
    example: {
      title: "Converting a product feed to YAML",
      input: "A store element with name/city attributes and two product children, each with id and inStock attributes plus name and price elements.",
      output: "YAML with @_name and @_city attributes, product as a list of two items, and prices as numbers — readable and ready to edit.",
      note: "Attributes keep an @_ prefix so they never collide with child elements, and the result converts back with the YAML to XML tool.",
    },
    tips: [
      "Check values like 007 or 1.0 after conversion — leading-zero codes stay strings, but plain numbers become typed YAML scalars.",
      "Convert a small representative file first when the XML is huge, to confirm list/attribute handling matches your target tool.",
      "Keep the original XML until the YAML version is proven in the target system.",
    ],
    mistakes: [
      "Expecting XML comments and processing instructions to survive — they are dropped in conversion.",
      "Assuming namespace prefixes are resolved; they are kept as part of element names.",
      "Editing the YAML @_ keys away and then being surprised attributes vanish on the way back to XML.",
    ],
  },
  "yaml-to-xml-converter": {
    audience: "Developers feeding YAML configuration or data into systems that still require XML — legacy APIs, sitemap-like formats and enterprise integrations.",
    example: {
      title: "Building a store feed for a legacy importer",
      input: "YAML with a store mapping, @_name attribute and a product list of two items with @_id attributes, names and prices.",
      output: "Well-formed XML with a root element, product repeated per list item, id as an attribute and proper escaping throughout.",
      note: "Keys starting with @_ become attributes and #text sets text content, matching the XML to YAML convention for round-trips.",
    },
    tips: [
      "Set a meaningful root element name — many importers validate it strictly.",
      "Quote YAML values that must stay strings (yes/no, leading zeros) so they are not converted to booleans or numbers first.",
      "Validate the output against the receiving system's schema or a sample file before bulk use.",
    ],
    mistakes: [
      "Using keys with spaces or starting with digits; they are sanitised with underscores and noted, which may not match the expected schema.",
      "Expecting YAML anchors/aliases to appear in XML — they are resolved to plain values during parsing.",
      "Forgetting XML has one root: top-level lists become repeated item elements inside your root.",
    ],
  },
  "toml-to-json-converter": {
    audience: "Rust, Python and Hugo developers who need to inspect Cargo.toml/pyproject.toml structure or feed TOML config to JSON-only tools.",
    example: {
      title: "Inspecting a project config as JSON",
      input: "TOML with title/version, an [owner] table, a [database] table with a ports array and inline settings, and two [[products]] entries.",
      output: "Nested JSON with owner and database objects, ports as a number array, and products as an array of two objects — easy to query with jq or code.",
      note: "The built-in parser handles tables, array tables, dotted keys, inline tables, multiline strings and datetimes (as ISO strings); inf/nan become strings since JSON cannot hold them.",
    },
    tips: [
      "Convert before writing config-parsing code to see the exact nesting your parser will produce.",
      "Use the JSON output in tests as a fixture for config-loading logic.",
      "Watch duplicate-key and line-numbered errors — they usually point at a real mistake in the TOML file too.",
    ],
    mistakes: [
      "Treating the lightweight parser as a full TOML conformance check for exotic files; use your toolchain's parser for final validation.",
      "Expecting datetimes to stay typed — JSON has no date type, so they become ISO strings.",
      "Pasting TOML with secrets into any online tool that uploads; this one runs locally, but check before using others.",
    ],
  },
  "json-path-tester": {
    audience: "Developers and testers extracting values from API responses in Postman, k6, Playwright or data pipelines who need to verify an expression before embedding it.",
    example: {
      title: "Pulling cheap book titles from a store response",
      input: "The classic store/book JSON and the expression $.store.book[?(@.price < 10)].title.",
      output: "Two matches with concrete paths $.store.book[0].title and $.store.book[2].title, plus a copy-values-as-JSON button.",
      note: "Supported syntax covers child access, wildcards, recursive descent, indexes, slices and simple comparison filters; script expressions and unions are not supported.",
    },
    tips: [
      "Start broad ($..price) to see every occurrence, then narrow to the exact path you need.",
      "Check the concrete path of each match — it reveals whether you are reading the field you think you are.",
      "Test filters with boundary values (price exactly 10) to confirm < vs <= behaviour.",
    ],
    mistakes: [
      "Forgetting string literals in filters need quotes: [?(@.category == 'fiction')].",
      "Expecting filters to search recursively; they only test direct array items or object values at that level.",
      "Using JSONPath dialects from other libraries (unions, script expressions) that this tester intentionally does not support.",
    ],
  },
  "json-structure-explorer": {
    audience: "Anyone staring at a large API response trying to understand its shape, find a field, or write code against it.",
    example: {
      title: "Mapping an unfamiliar user/orders payload",
      input: "JSON with a user object (roles array, nested address, active flag, null nickname) and an orders array of two items.",
      output: "Statistics (depth, keys, type counts) plus a collapsible tree; searching \"city\" filters straight to $.user.address.city, and clicking the key copies that path.",
      note: "Parsing and rendering are local, so production payloads with personal data can be explored without uploading them anywhere.",
    },
    tips: [
      "Check max depth and array sizes first — they warn you about pagination wrappers and deeply nested relations.",
      "Use search instead of expanding everything when hunting one field in a megabyte response.",
      "Copy paths directly into JSONPath expressions or test assertions to avoid typos.",
    ],
    mistakes: [
      "Assuming the first array item represents all items; optional fields may appear only in later entries.",
      "Pasting JSON with trailing commas or comments from JavaScript code — strict JSON parsing will reject it with a clear error.",
      "Overlooking nulls in the type counts; they often mark fields your code must handle defensively.",
    ],
  },
  "regex-library": {
    audience: "Developers who need a correct pattern for email, phone, CNIC, IBAN, dates or passwords without reinventing (and mis-writing) it each time.",
    example: {
      title: "Validating Pakistani mobile numbers in a signup form",
      input: "The Pakistani mobile pattern tested against 0300-1234567, then against 12345.",
      output: "First text matches fully with the 0 prefix captured; second shows no match, confirming the pattern rejects short numbers before it goes into the form.",
      note: "Patterns check format, not existence: a well-formed CNIC or mobile may still not be issued, so verify ownership with an OTP for real accounts.",
    },
    tips: [
      "Always test with your own edge cases — plus signs, spaces, dashes and the longest valid input — before shipping a pattern.",
      "Anchor patterns with ^ and $ for validation; unanchored patterns match substrings inside invalid input.",
      "Check the notes for lookahead use if your backend is Go or Rust (RE2), which cannot run those patterns.",
    ],
    mistakes: [
      "Using the email pattern as proof an address exists; only a confirmation email proves that.",
      "Copying the credit-card shape pattern into a payment flow — use a payment provider and never store raw card numbers.",
      "Rejecting Urdu or Arabic names with an A–Z-only name pattern; use Unicode letter classes for people’s names.",
    ],
  },
  "url-parser": {
    audience: "Marketers checking tracking links, developers debugging OAuth redirects and API endpoints, and anyone handed a long encoded URL.",
    example: {
      title: "Auditing a campaign link before sharing it",
      input: "https://shop.example.com:8080/products/shoes?color=red&size=42&utm_source=facebook#reviews",
      output: "Protocol https, host shop.example.com, port 8080, path segments products/shoes, three decoded query parameters, and fragment #reviews — plus a copyable decoded URL.",
      note: "Repeated parameters are listed per occurrence, so ?tag=a&tag=b shows both values instead of hiding one.",
    },
    tips: [
      "Check the hostname character by character on suspicious links — lookalike domains hide in long URLs.",
      "Use the decoded URL when pasting into documents so Urdu/Unicode paths stay readable.",
      "Confirm utm parameters survived link shorteners and redirects before launching a campaign.",
    ],
    mistakes: [
      "Pasting a relative path like /products?id=3 and expecting a host; add the domain first.",
      "Assuming the password field means the URL is safe to share — URLs with credentials should never be forwarded.",
      "Editing the encoded string by hand instead of using the query parameter editor, which re-encodes correctly.",
    ],
  },
  "url-query-parameter-editor": {
    audience: "Marketers cleaning tracking parameters, developers building API request URLs, and anyone sharing links without the surveillance baggage.",
    example: {
      title: "Stripping tracking from a shared article link",
      input: "A news URL carrying utm_source, utm_medium and fbclid parameters plus the article id that actually matters.",
      output: "After one click on Remove utm_* and deleting fbclid, a clean URL with only the id parameter, correctly re-encoded and ready to copy.",
      note: "Values are encoded with standard URLSearchParams rules, so spaces, & signs and Unicode text in values survive editing safely.",
    },
    tips: [
      "Keep parameter order stable for signed URLs — some APIs sign the exact query string.",
      "Test the rebuilt link in a private window before sending it to customers.",
      "Use the editor to build test API URLs with different filters instead of editing code each time.",
    ],
    mistakes: [
      "Removing parameters a page genuinely needs (id, page, lang) along with the tracking ones.",
      "Pasting a URL with a #fragment into the base field; put the fragment in its own field so ordering stays valid.",
      "Expecting edited links to bypass paywalls or logins — parameters are not magic keys.",
    ],
  },
  "http-status-code-reference": {
    audience: "API developers choosing response codes, frontend developers handling errors, and support staff translating server responses for customers.",
    example: {
      title: "Deciding between 400 and 422 for validation errors",
      input: "Search \"422\" while designing a signup endpoint that rejects invalid emails.",
      output: "422 Unprocessable Content: well-formed request failing semantic validation — with guidance that 400 is for malformed requests the server cannot parse.",
      note: "Unofficial codes like 418 and 499 are included but clearly marked non-standard so they are not used in public APIs by accident.",
    },
    tips: [
      "Return 201 with a Location header after creating resources, and 204 for successful deletes with no body.",
      "Pair 429 and 503 with a Retry-After header so well-behaved clients back off automatically.",
      "Use 401 when login would help and 403 when it would not — clients handle them very differently.",
    ],
    mistakes: [
      "Returning 200 with an error object in the body; clients, caches and monitors all treat it as success.",
      "Using 404 for validation failures or 500 for user mistakes, which hides real bugs in error dashboards.",
      "Choosing 302 for POST redirects when 303 (see other) or 307 (preserve method) is what you actually mean.",
    ],
  },
  "mime-type-lookup": {
    audience: "Developers configuring servers and upload forms, and anyone setting Content-Type headers or accept attributes correctly.",
    example: {
      title: "Serving modern image formats with the right type",
      input: "Search \"webp\" while adding WebP and AVIF support to a static site.",
      output: "image/webp (and image/avif nearby in the Image category), copyable in one click for the server config.",
      note: "Where several types exist historically, the currently recommended one is shown — for example text/javascript for .js.",
    },
    tips: [
      "Set accept attributes from MIME types (accept=\"image/*,.pdf\") for friendlier file pickers.",
      "Add charset for text types where it matters: text/html; charset=utf-8.",
      "Check font types (font/woff2) when self-hosting fonts — wrong types can block loading in strict browsers.",
    ],
    mistakes: [
      "Trusting extension or browser-reported type for upload security; verify magic bytes on the server.",
      "Serving .svg as image/svg+xml from user uploads without sanitising — SVG can carry scripts.",
      "Guessing application/octet-stream for everything, which forces downloads instead of inline display.",
    ],
  },
  "unicode-inspector": {
    audience: "Developers debugging encoding bugs, invisible characters, emoji rendering and Urdu/Arabic text handling.",
    example: {
      title: "Why an emoji counts as more than one character",
      input: "سلام 👋🏽 café with a combining accent, pasted as one line.",
      output: "Grapheme count for visible characters, plus a per-code-point table: Arabic letters with script Arabic, the wave plus skin-tone modifier as separate code points, and the combining accent flagged as a nonspacing mark.",
      note: "Spaces, controls and zero-width format characters are shown with a ␣ marker and category, which is how invisible copy-paste gremlins are found.",
    },
    tips: [
      "Check pasted code or config for zero-width spaces and non-breaking spaces when a string comparison mysteriously fails.",
      "Use grapheme count, not .length, for user-facing character limits with emoji and Urdu text.",
      "Copy the code point list into bug reports so others see exactly what you see.",
    ],
    mistakes: [
      "Assuming one visible character equals one code point — flags, family emoji and accented letters are sequences.",
      "Truncating strings by UTF-16 units and splitting surrogate pairs or combining marks, producing � in the UI.",
      "Expecting official character names; category + script + code point identify a character uniquely without shipping the full Unicode database.",
    ],
  },
  "string-escape-unescape": {
    audience: "Developers embedding text into JSON, JavaScript, HTML, URLs, SQL or CSV — and untangling escaped strings from logs and APIs.",
    example: {
      title: "Embedding a quoted Urdu greeting in JSON",
      input: "He said \"سلام 👋\" — 100% & more… with a second line, escaped as JSON.",
      output: "Quotes and the newline become \\\" and \\n while Urdu and emoji stay readable; switching to HTML entities turns & into &amp; and ©-style symbols into named entities.",
      note: "Unescape accepts the value with or without surrounding quotes and reports incomplete sequences instead of silently corrupting text.",
    },
    tips: [
      "Escape at the boundary where text enters a format, not earlier — double-escaping is a classic bug source.",
      "Prefer percent-encoded URL components for query values; the URL mode matches encodeURIComponent behaviour.",
      "Use Unicode \\uXXXX mode when a legacy system cannot store UTF-8 but must round-trip emoji (surrogate pairs handled).",
    ],
    mistakes: [
      "Building SQL with escaped strings instead of parameterised queries — escaping is not a security boundary.",
      "HTML-escaping text and then inserting it via textContent, showing &amp; literally to users.",
      "Unescaping twice and turning a legitimate \\n in content into a real newline.",
    ],
  },
  "css-specificity-calculator": {
    audience: "Frontend developers fighting overridden styles who want to fix the cascade properly instead of reaching for !important.",
    example: {
      title: "Why the nav link colour will not change",
      input: "Selector A: #nav .item:hover against Selector B: header nav ul li a.active.",
      output: "A scores (1,2,0), B scores (0,1,5) — A wins because a single ID outranks any number of classes and elements, with a per-part breakdown for both.",
      note: ":where() contributes zero and :is()/:not()/:has() take their most specific argument; both are calculated correctly, including :nth-child(of …).",
    },
    tips: [
      "Lower the winning selector (drop the ID, use :where) instead of escalating the losing one.",
      "Keep specificity flat across a codebase — mostly single classes — so source order becomes predictable.",
      "Check selector lists individually; each comma-separated selector has its own score.",
    ],
    mistakes: [
      "Counting combinators (>, +, ~) or the universal selector — they add nothing.",
      "Forgetting pseudo-elements count as elements while pseudo-classes count as classes.",
      "Blaming specificity when the real cause is source order, inheritance, or a more specific rule in a media query.",
    ],
  },
  "css-animation-generator": {
    audience: "Web designers and developers adding entrance effects, attention animations and micro-interactions without an animation library.",
    example: {
      title: "Bouncy call-to-action button",
      input: "Bounce preset, 1s duration, spring easing, repeating twice with fill both.",
      output: "Ready @keyframes anim-bounce plus an .anim-bounce class; the preview replays exactly the timing that will ship.",
      note: "Fill mode both keeps the end state applied, which entrance effects need to avoid snapping back after finishing.",
    },
    tips: [
      "Trigger entrance animations by adding the class when the element scrolls into view (IntersectionObserver), not on page load.",
      "Keep UI animations under ~400ms; longer durations feel sluggish even when they look pretty in isolation.",
      "Wrap decorative motion in prefers-reduced-motion media queries for vestibular safety.",
    ],
    mistakes: [
      "Animating width/height/top instead of transform/opacity, causing layout thrash and jank.",
      "Looping attention animations infinitely next to text people are trying to read.",
      "Forgetting the class must be removed and re-added (with a reflow) to replay a one-shot animation.",
    ],
  },
  "css-transform-generator": {
    audience: "Designers and developers building hover effects, tilted cards, badges and 3D flips who need exact transform values.",
    example: {
      title: "Tilted sticker badge on a pricing card",
      input: "Rotate 15°, scale 1.1, translate slightly up, origin at top right.",
      output: "transform: translate(…) rotate(15deg) scale(1.1) with transform-origin: top right, previewed live on the sample box.",
      note: "Adding rotateX/rotateY automatically includes perspective() in the output so 3D effects do not render flat.",
    },
    tips: [
      "Combine transforms with a transition on the element for smooth hover states.",
      "Remember transforms do not affect layout — neighbours will not move, which is ideal for overlays.",
      "Use transform-origin deliberately; the same rotation looks completely different around a corner vs the centre.",
    ],
    mistakes: [
      "Overwriting an existing transform when adding a hover scale, losing the base rotation.",
      "Expecting percentage translates to be relative to the parent — they are relative to the element itself.",
      "Applying 3D rotation without perspective and concluding transforms are broken.",
    ],
  },
  "css-filter-generator": {
    audience: "Designers styling hero images, galleries and hover effects who want a filter look without editing image files.",
    example: {
      title: "Vintage look for a testimonial photo strip",
      input: "Vintage preset (sepia 45%, contrast 90%, brightness 105%, saturate 80%), previewed on an uploaded team photo.",
      output: "filter: brightness(105%) contrast(90%) sepia(45%) saturate(80%) — only non-default functions included, ready to paste.",
      note: "Uploading a preview image is optional and local; the generated CSS is identical whether you preview on the sample scene or your photo.",
    },
    tips: [
      "Animate filter sparingly — large blurs on big elements are GPU-expensive during animation.",
      "Use grayscale(100%) with a colour-on-hover transition for logo walls and partner strips.",
      "Check text over filtered images still meets contrast ratios after the effect.",
    ],
    mistakes: [
      "Forgetting filter creates a containing block, changing position: fixed behaviour for descendants.",
      "Stacking opacity filter and the opacity property and wondering why the element is extra faint.",
      "Applying heavy blur to a full-screen background on low-end phones and hurting scroll performance.",
    ],
  },
  "css-clip-path-generator": {
    audience: "Designers creating shaped hero images, diagonal section dividers, badges and buttons without SVG masks.",
    example: {
      title: "Hexagon avatar frames for a team section",
      input: "Hexagon preset, then nudging the left/right points inward for a narrower shape.",
      output: "clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%) with live preview over a gradient.",
      note: "Polygon percentages are relative to the element box, so the shape scales responsively; borders and shadows are clipped too.",
    },
    tips: [
      "For an outline around a clipped shape, use drop-shadow filter on the parent instead of box-shadow.",
      "Keep important image content away from clipped corners — test with real photos, not just gradients.",
      "Animate clip-path between same-point-count polygons for smooth shape morphs.",
    ],
    mistakes: [
      "Expecting the element's layout box to shrink; clip-path is visual, the box still takes full space.",
      "Adding a border and wondering where it went — it is clipped with everything else.",
      "Using many polygon points for a curve when border-radius or an SVG would be smoother and lighter.",
    ],
  },
  "css-triangle-generator": {
    audience: "Frontend developers building tooltips, dropdown arrows, speech bubbles and ribbon corners.",
    example: {
      title: "Tooltip arrow pointing up to its trigger",
      input: "Direction up, width 16px, height 8px, colour matching the tooltip background.",
      output: "Border-trick CSS (transparent side borders, coloured bottom border) plus a clip-path alternative for gradient tooltips.",
      note: "Position the triangle absolutely against a relative tooltip — for example bottom: 100% to sit on the top edge pointing up.",
    },
    tips: [
      "Match the triangle colour exactly to the bubble background, including in dark mode.",
      "Use the clip-path version when the bubble has a gradient or image background.",
      "Add a 1px overlap into the bubble to avoid a hairline gap from sub-pixel rounding.",
    ],
    mistakes: [
      "Giving the triangle element width/height in the border version — it must be 0×0 for the trick to work.",
      "Forgetting pointer-events: none on decorative arrows that block clicks.",
      "Using a huge border triangle for a hero shape where clip-path or SVG scales better.",
    ],
  },
  "css-loading-animation-generator": {
    audience: "Developers who need a lightweight loading indicator for buttons, pages and data fetches without GIFs or libraries.",
    example: {
      title: "Spinner for a submit button",
      input: "Spinner ring style, 24px size, brand colour, 0.7s cycle.",
      output: "Self-contained HTML div plus CSS keyframes, including role=\"status\" so screen readers announce loading.",
      note: "The animation is pure CSS; JavaScript is only needed to show/hide the loader when data arrives.",
    },
    tips: [
      "Show loaders only after ~300ms delay to avoid flicker on fast responses.",
      "Keep the button's size fixed while loading so the layout does not jump.",
      "Pair the spinner with text like “Saving…” for clarity, especially on slow connections.",
    ],
    mistakes: [
      "Using a full-screen loader for a tiny widget update, blocking the whole page unnecessarily.",
      "Forgetting an accessible label — a silent spinner tells screen-reader users nothing.",
      "Leaving the loader running forever on error; always clear it in finally/error handlers.",
    ],
  },
  "css-glassmorphism-generator": {
    audience: "Designers building frosted-glass cards over photos, gradients and colourful hero sections.",
    example: {
      title: "Glass pricing card over a gradient hero",
      input: "Blur 14px, white tint at 22% opacity, saturation 160%, 18px radius and a soft shadow.",
      output: "background rgba(255,255,255,0.22) with backdrop-filter blur/saturate (plus the -webkit- prefix), border and shadow — previewed over a vivid backdrop.",
      note: "The semi-transparent background doubles as the fallback in browsers without backdrop-filter, so text stays readable either way.",
    },
    tips: [
      "Test over the busiest part of your background image, not the calmest corner.",
      "Raise opacity or add a darker tint when body text sits on the glass.",
      "Limit stacked glass layers — each backdrop-filter is a separate expensive paint.",
    ],
    mistakes: [
      "Placing glass over a flat background and wondering why nothing blurs.",
      "Omitting -webkit-backdrop-filter and losing the effect in Safari.",
      "Using glass for dense data tables where readability matters more than style.",
    ],
  },
  "css-neumorphism-generator": {
    audience: "Designers exploring soft-UI surfaces for dashboards, music players and playful product pages.",
    example: {
      title: "Pressed toggle state for a settings switch",
      input: "Background #e0e5ec, pressed shape, distance 10px, blur 20px, intensity 14%, radius 24px.",
      output: "Inset light/dark shadow pair computed from the background colour, with a note that the page background must match #e0e5ec exactly.",
      note: "Shadow colours are derived automatically, so changing the background regenerates a coherent light/shadow pair.",
    },
    tips: [
      "Use flat for resting cards and pressed for active/selected states of the same component.",
      "Keep intensity modest; over-strong shadows look dirty rather than soft.",
      "Add clear labels and focus rings — neumorphic edges alone are too low-contrast for many users.",
    ],
    mistakes: [
      "Putting neumorphic elements on a different-coloured section; the illusion collapses instantly.",
      "Using it for primary navigation or form controls where affordance must be obvious.",
      "Copying shadows from a light theme into dark mode without regenerating from the dark background.",
    ],
  },
  "html-table-generator": {
    audience: "Content editors, developers and students turning spreadsheet data into web-ready tables without hand-writing markup.",
    example: {
      title: "Publishing a team directory from a spreadsheet",
      input: "Three columns (Name, Role, City) pasted from Google Sheets, header row on, caption “Team members”, striped and bordered styles enabled.",
      output: "Accessible HTML with caption, thead th scope=\"col\", tbody rows and a small style block — previewed before copying.",
      note: "Pasting tab-separated cells preserves columns and rows; cell text is HTML-escaped so < and & in data cannot break the page.",
    },
    tips: [
      "Always include a caption or nearby heading so screen-reader users know what the table contains.",
      "Turn off the generated style block when your site already styles tables, keeping only the markup and class.",
      "For wide tables, wrap in a horizontally scrollable container on mobile instead of shrinking text.",
    ],
    mistakes: [
      "Using tables for page layout; they are for tabular data and announce as such to assistive tech.",
      "Skipping header cells, forcing screen readers to guess column meanings.",
      "Pasting formatted spreadsheet HTML with inline styles instead of plain tab-separated values.",
    ],
  },
  "markdown-table-generator": {
    audience: "Developers writing READMEs, GitHub issues, documentation and release notes with tabular data.",
    example: {
      title: "Pricing table for a README",
      input: "Tool / Price / Rating grid with price right-aligned and rating centred.",
      output: "A padded Markdown table with :---, ---: and :---: alignment markers that renders correctly on GitHub and stays readable as raw text.",
      note: "Pipe characters inside cells are escaped as \\| automatically — the usual reason hand-written Markdown tables break.",
    },
    tips: [
      "Keep tables narrow enough for mobile GitHub; move detail into lists when columns multiply.",
      "Right-align numeric columns so magnitudes compare visually.",
      "Paste from spreadsheets to avoid transcription errors in large tables.",
    ],
    mistakes: [
      "Putting line breaks or unescaped pipes in cells and breaking the whole table render.",
      "Forgetting Markdown requires a header row even when data has none — add simple labels.",
      "Aligning with spaces inside cells instead of the separator row; renderers ignore cell padding.",
    ],
  },
  "image-palette-extractor": {
    audience: "Designers and developers building a colour scheme from a photo, logo, screenshot or brand asset.",
    example: {
      title: "Palette from a product photo for a landing page",
      input: "A photo of packaging on a desk, extracting 6 colours.",
      output: "Six swatches with hex, RGB and coverage share — the desk/background tones dominate by area, while packaging accent colours appear as smaller-share swatches; CSS variables ready to copy.",
      note: "Median-cut clusters similar pixels, so swatches represent colour families rather than single exact pixels — usually more usable for design.",
    },
    tips: [
      "Crop to the subject when background colours swamp the palette you actually want.",
      "Extract 8–12 colours to find accents, then curate down to 4–6 for the final scheme.",
      "Check extracted text/background pairs with the accessible palette tool before committing.",
    ],
    mistakes: [
      "Using the largest-share colour as the brand colour when it is just the photo background.",
      "Expecting exact logo hex values from a JPEG; compression shifts colours, so sample the source file when precision matters.",
      "Building a palette with no neutrals — most interfaces need quiet background/text colours too.",
    ],
  },
  "dominant-color-detector": {
    audience: "Developers needing placeholder backgrounds, theme-color values or design matching from a single image.",
    example: {
      title: "Placeholder colour while a hero image loads",
      input: "A sunset hero photo dropped into the detector.",
      output: "Dominant warm orange with hex/RGB/HSL, the muddier average for comparison, complementary blue, and shade/tint scales for UI states.",
      note: "Dominant is the most common colour family; average mixes everything and often turns grey-brown, which is why both are shown.",
    },
    tips: [
      "Use the dominant colour as an image placeholder background to avoid white flashes while loading.",
      "Set meta theme-color from the dominant colour of your logo or hero for a polished mobile browser chrome.",
      "Crop tightly to the subject if the background dominates but the subject colour is what you need.",
    ],
    mistakes: [
      "Using the average colour for placeholders and getting a muddy tone that matches nothing in the photo.",
      "Assuming the dominant colour will contrast with white text — check the ratio before overlaying headings.",
      "Sampling a heavily compressed thumbnail instead of the original when colour accuracy matters.",
    ],
  },
  "image-pixelate-tool": {
    audience: "Anyone sharing screenshots or photos who must hide faces, plates, addresses or account details — plus retro pixel-art fans.",
    example: {
      title: "Hiding a licence plate in a listing photo",
      input: "A car photo with block size dragged up until the plate characters merge into unrecognisable blocks.",
      output: "A full-resolution PNG with the same dimensions, detail destroyed inside each block, processed entirely on the device.",
      note: "Small blocks can sometimes be partially reversed by AI upscalers; for sensitive details use heavy blocks or crop the region out entirely.",
    },
    tips: [
      "Zoom into the result at 200% to confirm no character shapes survive before sharing.",
      "Pixelate the whole image when context itself is sensitive, not just the obvious detail.",
      "Keep an untouched original stored privately; pixelation is destructive by design.",
    ],
    mistakes: [
      "Using a light blur/pixelation that looks hidden at thumbnail size but is readable at full size.",
      "Forgetting reflections, shadows and background signs that reveal the same information.",
      "Uploading sensitive images to server-based editors when a local tool like this exists.",
    ],
  },
  "image-border-generator": {
    audience: "Social media creators, sellers and bloggers framing screenshots and product photos with a clean edge.",
    example: {
      title: "White frame for Instagram product shots",
      input: "A product photo with 40px white border and no extra padding.",
      output: "A PNG larger by 80px in each dimension, original pixels untouched in the centre, ready to post with a consistent gallery look.",
      note: "The canvas grows rather than cropping, so no part of the image is covered by the border.",
    },
    tips: [
      "Use the same border width and colour across a set for a deliberate, branded feed.",
      "Choose PNG for screenshots/graphics and JPG for photographs to balance sharpness and file size.",
      "Apply twice with different colours for a classic double-frame effect.",
    ],
    mistakes: [
      "Adding a border to meet aspect-ratio requirements without checking the final dimensions.",
      "Using pure white borders on white-background feeds where the frame disappears.",
      "Recompressing an already-compressed JPG repeatedly and accumulating artefacts.",
    ],
  },
  "image-rounded-corners-tool": {
    audience: "Designers and content creators preparing card images, avatars and app-style previews with soft corners.",
    example: {
      title: "Rounded thumbnails for a blog card grid",
      input: "A 1200×800 photo with radius set to 6% of the short side and transparent corners.",
      output: "A PNG with smoothly rounded corners that sits cleanly on any card background colour, previewed over a checkerboard.",
      note: "PNG is required for transparent corners; JPG would fill them with a solid colour.",
    },
    tips: [
      "Match radius to your UI cards (often 12–24px at card size) so image and container curves align.",
      "Use percentage radius when the same treatment applies to many image sizes.",
      "Prefer CSS border-radius on the web when the image is decorative and layout may change.",
    ],
    mistakes: [
      "Downloading as JPG from another tool and getting white corner squares on dark backgrounds.",
      "Rounding an image that will be cropped by the platform anyway, wasting the effect.",
      "Using a huge radius on a wide banner, turning it into a pill unintentionally.",
    ],
  },
  "image-aspect-ratio-analyzer": {
    audience: "Creators sizing content for YouTube, Instagram and link previews, and developers preventing distorted images.",
    example: {
      title: "Checking a thumbnail before upload",
      input: "A 1200×628 image dropped in to verify its ratio.",
      output: "Simplified ratio with decimal form, nearest standard 1.91:1 (link preview) essentially exact, orientation and megapixels — plus resize pairs for any target width.",
      note: "Exact fractions can look odd (191:100); the decimal and nearest-standard readouts translate them into platform language.",
    },
    tips: [
      "Design at 2× the display size with the same ratio for crisp retina rendering.",
      "Use the resize calculator instead of mental maths when preparing multiple sizes.",
      "Check the difference percentage — under ~1% usually means no visible crop; larger means content will be trimmed.",
    ],
    mistakes: [
      "Stretching an image to fit a slot instead of cropping to the slot's ratio.",
      "Confusing 4:5 (Instagram portrait) with 5:4 (landscape) and uploading sideways-cropped content.",
      "Judging ratio by file size or megapixels, which say nothing about shape.",
    ],
  },
  "image-contact-sheet-generator": {
    audience: "Photographers, sellers and teams reviewing batches of images, sending client proofs or archiving shoots.",
    example: {
      title: "Proof sheet for a product photo batch",
      input: "24 product photos, 6 columns, 300px thumbnails, filename labels on, white background.",
      output: "One JPG contact sheet with every frame labelled, small enough to email or message for selection feedback.",
      note: "Frames are centre-cropped to uniform 4:3 cells; images with very different shapes will lose edges in the sheet (originals are untouched).",
    },
    tips: [
      "Prefix filenames with numbers (01-, 02-…) to control sheet order.",
      "Keep labels on for proofs so clients can reference exact filenames.",
      "Use PNG when the sheet contains screenshots or text that must stay sharp.",
    ],
    mistakes: [
      "Judging final crop/composition from centre-cropped thumbnails instead of the originals.",
      "Building a gigantic sheet (huge thumbnails × many columns) that exceeds browser memory — the tool warns first.",
      "Sending the contact sheet as the deliverable instead of the selected full-resolution files.",
    ],
  },
  "svg-path-viewer": {
    audience: "Icon designers and developers inspecting path data from icon sets, fonts or exported artwork.",
    example: {
      title: "Checking a star icon path from a sprite",
      input: "The d attribute of a 24×24 star path pasted directly, fill on, thin dark stroke.",
      output: "The star rendered large with bounding box, total path length and command breakdown (M, L, Z counts), downloadable as a standalone SVG with fitted viewBox.",
      note: "Pasting a full SVG also works — the first path's d is extracted automatically.",
    },
    tips: [
      "Use path length for stroke-dasharray draw-on animations: dasharray and dashoffset both start at that value.",
      "Compare bounding box against the intended viewBox to spot paths exported at the wrong scale.",
      "Toggle fill off to inspect the outline and spot stray subpaths.",
    ],
    mistakes: [
      "Pasting path data without the leading M command after truncating it in a spreadsheet cell.",
      "Assuming coordinates are pixels; they are user units scaled by the viewBox.",
      "Downloading the fitted SVG and expecting original viewBox coordinates to be preserved.",
    ],
  },
  "svg-code-editor": {
    audience: "Developers tweaking icon SVG, fixing exported artwork, or reviewing SVG from designers and generators.",
    example: {
      title: "Fixing a checkmark icon's stroke",
      input: "A one-line SVG with a circle and check path; Format clicked, then stroke-width edited in the indented code.",
      output: "Live preview on a transparency checkerboard, element counts, byte size and viewBox readout; cleaned file downloadable as .svg.",
      note: "Preview uses an image element, so scripts inside untrusted SVG cannot run — and the tool warns when a script element is present.",
    },
    tips: [
      "Format first when reviewing generated SVG; structure and duplicate attributes become obvious.",
      "Check the viewBox readout when an icon renders at the wrong size in your app.",
      "Remove editor metadata (data-name, ids you do not reference) before shipping to save bytes.",
    ],
    mistakes: [
      "Inlining unreviewed third-party SVG into a page, where embedded scripts can execute.",
      "Editing fill colours that are actually controlled by CSS currentColor in the design system.",
      "Expecting minification here; use SVGO for production optimisation after hand-editing.",
    ],
  },
  "svg-to-data-uri-converter": {
    audience: "Frontend developers inlining small icons in CSS to save requests, or embedding SVG in emails, canvases and config files.",
    example: {
      title: "Checkmark icon as a CSS background",
      input: "A 24×24 stroke checkmark SVG, percent-encoded mode.",
      output: "A data:image/svg+xml URI plus ready CSS background and img snippets, with raw vs encoded byte sizes showing the overhead.",
      note: "Percent-encoded SVG is typically 10–30% smaller than base64 and stays partly readable; # is encoded as %23 so colours do not truncate the URI.",
    },
    tips: [
      "Inline only small, single-use icons; cached files win for large or repeated artwork.",
      "Keep the source .svg in your repo alongside the CSS so the icon remains editable.",
      "Check the size readout — over ~4 KB usually means a file is the better choice.",
    ],
    mistakes: [
      "Hand-encoding and forgetting # or < characters, producing a silently broken background.",
      "Inlining the same large illustration on every page, bloating HTML and defeating caching.",
      "Using data URIs where the icon needs CSS colour control — inline SVG markup allows currentColor, data URIs do not.",
    ],
  },
  "css-pattern-generator": {
    audience: "Web designers adding texture to heroes, cards and empty states without image assets.",
    example: {
      title: "Subtle dot grid behind a hero headline",
      input: "Polka dots, indigo on pale lavender, 28px tile.",
      output: "Seamless radial-gradient background CSS, previewed at full size, with no image request and perfect scaling on retina.",
      note: "Patterns are pure gradients sized to the tile, so they repeat without seams at any container size.",
    },
    tips: [
      "Keep pattern contrast low behind text; texture should be felt, not read.",
      "Layer the pattern over a gradient by adding the gradient as the final background layer.",
      "Use larger tiles (16px+) to avoid shimmering on high-density displays.",
    ],
    mistakes: [
      "Placing busy checkerboard/zigzag behind body text and destroying readability.",
      "Expecting the pattern colour to adapt to dark mode automatically — define both themes.",
      "Using a pattern where a photograph or illustration would communicate more.",
    ],
  },
  "accessible-color-palette-generator": {
    audience: "Designers and developers who must keep brand colours while meeting WCAG contrast requirements.",
    example: {
      title: "Finding the lightest usable brand indigo for body text",
      input: "Base colour #6366f1 generating a 12-step lightness scale.",
      output: "Each shade with contrast on white and black and AA/AAA badges — the scale shows exactly where normal-text AA (4.5:1) starts passing on white.",
      note: "Hue is preserved while lightness steps, so the accessible shade still reads as the same brand colour family.",
    },
    tips: [
      "Use the lightest passing shade for large headings and a darker one for body text to keep hierarchy.",
      "Check both columns: a shade that fails on white often passes beautifully on black for dark mode.",
      "Export the scale as CSS variables and name tokens by role, not just number.",
    ],
    mistakes: [
      "Testing contrast only at large sizes and shipping failing small text.",
      "Relying on colour alone for errors/success — add icons or text labels too.",
      "Checking brand colour on white but forgetting links on tinted card backgrounds.",
    ],
  },
  "brand-color-palette-generator": {
    audience: "Founders and designers turning one logo colour into a complete, consistent brand palette for web and print.",
    example: {
      title: "Full palette from a single indigo logo colour",
      input: "Primary #6366f1 with complementary harmony.",
      output: "Primary, secondary (opposite hue), accent, tinted dark/light neutrals with usage labels, plus primary tints/shades and CSS variable / design-token exports.",
      note: "Harmony rules come from colour theory; analogous is calm, complementary energetic, triadic playful and monochrome minimal.",
    },
    tips: [
      "Follow roughly 60% neutrals, 30% primary/secondary, 10% accent for balanced layouts.",
      "Verify text combinations with the accessible palette tool before finalising brand guidelines.",
      "Export design tokens JSON so developers and designers share identical values.",
    ],
    mistakes: [
      "Using every palette colour at equal strength, producing a rainbow instead of a brand.",
      "Choosing accent colours that clash with status colours (error red, success green) in product UI.",
      "Finalising colours on an uncalibrated screen without checking print/CMYK behaviour for physical materials.",
    ],
  },
  "pdf-page-counter": {
    audience: "Students checking assignment length, offices estimating print costs, and anyone auditing document batches.",
    example: {
      title: "Counting a semester's worth of PDFs at once",
      input: "Eight lecture PDFs dropped in together, one of them password-protected.",
      output: "Per-file page counts with sizes and title metadata, a grand total, and a clear error row for the protected file instead of a silent failure.",
      note: "Counts are physical pages; documents with restarting page labels (i, ii, 1, 2) still report their true total.",
    },
    tips: [
      "Copy the summary table into a spreadsheet for print-cost estimates per document.",
      "Check title metadata to spot misnamed files in a batch before archiving.",
      "Remove passwords in your reader first if a protected file must be counted.",
    ],
    mistakes: [
      "Trusting the last printed page number as the count when front matter restarts numbering.",
      "Assuming a file that fails to open is empty — it may be encrypted or corrupt, which the error row distinguishes.",
      "Uploading confidential documents to server-based counters when local counting exists.",
    ],
  },
  "pdf-page-reordering": {
    audience: "Anyone fixing scanned documents, assembling reports, or removing cover/blank sheets before sharing a PDF.",
    example: {
      title: "Fixing a duplex scan that came out backwards",
      input: "A 12-page scanned agreement in reverse order, plus a blank separator sheet at position 3.",
      output: "Reverse-all fixes the order in one click, the blank sheet is marked removed, and the downloaded PDF has 11 pages in reading order with text still selectable.",
      note: "Thumbnails render for the first 60 pages; longer documents still reorder by number. Bookmarks/links may not survive copying.",
    },
    tips: [
      "Use thumbnails to verify orientation and content before downloading, not just page numbers.",
      "Reset order if you lose track — the original numbering is always shown on each card.",
      "Keep the original file until the reordered version is checked page by page.",
    ],
    mistakes: [
      "Removing pages that look blank as thumbnails but contain faint stamps or signatures.",
      "Expecting internal bookmarks and cross-reference links to keep working after reordering.",
      "Reordering a signed PDF — any modification invalidates digital signatures.",
    ],
  },
  "pdf-page-label-generator": {
    audience: "Authors, students and publishers producing theses, reports and manuals with front matter and appendices.",
    example: {
      title: "Roman front matter, decimal body, lettered appendix",
      input: "A 40-page thesis: range 1 at page 1 lowercase roman, range 2 at page 6 decimal from 1, range 3 at page 36 decimal with prefix A-.",
      output: "Readers show i–v for front matter, 1–30 for the body and A-1… for the appendix in the page box and Go-to-Page dialog.",
      note: "Labels are metadata only — nothing is drawn on pages. Printed folios must come from your document editor.",
    },
    tips: [
      "Match label ranges to your printed folios so citations like “page 12” resolve correctly in readers.",
      "Use prefix-only style for cover pages that should show a label like Cover.",
      "Test in the reader your audience uses; Acrobat needs logical page numbers enabled.",
    ],
    mistakes: [
      "Expecting labels to appear printed on the page itself.",
      "Starting ranges at the wrong physical page because the cover was counted differently.",
      "Creating overlapping ranges — each start page must be unique, which the tool validates.",
    ],
  },
  "pdf-bookmark-viewer": {
    audience: "Readers navigating large manuals, developers auditing document structure, and writers rebuilding a table of contents.",
    example: {
      title: "Extracting a manual's structure for documentation",
      input: "A 300-page product manual PDF with nested bookmarks.",
      output: "The full outline tree with target page numbers, exportable as indented text for docs or JSON for tooling.",
      note: "Page numbers are physical positions; if the document uses page labels, the displayed label may differ.",
    },
    tips: [
      "Export JSON to generate a web table of contents or check heading hierarchy programmatically.",
      "Spot-check a few bookmark destinations — broken outlines often point everything at page 1.",
      "Use the outline to plan splitting a manual into chapter PDFs.",
    ],
    mistakes: [
      "Assuming no bookmarks means no structure; the printed contents page may still exist as content.",
      "Expecting to edit bookmarks here — this is a viewer/exporter, editing needs a full PDF editor.",
      "Confusing bookmark titles with headings when the outline was auto-generated from filenames.",
    ],
  },
  "pdf-rotation-inspector": {
    audience: "Anyone receiving scanned PDFs with sideways pages, or auditing mixed-orientation document batches.",
    example: {
      title: "Finding the sideways pages in a scan batch",
      input: "A 20-page scanned file where landscape tables were captured rotated.",
      output: "Summary counts per rotation (e.g. 17 pages at 0°, 3 at 90°) and a per-page table with sizes in points and millimetres; optional download with rotations reset or all rotated +90°.",
      note: "Resetting changes only the rotation flag. If content itself was captured sideways, rotating is the correct fix, not resetting.",
    },
    tips: [
      "Check page sizes alongside rotation to spot mixed A4/Letter batches before printing.",
      "Fix rotation before OCR or text extraction — sideways pages OCR poorly.",
      "Verify the downloaded copy in a second reader; viewers differ in honouring rotation flags.",
    ],
    mistakes: [
      "Resetting all rotations to 0° when pages were intentionally landscape.",
      "Assuming the reader's display equals the stored flag — inspect, don't guess.",
      "Rotating a signed PDF and invalidating its signature.",
    ],
  },
  "pdf-form-field-viewer": {
    audience: "Developers automating form filling, offices auditing government/bank forms, and testers verifying form builds.",
    example: {
      title: "Mapping fields before automating an application form",
      input: "A fillable application PDF with text fields, checkboxes, a dropdown and a signature field.",
      output: "Every field's exact name, type, current value, dropdown options and read-only status — exportable as CSV/JSON for mapping in code.",
      note: "Flat print forms and XFA forms report no fields; they need fields created in an editor before automation is possible.",
    },
    tips: [
      "Copy exact field names (including dots like applicant.name) into your filling code — guessing names is the top failure cause.",
      "Check dropdown option values; the stored value often differs from the displayed label.",
      "Note read-only fields so automation does not waste time trying to set them.",
    ],
    mistakes: [
      "Assuming a visually fillable-looking form has AcroForm fields — many are flat scans.",
      "Filling by tab order or position instead of field name, which breaks when the form is revised.",
      "Ignoring signature fields in workflows that legally require them.",
    ],
  },
  "pdf-blank-page-detector": {
    audience: "Anyone cleaning duplex scans, merged documents or print-to-PDF output with empty sheets.",
    example: {
      title: "Removing separator blanks from a scanned archive",
      input: "A 60-page scan with blank backs from duplex scanning, threshold at 0.5% ink coverage.",
      output: "Blank pages listed with per-page coverage percentages; cleaned download keeps content pages and drops the blanks.",
      note: "Detection renders each page and measures non-white pixels, so faint stamps score low — review the list and tune sensitivity before removing.",
    },
    tips: [
      "Lower the threshold if footer-only or lightly stamped pages must be kept.",
      "Check coverage values near the threshold manually; they are the judgement calls.",
      "Run detection before OCR/archiving to save processing and storage.",
    ],
    mistakes: [
      "Deleting pages with only a signature or stamp because coverage looked negligible.",
      "Using a high threshold on faint pencil-written scans and removing real content.",
      "Forgetting the original — keep it until the cleaned copy is verified.",
    ],
  },
  "document-comparison-tool": {
    audience: "Professionals reviewing contract revisions, students checking draft changes, and teams verifying document updates.",
    example: {
      title: "Spotting changes in a revised service package",
      input: "Original text promising five pages and seven-day delivery; revised text promising seven pages, free support and ten-day delivery (pasted or uploaded as PDF/TXT).",
      output: "Similarity percentage with added words highlighted green and removed words struck through red, so every wording change is visible at a glance.",
      note: "Comparison is text-only: formatting, layout and images are ignored, and PDF text comes from local extraction.",
    },
    tips: [
      "Compare the exact versions sent/received, not retyped copies, to avoid phantom diffs.",
      "Read highlighted regions in context — a single changed number or negation can flip meaning.",
      "Split very large documents into sections; comparison is capped at 20,000 words per side.",
    ],
    mistakes: [
      "Assuming 100% similarity means identical documents — formatting-only changes score as identical.",
      "Trusting multi-column PDF extraction order; compare source text when layout is complex.",
      "Overlooking deletions because attention goes to green additions — check red text too.",
    ],
  },
};
