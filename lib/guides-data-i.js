// Master batch D guides — Pakistan utilities, Islamic tools and
// YouTube/social creator tools: audience, worked example, tips,
// common mistakes. Rendered on each tool's guide page.
export const guidesI = {
  "solar-panel-calculator": {
    audience: "Homeowners in Pakistan comparing solar quotes, families tired of rising electricity bills, and anyone deciding between on-grid net metering and a hybrid system with batteries.",
    example: {
      title: "Sizing solar for a 600-unit home",
      input: "600 monthly units, 5.2 sun hours, 580W panels, 20% system losses, Rs 50 unit price, Rs 160,000 installed cost per kW.",
      output: "About a 4.8 kW requirement — nine 580W panels (5.22 kW installed) generating roughly 650 units a month, saving around Rs 30,000 monthly with a payback near 2.3 years at those inputs.",
      note: "Savings are capped at your own usage; surplus export value depends on current net-metering terms, so confirm with your distribution company.",
    },
    tips: [
      "Use your average units across summer and winter bills, not just the highest month, or you will oversize the system.",
      "Enter each installer's actual cost per kW to compare quotes fairly — panel brand, inverter type and structure quality explain most price gaps.",
      "Ask about roof direction and shading during the site survey; a shaded south roof can underperform an unshaded east-west split.",
    ],
    mistakes: [
      "Sizing from the bill amount alone without checking units — taxes and fixed charges inflate the bill beyond energy cost.",
      "Assuming every generated unit saves the full retail unit price when exported surplus is usually paid at a lower rate.",
      "Forgetting battery replacement cost in hybrid systems when judging payback.",
    ],
  },
  "ups-battery-backup-calculator": {
    audience: "Anyone running a UPS/inverter during load-shedding who wants to know if their battery will last the outage, or what size to buy next.",
    example: {
      title: "Two 200Ah batteries running a 400W load",
      input: "200Ah, 24V system, 2 batteries, 400W load (fans, lights, TV, router), 50% depth of discharge, 85% inverter efficiency, target 6 hours.",
      output: "About 5.1 hours of backup from 2,040 usable watt-hours; reaching a full 6 hours would need roughly 236Ah batteries at the same settings.",
      note: "Series wiring adds voltage while Ah stays the same — the calculator uses total watt-hours so both wirings are handled.",
    },
    tips: [
      "Measure real load: BLDC fans (~30W) instead of old fans (~75W) can nearly double backup for the same battery.",
      "Keep depth of discharge near 50% for tubular batteries to protect their lifespan.",
      "Re-test with lower efficiency (75–80%) for an ageing battery to plan conservatively.",
    ],
    mistakes: [
      "Using the naive Ah × volts ÷ watts formula and expecting that many hours — it ignores discharge limits and inverter losses.",
      "Adding fridge or motor loads without accounting for starting surge, which can trip the inverter.",
      "Mixing an old battery with a new one in series; the weaker battery limits the whole string.",
    ],
  },
  "construction-cost-calculator": {
    audience: "Families planning to build a house in Pakistan, plot owners budgeting before hiring a contractor, and anyone sanity-checking a construction quotation.",
    example: {
      title: "Double-storey house on a 5 marla plot",
      input: "1,361 sq ft covered area, 2 floors, grey structure Rs 3,200/sq ft, finishing Rs 2,800/sq ft, 5% contingency.",
      output: "Total covered area 2,722 sq ft; grey structure about Rs 87 lakh, finishing about Rs 76 lakh, and roughly Rs 1.71 crore all-in with contingency.",
      note: "Rates are editable starting points only — replace them with current local material and labour rates before budgeting.",
    },
    tips: [
      "Get grey-structure and finishing quoted separately; finishing choices (tiles, woodwork, sanitary) swing budgets the most.",
      "Keep at least 5–10% contingency — steel and cement prices can move mid-project.",
      "Confirm whether a contractor's rate includes boundary wall, gate, water tank and utility connections.",
    ],
    mistakes: [
      "Budgeting on plot area instead of covered area, which overstates or understates cost depending on design.",
      "Treating an online per-square-foot rate as a fixed quote without checking today's local prices.",
      "Forgetting map approval, society/development charges and utility connection fees outside construction cost.",
    ],
  },
  "pta-mobile-tax-calculator": {
    audience: "Overseas Pakistanis bringing phones home, buyers of imported handsets, and anyone checking whether a 'PTA approved' price premium is fair.",
    example: {
      title: "Estimating tax on a $500 imported phone",
      input: "Phone value $500, exchange rate Rs 280/$, sales tax 17%, income tax 6%, other components 0%.",
      output: "Assessed value Rs 140,000; estimated tax Rs 32,200 (23% of value), for a value-plus-tax total of Rs 172,200.",
      note: "Illustrative components only — PTA assesses by model valuation and slab; confirm the exact amount on DIRBS with the IMEI.",
    },
    tips: [
      "Check the IMEI on the official PTA DIRBS portal before paying any shop or agent.",
      "Register within the allowed window after arrival if passport-based rates apply to you.",
      "Keep the tax payment receipt (PSID) — it proves registration when reselling.",
    ],
    mistakes: [
      "Trusting a seller's verbal tax figure instead of verifying on DIRBS yourself.",
      "Assuming tax is a flat percentage — valuation slabs mean similar phones can attract different amounts.",
      "Waiting past the grace period until the IMEI is blocked, then rushing registration at worse rates.",
    ],
  },
  "vehicle-token-tax-calculator": {
    audience: "Car and motorcycle owners in Pakistan estimating annual token tax before visiting excise or paying through an app.",
    example: {
      title: "1300cc car in Punjab",
      input: "1,300cc engine, editable rate Rs 1.5 per cc per year, Rs 500 fixed charges, 1 year, no discount.",
      output: "Engine-capacity part Rs 1,950 plus Rs 500 fixed = about Rs 2,450 for the year at those illustrative rates.",
      note: "Provincial schedules differ and change; confirm the payable amount on your excise portal/app with the registration number.",
    },
    tips: [
      "Check for early-payment or multi-year discounts your province is currently offering and enter the percentage.",
      "Pay through official channels (ePay/PSID, excise apps) so the payment reflects against your vehicle.",
      "Clear token tax before selling — buyers check arrears and deduct them from the price.",
    ],
    mistakes: [
      "Using another province's rate schedule for your vehicle.",
      "Forgetting arrears and late penalties, which this estimator cannot know.",
      "Assuming filer/non-filer status makes no difference where provincial rules apply it.",
    ],
  },
  "gas-bill-calculator": {
    audience: "Domestic SNGPL and SSGC consumers who want to predict their gas bill, understand slab pricing, or check whether a bill looks wrong.",
    example: {
      title: "Estimating a 1.2 hm³ winter bill",
      input: "1.2 hm³ consumed, slab rates Rs 200 / 300 / 600 / 1,100 per hm³, Rs 500 fixed charges, 18% GST.",
      output: "Slab charges: 0.5×200 + 0.5×300 + 0.2×600 = Rs 370; plus fixed charges and GST gives an estimated bill of about Rs 1,027.",
      note: "Copy slab rates from your latest bill — protected and non-protected tariffs differ and OGRA revises them.",
    },
    tips: [
      "Photograph your meter reading monthly so you can dispute estimated readings with evidence.",
      "Watch the slab boundary in winter: a little extra usage can price many units at the higher slab.",
      "Check whether you are in the protected category — it changes rates significantly.",
    ],
    mistakes: [
      "Entering cubic metres instead of hm³ (divide m³ by 100).",
      "Comparing bills across tariff revisions and assuming the meter is faulty.",
      "Ignoring fixed charges and GST, which apply even at low usage.",
    ],
  },
  "installment-calculator": {
    audience: "Buyers of phones, bikes and appliances on qist plans, and anyone comparing shop installments against bank financing.",
    example: {
      title: "Rs 120,000 phone on 12 monthly qists",
      input: "Cash price Rs 120,000, 20% down payment, 12 months, 24% yearly flat markup.",
      output: "Down payment Rs 24,000, financed Rs 96,000, markup Rs 23,040, monthly qist Rs 9,920, total payable Rs 143,040.",
      note: "Switch to reducing-balance mode to see how much cheaper the same 24% rate is when charged only on the remaining balance.",
    },
    tips: [
      "Always compare total payable for the same months, not just the monthly qist.",
      "Ask whether the quoted markup is flat or reducing balance — the same percentage costs very differently.",
      "Add processing and documentation fees to the price before calculating.",
    ],
    mistakes: [
      "Choosing more months for a smaller qist without noticing the higher total markup.",
      "Forgetting the down payment when comparing 'total cost' between offers.",
      "Signing without a written schedule of qist amount, due dates and late fees.",
    ],
  },
  "mdcat-aggregate-calculator": {
    audience: "MDCAT candidates estimating their merit aggregate for MBBS/BDS admission and setting target test scores.",
    example: {
      title: "Strong FSc, 170 in MDCAT",
      input: "Matric 1000/1100, FSc 1020/1100, MDCAT 170/200, weights 10% / 40% / 50%.",
      output: "Matric contributes 9.09 points, FSc 37.09, MDCAT 42.50 — aggregate about 88.68%.",
      note: "Closing merits vary by province, college and category; compare with previous years and follow current PMDC/provincial notices.",
    },
    tips: [
      "Try target MDCAT scores to see exactly what you need for your desired college's last closing merit.",
      "Remember FSc carries 40% — improving board marks can matter as much as test prep.",
      "Enter exact totals from your result cards; boards differ (1100 vs 1200).",
    ],
    mistakes: [
      "Using raw marks instead of percentages when totals differ between matric, FSc and test.",
      "Applying another province's weightage or an outdated formula.",
      "Treating last year's closing merit as a guarantee for this year.",
    ],
  },
  "ecat-aggregate-calculator": {
    audience: "Engineering aspirants applying to UET and ECAT-based universities who want their merit aggregate and score targets.",
    example: {
      title: "1000 in matric and FSc, 300 in ECAT",
      input: "Matric 1000/1100, intermediate 1000/1100, ECAT 300/400, weights 25% / 45% / 30%.",
      output: "Matric 22.73 points, intermediate 40.91, ECAT 22.50 — aggregate about 86.14%.",
      note: "Confirm your university/campus formula in the current admission notice; edit weights here if it differs.",
    },
    tips: [
      "Each extra 1% in intermediate adds 0.45 aggregate points; in ECAT it adds 0.30 — plan effort accordingly.",
      "DAE students: enter DAE marks in the intermediate fields and check DAE-specific rules.",
      "Test several ECAT scores to set a realistic target for competitive programmes like CS and EE.",
    ],
    mistakes: [
      "Using MDCAT weightage (10/40/50) for engineering admission.",
      "Forgetting Hafiz-e-Quran or other additional marks where the notice grants them.",
      "Assuming one campus's closing merit applies to all campuses and programmes.",
    ],
  },
  "prayer-times": {
    audience: "Muslims planning their day around namaz, travellers checking timings in a new city, and families coordinating Sehri/Iftar in Ramadan.",
    example: {
      title: "Today's timings for Lahore",
      input: "City Lahore, country Pakistan, Karachi calculation method, today's date.",
      output: "Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha times with a live countdown to the next prayer and the Hijri date.",
      note: "Calculated start times — your masjid's jamaat time is usually a few minutes later; follow the local timetable for congregation.",
    },
    tips: [
      "Use the Karachi method in Pakistan; switch methods when travelling to match local practice.",
      "Check tomorrow's Fajr the night before during Ramadan to plan Sehri.",
      "Copy the timings into a family group message in one tap.",
    ],
    mistakes: [
      "Treating calculated Maghrib as Iftar time without local confirmation in Ramadan.",
      "Using the wrong calculation method for your region and wondering why times differ.",
      "Forgetting the tool needs internet — it fetches from the free Aladhan API each search.",
    ],
  },
  "hijri-calendar-converter": {
    audience: "Anyone converting Islamic dates for Ramadan planning, Eid, Nikah invitations, documents, or checking a Hijri birthday/anniversary.",
    example: {
      title: "When does 1 Ramadan 1447 fall?",
      input: "Hijri day 1, month Ramadan, year 1447 in the Hijri → Gregorian converter.",
      output: "The corresponding Gregorian date in the calculated Islamic calendar, with the weekday.",
      note: "Actual Ramadan start depends on moon sighting and official announcement, so allow ±1 day.",
    },
    tips: [
      "Convert both directions to double-check important dates before printing invitations.",
      "Plan Ramadan leave with a one-day buffer on either side.",
      "Use the Arabic month display when sharing dates with family elders.",
    ],
    mistakes: [
      "Announcing Eid or Ramadan dates from a calculator before the official moon-sighting announcement.",
      "Entering day 30 for a month that has 29 days in the calculated calendar — the tool will tell you it doesn't exist.",
      "Confusing Hijri year length (about 354 days) with the Gregorian year when estimating future dates.",
    ],
  },
  "qibla-direction": {
    audience: "Muslims at home, travelling, or setting up a prayer space who need the exact direction of the Kaaba from their location.",
    example: {
      title: "Qibla from Lahore",
      input: "Preset city Lahore, Pakistan (31.5497, 74.3436).",
      output: "Bearing about 260° from true north — west-southwest — with Makkah roughly 3,800 km away, shown on a visual compass.",
      note: "Bearing is from true north; phone compasses show magnetic north and suffer interference, so calibrate carefully.",
    },
    tips: [
      "Use 'Use my location' outdoors for the most precise bearing at your exact spot.",
      "Cross-check with a map: draw a line from your home toward Makkah and compare with landmarks.",
      "Mark the Qibla direction permanently in a new home's prayer corner once verified.",
    ],
    mistakes: [
      "Assuming Qibla is due west everywhere in Pakistan — Karachi is near 268°, northern areas closer to 256°.",
      "Trusting an uncalibrated phone compass next to electronics or metal furniture.",
      "Swapping latitude and longitude when entering coordinates manually.",
    ],
  },
};

