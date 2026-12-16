// Guide content for master batch C tools: who each tool is for, a worked
// example, pro tips and common mistakes. Rendered on each tool's guide page.
export const guidesH = {
  "break-even-calculator": {
    audience: "Shop owners, online sellers, café and small-manufacturing founders deciding whether a product line can pay its rent, and students learning contribution analysis.",
    example: {
      title: "How many shirts must a small clothing label sell each month?",
      input: "Fixed costs Rs 300,000 (rent, two salaries, utilities), selling price Rs 2,500 per shirt, variable cost Rs 1,500 (fabric, stitching, packaging, delivery), current sales 450 shirts.",
      output: "Contribution Rs 1,000 per shirt (40% margin), break-even 300 shirts / Rs 750,000 revenue, margin of safety 33.3%, and profit of Rs 150,000 at current volume.",
      note: "Break-even units are rounded up in the headline figure because partial units cannot be sold; the exact value is shown alongside for planning.",
    },
    tips: [
      "Re-run the numbers at a 10% lower price before any discount campaign — break-even volume rises faster than intuition suggests because contribution shrinks.",
      "Split fixed costs honestly: a cost that steps up when volume doubles (a second delivery rider) belongs in a second scenario, not hidden in variable cost.",
      "Track margin of safety monthly; a shrinking percentage warns you before losses arrive, even while you are still profitable.",
    ],
    mistakes: [
      "Putting per-unit costs like packaging and payment fees into fixed costs, which understates variable cost and flatters break-even.",
      "Using the list price while most sales happen at a discount — use the average realised price instead.",
      "Treating break-even as a target rather than a floor; a business that only breaks even has nothing for tax, reinvestment or the owner.",
    ],
  },
  "markup-calculator": {
    audience: "Retailers, wholesalers, e-commerce sellers and anyone setting prices from supplier cost who needs markup and margin kept straight.",
    example: {
      title: "Pricing a product bought for Rs 800",
      input: "Cost Rs 800 per unit with a 50% markup selected.",
      output: "Selling price Rs 1,200, profit Rs 400 per unit — a 50% markup but only a 33.3% gross margin.",
      note: "Switching to price mode and entering Rs 1,200 returns the same pair of percentages, which is a quick way to audit an existing price list.",
    },
    tips: [
      "Decide the margin you need first (to cover overheads), then convert: markup = margin ÷ (1 − margin). A 40% margin needs a 66.7% markup.",
      "Build the full landed cost — freight, customs, packaging, marketplace commission — into the cost field before applying markup.",
      "Keep a small table of markup→margin equivalents near your price list; staff quoting “50% profit” usually mean markup.",
    ],
    mistakes: [
      "Assuming 50% markup means 50% of the selling price is profit; it is 33.3%, and the missing 16.7 points often exceed the whole net profit.",
      "Applying markup to the supplier invoice while ignoring per-unit delivery and returns costs.",
      "Discounting from a markup-based price without checking the margin floor — a 30% discount wipes out a 50% markup entirely.",
    ],
  },
  "commission-calculator": {
    audience: "Sales representatives checking their payslip, sales managers modelling incentive plans, and freelancers or agents paid a percentage of deals.",
    example: {
      title: "A rep's month with base pay and a quota bonus",
      input: "Sales Rs 2,500,000 at 5% commission, base pay Rs 80,000, bonus Rs 50,000 for reaching Rs 2,000,000 in sales.",
      output: "Commission Rs 125,000, bonus earned, total pay Rs 255,000, and an effective rate of 7% on sales.",
      note: "If sales were Rs 1,900,000 the bonus would show as not earned and the calculator states exactly how much more selling would have triggered it.",
    },
    tips: [
      "Confirm whether your contract pays commission on invoiced, collected or net-of-returns sales, and enter that figure — it changes the result more than the rate does.",
      "Model tiered plans by running the calculator once per tier and adding the commission amounts.",
      "Compare job offers on effective rate and total pay at realistic sales levels, not on the headline commission percentage.",
    ],
    mistakes: [
      "Entering the rate as a decimal (0.05) when the field expects a percentage (5) — the result becomes one-hundredth of the truth.",
      "Counting the quota bonus in months where the target was missed; the calculator only adds it when sales reach the target.",
      "Forgetting clawbacks: commission on sales later returned or unpaid is often deducted next period.",
    ],
  },
  "hourly-rate-calculator": {
    audience: "Freelance designers, developers, writers and consultants setting or raising their rate, and agency owners sanity-checking charge-out rates.",
    example: {
      title: "A developer targeting Rs 2.4 million a year",
      input: "Desired income Rs 2,400,000, expenses Rs 360,000, 40 hours/week, 48 weeks, 65% utilisation, 25% buffer.",
      output: "About 1,248 billable hours a year, gross revenue needed Rs 3,450,000, required hourly rate roughly Rs 2,764 and a day rate near Rs 22,115.",
      note: "The buffer is meant to absorb tax, unpaid gaps between projects and savings; increase it if your tax bill or bench time is larger.",
    },
    tips: [
      "Measure your real utilisation for a month before trusting the output — most freelancers overestimate billable hours by a wide margin.",
      "Quote the calculated rate as your floor, then price projects on value where the client outcome justifies more.",
      "Revisit the rate annually: expenses, tax and your income target all move, and last year's rate quietly becomes this year's pay cut.",
    ],
    mistakes: [
      "Assuming 100% utilisation (40 billable hours every week), which produces a rate that cannot survive admin, marketing and revisions.",
      "Forgetting holidays and sick days — 52 working weeks is a fantasy that understates the rate by about 8%.",
      "Copying a competitor's rate from a cheaper or richer market instead of deriving your own floor.",
    ],
  },
  "freelance-project-pricing-calculator": {
    audience: "Freelancers and small studios quoting fixed-price projects — websites, branding, content, video — who want a defensible number and deposit split.",
    example: {
      title: "Quoting a small business website",
      input: "60 estimated hours at Rs 3,500/hour, 15% contingency, Rs 15,000 expenses (theme, stock photos), no rush fee, 40% deposit.",
      output: "Labour Rs 210,000, contingency Rs 31,500, total quote Rs 256,500, deposit Rs 102,600 upfront and Rs 153,900 on delivery.",
      note: "The effective hourly rate shown includes contingency and expenses; if the project runs clean, that surplus is your reward for estimating well.",
    },
    tips: [
      "Estimate hours bottom-up (discovery, design, build, revisions, launch, meetings) rather than guessing one round number.",
      "Raise contingency for vague briefs and new clients; lower it only when the scope is written down and signed.",
      "Put the deposit and the balance trigger (“on delivery of final files”) in writing before starting — the calculator gives you the figures, the contract gives them teeth.",
    ],
    mistakes: [
      "Quoting hours × rate with no contingency, so the first round of unexpected revisions comes straight out of your pocket.",
      "Absorbing pass-through expenses like fonts, plugins and ad spend instead of listing them in the quote.",
      "Starting work with no deposit for a new client; 30–50% upfront is standard and filters out non-serious buyers.",
    ],
  },
  "revenue-growth-calculator": {
    audience: "Business owners reporting growth to partners or lenders, marketers judging campaign impact over several periods, and students learning CAGR.",
    example: {
      title: "Three years of shop revenue",
      input: "Revenue grew from Rs 4,000,000 to Rs 6,500,000 over 3 years.",
      output: "Total growth 62.5% (Rs 2,500,000), CAGR about 17.6% per year, and a next-year projection near Rs 7,642,000 if that rate holds.",
      note: "CAGR smooths the path — actual years may have swung widely; check year-by-year figures before promising the projection to anyone.",
    },
    tips: [
      "Use CAGR, not the average of yearly percentages, whenever you compare growth across different time spans.",
      "Choose start and end points that are typical periods; a one-off bulk order in the base year makes all later growth look weak.",
      "Pair revenue CAGR with margin trend — fast growth bought with heavy discounting can still destroy profit.",
    ],
    mistakes: [
      "Dividing total growth by the number of years (62.5 ÷ 3 = 20.8%) and calling it the annual rate; compounding makes the true CAGR lower.",
      "Measuring growth from a zero or near-zero base, which produces meaningless triple-digit percentages.",
      "Treating the next-period projection as a forecast rather than a mechanical extension of the past rate.",
    ],
  },
  "depreciation-calculator": {
    audience: "Small-business owners and bookkeepers recording asset depreciation, students comparing methods, and anyone estimating an asset's book value.",
    example: {
      title: "A Rs 1.2 million machine over five years",
      input: "Cost Rs 1,200,000, salvage value Rs 200,000, life 5 years, straight-line method.",
      output: "Depreciable amount Rs 1,000,000, expense Rs 200,000 every year, book value stepping down to Rs 200,000 at the end of year 5.",
      note: "Switching to double declining balance front-loads the expense (Rs 480,000 in year 1) while ending at the same salvage value.",
    },
    tips: [
      "Match the method to how the asset loses value: vehicles and computers suit declining balance; furniture and buildings suit straight-line.",
      "Set salvage value realistically — an optimistic residual understates yearly expense and overstates profit.",
      "Keep the schedule with the asset register so your accountant can reconcile book value at year end without rebuilding it.",
    ],
    mistakes: [
      "Depreciating below salvage value or past the useful life because the schedule was never capped.",
      "Confusing book value with market value; a fully depreciated machine can still sell for real money.",
      "Assuming the accounting method is automatically accepted for tax — many jurisdictions prescribe their own rates and pools.",
    ],
  },
  "inventory-turnover-calculator": {
    audience: "Retailers, wholesalers, pharmacies, spare-parts dealers and e-commerce sellers who need to know whether stock is moving or gathering dust.",
    example: {
      title: "A general store's yearly stock movement",
      input: "COGS Rs 9,600,000, opening inventory Rs 1,400,000, closing inventory Rs 1,800,000.",
      output: "Average inventory Rs 1,600,000, turnover 6× per year, stock held about 61 days (8.7 weeks) on average.",
      note: "Inventory values must be at cost, not selling price, to match COGS in the numerator.",
    },
    tips: [
      "Calculate turnover per category, not just store-wide — fast groceries can hide dead electronics stock in the average.",
      "Watch the trend alongside gross margin: rising turnover with falling margin may mean you are discounting to move stock.",
      "Use days-in-inventory when negotiating supplier credit; if stock sits 61 days, 30-day payment terms leave a cash gap to finance.",
    ],
    mistakes: [
      "Using sales revenue instead of COGS, which inflates turnover by your markup and hides slow stock.",
      "Using only the closing inventory figure, especially right after a big delivery or a clearance sale.",
      "Chasing the highest possible turnover until shelves sit empty and customers leave without buying.",
    ],
  },
  "cash-flow-calculator": {
    audience: "Founders, shop owners and freelancers who need to know how long cash lasts at the current burn rate — before the bank balance tells them the hard way.",
    example: {
      title: "A small agency spending more than it collects",
      input: "Balance Rs 850,000, monthly inflows Rs 620,000, monthly outflows Rs 705,000.",
      output: "Net burn Rs 85,000 a month, balance after 6 months Rs 340,000, and runway of exactly 10 months if nothing changes.",
      note: "The projection assumes flat monthly figures; average irregular costs like annual insurance and tax instalments into the outflow.",
    },
    tips: [
      "Test one lever at a time — deposits from clients, 15-day payment terms, pausing a subscription — and watch runway move.",
      "Separate timing problems (profitable but paid late) from structural ones (outflows permanently above inflows); they need different fixes.",
      "Keep at least three months of outflows as a buffer target once cash flow turns positive.",
    ],
    mistakes: [
      "Counting invoiced sales as inflow before customers actually pay — cash flow follows the bank, not the invoice book.",
      "Forgetting owner drawings, loan instalments and tax payments in outflows.",
      "Assuming a single good month fixes the trend; runway maths needs typical months, not best months.",
    ],
  },
  "unit-economics-calculator": {
    audience: "E-commerce sellers, subscription businesses, restaurants and product managers checking whether one sale genuinely makes money before scaling.",
    example: {
      title: "An online store's average order",
      input: "Price Rs 1,800, variable cost Rs 1,150 per order, 900 orders in the month, fixed costs Rs 420,000.",
      output: "Contribution Rs 650 per order (36.1%), total contribution Rs 585,000, net profit Rs 165,000, break-even at 647 orders.",
      note: "Variable cost should include product, packaging, delivery subsidy, payment fees and marketplace commission for one order.",
    },
    tips: [
      "Recalculate unit economics whenever ad costs, courier rates or supplier prices change — small per-unit shifts compound over hundreds of orders.",
      "Compare contribution per unit across products and push marketing toward the lines that fund fixed costs fastest.",
      "If contribution is healthy but profit is negative, the problem is volume or fixed costs, not pricing — the break-even figure shows which.",
    ],
    mistakes: [
      "Leaving per-order costs (returns, COD fees, support time) out of variable cost, overstating contribution.",
      "Scaling advertising on a product with negative contribution, where every extra sale deepens the loss.",
      "Averaging across all products so a loss-making line hides inside a profitable catalogue.",
    ],
  },
  "customer-acquisition-cost-calculator": {
    audience: "Marketers, founders and agency owners deciding whether a channel earns its budget, and anyone preparing growth numbers for investors.",
    example: {
      title: "A month of ads and sales effort",
      input: "Sales + marketing spend Rs 450,000, 320 new customers, 2,100 leads generated.",
      output: "CAC about Rs 1,406 per customer, cost per lead roughly Rs 214, and lead-to-customer conversion of 15.2%.",
      note: "Spend includes the acquisition share of salaries; ad spend alone would understate CAC and overstate channel performance.",
    },
    tips: [
      "Measure CAC per channel (Meta ads, Google, referrals) as well as blended — blended figures hide the channel that is bleeding money.",
      "Match spend to the customers it produced; if conversion lags a month, quarterly CAC is more honest than monthly.",
      "Always read CAC next to lifetime value: CAC rising is fine if CLV rises faster.",
    ],
    mistakes: [
      "Excluding salaries, tools and agency fees so CAC reflects only the ad invoice.",
      "Dividing by total customers including repeat buyers instead of new customers acquired.",
      "Celebrating a low CAC from discount-driven buyers who never return — cheap customers can be the most expensive kind.",
    ],
  },
  "customer-lifetime-value-calculator": {
    audience: "Subscription businesses, retailers with repeat buyers, clinics, salons and any marketer deciding how much a new customer is worth paying for.",
    example: {
      title: "A repeat-purchase retail customer",
      input: "Average purchase Rs 4,500, 6 purchases a year, 3-year lifespan, 35% gross margin, CAC Rs 9,000.",
      output: "Lifetime revenue Rs 81,000, lifetime gross profit Rs 28,350, LTV:CAC about 3.2:1, and CAC payback in roughly 11.4 months.",
      note: "The model is undiscounted and assumes steady behaviour; sanity-check lifespan against real repeat-purchase data before raising ad budgets.",
    },
    tips: [
      "Segment CLV by acquisition channel and first product — averages hide the cohorts that actually fund growth.",
      "Improving retention (lifespan) usually lifts CLV more cheaply than chasing new customers; test a 10% lifespan increase here.",
      "Use gross-profit CLV, not revenue CLV, when setting maximum CAC or bid limits.",
    ],
    mistakes: [
      "Using revenue CLV against CAC, which pretends product costs do not exist and inflates allowable ad spend.",
      "Guessing a 10-year lifespan for a new business with no retention data.",
      "Ignoring payback period: even profitable CLV can strain cash if CAC takes two years to recover.",
    ],
  },
  "scientific-notation-converter": {
    audience: "Science and maths students, lab technicians, engineers and programmers converting between plain numbers, standard form and e-notation.",
    example: {
      title: "Writing 4,500,000 and 0.000032 compactly",
      input: "Plain number 4500000 in “to scientific” mode; then 0.000032.",
      output: "4.5 × 10^6 (engineering form also 4.5 × 10^6), and 3.2 × 10^-5 (engineering form 32 × 10^-6).",
      note: "Engineering notation forces exponents to multiples of three so they line up with kilo, mega, milli and micro prefixes.",
    },
    tips: [
      "Count decimal moves carefully: moving the point left gives a positive exponent, right gives a negative one.",
      "In code, 4.5e6 and 4.5 × 10^6 are identical — the converter shows the e-notation form for copy-paste.",
      "Keep significant figures in the mantissa; 4.50 × 10^6 claims more precision than 4.5 × 10^6.",
    ],
    mistakes: [
      "Writing a mantissa of 45 × 10^5 and calling it scientific notation — the mantissa must be at least 1 and below 10.",
      "Flipping the exponent sign for small numbers: 0.000032 is 3.2 × 10^-5, not 10^5.",
      "Expanding huge exponents into thousands of digits instead of keeping the compact form.",
    ],
  },
  "matrix-calculator": {
    audience: "Linear algebra students, engineering and computer-science learners, and anyone checking matrix homework or transformation maths.",
    example: {
      title: "Multiplying two 2×2 matrices",
      input: "A = [[2, 3], [1, 4]] and B = [[5, 6], [7, 8]], operation A × B.",
      output: "Result [[31, 36], [33, 38]] — each entry is a row of A dotted with a column of B, e.g. 2×5 + 3×7 = 31.",
      note: "Determinant mode on the same A gives 2×4 − 3×1 = 5, so A is invertible.",
    },
    tips: [
      "Check dimensions before multiplying: columns of A must equal rows of B, and the result takes A's rows and B's columns.",
      "Verify hand calculations entry by entry against the result grid; one sign slip is the usual culprit.",
      "Use transpose to turn a 2×3 data table into 3×2 when a formula expects the other orientation.",
    ],
    mistakes: [
      "Multiplying matrices element-by-element like addition — multiplication pairs rows with columns.",
      "Assuming A × B equals B × A; matrix multiplication is not commutative.",
      "Asking for the determinant of a non-square matrix, which does not exist.",
    ],
  },
  "gcd-calculator": {
    audience: "Maths students simplifying fractions, teachers demonstrating the Euclidean algorithm, and programmers or puzzle-solvers needing exact common divisors.",
    example: {
      title: "Simplifying the fraction 48/180",
      input: "Integers 48, 180.",
      output: "GCD 12, with steps 180 = 3 × 48 + 36, 48 = 1 × 36 + 12, 36 = 3 × 12 + 0 — so 48/180 simplifies to 4/15.",
      note: "More than two numbers work too: the GCD is folded across the whole list.",
    },
    tips: [
      "Divide numerator and denominator by the GCD to get a fraction in lowest terms in one step.",
      "A GCD of 1 means the numbers are coprime — useful for gear design and cryptography basics.",
      "For splitting items into equal groups with none left over, the GCD is the largest possible group size.",
    ],
    mistakes: [
      "Entering decimals; clear the decimal point first (0.48 and 1.80 → 48 and 180).",
      "Expecting GCD(0, 0) to have an answer — every integer divides zero, so no greatest exists.",
      "Confusing GCD with LCM: GCD divides both numbers, LCM is divided by both numbers.",
    ],
  },
  "lcm-calculator": {
    audience: "Students adding fractions, anyone scheduling repeating events, and programmers working with cycles, gears or common denominators.",
    example: {
      title: "When do three buses leave together again?",
      input: "Integers 12, 18, 30 (minutes between departures).",
      output: "LCM 180 — all three buses depart together every 180 minutes (3 hours).",
      note: "For two numbers the calculator also shows the GCD and verifies GCD × LCM = a × b.",
    },
    tips: [
      "Use LCM as the least common denominator when adding fractions to keep numbers small.",
      "For repeating reminders (every 4 days, every 6 days), the LCM is when they coincide.",
      "Large inputs are fine — exact big-integer arithmetic keeps every digit correct.",
    ],
    mistakes: [
      "Including zero, for which no positive common multiple exists.",
      "Multiplying the numbers together and calling it the LCM; that is a common multiple, rarely the least.",
      "Using LCM where GCD is needed, e.g. for simplifying fractions.",
    ],
  },
  "statistics-calculator": {
    audience: "Students analysing marks or survey data, teachers, researchers summarising measurements, and business owners reviewing daily sales or prices.",
    example: {
      title: "Summarising ten exam scores",
      input: "72, 85, 90, 65, 78, 85, 92, 58, 85, 77.",
      output: "Mean 78.7, median 81.5, mode 85 (three times), range 34, Q1 73.25, Q3 85, population standard deviation about 10.4.",
      note: "Quartiles use linear interpolation (Excel QUARTILE.INC), so textbook answers using another rule may differ slightly.",
    },
    tips: [
      "Compare mean and median: a big gap signals skew or outliers pulling the mean.",
      "Use the interquartile range to flag outliers beyond Q1 − 1.5×IQR or Q3 + 1.5×IQR.",
      "Paste a spreadsheet column directly — newlines and commas are both accepted separators.",
    ],
    mistakes: [
      "Reporting the mean for heavily skewed data (incomes, house prices) where the median describes a typical value better.",
      "Mixing units or including totals/headers in the pasted list, corrupting every statistic.",
      "Claiming a mode when every value appears once — the calculator reports “No mode” in that case.",
    ],
  },
  "standard-deviation-calculator": {
    audience: "Statistics students who must show working, quality-control staff checking process consistency, and analysts comparing variability between datasets.",
    example: {
      title: "Spread of the same ten exam scores",
      input: "72, 85, 90, 65, 78, 85, 92, 58, 85, 77.",
      output: "Mean 78.7, population SD (σ) about 10.43, sample SD (s) about 11.00, with a table of each deviation and its square.",
      note: "Sample SD is larger because it divides by n−1 (Bessel's correction) to estimate the wider population's spread.",
    },
    tips: [
      "Choose population σ when your data is the entire group; sample s when it is a subset estimating a larger group.",
      "Compare SD relative to the mean (coefficient of variation) when datasets have very different scales.",
      "Check the squared-deviation table to see which values dominate the spread — often one outlier.",
    ],
    mistakes: [
      "Using sample SD for a complete class or full production run, or population SD for a survey sample.",
      "Averaging the deviations without squaring — they always sum to zero, which is why squaring exists.",
      "Interpreting SD as a maximum error; individual values routinely sit beyond one SD from the mean.",
    ],
  },
  "probability-calculator": {
    audience: "Probability students, exam candidates, and anyone reasoning about dice, cards, quality defects or conversion chances.",
    example: {
      title: "At least one six in four dice rolls",
      input: "Mode “at least one success”, success probability 16.67% per roll, 4 trials.",
      output: "About 51.8% — better than even odds, computed as 1 − (5/6)^4.",
      note: "The complement trick avoids adding P(exactly 1) + P(exactly 2) + P(exactly 3) + P(exactly 4).",
    },
    tips: [
      "Reach for the complement whenever a question says “at least one”.",
      "For OR questions, subtract the overlap: P(A or B) = P(A) + P(B) − P(A and B).",
      "Sanity-check with extremes: probability 0% or 100% inputs should give obvious outputs.",
    ],
    mistakes: [
      "Multiplying probabilities for dependent events, like drawing two aces without replacement, without adjusting the second probability.",
      "Adding probabilities for OR and double-counting the overlap, sometimes exceeding 100%.",
      "Entering probability as a decimal (0.1667) when the field expects a percentage (16.67).",
    ],
  },
  "permutation-calculator": {
    audience: "Combinatorics students, puzzle and password-strength estimators, and anyone counting rankings, arrangements or codes.",
    example: {
      title: "Gold, silver and bronze from 10 runners",
      input: "n = 10, r = 3, repetition not allowed.",
      output: "P(10, 3) = 720 possible podium orders (10 × 9 × 8).",
      note: "With repetition allowed (like a 3-digit code from 10 digits) the count would be 10^3 = 1,000.",
    },
    tips: [
      "Ask “does swapping two chosen items create a new outcome?” If yes, it is a permutation.",
      "For passwords, repetition mode (n^r) estimates the search space an attacker must brute-force.",
      "Exact big-integer output means you can quote huge counts digit-perfect in assignments.",
    ],
    mistakes: [
      "Using permutations for committees or card hands where order does not matter — that overcounts by r!.",
      "Setting r greater than n without repetition, which is impossible.",
      "Forgetting that P(n, n) = n! grows explosively; 20 items already have 2.4 quintillion orders.",
    ],
  },
  "combination-calculator": {
    audience: "Combinatorics and probability students, lottery and card-game analysts, and anyone counting committees, teams or selections.",
    example: {
      title: "Choosing a 3-person committee from 30 students",
      input: "n = 30, r = 3, repetition not allowed.",
      output: "C(30, 3) = 4,060 possible committees.",
      note: "C(30, 27) gives the same 4,060 — choosing who serves equals choosing who does not.",
    },
    tips: [
      "Use combinations as the denominator in card/lottery probabilities: favourable selections ÷ total selections.",
      "Exploit symmetry C(n, r) = C(n, n−r) to keep hand calculations small.",
      "For ice-cream-scoop style problems (repeats allowed, order irrelevant), switch on repetition: C(n+r−1, r).",
    ],
    mistakes: [
      "Counting ordered outcomes with combinations, undercounting by a factor of r!.",
      "Forgetting repetition is impossible when selecting distinct people or cards.",
      "Trying to compute factorials by hand for large n instead of cancelling terms — the calculator keeps it exact.",
    ],
  },
  "triangle-calculator": {
    audience: "Geometry students, surveyors and builders measuring plots by side lengths, and DIYers checking whether three boards can form a frame.",
    example: {
      title: "The classic 3-4-5 triangle",
      input: "Sides a = 3, b = 4, c = 5.",
      output: "Area 6, perimeter 12, angles about 36.87°, 53.13° and 90° — a scalene right-angled triangle, inradius 1, circumradius 2.5.",
      note: "Angles are labelled opposite their sides and always sum to 180°, which the formula line verifies.",
    },
    tips: [
      "Measure all three sides of a land plot and use Heron's formula for area when height is hard to measure.",
      "Check the type output: a right angle confirms your corner is square before you build on it.",
      "Keep units consistent — mixing metres and feet produces a confident, wrong area.",
    ],
    mistakes: [
      "Entering sides that violate the triangle inequality (2, 3, 10) and expecting an area — no such triangle exists.",
      "Assuming the longest side is always c; the calculator labels angles by the side opposite, whatever order you enter.",
      "Using base × height ÷ 2 with a slanted side as “height” instead of the perpendicular distance.",
    ],
  },
  "geometry-calculator": {
    audience: "School and college students, workshop and construction workers estimating material, and anyone needing area, surface area or volume quickly.",
    example: {
      title: "Paint and capacity for a cylindrical tank",
      input: "Shape: cylinder, radius 4, height 10 (say, feet).",
      output: "Volume about 502.65 cubic feet, total surface area about 351.86 square feet, curved surface about 251.33 square feet.",
      note: "For an open-top tank subtract one cap (πr² ≈ 50.27) from the total surface area before buying paint or sheet metal.",
    },
    tips: [
      "Write the unit next to every measurement and carry square/cubic units into the answer.",
      "For cones, the slant height output is what you need for wrapping material; vertical height is for volume.",
      "Add a waste allowance (5–10%) when converting surface area into material to purchase.",
    ],
    mistakes: [
      "Entering diameter where radius is asked — the single most common geometry error, quadrupling circle area.",
      "Mixing units between fields, e.g. radius in centimetres and height in metres.",
      "Using total surface area for an open container, or curved area when caps also need covering.",
    ],
  },
  "ipv6-address-analyzer": {
    audience: "Network engineers, developers debugging connectivity, students learning IPv6, and anyone handed an address like fe80::1ff:fe23:4567 who needs it decoded.",
    example: {
      title: "Analysing a documentation address with a prefix",
      input: "2001:0db8:0000:0000:0000:ff00:0042:8329/64.",
      output: "Compressed form 2001:db8::ff00:42:8329, type “Documentation (2001:db8::/32)”, network 2001:db8::/64 with 2^64 addresses in the range.",
      note: "Documentation addresses are reserved for examples and never routed — ideal for tutorials and test configs.",
    },
    tips: [
      "Use the expanded form when comparing addresses group by group or writing firewall rules that dislike ::.",
      "Recognise fe80::/10 link-local addresses in logs — they identify a local interface, not a remote host.",
      "Add the /prefix to see network boundaries before assigning addresses inside a subnet.",
    ],
    mistakes: [
      "Using :: twice in one address, which makes it ambiguous and invalid.",
      "Compressing a single zero group with :: — RFC 5952 forbids it, and strict parsers may reject the result.",
      "Treating a link-local address as reachable from another network; routers never forward fe80::/10.",
    ],
  },
  "mac-address-formatter": {
    audience: "Network technicians moving between Windows, Linux and Cisco gear, developers normalising MACs in databases, and anyone checking a randomised phone MAC.",
    example: {
      title: "Converting a Linux-style MAC for a Cisco switch",
      input: "00:1A:2B:3C:4D:5E.",
      output: "Cisco form 001a.2b3c.4d5e, Windows form 00-1A-2B-3C-4D-5E, OUI 00:1A:2B, unicast and universally administered.",
      note: "The first byte 00 has both flag bits clear: unicast delivery, manufacturer-assigned address.",
    },
    tips: [
      "Normalise MACs to one format (lowercase colon is common) before storing or comparing them in scripts.",
      "Check the locally-administered bit to spot randomised phone MACs when troubleshooting Wi-Fi allowlists.",
      "Use the random generator for lab VMs and containers, where a locally administered unicast address is exactly right.",
    ],
    mistakes: [
      "Typing the letter O instead of zero, or other non-hex letters — validation catches these.",
      "Pasting a 16-digit EUI-64 and expecting a MAC-48; the tool explains the length mismatch.",
      "Assuming the OUI guarantees the device brand — virtual machines and randomised MACs break that link.",
    ],
  },
  "user-agent-parser": {
    audience: "Web developers reading server logs, analytics users segmenting traffic, and support staff asking “which browser are you on?” with evidence.",
    example: {
      title: "Decoding a desktop Chrome string",
      input: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36.",
      output: "Google Chrome 126, Blink engine, Windows 10 or 11, desktop device — despite the string also mentioning Mozilla and Safari.",
      note: "Windows 10 and 11 share the NT 10.0 token, so no UA parser can separate them; the tool says so rather than guessing.",
    },
    tips: [
      "Load your own UA with one click when a site misbehaves — it is the first thing support will ask for.",
      "Check bot samples to recognise crawlers in logs before counting them as visitors.",
      "Remember token precedence when writing your own detection: Edge and Opera strings also contain “Chrome”.",
    ],
    mistakes: [
      "Trusting the UA for security or access control — it is trivially spoofed.",
      "Searching for “Safari” to detect Safari; every Chrome string contains it too.",
      "Expecting iPads to identify as tablets — since iPadOS 13 they send a desktop Macintosh UA.",
    ],
  },
  "http-header-reference": {
    audience: "Web developers configuring servers and CDNs, API builders, and students learning how browsers and servers negotiate content, caching and security.",
    example: {
      title: "Finding the right caching header",
      input: "Search “cache”, direction filter set to Response.",
      output: "Cache-Control with an example like “public, max-age=31536000, immutable”, plus related ETag, Expires and Vary entries.",
      note: "Copy buttons put each example on the clipboard ready to adapt in nginx, Apache or framework config.",
    },
    tips: [
      "Start security hardening with Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options and Referrer-Policy.",
      "Pair ETag/Last-Modified with conditional requests (If-None-Match) to get cheap 304 responses.",
      "Remember header names are case-insensitive, and HTTP/2 lowercases them — do not write case-sensitive matching code.",
    ],
    mistakes: [
      "Setting Expires but no Cache-Control and wondering why modern browsers behave unexpectedly.",
      "Sending Access-Control-Allow-Origin: * on credentialed APIs, which browsers reject.",
      "Leaking detailed Server/version headers that help attackers fingerprint your stack.",
    ],
  },
  "twitter-card-preview-generator": {
    audience: "Bloggers, marketers, developers and site owners who share links on X (Twitter) and want the card to look deliberate rather than accidental.",
    example: {
      title: "A large-image card for a tools homepage",
      input: "Card type summary_large_image, title “HamzixTech Studio — 200+ Free Online Tools”, a two-sentence description, and a 1200×630 image URL.",
      output: "An approximate card preview plus twitter:card, site, creator, title, description and image meta tags ready for the page head.",
      note: "X caches card data per URL, so after changing tags an old card may persist — the preview shows the intended result, not the cache.",
    },
    tips: [
      "Design the card image at 1200×630 with text large enough to read in a phone timeline.",
      "Keep titles under about 70 characters and descriptions under 200 so nothing important is truncated.",
      "Add Open Graph tags as well; other platforms ignore twitter: tags and X falls back to og: values.",
    ],
    mistakes: [
      "Using a relative or http:// image URL that X's crawler cannot fetch.",
      "Pointing twitter:image at a login-walled or hotlink-protected file.",
      "Expecting instant updates after fixing tags — X's cache can hold the old card for days.",
    ],
  },
  "canonical-url-generator": {
    audience: "SEO practitioners, site owners with parameter-heavy URLs, and developers adding canonical tags across a site consistently.",
    example: {
      title: "Cleaning a Facebook-shared blog URL",
      input: "http://www.example.com/Blog/Post/?utm_source=facebook&fbclid=AbC123&page=2#comments with https forced and www removed.",
      output: "Canonical https://example.com/Blog/Post/?page=2 with the tracking parameters and fragment removed, plus the rel=canonical link tag.",
      note: "Path case (/Blog/Post/) is preserved because some servers treat paths case-sensitively.",
    },
    tips: [
      "Put a self-referencing canonical on every indexable page, not only on obvious duplicates.",
      "Pick one www/https/trailing-slash convention site-wide and make redirects enforce the same convention.",
      "Keep parameters that change content (page=2, product id) and strip only tracking ones.",
    ],
    mistakes: [
      "Canonicalising to a URL that redirects, 404s or is blocked by robots.txt — search engines then ignore the hint.",
      "Stripping all parameters from a paginated or filtered page whose content genuinely depends on them.",
      "Pointing every page's canonical at the homepage, which tells search engines the whole site is one duplicate page.",
    ],
  },
  "web-manifest-generator": {
    audience: "PWA developers, site owners adding “Install app” support, and students learning how web app manifests, icons and theme colours fit together.",
    example: {
      title: "A manifest for a tools web app",
      input: "Name “HamzixTech Studio”, short name “HT Studio”, standalone display, indigo theme colour, icons in /icons with 192, 512 and maskable entries.",
      output: "Valid manifest.webmanifest JSON plus the <link rel=\"manifest\"> and theme-color meta tags for the page head.",
      note: "The generator writes icon entries; you must still create the actual PNG files at those paths and serve everything over HTTPS.",
    },
    tips: [
      "Keep short_name to about 12 characters so the home-screen label is not truncated.",
      "Design the maskable icon with artwork inside the central safe zone so Android's adaptive crop looks intentional.",
      "Match theme_color to your header colour so the installed app's status bar blends with your design.",
    ],
    mistakes: [
      "Referencing icon files that do not exist at the listed paths — install prompts silently disappear.",
      "Forgetting the manifest link tag on some pages, so installability depends on which page the user lands on.",
      "Expecting the manifest alone to make an installable PWA; most browsers also require a service worker and HTTPS.",
    ],
  },
};