Object.assign(guidesI, {
  "tasbeeh-counter": {
    audience: "Anyone doing daily dhikr, after-prayer tasbeeh, or long wird sessions who prefers a phone counter over physical beads.",
    example: {
      title: "After-Fajr tasbeeh, 33 each",
      input: "Dhikr SubhanAllah, target 33, tapping the big button for each recitation.",
      output: "Count rises to 33, a round completes with a gentle vibration, and counting continues into the next round while total and rounds are tracked.",
      note: "Switch dhikr between rounds (SubhanAllah, Alhamdulillah, Allahu Akbar) without losing the session total view.",
    },
    tips: [
      "Set the target before starting so rounds complete automatically.",
      "Use custom dhikr for personal duas you repeat a set number of times.",
      "Copy the summary if you keep a daily dhikr journal.",
    ],
    mistakes: [
      "Refreshing or closing the page mid-session — the count lives only on the open page.",
      "Expecting vibration on iPhone; iOS Safari does not support the vibration API.",
      "Tapping so fast the count runs ahead of actual recitation — the counter is a servant, not the goal.",
    ],
  },
  "youtube-title-generator": {
    audience: "YouTubers and Shorts creators who film first and struggle with titles later, including Roman Urdu channels targeting Pakistani viewers.",
    example: {
      title: "Titles for a saving-money video",
      input: "Topic 'saving money on a small salary', mixed styles.",
      output: "A batch like '7 Saving Money on a Small Salary Tips That Actually Work', 'Nobody Tells You This About Saving Money on a Small Salary', each with character count.",
      note: "Edit the winner so it honestly matches your video; misleading titles kill retention.",
    },
    tips: [
      "Keep titles near 40–60 characters so mobile viewers see them fully.",
      "Put the searchable keyword early; curiosity words can follow.",
      "Generate in Roman Urdu style when your audience searches in Roman Urdu.",
    ],
    mistakes: [
      "Copying a title that promises more than the video delivers.",
      "Stuffing every keyword into one long title that gets truncated.",
      "Using ALL CAPS for the whole title — it reads as spam.",
    ],
  },
  "thumbnail-text-generator": {
    audience: "Creators designing thumbnails who need two to four bold words that survive being shrunk to phone size.",
    example: {
      title: "Text for a weight-loss video",
      input: "Topic/result 'lost 10 kg', mixed tone.",
      output: "Options like 'LOST 10 KG!', 'IT ACTUALLY WORKED!', 'BEFORE → AFTER' with word counts.",
      note: "Pair with one clear facial expression or result image; text alone rarely carries a thumbnail.",
    },
    tips: [
      "Test the thumbnail at tiny size — if you can't read it, simplify.",
      "Make thumbnail text complement the title instead of repeating it.",
      "Use the warning tone sparingly so it keeps its punch.",
    ],
    mistakes: [
      "Writing a full sentence on the thumbnail.",
      "Low-contrast text over a busy photo background.",
      "Placing key words bottom-right where YouTube overlays the duration.",
    ],
  },
  "channel-name-generator": {
    audience: "New creators naming a YouTube channel, especially Pakistani creators choosing between English, brandable and Roman Urdu names.",
    example: {
      title: "Naming a finance channel",
      input: "Keyword 'finance', mixed styles.",
      output: "Ideas across styles: 'Finance Explained', 'Financewise', 'Finance Seekho', 'Asaan Finance' and more, ready to shortlist.",
      note: "Check handle availability on YouTube, Instagram and TikTok before printing anything.",
    },
    tips: [
      "Say the name aloud — if listeners would misspell it, keep looking.",
      "Prefer names that still fit if your topics broaden in two years.",
      "Claim the same handle everywhere for consistent branding.",
    ],
    mistakes: [
      "Adding random numbers and underscores because the clean name was taken.",
      "Copying a big channel's name with one letter changed.",
      "Choosing a name tied to a single trend or product.",
    ],
  },
  "video-hook-generator": {
    audience: "YouTubers and Shorts creators who lose viewers in the first seconds and want stronger opening lines.",
    example: {
      title: "Hook for a new-channel video",
      input: "Topic 'starting a YouTube channel', audience 'complete beginners', pain 'no views after months of uploading'.",
      output: "Lines like 'Tired of no views after months of uploading? Watch this before you try anything else.'",
      note: "Deliver the first payoff quickly after the hook or retention still drops.",
    },
    tips: [
      "Film the hook last, once you know exactly what the video delivers.",
      "Read hooks aloud and pick the one you can say with real energy.",
      "For Shorts, land the hook in the first 1–2 seconds and loop the ending.",
    ],
    mistakes: [
      "Opening with channel greetings and life story before any value.",
      "Promising a secret the video never reveals.",
      "Using the same hook formula on every video until viewers tune out.",
    ],
  },
  "youtube-thumbnail-maker": {
    audience: "Creators who need a quick, clean 1280×720 thumbnail without Photoshop or paid design tools.",
    example: {
      title: "Bold result thumbnail",
      input: "Text 'IT WORKED!', sub-line '30 days later…', dark blue-to-brown gradient, white text, black outline, 150px font.",
      output: "A ready-to-upload 1280×720 PNG with huge outlined text readable at mobile size.",
      note: "Upload a photo background for a personal touch; a dark overlay keeps text readable automatically.",
    },
    tips: [
      "Keep to two to four words and the largest font that fits.",
      "Avoid the bottom-right corner — YouTube puts the duration badge there.",
      "Check contrast: light text with dark outline works on almost any background.",
    ],
    mistakes: [
      "Shrinking font to fit a long sentence instead of shortening the text.",
      "Using a busy photo with no overlay so text disappears.",
      "Exporting the wrong size and letting YouTube stretch or crop it.",
    ],
  },
  "social-media-post-maker": {
    audience: "Small businesses, freelancers and page admins making daily Facebook, Instagram and X posts without a designer.",
    example: {
      title: "Daily business post for Facebook",
      input: "Facebook size 1200×630, headline 'Your Business Deserves a Website', sub-text about professional websites, brand 'HamzixTech', navy-to-green gradient.",
      output: "A crisp 1200×630 PNG ready to post, with headline, supporting line and brand name placed cleanly.",
      note: "Switch platform size and re-download the same design for Instagram and X.",
    },
    tips: [
      "One message per post — headline short enough to read in a scrolling feed.",
      "Keep brand name consistent in wording and colour across posts.",
      "Use your own shop/product photo as background for authenticity.",
    ],
    mistakes: [
      "Posting a square design where the platform crops it awkwardly.",
      "Cramming price lists and paragraphs into one graphic.",
      "Changing colours and fonts every post so the page looks unbranded.",
    ],
  },
  "profile-picture-maker": {
    audience: "Creators, freelancers and businesses who need a clean circular DP for YouTube, Facebook, WhatsApp or Instagram.",
    example: {
      title: "Initials avatar for a brand",
      input: "Initials mode, name 'Hamzix Tech', navy background, white letters, green ring 28px.",
      output: "A 1024×1024 PNG circle with 'HT' centred and a green ring, transparent corners.",
      note: "Photo mode does the same with your picture — zoom and position so your face fills the circle.",
    },
    tips: [
      "Use a close-up photo; distant full-body shots become unrecognisable in a small circle.",
      "A coloured ring helps your DP stand out in comment sections.",
      "Keep the same DP across platforms so followers recognise you.",
    ],
    mistakes: [
      "Uploading a rectangular photo and letting each platform crop it differently.",
      "Busy backgrounds that distract at small sizes.",
      "Low-resolution source photos that look blurry on channel pages.",
    ],
  },
  "youtube-earnings-calculator": {
    audience: "Aspiring and growing YouTubers estimating ad income, and businesses valuing a channel sponsorship.",
    example: {
      title: "500k monthly views at $1–$3 RPM",
      input: "500,000 monthly views, RPM low $1, high $3, shown in PKR at Rs 280/$ .",
      output: "Roughly Rs 140,000–420,000 per month from ads, about Rs 4,700–14,000 per day.",
      note: "RPM depends on niche and audience country; check YouTube Studio for your real figure.",
    },
    tips: [
      "Use a low–high RPM range for honest planning instead of one optimistic number.",
      "English finance/tech audiences can have RPM many times higher than local entertainment.",
      "Remember sponsorships and affiliates often exceed ad income for small channels.",
    ],
    mistakes: [
      "Multiplying views by CPM instead of RPM — CPM is advertiser cost before YouTube's share.",
      "Assuming US RPM for a Pakistani audience.",
      "Treating a viral month as the new normal income.",
    ],
  },
  "engagement-rate-calculator": {
    audience: "Creators, social media managers and brands judging whether an account's audience actually interacts.",
    example: {
      title: "25k followers, last 10 posts",
      input: "25,000 followers, 10 posts, 8,500 likes, 640 comments, 320 shares, 540 saves, 180,000 reach.",
      output: "1,000 interactions per post on average — 4.0% engagement by followers (good) and about 5.6% by reach.",
      note: "Benchmarks are rough; compare with similar-sized accounts in your niche.",
    },
    tips: [
      "Average 10–20 posts so one viral or flop post doesn't distort the rate.",
      "Report both by-followers and by-reach rates to brands when possible.",
      "Saves and shares signal value better than likes alone — watch their share.",
    ],
    mistakes: [
      "Judging a 500k account by the same rate as a 5k account.",
      "Counting giveaway-inflated interactions as normal engagement.",
      "Buying followers, which crushes engagement rate and brand trust.",
    ],
  },
  "cpm-calculator": {
    audience: "Advertisers, media buyers and creators pricing sponsorships or comparing YouTube/Facebook ad costs.",
    example: {
      title: "What CPM did that campaign get?",
      input: "Cost $500, impressions 250,000, calculate CPM.",
      output: "CPM = (500 ÷ 250,000) × 1,000 = $2.00 per thousand impressions.",
      note: "Switch modes to estimate impressions from a budget or cost from a target CPM.",
    },
    tips: [
      "Compare CPM only within similar niches, countries and seasons — Q4 is pricier.",
      "Pair CPM with click/action metrics when the goal is sales.",
      "Use the impressions mode to sanity-check a brand's promised reach.",
    ],
    mistakes: [
      "Confusing CPM with RPM when estimating creator earnings.",
      "Comparing a finance audience CPM with an entertainment CPM as if equal value.",
      "Forgetting that impressions are not unique people — frequency matters.",
    ],
  },
});
