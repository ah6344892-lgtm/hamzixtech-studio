"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets master batch C (30 tools)
// Business/finance calculators, maths calculators, developer
// tools and SEO generators. 100% client-side: no API, no key,
// no upload, no external dependency.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  if (v === "" || v === null || v === undefined) return NaN;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
const money = (n, sym = "Rs") =>
  Number.isFinite(n)
    ? `${sym} ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "—";
const pct = (n, digits = 2) => (Number.isFinite(n) ? `${fmt(n, digits)}%` : "—");
const escAttr = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function downloadText(text, filename, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function CopyButton({ text, label = "Copy result" }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
    } catch {
      const ta = document.createElement("textarea");
      ta.value = String(text);
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* clipboard unavailable */ }
      ta.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button type="button" className="btn secondary small" onClick={copy} disabled={!text}>
      {copied ? "✓ Copied!" : `⧉ ${label}`}
    </button>
  );
}

function ResultGrid({ rows }) {
  return (
    <div className="result-grid" aria-live="polite">
      {rows.map(([value, label], i) => (
        <div className="result-stat" key={`${label}-${i}`}>
          <div className="value">{value}</div>
          <div className="label">{label}</div>
        </div>
      ))}
    </div>
  );
}

function NumField({ id, label, value, onChange, min, max, step = "any", suffix, placeholder }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}{suffix ? ` (${suffix})` : ""}</label>
      <input
        id={id} type="number" inputMode="decimal" value={value}
        min={min} max={max} step={step} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
function TextField({ id, label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input
        id={id} type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
function SelectField({ id, label, value, onChange, choices }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {choices.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  );
}

function ActionRow({ onSample, onReset, copyText, extra }) {
  return (
    <div className="btn-row">
      {onSample && (
        <button type="button" className="btn secondary small" onClick={onSample}>↺ Sample values</button>
      )}
      {onReset && (
        <button type="button" className="btn secondary small" onClick={onReset}>✕ Reset</button>
      )}
      <CopyButton text={copyText} />
      {extra}
    </div>
  );
}

/* Generic calculator shell.
   fields: [{ k, label, suffix, min, max, step, type, choices, placeholder, when(vals) }]
   compute(vals) → null (incomplete) | { error } |
     { rows: [[value,label]…], formula, copy, code, table: {head, rows}, warnings: [], note } */
function GenericCalc({ idPrefix, fields, sample, compute, note, prompt }) {
  const [vals, setVals] = useState(() => ({ ...sample }));
  const set = (k) => (v) => setVals((s) => ({ ...s, [k]: v }));
  const result = useMemo(() => {
    try {
      return compute(vals);
    } catch {
      return { error: "Something about those inputs could not be calculated. Check the values and try again." };
    }
  }, [vals, compute]);
  const visible = fields.filter((f) => !f.when || f.when(vals));
  const reset = () =>
    setVals((s) => {
      const next = { ...s };
      fields.forEach((f) => { if (f.type !== "select") next[f.k] = ""; });
      return next;
    });
  const copyText =
    result && !result.error
      ? result.copy ||
        [
          ...(result.rows || []).map(([v, l]) => `${l}: ${v}`),
          result.formula ? `Formula: ${result.formula}` : "",
          result.code || "",
        ].filter(Boolean).join("\n")
      : "";
  return (
    <div className="widget">
      <div className="row">
        {visible.map((f) =>
          f.type === "select" ? (
            <SelectField key={f.k} id={`${idPrefix}-${f.k}`} label={f.label} value={vals[f.k] ?? ""}
              onChange={set(f.k)} choices={f.choices} />
          ) : f.type === "text" ? (
            <TextField key={f.k} id={`${idPrefix}-${f.k}`} label={f.label} value={vals[f.k] ?? ""}
              onChange={set(f.k)} placeholder={f.placeholder} />
          ) : (
            <NumField key={f.k} id={`${idPrefix}-${f.k}`} label={f.label} value={vals[f.k] ?? ""}
              onChange={set(f.k)} min={f.min} max={f.max} step={f.step} suffix={f.suffix}
              placeholder={f.placeholder} />
          )
        )}
      </div>
      <ActionRow onSample={() => setVals({ ...sample })} onReset={reset} copyText={copyText} />
      {!result && <div className="note-box">{prompt || "Fill in the fields above to see the result."}</div>}
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          {result.rows && result.rows.length > 0 && <ResultGrid rows={result.rows} />}
          {result.code && <div className="output-box mono">{result.code}</div>}
          {result.table && (
            <div className="table-wrap" style={{ maxHeight: 340, overflow: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>{result.table.head.map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {result.table.rows.map((r, i) => (
                    <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {result.formula && <div className="note-box"><strong>Formula:</strong> {result.formula}</div>}
          {(result.warnings || []).map((w, i) => (
            <div className="note-box" key={i}>{w}</div>
          ))}
          {result.note && <p className="hint">{result.note}</p>}
        </>
      )}
      {note && <p className="hint">{note}</p>}
    </div>
  );
}

const CUR_FIELD = {
  k: "cur", label: "Currency", type: "select",
  choices: [["Rs", "PKR (Rs)"], ["$", "USD ($)"], ["€", "EUR (€)"], ["£", "GBP (£)"], ["₹", "INR (₹)"], ["AED", "AED"]],
};
const ESTIMATE_NOTE =
  "Estimate for planning only — based on the figures and assumptions you enter. Confirm important decisions with your accountant or adviser.";

/* ───────────────────────── finance: break-even ───────────────────────── */

function BreakEvenCalculator() {
  return (
    <GenericCalc
      idPrefix="be"
      fields={[
        CUR_FIELD,
        { k: "fixed", label: "Fixed costs per period", min: 0 },
        { k: "price", label: "Selling price per unit", min: 0 },
        { k: "vc", label: "Variable cost per unit", min: 0 },
        { k: "units", label: "Current units sold (optional)", min: 0, step: 1 },
      ]}
      sample={{ cur: "Rs", fixed: 300000, price: 2500, vc: 1500, units: 450 }}
      prompt="Enter fixed costs, price per unit and variable cost per unit."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const fixed = num(v.fixed), price = num(v.price), vc = num(v.vc), units = num(v.units);
        if (![fixed, price, vc].every(Number.isFinite)) return null;
        if (fixed < 0 || price < 0 || vc < 0) return { error: "Costs and price cannot be negative." };
        const cm = price - vc;
        if (cm <= 0)
          return { error: `Break-even is impossible: price (${money(price, v.cur)}) does not exceed variable cost per unit (${money(vc, v.cur)}), so every sale contributes ${money(cm, v.cur)} toward fixed costs. Raise the price or cut the unit cost.` };
        const beUnits = fixed / cm;
        const rows = [
          [fmt(Math.ceil(beUnits), 0), "Break-even units (rounded up)"],
          [fmt(beUnits), "Exact break-even units"],
          [money(beUnits * price, v.cur), "Break-even revenue"],
          [money(cm, v.cur), "Contribution per unit"],
          [pct((cm / price) * 100), "Contribution margin %"],
        ];
        const warnings = [];
        if (Number.isFinite(units) && units > 0) {
          const mos = ((units - beUnits) / units) * 100;
          const profit = units * cm - fixed;
          rows.push([pct(mos), "Margin of safety"]);
          rows.push([money(profit, v.cur), profit >= 0 ? "Profit at current volume" : "Loss at current volume"]);
          if (units < beUnits)
            warnings.push(`At ${fmt(units, 0)} units you are ${fmt(Math.ceil(beUnits - units), 0)} units short of break-even.`);
        }
        return {
          rows, warnings,
          formula: `Break-even units = Fixed costs ÷ (Price − Variable cost) = ${fmt(fixed, 0)} ÷ (${fmt(price, 0)} − ${fmt(vc, 0)}) = ${fmt(beUnits)} units.`,
        };
      }}
    />
  );
}

/* ───────────────────────── finance: markup ───────────────────────── */

function MarkupCalculator() {
  return (
    <GenericCalc
      idPrefix="mk"
      fields={[
        CUR_FIELD,
        { k: "mode", label: "I know the…", type: "select",
          choices: [["markup", "Markup % → find selling price"], ["price", "Selling price → find markup & margin"]] },
        { k: "cost", label: "Cost per unit", min: 0 },
        { k: "markup", label: "Markup on cost", suffix: "%", when: (v) => v.mode === "markup" },
        { k: "price", label: "Selling price", min: 0, when: (v) => v.mode === "price" },
      ]}
      sample={{ cur: "Rs", mode: "markup", cost: 800, markup: 50, price: 1200 }}
      prompt="Enter your unit cost and either the markup percentage or the selling price."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const cost = num(v.cost);
        if (!Number.isFinite(cost)) return null;
        if (cost <= 0) return { error: "Cost must be greater than zero — markup and margin are undefined for a zero cost." };
        let price, markup;
        if (v.mode === "markup") {
          markup = num(v.markup);
          if (!Number.isFinite(markup)) return null;
          if (markup <= -100) return { error: "A markup of −100% or lower would make the price zero or negative." };
          price = cost * (1 + markup / 100);
        } else {
          price = num(v.price);
          if (!Number.isFinite(price)) return null;
          if (price <= 0) return { error: "Selling price must be greater than zero." };
          markup = ((price - cost) / cost) * 100;
        }
        const profit = price - cost;
        const margin = (profit / price) * 100;
        return {
          rows: [
            [money(price, v.cur), "Selling price"],
            [money(profit, v.cur), profit >= 0 ? "Profit per unit" : "Loss per unit"],
            [pct(markup), "Markup on cost"],
            [pct(margin), "Gross margin on price"],
          ],
          formula: `Price = Cost × (1 + Markup%) · Markup% = Profit ÷ Cost · Margin% = Profit ÷ Price. A ${pct(markup, 1)} markup equals a ${pct(margin, 1)} margin.`,
          warnings: profit < 0 ? ["You are selling below cost — every unit loses money before overheads."] : [],
        };
      }}
    />
  );
}

/* ───────────────────────── finance: commission ───────────────────────── */

function CommissionCalculator() {
  return (
    <GenericCalc
      idPrefix="com"
      fields={[
        CUR_FIELD,
        { k: "sales", label: "Total sales in period", min: 0 },
        { k: "rate", label: "Commission rate", suffix: "% of sales", min: 0 },
        { k: "base", label: "Base pay (optional)", min: 0 },
        { k: "target", label: "Bonus sales target (optional)", min: 0 },
        { k: "bonus", label: "Bonus if target reached (optional)", min: 0 },
      ]}
      sample={{ cur: "Rs", sales: 2500000, rate: 5, base: 80000, target: 2000000, bonus: 50000 }}
      prompt="Enter total sales and your commission rate."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const sales = num(v.sales), rate = num(v.rate);
        if (![sales, rate].every(Number.isFinite)) return null;
        if (sales < 0 || rate < 0) return { error: "Sales and commission rate cannot be negative." };
        if (rate > 100) return { error: "A commission rate above 100% of sales is not realistic — check whether you entered the rate as a percentage (5 means 5%)." };
        const base = Number.isFinite(num(v.base)) ? num(v.base) : 0;
        const target = num(v.target), bonusAmt = num(v.bonus);
        const commission = (sales * rate) / 100;
        const bonusEarned = Number.isFinite(target) && Number.isFinite(bonusAmt) && target > 0 && sales >= target ? bonusAmt : 0;
        const total = base + commission + bonusEarned;
        const rows = [
          [money(commission, v.cur), "Commission earned"],
          [money(total, v.cur), "Total pay for period"],
          [sales > 0 ? pct(((commission + bonusEarned) / sales) * 100) : "—", "Effective rate on sales"],
        ];
        if (base > 0) rows.push([money(base, v.cur), "Base pay"]);
        const warnings = [];
        if (Number.isFinite(target) && target > 0 && Number.isFinite(bonusAmt) && bonusAmt > 0) {
          rows.push([money(bonusEarned, v.cur), bonusEarned > 0 ? "Quota bonus (earned)" : "Quota bonus (not earned)"]);
          if (bonusEarned === 0)
            warnings.push(`Bonus target missed by ${money(target - sales, v.cur)} of sales — that extra selling would have added the ${money(bonusAmt, v.cur)} bonus plus commission on it.`);
        }
        return {
          rows, warnings,
          formula: `Commission = Sales × Rate = ${fmt(sales, 0)} × ${fmt(rate)}% = ${money(commission, v.cur)}. Total = base + commission + bonus.`,
        };
      }}
    />
  );
}

/* ───────────────────────── finance: hourly rate ───────────────────────── */

function HourlyRateCalculator() {
  return (
    <GenericCalc
      idPrefix="hr"
      fields={[
        CUR_FIELD,
        { k: "income", label: "Desired annual take-home income", min: 0 },
        { k: "expenses", label: "Annual business expenses", min: 0 },
        { k: "hours", label: "Working hours per week", min: 0 },
        { k: "weeks", label: "Working weeks per year", min: 0, max: 52, step: 1 },
        { k: "util", label: "Billable utilisation", suffix: "% of hours", min: 0, max: 100 },
        { k: "buffer", label: "Buffer for tax & gaps", suffix: "%", min: 0 },
      ]}
      sample={{ cur: "Rs", income: 2400000, expenses: 360000, hours: 40, weeks: 48, util: 65, buffer: 25 }}
      prompt="Enter your target income, expenses and realistic billable hours."
      note={"Assumptions: utilisation is the share of working hours you can actually bill (admin, marketing and revisions are unpaid). The buffer covers tax, unpaid gaps and savings. " + ESTIMATE_NOTE}
      compute={(v) => {
        const income = num(v.income), expenses = num(v.expenses), hours = num(v.hours),
          weeks = num(v.weeks), util = num(v.util), buffer = num(v.buffer);
        if (![income, expenses, hours, weeks, util, buffer].every(Number.isFinite)) return null;
        if (income < 0 || expenses < 0 || buffer < 0) return { error: "Income, expenses and buffer cannot be negative." };
        if (hours <= 0 || weeks <= 0) return { error: "Working hours and weeks must be greater than zero." };
        if (weeks > 52) return { error: "There are only 52 weeks in a year — reduce working weeks to allow for holidays." };
        if (util <= 0 || util > 100) return { error: "Utilisation must be between 1% and 100%. Most freelancers bill 50–75% of their working hours." };
        const billable = hours * weeks * (util / 100);
        const grossNeeded = (income + expenses) * (1 + buffer / 100);
        const hourly = grossNeeded / billable;
        return {
          rows: [
            [money(hourly, v.cur), "Required hourly rate"],
            [money(hourly * 8, v.cur), "Day rate (8 hours)"],
            [money(grossNeeded / 12, v.cur), "Monthly billing target"],
            [fmt(billable, 0), "Billable hours / year"],
            [money(grossNeeded, v.cur), "Gross revenue needed / year"],
          ],
          formula: `Hourly rate = (Income + Expenses) × (1 + Buffer%) ÷ (Hours/week × Weeks × Utilisation%) = ${money(grossNeeded, v.cur)} ÷ ${fmt(billable, 0)} billable hours.`,
          warnings: util > 85 ? ["Utilisation above 85% leaves almost no time for admin, marketing or revisions — most freelancers find 50–75% realistic, which would raise the required rate."] : [],
        };
      }}
    />
  );
}

/* ───────────────────────── finance: freelance project pricing ───────────────────────── */

function FreelanceProjectPricingCalculator() {
  return (
    <GenericCalc
      idPrefix="fp"
      fields={[
        CUR_FIELD,
        { k: "hours", label: "Estimated hours (incl. revisions)", min: 0 },
        { k: "rate", label: "Your hourly rate", min: 0 },
        { k: "contingency", label: "Contingency for surprises", suffix: "%", min: 0 },
        { k: "expenses", label: "Project expenses (pass-through)", min: 0 },
        { k: "rush", label: "Rush fee for tight deadline", suffix: "%", min: 0 },
        { k: "deposit", label: "Deposit upfront", suffix: "%", min: 0, max: 100 },
      ]}
      sample={{ cur: "Rs", hours: 60, rate: 3500, contingency: 15, expenses: 15000, rush: 0, deposit: 40 }}
      prompt="Enter estimated hours and your hourly rate to build the quote."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const hours = num(v.hours), rate = num(v.rate), cont = num(v.contingency),
          exp = num(v.expenses), rush = num(v.rush), dep = num(v.deposit);
        if (![hours, rate, cont, exp, rush, dep].every(Number.isFinite)) return null;
        if (hours <= 0 || rate <= 0) return { error: "Hours and hourly rate must be greater than zero." };
        if (cont < 0 || exp < 0 || rush < 0) return { error: "Contingency, expenses and rush fee cannot be negative." };
        if (dep < 0 || dep > 100) return { error: "Deposit must be between 0% and 100% of the total." };
        const labour = hours * rate;
        const contAmt = (labour * cont) / 100;
        const subtotal = labour + contAmt + exp;
        const rushAmt = (subtotal * rush) / 100;
        const total = subtotal + rushAmt;
        const depositAmt = (total * dep) / 100;
        return {
          rows: [
            [money(total, v.cur), "Total project quote"],
            [money(depositAmt, v.cur), `Deposit due upfront (${fmt(dep, 0)}%)`],
            [money(total - depositAmt, v.cur), "Balance on delivery"],
            [money(labour, v.cur), "Labour (hours × rate)"],
            [money(contAmt, v.cur), "Contingency amount"],
            [money(total / hours, v.cur), "Effective hourly rate"],
          ],
          formula: `Total = (Hours × Rate × (1 + Contingency%) + Expenses) × (1 + Rush%). Rush fee here: ${money(rushAmt, v.cur)}.`,
          warnings: dep === 0 ? ["No deposit means you carry all the risk with a new client — 30–50% upfront is standard practice."] : [],
        };
      }}
    />
  );
}

/* ───────────────────────── finance: revenue growth ───────────────────────── */

function RevenueGrowthCalculator() {
  return (
    <GenericCalc
      idPrefix="rg"
      fields={[
        CUR_FIELD,
        { k: "start", label: "Revenue at start", min: 0 },
        { k: "end", label: "Revenue at end", min: 0 },
        { k: "periods", label: "Periods between (years)", min: 0 },
      ]}
      sample={{ cur: "Rs", start: 4000000, end: 6500000, periods: 3 }}
      prompt="Enter start revenue, end revenue and the number of periods between them."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const start = num(v.start), end = num(v.end), periods = num(v.periods);
        if (![start, end, periods].every(Number.isFinite)) return null;
        if (start <= 0) return { error: "Starting revenue must be greater than zero — growth from zero cannot be expressed as a percentage." };
        if (end < 0) return { error: "Ending revenue cannot be negative." };
        if (periods <= 0) return { error: "Periods must be greater than zero (use 1 for a single year, 0.5 for six months)." };
        const totalPct = ((end - start) / start) * 100;
        const cagr = (Math.pow(end / start, 1 / periods) - 1) * 100;
        const next = end * (1 + cagr / 100);
        return {
          rows: [
            [pct(totalPct), "Total growth"],
            [money(end - start, v.cur), "Absolute growth"],
            [pct(cagr), "CAGR per period"],
            [money((end - start) / periods, v.cur), "Average growth / period"],
            [money(next, v.cur), "Next period at same CAGR"],
          ],
          formula: `CAGR = (End ÷ Start)^(1 ÷ Periods) − 1 = (${fmt(end, 0)} ÷ ${fmt(start, 0)})^(1 ÷ ${fmt(periods)}) − 1 = ${pct(cagr)}.`,
          warnings: end === 0 ? ["Revenue fell to zero, so CAGR is −100% and the projection stays at zero."] : [],
        };
      }}
    />
  );
}

/* ───────────────────────── finance: depreciation ───────────────────────── */

function DepreciationCalculator() {
  return (
    <GenericCalc
      idPrefix="dep"
      fields={[
        CUR_FIELD,
        { k: "cost", label: "Asset purchase cost", min: 0 },
        { k: "salvage", label: "Salvage (residual) value", min: 0 },
        { k: "life", label: "Useful life", suffix: "years", min: 1, max: 50, step: 1 },
        { k: "method", label: "Depreciation method", type: "select",
          choices: [["sl", "Straight-line"], ["ddb", "Double declining balance"], ["syd", "Sum-of-years-digits"]] },
      ]}
      sample={{ cur: "Rs", cost: 1200000, salvage: 200000, life: 5, method: "sl" }}
      prompt="Enter cost, salvage value, useful life and method."
      note="Accounting estimate only. Tax depreciation rules (rates, methods, written-down-value pools) differ by country and asset class — confirm with your accountant before filing."
      compute={(v) => {
        const cost = num(v.cost), salvage = num(v.salvage), life = Math.round(num(v.life));
        if (![cost, salvage].every(Number.isFinite) || !Number.isFinite(life)) return null;
        if (cost <= 0) return { error: "Asset cost must be greater than zero." };
        if (salvage < 0) return { error: "Salvage value cannot be negative." };
        if (salvage >= cost) return { error: "Salvage value must be less than the purchase cost — otherwise there is nothing to depreciate." };
        if (life < 1 || life > 50) return { error: "Useful life must be a whole number of years between 1 and 50." };
        const depreciable = cost - salvage;
        const rows = [];
        const depAmounts = [];
        let book = cost;
        let formula = "";
        if (v.method === "sl") {
          const annual = depreciable / life;
          formula = `Straight-line: (Cost − Salvage) ÷ Life = (${fmt(cost, 0)} − ${fmt(salvage, 0)}) ÷ ${life} = ${money(annual, v.cur)} every year.`;
          for (let y = 1; y <= life; y++) {
            const dep = y === life ? book - salvage : annual;
            book -= dep;
            depAmounts.push(dep);
            rows.push([y, money(dep, v.cur), money(book, v.cur)]);
          }
        } else if (v.method === "ddb") {
          const rate = 2 / life;
          formula = `Double declining balance: each year depreciate ${pct(rate * 100, 1)} (2 ÷ ${life} years) of the opening book value, never below salvage value; the final year adjusts to land exactly on salvage.`;
          for (let y = 1; y <= life; y++) {
            let dep = book * rate;
            if (y === life || book - dep < salvage) dep = book - salvage;
            book -= dep;
            depAmounts.push(dep);
            rows.push([y, money(dep, v.cur), money(book, v.cur)]);
          }
        } else {
          const syd = (life * (life + 1)) / 2;
          formula = `Sum-of-years-digits: year y depreciates (remaining life ÷ ${syd}) × (Cost − Salvage), so early years carry more expense.`;
          for (let y = 1; y <= life; y++) {
            const dep = y === life ? book - salvage : ((life - y + 1) / syd) * depreciable;
            book -= dep;
            depAmounts.push(dep);
            rows.push([y, money(dep, v.cur), money(book, v.cur)]);
          }
        }
        return {
          rows: [
            [money(depreciable, v.cur), "Total depreciable amount"],
            [money(depAmounts[0] || 0, v.cur), "First-year depreciation"],
            [money(salvage, v.cur), "Ending book value (salvage)"],
          ],
          table: { head: ["Year", "Depreciation expense", "Book value (end of year)"], rows },
          formula,
        };
      }}
    />
  );
}

/* ───────────────────────── finance: inventory turnover ───────────────────────── */

function InventoryTurnoverCalculator() {
  return (
    <GenericCalc
      idPrefix="inv"
      fields={[
        CUR_FIELD,
        { k: "cogs", label: "Cost of goods sold (year)", min: 0 },
        { k: "begin", label: "Inventory at start of year", min: 0 },
        { k: "end", label: "Inventory at end of year", min: 0 },
      ]}
      sample={{ cur: "Rs", cogs: 9600000, begin: 1400000, end: 1800000 }}
      prompt="Enter annual COGS and opening/closing inventory values."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const cogs = num(v.cogs), begin = num(v.begin), end = num(v.end);
        if (![cogs, begin, end].every(Number.isFinite)) return null;
        if (cogs < 0 || begin < 0 || end < 0) return { error: "COGS and inventory values cannot be negative." };
        const avg = (begin + end) / 2;
        if (avg <= 0) return { error: "Average inventory is zero, so turnover is undefined. Enter your opening and closing stock values at cost." };
        if (cogs === 0) return { error: "COGS is zero — with nothing sold, turnover is 0 and days-in-inventory is infinite. Enter the cost of goods actually sold in the year." };
        const turnover = cogs / avg;
        const days = 365 / turnover;
        return {
          rows: [
            [`${fmt(turnover)}×`, "Inventory turnover / year"],
            [`${fmt(days, 0)} days`, "Average days stock is held"],
            [`${fmt(days / 7, 1)} weeks`, "Weeks of stock on hand"],
            [money(avg, v.cur), "Average inventory"],
          ],
          formula: `Turnover = COGS ÷ Average inventory = ${fmt(cogs, 0)} ÷ ${fmt(avg, 0)} = ${fmt(turnover)}×. Days in inventory = 365 ÷ Turnover = ${fmt(days, 0)} days.`,
          note: turnover < 2
            ? "A turnover under 2× means stock sits for over six months on average — check for slow movers tying up cash (normal only for trades like furniture or jewellery)."
            : turnover > 12
              ? "Turnover above 12× is fast-moving (typical of groceries). Watch that shelves are not emptying and losing sales."
              : "Compare this ratio with your previous years and similar businesses — the right level depends heavily on your trade.",
        };
      }}
    />
  );
}

/* ───────────────────────── finance: cash flow ───────────────────────── */

function CashFlowCalculator() {
  return (
    <GenericCalc
      idPrefix="cf"
      fields={[
        CUR_FIELD,
        { k: "opening", label: "Current cash / bank balance", min: 0 },
        { k: "inflow", label: "Monthly money in (receipts)", min: 0 },
        { k: "outflow", label: "Monthly money out (all payments)", min: 0 },
      ]}
      sample={{ cur: "Rs", opening: 850000, inflow: 620000, outflow: 705000 }}
      prompt="Enter your current balance and typical monthly inflows and outflows."
      note={"Assumes the same inflow/outflow every month. Irregular costs (annual insurance, tax instalments, Eid bonuses) should be averaged into the monthly outflow. " + ESTIMATE_NOTE}
      compute={(v) => {
        const opening = num(v.opening), inflow = num(v.inflow), outflow = num(v.outflow);
        if (![opening, inflow, outflow].every(Number.isFinite)) return null;
        if (opening < 0 || inflow < 0 || outflow < 0) return { error: "Balance, inflows and outflows cannot be negative. Enter outflows as a positive amount." };
        const net = inflow - outflow;
        const closing = opening + net;
        const rows = [
          [money(net, v.cur), net >= 0 ? "Net cash flow / month" : "Net cash burn / month"],
          [money(closing, v.cur), "Balance after 1 month"],
          [money(opening + net * 6, v.cur), "Balance after 6 months"],
          [money(opening + net * 12, v.cur), "Balance after 12 months"],
        ];
        const warnings = [];
        if (net < 0) {
          const runway = opening / Math.abs(net);
          rows.push([`${fmt(runway, 1)} months`, "Cash runway at this burn"]);
          warnings.push(
            runway < 3
              ? `Runway is under 3 months. Act now: chase receivables, ask for deposits, pause non-essential spending, or renegotiate payment terms.`
              : `At this burn rate cash runs out in about ${fmt(runway, 1)} months. Closing the monthly gap of ${money(Math.abs(net), v.cur)} — through faster collections, higher prices or lower costs — stops the clock.`
          );
        } else if (net === 0) {
          warnings.push("Cash flow is exactly break-even: the balance neither grows nor shrinks, leaving no cushion for a bad month.");
        }
        return {
          rows, warnings,
          formula: `Net cash flow = Inflows − Outflows = ${fmt(inflow, 0)} − ${fmt(outflow, 0)} = ${money(net, v.cur)} per month.${net < 0 ? ` Runway = Balance ÷ Monthly burn = ${fmt(opening, 0)} ÷ ${fmt(Math.abs(net), 0)}.` : ""}`,
        };
      }}
    />
  );
}

/* ───────────────────────── finance: unit economics ───────────────────────── */

function UnitEconomicsCalculator() {
  return (
    <GenericCalc
      idPrefix="ue"
      fields={[
        CUR_FIELD,
        { k: "price", label: "Price per unit / average order", min: 0 },
        { k: "vc", label: "Variable cost per unit", min: 0 },
        { k: "units", label: "Units sold in period", min: 0, step: 1 },
        { k: "fixed", label: "Fixed costs in period", min: 0 },
      ]}
      sample={{ cur: "Rs", price: 1800, vc: 1150, units: 900, fixed: 420000 }}
      prompt="Enter price, variable cost per unit, units sold and fixed costs."
      note={ESTIMATE_NOTE}
      compute={(v) => {
        const price = num(v.price), vc = num(v.vc), units = num(v.units), fixed = num(v.fixed);
        if (![price, vc, units, fixed].every(Number.isFinite)) return null;
        if (price < 0 || vc < 0 || units < 0 || fixed < 0) return { error: "Price, costs and units cannot be negative." };
        if (price === 0) return { error: "Price per unit is zero — contribution margin percentage is undefined. Enter your selling price or average order value." };
        const contribution = price - vc;
        const totalContribution = contribution * units;
        const profit = totalContribution - fixed;
        const rows = [
          [money(contribution, v.cur), "Contribution per unit"],
          [pct((contribution / price) * 100), "Contribution margin %"],
          [money(totalContribution, v.cur), "Total contribution"],
          [money(profit, v.cur), profit >= 0 ? "Net profit" : "Net loss"],
        ];
        const warnings = [];
        if (contribution > 0) {
          const be = fixed / contribution;
          rows.push([fmt(Math.ceil(be), 0), "Break-even units"]);
          if (units > 0) rows.push([money(profit / units, v.cur), "Profit per unit after fixed costs"]);
          if (units < be) warnings.push(`You sold ${fmt(units, 0)} units but need ${fmt(Math.ceil(be), 0)} to break even — a gap of ${fmt(Math.ceil(be - units), 0)} units at current pricing.`);
        } else {
          warnings.push("Contribution per unit is zero or negative: each sale loses money before fixed costs, so selling more makes the loss bigger. Fix price or unit cost first.");
        }
        return {
          rows, warnings,
          formula: `Contribution/unit = Price − Variable cost = ${fmt(price, 0)} − ${fmt(vc, 0)} = ${money(contribution, v.cur)}. Profit = Contribution × Units − Fixed costs.`,
        };
      }}
    />
  );
}

/* ───────────────────────── finance: CAC ───────────────────────── */

function CustomerAcquisitionCostCalculator() {
  return (
    <GenericCalc
      idPrefix="cac"
      fields={[
        CUR_FIELD,
        { k: "spend", label: "Sales + marketing spend (period)", min: 0 },
        { k: "customers", label: "New customers acquired", min: 0, step: 1 },
        { k: "leads", label: "Leads generated (optional)", min: 0, step: 1 },
      ]}
      sample={{ cur: "Rs", spend: 450000, customers: 320, leads: 2100 }}
      prompt="Enter total acquisition spend and new customers won in the same period."
      note={"Include ad spend, tools, agency fees and the acquisition share of sales/marketing salaries. " + ESTIMATE_NOTE}
      compute={(v) => {
        const spend = num(v.spend), customers = num(v.customers), leads = num(v.leads);
        if (![spend, customers].every(Number.isFinite)) return null;
        if (spend < 0 || customers < 0) return { error: "Spend and customer count cannot be negative." };
        if (customers === 0) return { error: "Zero new customers: CAC is undefined (division by zero). If spend produced no customers, that itself is the finding — the channel is not working." };
        const cac = spend / customers;
        const rows = [
          [money(cac, v.cur), "Customer acquisition cost"],
          [fmt(customers, 0), "New customers"],
          [money(spend, v.cur), "Total acquisition spend"],
        ];
        const warnings = [];
        if (Number.isFinite(leads) && leads > 0) {
          rows.push([money(spend / leads, v.cur), "Cost per lead"]);
          rows.push([pct((customers / leads) * 100), "Lead → customer conversion"]);
          if (customers > leads) warnings.push("Customers exceed leads, giving conversion above 100% — check that both counts cover the same period and definitions.");
        }
        return {
          rows, warnings,
          formula: `CAC = (Sales + Marketing spend) ÷ New customers = ${fmt(spend, 0)} ÷ ${fmt(customers, 0)} = ${money(cac, v.cur)} per customer. Compare with lifetime value — CLV should ideally be at least 3× CAC.`,
        };
      }}
    />
  );
}

/* ───────────────────────── finance: CLV ───────────────────────── */

function CustomerLifetimeValueCalculator() {
  return (
    <GenericCalc
      idPrefix="clv"
      fields={[
        CUR_FIELD,
        { k: "aov", label: "Average purchase value", min: 0 },
        { k: "freq", label: "Purchases per year", min: 0 },
        { k: "years", label: "Customer lifespan", suffix: "years", min: 0 },
        { k: "margin", label: "Gross margin", suffix: "%", min: 0, max: 100 },
        { k: "cac", label: "Your CAC (optional)", min: 0 },
      ]}
      sample={{ cur: "Rs", aov: 4500, freq: 6, years: 3, margin: 35, cac: 9000 }}
      prompt="Enter average purchase value, yearly frequency, lifespan and gross margin."
      note={"Simple undiscounted model: it does not discount future purchases or model churn curves, so treat it as a planning estimate. " + ESTIMATE_NOTE}
      compute={(v) => {
        const aov = num(v.aov), freq = num(v.freq), years = num(v.years), margin = num(v.margin), cac = num(v.cac);
        if (![aov, freq, years, margin].every(Number.isFinite)) return null;
        if (aov < 0 || freq < 0 || years < 0) return { error: "Purchase value, frequency and lifespan cannot be negative." };
        if (margin < 0 || margin > 100) return { error: "Gross margin must be between 0% and 100%." };
        const revenueClv = aov * freq * years;
        const profitClv = revenueClv * (margin / 100);
        const rows = [
          [money(profitClv, v.cur), "Lifetime gross-profit CLV"],
          [money(revenueClv, v.cur), "Lifetime revenue CLV"],
          [money(aov * freq, v.cur), "Revenue per customer / year"],
          [money((aov * freq * (margin / 100)) / 12, v.cur), "Gross profit / month"],
        ];
        const warnings = [];
        if (Number.isFinite(cac) && cac > 0) {
          const ratio = profitClv / cac;
          rows.push([`${fmt(ratio)} : 1`, "LTV : CAC ratio"]);
          const monthlyProfit = (aov * freq * (margin / 100)) / 12;
          if (monthlyProfit > 0) rows.push([`${fmt(cac / monthlyProfit, 1)} months`, "CAC payback period"]);
          if (ratio < 1) warnings.push("LTV:CAC is below 1:1 — you lose money on every acquired customer at these figures. Raise price/frequency/retention or cut acquisition cost.");
          else if (ratio < 3) warnings.push("LTV:CAC is below the common 3:1 healthy benchmark — acquisition is profitable but leaves little room for overheads and mistakes.");
          else if (ratio > 5) warnings.push("LTV:CAC above 5:1 can mean under-investment in growth — you may be able to afford more aggressive acquisition.");
        }
        return {
          rows, warnings,
          formula: `Revenue CLV = Avg purchase × Purchases/year × Lifespan = ${fmt(aov, 0)} × ${fmt(freq)} × ${fmt(years)} = ${money(revenueClv, v.cur)}. Gross-profit CLV = Revenue CLV × Margin%.`,
        };
      }}
    />
  );
}

/* ───────────────────────── maths: scientific notation ───────────────────────── */

function trimNum(n, digits = 10) {
  if (!Number.isFinite(n)) return "—";
  const s = Number(n.toPrecision(digits)).toString();
  return s;
}
function sciParts(value) {
  // value: non-zero finite number → { mantissa, exponent } with 1 ≤ |m| < 10
  let exponent = Math.floor(Math.log10(Math.abs(value)));
  let mantissa = value / Math.pow(10, exponent);
  mantissa = Number(mantissa.toPrecision(10));
  if (Math.abs(mantissa) >= 10) { mantissa /= 10; exponent += 1; }
  if (Math.abs(mantissa) < 1 && mantissa !== 0) { mantissa *= 10; exponent -= 1; }
  return { mantissa, exponent };
}

function ScientificNotationConverter() {
  return (
    <GenericCalc
      idPrefix="sci"
      fields={[
        { k: "mode", label: "Convert…", type: "select",
          choices: [["to", "Plain number → scientific notation"], ["from", "Mantissa × 10ⁿ → plain number"]] },
        { k: "value", label: "Number (e.g. 4500000, 0.000032, 6.02e23)", type: "text",
          placeholder: "4500000", when: (v) => v.mode === "to" },
        { k: "mantissa", label: "Mantissa (1 ≤ |m| < 10)", when: (v) => v.mode === "from" },
        { k: "exponent", label: "Exponent n", step: 1, when: (v) => v.mode === "from" },
      ]}
      sample={{ mode: "to", value: "4500000", mantissa: 4.5, exponent: 6 }}
      prompt="Enter a number, or a mantissa and exponent."
      compute={(v) => {
        let value;
        const warnings = [];
        if (v.mode === "to") {
          const raw = String(v.value ?? "").trim().replace(/,/g, "").replace(/\s+/g, "");
          if (!raw) return null;
          if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(raw))
            return { error: `“${v.value}” is not a valid number. Use digits with an optional decimal point and optional e-notation, e.g. 0.000032 or 6.02e23.` };
          value = Number(raw);
          if (!Number.isFinite(value))
            return { error: "That number is too large for standard double-precision arithmetic (beyond about 1.8 × 10³⁰⁸)." };
        } else {
          const m = num(v.mantissa), e = num(v.exponent);
          if (![m, e].every(Number.isFinite)) return null;
          if (!Number.isInteger(e)) return { error: "The exponent must be a whole number." };
          if (Math.abs(e) > 308) return { error: "Exponent magnitude above 308 overflows standard number arithmetic." };
          if (m !== 0 && (Math.abs(m) < 1 || Math.abs(m) >= 10))
            warnings.push("Your mantissa is outside 1 ≤ |m| < 10, so it is not normalised scientific notation — the normalised form is shown in the results.");
          value = m * Math.pow(10, e);
          if (!Number.isFinite(value)) return { error: "That mantissa × 10ⁿ overflows standard number arithmetic (beyond about 1.8 × 10³⁰⁸)." };
        }
        if (value === 0) {
          return {
            rows: [["0 × 10⁰", "Scientific notation"], ["0", "Plain decimal"], ["0e0", "E-notation"]],
            formula: "Zero has no unique exponent; by convention it is written 0 × 10⁰.",
            warnings,
          };
        }
        const { mantissa, exponent } = sciParts(value);
        const engExp = Math.floor(exponent / 3) * 3;
        const engMantissa = value / Math.pow(10, engExp);
        let plain;
        if (Math.abs(exponent) <= 21) {
          plain = value.toLocaleString("en-US", { maximumFractionDigits: 20 });
        } else {
          plain = "Too long to write out — keep scientific form";
        }
        return {
          rows: [
            [`${trimNum(mantissa)} × 10^${exponent}`, "Scientific notation"],
            [`${trimNum(engMantissa)} × 10^${engExp}`, "Engineering notation"],
            [plain, "Plain decimal"],
            [`${trimNum(mantissa)}e${exponent}`, "E-notation (code)"],
          ],
          formula: `Move the decimal point until one non-zero digit is before it: that count of places is the exponent (${exponent}). Engineering notation rounds the exponent down to a multiple of 3 (${engExp}) to match SI prefixes.`,
          warnings,
          copy: `${trimNum(mantissa)} × 10^${exponent} = ${plain}`,
        };
      }}
    />
  );
}

/* ───────────────────────── maths: matrix ───────────────────────── */

function resizeMatrix(m, rows, cols) {
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => (m[i] && m[i][j] !== undefined ? m[i][j] : i === j ? "1" : "0"))
  );
}
function parseMatrix(m) {
  const out = [];
  for (const row of m) {
    const r = [];
    for (const cell of row) {
      if (String(cell).trim() === "") return null;
      const n = Number(cell);
      if (!Number.isFinite(n)) return null;
      r.push(n);
    }
    out.push(r);
  }
  return out;
}
function detOf(m) {
  if (m.length === 1) return m[0][0];
  if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const [a, b, c] = m[0];
  return (
    a * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    b * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    c * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

function MatrixGrid({ label, matrix, onChange, idPrefix }) {
  return (
    <div>
      <span className="field-label" style={{ fontWeight: 700, display: "block", marginBottom: 7 }}>{label}</span>
      <div style={{ display: "grid", gap: 8, maxWidth: 360,
        gridTemplateColumns: `repeat(${matrix[0].length}, minmax(64px, 1fr))` }}>
        {matrix.map((row, i) =>
          row.map((cell, j) => (
            <input
              key={`${i}-${j}`} id={`${idPrefix}-${i}-${j}`} type="number" inputMode="decimal" step="any"
              aria-label={`${label} row ${i + 1} column ${j + 1}`} value={cell}
              onChange={(e) => {
                const next = matrix.map((r) => [...r]);
                next[i][j] = e.target.value;
                onChange(next);
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

const MATRIX_SAMPLE_A = [["2", "3"], ["1", "4"]];
const MATRIX_SAMPLE_B = [["5", "6"], ["7", "8"]];

function MatrixCalculator() {
  const [op, setOp] = useState("multiply");
  const [aSize, setASize] = useState("2x2");
  const [bSize, setBSize] = useState("2x2");
  const [A, setA] = useState(MATRIX_SAMPLE_A);
  const [B, setB] = useState(MATRIX_SAMPLE_B);
  const sizeChoices = [["1x1", "1 × 1"], ["2x2", "2 × 2"], ["3x3", "3 × 3"], ["2x3", "2 × 3"], ["3x2", "3 × 2"], ["1x3", "1 × 3"], ["3x1", "3 × 1"]];
  const applySize = (which, size) => {
    const [r, c] = size.split("x").map(Number);
    if (which === "A") { setASize(size); setA((m) => resizeMatrix(m, r, c)); }
    else { setBSize(size); setB((m) => resizeMatrix(m, r, c)); }
  };
  const needsB = op === "add" || op === "subtract" || op === "multiply";
  const result = useMemo(() => {
    const a = parseMatrix(A);
    if (!a) return { error: "Fill every cell of matrix A with a number (decimals and negatives are fine)." };
    const aR = a.length, aC = a[0].length;
    if (op === "transpose") {
      const t = a[0].map((_, j) => a.map((row) => row[j]));
      return { matrix: t, formula: `Transpose flips rows into columns: A is ${aR}×${aC}, so Aᵀ is ${aC}×${aR}, with Aᵀ[i][j] = A[j][i].` };
    }
    if (op === "determinant") {
      if (aR !== aC) return { error: `Determinant needs a square matrix — A is ${aR}×${aC}. Choose 2×2 or 3×3 for A.` };
      const d = detOf(a);
      return {
        scalar: d,
        formula: aR === 2
          ? `det(A) = a·d − b·c = ${fmt(a[0][0])}×${fmt(a[1][1])} − ${fmt(a[0][1])}×${fmt(a[1][0])} = ${fmt(d, 6)}.`
          : `det(A) by cofactor expansion along the first row = ${fmt(d, 6)}.${d === 0 ? " Zero means A is singular (no inverse)." : ""}`,
      };
    }
    const b = parseMatrix(B);
    if (!b) return { error: "Fill every cell of matrix B with a number (decimals and negatives are fine)." };
    const bR = b.length, bC = b[0].length;
    if (op === "add" || op === "subtract") {
      if (aR !== bR || aC !== bC)
        return { error: `${op === "add" ? "Addition" : "Subtraction"} needs identical sizes — A is ${aR}×${aC} but B is ${bR}×${bC}. Change one size so they match.` };
      const s = op === "add" ? 1 : -1;
      return {
        matrix: a.map((row, i) => row.map((x, j) => x + s * b[i][j])),
        formula: `Element-wise ${op === "add" ? "addition" : "subtraction"}: result[i][j] = A[i][j] ${op === "add" ? "+" : "−"} B[i][j].`,
      };
    }
    // multiply
    if (aC !== bR)
      return { error: `Cannot multiply ${aR}×${aC} by ${bR}×${bC}: columns of A (${aC}) must equal rows of B (${bR}). For example, make B ${aC}×2.` };
    const m = Array.from({ length: aR }, (_, i) =>
      Array.from({ length: bC }, (_, j) =>
        a[i].reduce((sum, x, k) => sum + x * b[k][j], 0)
      )
    );
    return {
      matrix: m,
      formula: `Result is ${aR}×${bC}. Each entry is a row of A dotted with a column of B: result[i][j] = Σ A[i][k]·B[k][j]. Note A×B ≠ B×A in general.`,
    };
  }, [A, B, op]);
  const copyText = result.error
    ? ""
    : result.matrix
      ? result.matrix.map((r) => r.map((x) => fmt(x, 6)).join("\t")).join("\n")
      : `det(A) = ${fmt(result.scalar, 6)}`;
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="mx-op" label="Operation" value={op} onChange={setOp}
          choices={[["add", "A + B (add)"], ["subtract", "A − B (subtract)"], ["multiply", "A × B (multiply)"],
            ["transpose", "Transpose of A"], ["determinant", "Determinant of A"]]} />
        <SelectField id="mx-asize" label="Size of A" value={aSize} onChange={(s) => applySize("A", s)} choices={sizeChoices} />
        {needsB && (
          <SelectField id="mx-bsize" label="Size of B" value={bSize} onChange={(s) => applySize("B", s)} choices={sizeChoices} />
        )}
      </div>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <MatrixGrid label="Matrix A" matrix={A} onChange={setA} idPrefix="mx-a" />
        {needsB && <MatrixGrid label="Matrix B" matrix={B} onChange={setB} idPrefix="mx-b" />}
      </div>
      <ActionRow
        onSample={() => { setASize("2x2"); setBSize("2x2"); setA(MATRIX_SAMPLE_A); setB(MATRIX_SAMPLE_B); }}
        onReset={() => {
          setA((m) => m.map((r) => r.map(() => "")));
          setB((m) => m.map((r) => r.map(() => "")));
        }}
        copyText={copyText}
      />
      {result.error && <div className="error-box" role="alert">{result.error}</div>}
      {!result.error && result.matrix && (
        <div className="table-wrap" style={{ maxWidth: 480 }}>
          <table className="data-table" aria-label="Result matrix">
            <tbody>
              {result.matrix.map((row, i) => (
                <tr key={i}>{row.map((x, j) => <td key={j}>{fmt(x, 6)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!result.error && result.scalar !== undefined && (
        <ResultGrid rows={[[fmt(result.scalar, 6), "Determinant of A"],
          [result.scalar === 0 ? "Singular — no inverse" : "Non-singular — inverse exists", "Meaning"]]} />
      )}
      {!result.error && result.formula && <div className="note-box"><strong>How:</strong> {result.formula}</div>}
    </div>
  );
}

/* ───────────────────────── maths: GCD / LCM ───────────────────────── */

function bigGcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) { const r = a % b; a = b; b = r; }
  return a;
}

function IntListCalc({ mode }) {
  const isGcd = mode === "gcd";
  const [text, setText] = useState(isGcd ? "48, 180" : "12, 18, 30");
  const result = useMemo(() => {
    const tokens = text.split(/[\s,;]+/).filter(Boolean);
    if (tokens.length === 0) return null;
    if (tokens.length < 2) return { error: "Enter at least two integers, separated by commas or spaces." };
    if (tokens.length > 50) return { error: "That is more than 50 numbers — trim the list so the result stays meaningful." };
    const nums = [];
    for (const tok of tokens) {
      if (!/^[+-]?\d+$/.test(tok))
        return { error: `“${tok}” is not a whole number. ${isGcd ? "GCD" : "LCM"} is defined for integers — remove decimals and letters.` };
      nums.push(BigInt(tok));
    }
    if (isGcd) {
      if (nums.every((n) => n === 0n))
        return { error: "GCD(0, 0) is undefined — every number divides zero, so there is no greatest one." };
      const g = nums.reduce((acc, n) => bigGcd(acc, n), 0n);
      let steps = "";
      if (nums.length === 2) {
        let a = nums[0] < 0n ? -nums[0] : nums[0];
        let b = nums[1] < 0n ? -nums[1] : nums[1];
        if (a < b) [a, b] = [b, a];
        const lines = [];
        while (b !== 0n) {
          lines.push(`${a} = ${a / b} × ${b} + ${a % b}`);
          const r = a % b; a = b; b = r;
        }
        steps = lines.join("\n");
      }
      return {
        value: g.toString(),
        rows: [[g.toString(), `GCD of ${nums.join(", ")}`],
          [g === 1n ? "Coprime — no common factor" : `All numbers divisible by ${g}`, "Meaning"]],
        code: steps || undefined,
        formula: "Euclidean algorithm: repeatedly replace the larger number with the remainder until it reaches 0; the last non-zero remainder is the GCD.",
      };
    }
    if (nums.some((n) => n === 0n))
      return { error: "LCM with zero is undefined: every multiple of 0 is 0, so there is no smallest positive common multiple. Remove the zero." };
    const l = nums.reduce((acc, n) => {
      const x = n < 0n ? -n : n;
      return (acc / bigGcd(acc, x)) * x;
    }, 1n);
    const rows = [[l.toString(), `LCM of ${nums.join(", ")}`]];
    let formula = "LCM is built pairwise: lcm(a, b) = a ÷ gcd(a, b) × b, applied across the whole list with exact big-integer arithmetic.";
    if (nums.length === 2) {
      const g = bigGcd(nums[0], nums[1]);
      rows.push([g.toString(), "GCD (for reference)"]);
      formula = `Check: GCD × LCM = ${g} × ${l} = ${g * l}, and |a × b| = ${(nums[0] < 0n ? -nums[0] : nums[0]) * (nums[1] < 0n ? -nums[1] : nums[1])} — they match, as they must for two numbers.`;
    }
    return { value: l.toString(), rows, formula };
  }, [text, isGcd]);
  return (
    <div className="widget">
      <div className="row">
        <TextField id={`${mode}-input`} label={`Integers (comma or space separated)`}
          value={text} onChange={setText} placeholder={isGcd ? "48, 180" : "12, 18, 30"} />
      </div>
      <ActionRow
        onSample={() => setText(isGcd ? "48, 180" : "12, 18, 30")}
        onReset={() => setText("")}
        copyText={result && !result.error ? `${isGcd ? "GCD" : "LCM"} = ${result.value}` : ""}
      />
      {!result && <div className="note-box">Enter at least two integers to calculate.</div>}
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <ResultGrid rows={result.rows} />
          {result.code && <div className="output-box mono">{result.code}</div>}
          <div className="note-box"><strong>Method:</strong> {result.formula}</div>
        </>
      )}
    </div>
  );
}
const GcdCalculator = () => <IntListCalc mode="gcd" />;
const LcmCalculator = () => <IntListCalc mode="lcm" />;

/* ───────────────────────── maths: statistics / standard deviation ───────────────────────── */

function parseNumberList(text) {
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  const values = [];
  const invalid = [];
  for (const tok of tokens) {
    const n = Number(tok);
    if (Number.isFinite(n)) values.push(n);
    else invalid.push(tok);
  }
  return { values, invalid };
}
function quantile(sorted, q) {
  // Linear interpolation (Excel QUARTILE.INC / type 7)
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined
    ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
    : sorted[base];
}

function StatsCalc({ focus }) {
  const sample = "72, 85, 90, 65, 78, 85, 92, 58, 85, 77";
  const [text, setText] = useState(sample);
  const result = useMemo(() => {
    if (!text.trim()) return null;
    const { values, invalid } = parseNumberList(text);
    if (values.length === 0)
      return { error: "No valid numbers found. Paste numbers separated by commas, spaces or new lines." };
    const sorted = [...values].sort((a, b) => a - b);
    const n = values.length;
    const sum = values.reduce((s, x) => s + x, 0);
    const mean = sum / n;
    const median = quantile(sorted, 0.5);
    const q1 = quantile(sorted, 0.25);
    const q3 = quantile(sorted, 0.75);
    const freq = new Map();
    values.forEach((x) => freq.set(x, (freq.get(x) || 0) + 1));
    const maxFreq = Math.max(...freq.values());
    const modes = [...freq.entries()].filter(([, c]) => c === maxFreq).map(([x]) => x).sort((a, b) => a - b);
    const ss = values.reduce((s, x) => s + (x - mean) ** 2, 0);
    const varPop = ss / n;
    const varSample = n > 1 ? ss / (n - 1) : NaN;
    const warnings = [];
    if (invalid.length)
      warnings.push(`Ignored ${invalid.length} non-numeric entr${invalid.length === 1 ? "y" : "ies"}: ${invalid.slice(0, 5).join(", ")}${invalid.length > 5 ? "…" : ""}`);
    if (n === 1) warnings.push("With a single value, sample variance/standard deviation are undefined (division by n−1 = 0); population spread is 0.");
    const stats = { n, sum, mean, median, q1, q3, modes, maxFreq, sorted,
      min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0],
      varPop, varSample, sdPop: Math.sqrt(varPop),
      sdSample: Number.isFinite(varSample) ? Math.sqrt(varSample) : NaN, ss };
    let rows, table;
    if (focus === "sd") {
      rows = [
        [fmt(stats.sdPop, 4), "Population SD (σ)"],
        [Number.isFinite(stats.sdSample) ? fmt(stats.sdSample, 4) : "Undefined (n=1)", "Sample SD (s)"],
        [fmt(varPop, 4), "Population variance (σ²)"],
        [Number.isFinite(varSample) ? fmt(varSample, 4) : "Undefined (n=1)", "Sample variance (s²)"],
        [fmt(mean, 4), "Mean"],
        [fmt(n, 0), "Count (n)"],
      ];
      const shown = values.slice(0, 50);
      table = {
        head: ["Value (x)", "Deviation (x − mean)", "Squared deviation"],
        rows: shown.map((x) => [fmt(x, 4), fmt(x - mean, 4), fmt((x - mean) ** 2, 4)]),
      };
      if (values.length > 50) warnings.push(`Step table shows the first 50 of ${n} values; totals use all of them.`);
    } else {
      rows = [
        [fmt(n, 0), "Count"],
        [fmt(sum, 4), "Sum"],
        [fmt(mean, 4), "Mean"],
        [fmt(median, 4), "Median (Q2)"],
        [maxFreq === 1 ? "No mode" : modes.map((m) => fmt(m, 4)).join(", "), maxFreq === 1 ? "Mode" : `Mode (×${maxFreq})`],
        [fmt(stats.min, 4), "Minimum"],
        [fmt(stats.max, 4), "Maximum"],
        [fmt(stats.range, 4), "Range"],
        [fmt(q1, 4), "First quartile (Q1)"],
        [fmt(q3, 4), "Third quartile (Q3)"],
        [fmt(q3 - q1, 4), "Interquartile range"],
        [fmt(stats.sdPop, 4), "Std deviation (population)"],
        [Number.isFinite(stats.sdSample) ? fmt(stats.sdSample, 4) : "Undefined (n=1)", "Std deviation (sample)"],
        [fmt(varPop, 4), "Variance (population)"],
      ];
    }
    return { stats, rows, table, warnings };
  }, [text, focus]);
  const copyText = result && !result.error
    ? result.rows.map(([v, l]) => `${l}: ${v}`).join("\n")
    : "";
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor={`${focus}-data`}>
          Your numbers (comma, space or newline separated — pasting a spreadsheet column works)
        </label>
        <textarea id={`${focus}-data`} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="72, 85, 90, 65, 78" style={{ minHeight: 110 }} />
      </div>
      <ActionRow onSample={() => setText(sample)} onReset={() => setText("")} copyText={copyText} />
      {!result && <div className="note-box">Paste a list of numbers to see the statistics.</div>}
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <ResultGrid rows={result.rows} />
          {result.table && (
            <div className="table-wrap" style={{ maxHeight: 320, overflow: "auto" }}>
              <table className="data-table">
                <thead><tr>{result.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {result.table.rows.map((r, i) => (
                    <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="note-box">
            <strong>Method:</strong>{" "}
            {focus === "sd"
              ? `Mean = ${fmt(result.stats.mean, 4)}. Sum of squared deviations = ${fmt(result.stats.ss, 4)}. Population variance divides by n (${result.stats.n}); sample variance divides by n−1 (${result.stats.n - 1}, Bessel's correction). Standard deviation is the square root of variance.`
              : `Quartiles use linear interpolation (Excel QUARTILE.INC method). Sorted data: ${result.stats.sorted.slice(0, 30).map((x) => fmt(x, 4)).join(", ")}${result.stats.n > 30 ? ", …" : ""}`}
          </div>
          {result.warnings.map((w, i) => <div className="note-box" key={i}>{w}</div>)}
        </>
      )}
    </div>
  );
}
const StatisticsCalculator = () => <StatsCalc focus="stats" />;
const StandardDeviationCalculator = () => <StatsCalc focus="sd" />;

/* ───────────────────────── maths: probability ───────────────────────── */

function probRows(p) {
  return [
    [pct(p * 100, 4), "Probability"],
    [fmt(p, 6), "As a decimal"],
    [p > 0 ? `1 in ${fmt(1 / p, p < 0.01 ? 0 : 2)}` : "Impossible (0)", "Odds phrasing"],
    [pct((1 - p) * 100, 4), "Complement (not happening)"],
  ];
}

function ProbabilityCalculator() {
  return (
    <GenericCalc
      idPrefix="prob"
      fields={[
        { k: "mode", label: "Question type", type: "select",
          choices: [
            ["single", "Single event"],
            ["and", "Both A and B (independent)"],
            ["or", "A or B (independent)"],
            ["complement", "Not A (complement)"],
            ["atleast", "At least one success in n trials"],
            ["binomial", "Exactly k successes in n trials (binomial)"],
          ] },
        { k: "pa", label: "Probability of A / success per trial", suffix: "%", min: 0, max: 100 },
        { k: "pb", label: "Probability of B", suffix: "%", min: 0, max: 100,
          when: (v) => v.mode === "and" || v.mode === "or" },
        { k: "trials", label: "Number of trials (n)", min: 0, step: 1,
          when: (v) => v.mode === "atleast" || v.mode === "binomial" },
        { k: "k", label: "Exact successes (k)", min: 0, step: 1,
          when: (v) => v.mode === "binomial" },
      ]}
      sample={{ mode: "atleast", pa: 16.67, pb: 50, trials: 4, k: 2 }}
      prompt="Choose the question type and enter probabilities as percentages."
      note="AND/OR modes assume independent events. For dependent events (e.g. drawing cards without replacement), adjust the second probability yourself first."
      compute={(v) => {
        const pa = num(v.pa);
        if (!Number.isFinite(pa)) return null;
        if (pa < 0 || pa > 100) return { error: "Probability must be between 0% and 100%." };
        const p = pa / 100;
        if (v.mode === "single")
          return { rows: probRows(p), formula: `P(A) = ${pct(pa, 4)} as entered. Complement P(not A) = 1 − P(A).` };
        if (v.mode === "complement")
          return { rows: probRows(1 - p), formula: `P(not A) = 1 − P(A) = 1 − ${fmt(p, 6)} = ${fmt(1 - p, 6)}.` };
        if (v.mode === "and" || v.mode === "or") {
          const pb = num(v.pb);
          if (!Number.isFinite(pb)) return null;
          if (pb < 0 || pb > 100) return { error: "Probability of B must be between 0% and 100%." };
          const q = pb / 100;
          if (v.mode === "and")
            return { rows: probRows(p * q), formula: `Independent AND: P(A and B) = P(A) × P(B) = ${fmt(p, 6)} × ${fmt(q, 6)} = ${fmt(p * q, 6)}.` };
          const or = p + q - p * q;
          return { rows: probRows(or), formula: `P(A or B) = P(A) + P(B) − P(A and B) = ${fmt(p, 6)} + ${fmt(q, 6)} − ${fmt(p * q, 6)} = ${fmt(or, 6)}. The subtraction removes the double-counted overlap.` };
        }
        const n = num(v.trials);
        if (!Number.isFinite(n)) return null;
        if (!Number.isInteger(n) || n < 0) return { error: "Trials (n) must be a whole number, 0 or more." };
        if (n > 100000) return { error: "Trials above 100,000 are beyond this calculator's sensible range." };
        if (v.mode === "atleast") {
          const prob = p === 0 ? 0 : p === 1 ? (n > 0 ? 1 : 0) : -Math.expm1(n * Math.log1p(-p));
          return {
            rows: probRows(prob),
            formula: `P(at least one) = 1 − (1 − p)ⁿ = 1 − (1 − ${fmt(p, 6)})^${n} = ${fmt(prob, 6)}. Using the complement avoids adding every exact-count case.`,
          };
        }
        // binomial exactly k
        const k = num(v.k);
        if (!Number.isFinite(k)) return null;
        if (!Number.isInteger(k) || k < 0) return { error: "Successes (k) must be a whole number, 0 or more." };
        if (k > n) return { error: `You cannot have ${k} successes in only ${n} trials — k must be ≤ n.` };
        let prob;
        if (p === 0) prob = k === 0 ? 1 : 0;
        else if (p === 1) prob = k === n ? 1 : 0;
        else {
          let logC = 0;
          for (let i = 1; i <= k; i++) logC += Math.log(n - k + i) - Math.log(i);
          prob = Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
        }
        const comb = (() => {
          let c = 1n;
          const kk = Math.min(k, n - k);
          for (let i = 1; i <= kk; i++) c = (c * BigInt(n - kk + i)) / BigInt(i);
          return c.toString();
        })();
        return {
          rows: [...probRows(prob), [comb, `C(${n}, ${k}) combinations`]],
          formula: `Binomial: P(X = ${k}) = C(${n}, ${k}) × p^${k} × (1−p)^${n - k} with p = ${fmt(p, 6)}.`,
        };
      }}
    />
  );
}

/* ───────────────────────── maths: permutation / combination ───────────────────────── */

function bigFactorial(n) {
  let r = 1n;
  for (let i = 2; i <= n; i++) r *= BigInt(i);
  return r;
}
function bigPerm(n, r) {
  let out = 1n;
  for (let i = 0; i < r; i++) out *= BigInt(n - i);
  return out;
}
function bigComb(n, r) {
  const k = Math.min(r, n - r);
  let out = 1n;
  for (let i = 1; i <= k; i++) out = (out * BigInt(n - k + i)) / BigInt(i);
  return out;
}

function PermCombCalc({ kind }) {
  const isPerm = kind === "perm";
  return (
    <GenericCalc
      idPrefix={kind}
      fields={[
        { k: "n", label: isPerm ? "Total items (n)" : "Total items to choose from (n)", min: 0, step: 1 },
        { k: "r", label: isPerm ? "Positions to fill (r)" : "Items selected (r)", min: 0, step: 1 },
        { k: "rep", label: "Repetition", type: "select",
          choices: [["no", "Not allowed (each item used once)"], ["yes", "Allowed (items can repeat)"]] },
      ]}
      sample={isPerm ? { n: 10, r: 3, rep: "no" } : { n: 30, r: 3, rep: "no" }}
      prompt="Enter n and r as whole numbers."
      note={isPerm
        ? "Order matters: 1st-2nd-3rd places, passwords and seating plans are permutations."
        : "Order does not matter: committees, card hands and lottery picks are combinations."}
      compute={(v) => {
        const n = num(v.n), r = num(v.r);
        if (![n, r].every(Number.isFinite)) return null;
        if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0)
          return { error: "n and r must be whole numbers, 0 or more." };
        if (v.rep === "no") {
          if (r > n)
            return { error: `r (${r}) cannot exceed n (${n}) without repetition — you cannot ${isPerm ? "fill more positions than items" : "select more items than exist"}.` };
          if (n > 1000) return { error: "n above 1,000 produces counts with thousands of digits; this calculator caps n at 1,000 for exact display." };
          const value = isPerm ? bigPerm(n, r) : bigComb(n, r);
          return {
            rows: [[value.toString(), isPerm ? `P(${n}, ${r}) arrangements` : `C(${n}, ${r}) selections`],
              [fmt(value.toString().length, 0), "Digits in the exact count"]],
            formula: isPerm
              ? `P(n, r) = n! ÷ (n−r)! = ${n}! ÷ ${n - r}!${n <= 20 ? ` = ${bigFactorial(n)} ÷ ${bigFactorial(n - r)}` : ""}.`
              : `C(n, r) = n! ÷ (r!(n−r)!) = ${n}! ÷ (${r}! × ${n - r}!). Symmetry: C(${n}, ${r}) = C(${n}, ${n - r}).`,
            copy: `${isPerm ? `P(${n}, ${r})` : `C(${n}, ${r})`} = ${value.toString()}`,
          };
        }
        // with repetition
        if (n === 0) return { error: "With repetition allowed, n must be at least 1 — there must be something to choose from." };
        if (r > 10000 || (n > 1 && r * Math.log10(n) > 10000))
          return { error: "That count would have over 10,000 digits; reduce n or r for an exact display." };
        const value = isPerm ? BigInt(n) ** BigInt(r) : bigComb(n + r - 1, r);
        return {
          rows: [[value.toString(), isPerm ? `${n}^${r} arrangements` : `C(${n + r - 1}, ${r}) selections`],
            [fmt(value.toString().length, 0), "Digits in the exact count"]],
          formula: isPerm
            ? `With repetition each of the ${r} positions has ${n} choices: ${n}^${r}.`
            : `Combinations with repetition: C(n+r−1, r) = C(${n}+${r}−1, ${r}) = C(${n + r - 1}, ${r}) (stars and bars).`,
          copy: `${isPerm ? `${n}^${r}` : `C(${n + r - 1}, ${r})`} = ${value.toString()}`,
        };
      }}
    />
  );
}
const PermutationCalculator = () => <PermCombCalc kind="perm" />;
const CombinationCalculator = () => <PermCombCalc kind="comb" />;

/* ───────────────────────── maths: triangle ───────────────────────── */

function TriangleCalculator() {
  return (
    <GenericCalc
      idPrefix="tri"
      fields={[
        { k: "a", label: "Side a", min: 0 },
        { k: "b", label: "Side b", min: 0 },
        { k: "c", label: "Side c", min: 0 },
      ]}
      sample={{ a: 3, b: 4, c: 5 }}
      prompt="Enter the three side lengths (any unit, as long as all match)."
      note="Angles A, B, C are opposite sides a, b, c respectively. Area is in square units of whatever length unit you entered."
      compute={(v) => {
        const a = num(v.a), b = num(v.b), c = num(v.c);
        if (![a, b, c].every(Number.isFinite)) return null;
        if (a <= 0 || b <= 0 || c <= 0) return { error: "All three sides must be greater than zero." };
        const sides = [a, b, c].sort((x, y) => x - y);
        if (sides[0] + sides[1] <= sides[2])
          return { error: `No triangle exists with sides ${fmt(a)}, ${fmt(b)}, ${fmt(c)}: the two shorter sides (${fmt(sides[0])} + ${fmt(sides[1])} = ${fmt(sides[0] + sides[1])}) must exceed the longest side (${fmt(sides[2])}) — the triangle inequality.` };
        const perimeter = a + b + c;
        const s = perimeter / 2;
        const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
        const angle = (opp, x, y) =>
          (Math.acos(Math.min(1, Math.max(-1, (x * x + y * y - opp * opp) / (2 * x * y)))) * 180) / Math.PI;
        const A = angle(a, b, c), B = angle(b, a, c), C = angle(c, a, b);
        const eq = (x, y) => Math.abs(x - y) < 1e-9 * Math.max(x, y);
        const sideType = eq(a, b) && eq(b, c) ? "Equilateral" : eq(a, b) || eq(b, c) || eq(a, c) ? "Isosceles" : "Scalene";
        const maxAngle = Math.max(A, B, C);
        const angleType = Math.abs(maxAngle - 90) < 1e-7 ? "Right-angled" : maxAngle > 90 ? "Obtuse" : "Acute";
        const inradius = area / s;
        const circumradius = (a * b * c) / (4 * area);
        return {
          rows: [
            [fmt(area, 4), "Area (Heron)"],
            [fmt(perimeter, 4), "Perimeter"],
            [`${fmt(A)}°`, "Angle A (opposite a)"],
            [`${fmt(B)}°`, "Angle B (opposite b)"],
            [`${fmt(C)}°`, "Angle C (opposite c)"],
            [`${sideType} · ${angleType}`, "Triangle type"],
            [fmt(inradius, 4), "Inradius (r)"],
            [fmt(circumradius, 4), "Circumradius (R)"],
            [fmt((2 * area) / a, 4), "Height onto side a"],
          ],
          formula: `Heron: s = (${fmt(a)}+${fmt(b)}+${fmt(c)})/2 = ${fmt(s)}; Area = √(s(s−a)(s−b)(s−c)) = ${fmt(area, 4)}. Angles by law of cosines; check: ${fmt(A)}° + ${fmt(B)}° + ${fmt(C)}° = ${fmt(A + B + C)}°.`,
        };
      }}
    />
  );
}

/* ───────────────────────── maths: geometry ───────────────────────── */

const GEOMETRY_SHAPES = {
  circle: { label: "Circle", fields: [["r", "Radius (r)"]], sample: { r: 7 } },
  rectangle: { label: "Rectangle", fields: [["l", "Length (l)"], ["w", "Width (w)"]], sample: { l: 12, w: 8 } },
  triangle: { label: "Triangle (base × height)", fields: [["base", "Base (b)"], ["h", "Height (h)"]], sample: { base: 10, h: 6 } },
  sphere: { label: "Sphere", fields: [["r", "Radius (r)"]], sample: { r: 5 } },
  cylinder: { label: "Cylinder", fields: [["r", "Radius (r)"], ["h", "Height (h)"]], sample: { r: 4, h: 10 } },
  cone: { label: "Cone", fields: [["r", "Base radius (r)"], ["h", "Height (h)"]], sample: { r: 3, h: 4 } },
};

function GeometryCalculator() {
  const [shape, setShape] = useState("circle");
  const [vals, setVals] = useState({ r: 7, l: 12, w: 8, base: 10, h: 6 });
  const cfg = GEOMETRY_SHAPES[shape];
  const result = useMemo(() => {
    const get = (k) => num(vals[k]);
    const needed = cfg.fields.map(([k]) => k);
    if (needed.some((k) => !Number.isFinite(get(k)))) return null;
    if (needed.some((k) => get(k) <= 0))
      return { error: "All measurements must be greater than zero — lengths, radii and heights cannot be zero or negative." };
    const pi = Math.PI;
    switch (shape) {
      case "circle": {
        const r = get("r");
        return { rows: [[fmt(pi * r * r, 4), "Area (πr²)"], [fmt(2 * pi * r, 4), "Circumference (2πr)"],
          [fmt(2 * r, 4), "Diameter"]],
          formula: `Area = πr² = π × ${fmt(r)}². Circumference = 2πr.` };
      }
      case "rectangle": {
        const l = get("l"), w = get("w");
        return { rows: [[fmt(l * w, 4), "Area (l × w)"], [fmt(2 * (l + w), 4), "Perimeter"],
          [fmt(Math.hypot(l, w), 4), "Diagonal"]],
          formula: `Area = length × width. Perimeter = 2(l + w). Diagonal by Pythagoras: √(l² + w²).` };
      }
      case "triangle": {
        const b = get("base"), h = get("h");
        return { rows: [[fmt((b * h) / 2, 4), "Area (½ × b × h)"]],
          formula: `Area = ½ × base × height = ½ × ${fmt(b)} × ${fmt(h)}. Perimeter needs all three sides — use the Triangle Calculator for that.` };
      }
      case "sphere": {
        const r = get("r");
        return { rows: [[fmt((4 / 3) * pi * r ** 3, 4), "Volume (4⁄3πr³)"],
          [fmt(4 * pi * r * r, 4), "Surface area (4πr²)"], [fmt(2 * r, 4), "Diameter"]],
          formula: `Volume = 4⁄3πr³. Surface area = 4πr².` };
      }
      case "cylinder": {
        const r = get("r"), h = get("h");
        return { rows: [[fmt(pi * r * r * h, 4), "Volume (πr²h)"],
          [fmt(2 * pi * r * r + 2 * pi * r * h, 4), "Total surface area"],
          [fmt(2 * pi * r * h, 4), "Curved surface area (2πrh)"],
          [fmt(pi * r * r, 4), "Base area (πr²)"]],
          formula: `Volume = πr²h. Total surface = 2πr² (both caps) + 2πrh (curved side). For an open-top tank, subtract one cap.` };
      }
      case "cone": {
        const r = get("r"), h = get("h");
        const slant = Math.hypot(r, h);
        return { rows: [[fmt((pi * r * r * h) / 3, 4), "Volume (⅓πr²h)"],
          [fmt(pi * r * slant + pi * r * r, 4), "Total surface area"],
          [fmt(pi * r * slant, 4), "Curved surface area (πrl)"],
          [fmt(slant, 4), "Slant height (l)"]],
          formula: `Volume = ⅓πr²h. Slant height l = √(r² + h²) = ${fmt(slant, 4)}; curved surface = πrl.` };
      }
      default:
        return null;
    }
  }, [shape, vals, cfg]);
  const copyText = result && !result.error
    ? [`${cfg.label}:`, ...result.rows.map(([v, l]) => `${l}: ${v}`)].join("\n")
    : "";
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="geo-shape" label="Shape" value={shape} onChange={setShape}
          choices={Object.entries(GEOMETRY_SHAPES).map(([k, s]) => [k, s.label])} />
        {cfg.fields.map(([k, label]) => (
          <NumField key={`${shape}-${k}`} id={`geo-${k}`} label={label} value={vals[k] ?? ""} min={0}
            onChange={(v) => setVals((s) => ({ ...s, [k]: v }))} />
        ))}
      </div>
      <ActionRow
        onSample={() => setVals((s) => ({ ...s, ...cfg.sample }))}
        onReset={() => setVals((s) => {
          const next = { ...s };
          cfg.fields.forEach(([k]) => { next[k] = ""; });
          return next;
        })}
        copyText={copyText}
      />
      {!result && <div className="note-box">Enter the {cfg.label.toLowerCase()} measurements — use one consistent unit (all cm, or all metres).</div>}
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <ResultGrid rows={result.rows} />
          <div className="note-box"><strong>Formula:</strong> {result.formula}</div>
          <p className="hint">Areas are in square units and volumes in cubic units of the length unit you entered.</p>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── dev: IPv6 analyzer ───────────────────────── */

function parseIPv6(input) {
  let str = String(input || "").trim();
  if (!str) return { error: "Enter an IPv6 address, for example 2001:db8::1 or fe80::1ff:fe23:4567." };
  let prefix = null;
  if (str.includes("/")) {
    const [addr, pfx, ...rest] = str.split("/");
    if (rest.length || !/^\d{1,3}$/.test(pfx.trim()))
      return { error: "The prefix after / must be a whole number from 0 to 128, e.g. 2001:db8::/32." };
    prefix = Number(pfx);
    if (prefix > 128) return { error: `Prefix /${prefix} is impossible — an IPv6 address has only 128 bits, so the prefix can be at most /128.` };
    str = addr.trim();
  }
  if (str.includes("%"))
    return { error: "Zone identifiers (like fe80::1%eth0) name a local interface and are not part of the address itself — remove the %zone part to analyse the address." };
  if (str.includes(".") && !str.includes(":"))
    return { error: "That looks like an IPv4 address. This tool analyses IPv6 addresses (with colons); an embedded IPv4 tail like ::ffff:192.168.0.1 is accepted." };
  // Embedded IPv4 tail → two hex groups
  if (str.includes(".")) {
    const idx = str.lastIndexOf(":");
    const tail = str.slice(idx + 1);
    const octets = tail.split(".");
    if (octets.length !== 4 || octets.some((o) => !/^\d{1,3}$/.test(o) || Number(o) > 255))
      return { error: `The embedded IPv4 part “${tail}” is invalid — it needs four octets, each 0–255.` };
    const [o1, o2, o3, o4] = octets.map(Number);
    const g1 = ((o1 << 8) | o2).toString(16);
    const g2 = ((o3 << 8) | o4).toString(16);
    str = `${str.slice(0, idx + 1)}${g1}:${g2}`;
  }
  const dcCount = (str.match(/::/g) || []).length;
  if (dcCount > 1)
    return { error: "The :: compression can appear only once — with two, nobody could tell how many zero groups each one replaces." };
  let groups;
  const parsePart = (part) => {
    if (part === "") return [];
    const pieces = part.split(":");
    for (const piece of pieces) {
      if (!/^[0-9a-fA-F]{1,4}$/.test(piece))
        return { error: `“${piece}” is not a valid IPv6 group — each group is 1–4 hexadecimal digits (0–9, a–f).` };
    }
    return pieces.map((p) => parseInt(p, 16));
  };
  if (dcCount === 1) {
    const [left, right] = str.split("::");
    const lg = parsePart(left);
    if (lg.error) return lg;
    const rg = parsePart(right);
    if (rg.error) return rg;
    if (lg.length + rg.length > 7)
      return { error: `Too many groups: with :: present, the written groups must total at most 7 (the :: replaces at least one zero group), but ${lg.length + rg.length} were given.` };
    groups = [...lg, ...Array(8 - lg.length - rg.length).fill(0), ...rg];
  } else {
    const g = parsePart(str);
    if (g.error) return g;
    if (g.length !== 8)
      return { error: `Without :: compression an IPv6 address needs exactly 8 groups — this has ${g.length}. Add the missing groups or use :: to compress a run of zeros.` };
    groups = g;
  }
  return { groups, prefix };
}

function compressIPv6(groups) {
  // RFC 5952: longest run of ≥2 zero groups → ::, first run wins ties
  let bestStart = -1, bestLen = 0, curStart = -1, curLen = 0;
  groups.forEach((g, i) => {
    if (g === 0) {
      if (curStart === -1) { curStart = i; curLen = 1; } else curLen++;
      if (curLen > bestLen) { bestLen = curLen; bestStart = curStart; }
    } else { curStart = -1; curLen = 0; }
  });
  const hex = groups.map((g) => g.toString(16));
  if (bestLen < 2) return hex.join(":");
  const left = hex.slice(0, bestStart).join(":");
  const right = hex.slice(bestStart + bestLen).join(":");
  return `${left}::${right}`;
}
const expandIPv6 = (groups) => groups.map((g) => g.toString(16).padStart(4, "0")).join(":");

function ipv6Type(groups) {
  const [a, b] = groups;
  const allZero = groups.every((g) => g === 0);
  if (allZero) return ["Unspecified address (::)", "Used as a placeholder meaning “no address” — never assigned to an interface."];
  if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1)
    return ["Loopback (::1)", "The IPv6 equivalent of 127.0.0.1 — traffic to ::1 never leaves the device."];
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff)
    return ["IPv4-mapped address (::ffff:0:0/96)", "Represents an IPv4 address inside IPv6 form, used by dual-stack software."];
  if ((a & 0xffc0) === 0xfe80)
    return ["Link-local (fe80::/10)", "Valid only on the local network segment; routers never forward it. Every IPv6 interface auto-configures one."];
  if ((a & 0xfe00) === 0xfc00)
    return ["Unique local address (fc00::/7)", "The IPv6 private-address range (like 192.168.x.x) — routable inside an organisation, not on the public internet."];
  if ((a & 0xff00) === 0xff00)
    return ["Multicast (ff00::/8)", "Delivered to a group of interested receivers rather than one host."];
  if (a === 0x2001 && b === 0x0db8)
    return ["Documentation (2001:db8::/32)", "Reserved for examples and documentation — it is not routable, which makes it perfect for tutorials."];
  if (a === 0x2001 && b === 0x0000)
    return ["Teredo tunnelling (2001::/32)", "Encapsulates IPv6 inside IPv4 UDP for transition across IPv4-only networks."];
  if ((a & 0xffc0) === 0xfec0)
    return ["Site-local (fec0::/10, deprecated)", "An old private range, deprecated in favour of unique local addresses (fc00::/7)."];
  if ((a & 0xe000) === 0x2000)
    return ["Global unicast (2000::/3)", "A public, internet-routable IPv6 address."];
  return ["Reserved / unallocated range", "This block is not currently allocated for ordinary unicast use by IANA."];
}

function Ipv6AddressAnalyzer() {
  const sample = "2001:0db8:0000:0000:0000:ff00:0042:8329/64";
  const [text, setText] = useState(sample);
  const result = useMemo(() => {
    if (!text.trim()) return null;
    const parsed = parseIPv6(text);
    if (parsed.error) return parsed;
    const { groups, prefix } = parsed;
    const [type, typeNote] = ipv6Type(groups);
    const rows = [
      [compressIPv6(groups), "Compressed (RFC 5952)"],
      [expandIPv6(groups), "Fully expanded"],
      [type, "Address type"],
    ];
    if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
      const v4 = [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join(".");
      rows.push([v4, "Embedded IPv4 address"]);
    }
    let networkInfo = "";
    if (prefix !== null) {
      const value = groups.reduce((acc, g) => (acc << 16n) | BigInt(g), 0n);
      const hostBits = BigInt(128 - prefix);
      const mask = prefix === 0 ? 0n : ((1n << BigInt(prefix)) - 1n) << hostBits;
      const network = value & mask;
      const last = network | ((1n << hostBits) - 1n);
      const toGroups = (v) => Array.from({ length: 8 }, (_, i) => Number((v >> BigInt(16 * (7 - i))) & 0xffffn));
      const count = 1n << hostBits;
      rows.push([`${compressIPv6(toGroups(network))}/${prefix}`, "Network address"]);
      rows.push([compressIPv6(toGroups(last)), "Last address in range"]);
      rows.push([count.toLocaleString("en-US"), `Total addresses (2^${128 - prefix})`]);
      networkInfo = ` /${prefix} leaves ${128 - prefix} host bits.`;
    }
    return { rows, typeNote, networkInfo, compressed: compressIPv6(groups) };
  }, [text]);
  return (
    <div className="widget">
      <div className="row">
        <TextField id="ipv6-input" label="IPv6 address (optional /prefix)"
          value={text} onChange={setText} placeholder="2001:db8::1 or fe80::1ff:fe23:4567/64" />
      </div>
      <ActionRow onSample={() => setText(sample)} onReset={() => setText("")}
        copyText={result && !result.error ? result.rows.map(([v, l]) => `${l}: ${v}`).join("\n") : ""} />
      {!result && <div className="note-box">Paste an IPv6 address to validate, expand, compress and classify it.</div>}
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <div className="success-box">✓ Valid IPv6 address — {result.compressed}</div>
          <ResultGrid rows={result.rows} />
          <div className="note-box">{result.typeNote}{result.networkInfo}</div>
          <p className="hint">Compression follows RFC 5952: the longest run of two or more zero groups becomes :: (first run wins ties), leading zeros are dropped, and letters are lowercase.</p>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── dev: MAC address formatter ───────────────────────── */

function MacAddressFormatter() {
  const sample = "00:1A:2B:3C:4D:5E";
  const [text, setText] = useState(sample);
  const result = useMemo(() => {
    const raw = text.trim();
    if (!raw) return null;
    const hexOnly = raw.replace(/[:\-.\s]/g, "");
    if (!/^[0-9a-fA-F]+$/.test(hexOnly))
      return { error: "A MAC address contains only hexadecimal digits (0–9, a–f) plus separators :, - or . — check for stray letters like G–Z." };
    if (hexOnly.length !== 12)
      return { error: `A standard MAC-48 address is 12 hex digits (6 bytes) — this has ${hexOnly.length}. ${hexOnly.length === 16 ? "16 digits would be an EUI-64 identifier, not a MAC-48." : "Count the pairs: six groups of two digits."}` };
    const bytes = hexOnly.match(/.{2}/g).map((h) => h.toLowerCase());
    const first = parseInt(bytes[0], 16);
    const multicast = (first & 1) === 1;
    const local = (first & 2) === 2;
    const broadcast = bytes.every((b) => b === "ff");
    const formats = [
      [bytes.join(":").toUpperCase(), "Colon, uppercase (Linux)"],
      [bytes.join(":").toLowerCase(), "Colon, lowercase"],
      [bytes.join("-").toUpperCase(), "Dash, uppercase (Windows)"],
      [bytes.join("-").toLowerCase(), "Dash, lowercase"],
      [`${bytes[0]}${bytes[1]}.${bytes[2]}${bytes[3]}.${bytes[4]}${bytes[5]}`, "Cisco dot notation"],
      [bytes.join("").toUpperCase(), "Plain hex, uppercase"],
      [bytes.join("").toLowerCase(), "Plain hex, lowercase"],
    ];
    return { bytes, formats, multicast, local, broadcast,
      oui: bytes.slice(0, 3).join(":").toUpperCase() };
  }, [text]);
  const randomMac = () => {
    const bytes = Array.from({ length: 6 }, () => Math.floor(Math.random() * 256));
    bytes[0] = (bytes[0] & 0xfc) | 0x02; // locally administered, unicast
    setText(bytes.map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(":"));
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="mac-input" label="MAC address (any separator style)"
          value={text} onChange={setText} placeholder="00:1A:2B:3C:4D:5E" />
      </div>
      <ActionRow onSample={() => setText(sample)} onReset={() => setText("")}
        copyText={result && !result.error ? result.formats.map(([v, l]) => `${l}: ${v}`).join("\n") : ""}
        extra={<button type="button" className="btn secondary small" onClick={randomMac}>🎲 Random local MAC</button>} />
      {!result && <div className="note-box">Paste a MAC address in colon, dash, Cisco dot or plain hex form.</div>}
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <div className="success-box">✓ Valid MAC-48 address</div>
          <ResultGrid rows={[
            ...result.formats,
            [result.oui, "OUI (vendor prefix, first 3 bytes)"],
            [result.broadcast ? "Broadcast (all devices)" : result.multicast ? "Multicast (group)" : "Unicast (single device)", "Delivery type"],
            [result.local ? "Locally administered" : "Universally administered", "Administration"],
          ]} />
          <div className="note-box">
            {result.broadcast
              ? "FF:FF:FF:FF:FF:FF is the broadcast address — frames sent to it reach every device on the local segment."
              : `First byte ${result.bytes[0].toUpperCase()}: least-significant bit = ${result.multicast ? "1 (multicast)" : "0 (unicast)"}, next bit = ${result.local ? "1 (locally administered — often a randomised phone MAC)" : "0 (universally administered, burned in by the manufacturer)"}.`}
            {" "}The OUI identifies the manufacturer in the IEEE registry; this tool shows the prefix bytes without guessing a vendor name.
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── dev: user agent parser ───────────────────────── */

const UA_SAMPLES = [
  ["Chrome / Windows", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"],
  ["Safari / iPhone", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"],
  ["Firefox / Linux", "Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0"],
  ["Googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
];

function parseUserAgent(ua) {
  const s = String(ua || "");
  const grab = (re) => { const m = s.match(re); return m ? m[1] : null; };
  // Bots first — they often embed browser tokens too
  const bots = [
    [/Googlebot/i, "Googlebot (Google crawler)"], [/bingbot/i, "Bingbot (Microsoft crawler)"],
    [/DuckDuckBot/i, "DuckDuckBot"], [/Baiduspider/i, "Baiduspider"],
    [/YandexBot/i, "YandexBot"], [/facebookexternalhit/i, "Facebook link crawler"],
    [/Twitterbot/i, "Twitter/X card crawler"], [/Slackbot/i, "Slack link crawler"],
    [/WhatsApp/i, "WhatsApp link crawler"], [/TelegramBot/i, "Telegram link crawler"],
    [/HeadlessChrome/i, "Headless Chrome (automation)"], [/curl\//i, "curl (command line)"],
    [/python-requests/i, "Python requests library"], [/bot|crawler|spider/i, "Unknown bot / crawler"],
  ];
  let bot = null;
  for (const [re, name] of bots) if (re.test(s)) { bot = name; break; }
  // Browser — most specific tokens first
  let browser = "Unknown", version = null, engine = "Unknown";
  const rules = [
    [/EdgiOS\/([\d.]+)/, "Microsoft Edge (iOS)", "WebKit (iOS)"],
    [/EdgA\/([\d.]+)/, "Microsoft Edge (Android)", "Blink"],
    [/Edg\/([\d.]+)/, "Microsoft Edge", "Blink"],
    [/OPR\/([\d.]+)/, "Opera", "Blink"],
    [/SamsungBrowser\/([\d.]+)/, "Samsung Internet", "Blink"],
    [/YaBrowser\/([\d.]+)/, "Yandex Browser", "Blink"],
    [/Vivaldi\/([\d.]+)/, "Vivaldi", "Blink"],
    [/CriOS\/([\d.]+)/, "Chrome (iOS)", "WebKit (iOS)"],
    [/FxiOS\/([\d.]+)/, "Firefox (iOS)", "WebKit (iOS)"],
    [/Chromium\/([\d.]+)/, "Chromium", "Blink"],
    [/Chrome\/([\d.]+)/, "Google Chrome", "Blink"],
    [/Firefox\/([\d.]+)/, "Mozilla Firefox", "Gecko"],
    [/MSIE ([\d.]+)/, "Internet Explorer", "Trident"],
    [/Trident\/.*rv:([\d.]+)/, "Internet Explorer", "Trident"],
    [/Version\/([\d.]+).*Safari\//, "Apple Safari", "WebKit"],
    [/Safari\/([\d.]+)/, "Safari-like (WebKit)", "WebKit"],
  ];
  for (const [re, name, eng] of rules) {
    const v = grab(re);
    if (v) { browser = name; version = v; engine = eng; break; }
  }
  if (bot && /curl|python-requests/i.test(s)) { browser = "—"; version = null; engine = "—"; }
  // OS
  let os = "Unknown";
  const winMap = { "10.0": "Windows 10 or 11", "6.3": "Windows 8.1", "6.2": "Windows 8", "6.1": "Windows 7", "6.0": "Windows Vista", "5.1": "Windows XP" };
  const win = grab(/Windows NT ([\d.]+)/);
  const android = grab(/Android ([\d.]+)/);
  const ios = grab(/(?:iPhone OS|CPU OS) ([\d_]+)/);
  const mac = grab(/Mac OS X ([\d_]+)/);
  if (win) os = winMap[win] || `Windows NT ${win}`;
  else if (/iPhone|iPad|iPod/.test(s)) os = `iOS${ios ? " " + ios.replace(/_/g, ".") : ""}`;
  else if (android) os = `Android ${android}`;
  else if (/CrOS/.test(s)) os = "ChromeOS";
  else if (mac) os = `macOS ${mac.replace(/_/g, ".")}`;
  else if (/Linux/.test(s)) os = "Linux";
  // Device
  let device = "Desktop";
  if (bot) device = "Bot / crawler";
  else if (/iPad|Tablet|PlayBook|Silk/i.test(s) || (/Android/.test(s) && !/Mobile/.test(s))) device = "Tablet";
  else if (/Mobile|iPhone|iPod|Android|Windows Phone/i.test(s)) device = "Mobile";
  return { bot, browser, version, engine, os, device,
    mobile: /Mobile/.test(s), touch: /Touch/.test(s) };
}

function UserAgentParser() {
  const [text, setText] = useState(UA_SAMPLES[0][1]);
  const result = useMemo(() => (text.trim() ? parseUserAgent(text.trim()) : null), [text]);
  const rows = result
    ? [
        [result.bot || result.browser, result.bot ? "Bot / client" : "Browser"],
        [result.version || "—", "Browser version"],
        [result.engine, "Rendering engine"],
        [result.os, "Operating system"],
        [result.device, "Device type"],
      ]
    : [];
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="ua-input">User-agent string</label>
        <textarea id="ua-input" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 …"
          style={{ minHeight: 90 }} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => setText(navigator.userAgent)}>🧭 Use my browser</button>
        {UA_SAMPLES.map(([label, ua]) => (
          <button key={label} type="button" className="btn secondary small" onClick={() => setText(ua)}>
            {label}
          </button>
        ))}
        <button type="button" className="btn secondary small" onClick={() => setText("")}>✕ Reset</button>
        <CopyButton text={result ? rows.map(([v, l]) => `${l}: ${v}`).join("\n") : ""} />
      </div>
      {!result && <div className="note-box">Paste a user-agent string from your server logs or analytics, or load your own browser's.</div>}
      {result && (
        <>
          <ResultGrid rows={rows} />
          <div className="note-box">
            Detection uses ordered token rules (Edge/Opera/Samsung before Chrome, Chrome before Safari)
            because browsers include each other's tokens for compatibility.{" "}
            {result.os.startsWith("Windows 10 or 11") &&
              "Windows 10 and 11 both report “Windows NT 10.0”, so they cannot be distinguished from the UA alone. "}
            {result.device === "Tablet" && /Macintosh/.test(text) &&
              "Note: iPads since iPadOS 13 send a desktop Macintosh UA, so they appear as Macs here. "}
            User agents can be spoofed and are increasingly frozen for privacy (Client Hints is the
            replacement) — use this for analytics and debugging, never for security decisions.
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── dev: HTTP header reference ───────────────────────── */

const HTTP_HEADERS = [
  ["Accept", "Request", "Media types the client can handle, with quality weights.", "Accept: text/html, application/json;q=0.9"],
  ["Accept-Encoding", "Request", "Compression algorithms the client supports.", "Accept-Encoding: gzip, deflate, br"],
  ["Accept-Language", "Request", "Preferred human languages for the response.", "Accept-Language: ur-PK, en;q=0.8"],
  ["Authorization", "Request", "Credentials for the requested resource, e.g. a bearer token.", "Authorization: Bearer eyJhbGciOi…"],
  ["Cache-Control", "Both", "Caching directives for browsers and CDNs (max-age, no-store, private…).", "Cache-Control: public, max-age=31536000, immutable"],
  ["Connection", "Both", "Whether the connection stays open for further requests.", "Connection: keep-alive"],
  ["Content-Encoding", "Response", "Compression applied to the response body.", "Content-Encoding: br"],
  ["Content-Length", "Both", "Size of the message body in bytes.", "Content-Length: 348"],
  ["Content-Security-Policy", "Response", "Restricts where scripts, styles and other resources may load from — a key XSS defence.", "Content-Security-Policy: default-src 'self'"],
  ["Content-Type", "Both", "Media type (and charset) of the body being sent.", "Content-Type: application/json; charset=utf-8"],
  ["Cookie", "Request", "Cookies the browser sends back to the server.", "Cookie: session=abc123; theme=dark"],
  ["ETag", "Response", "Version identifier for a resource, used for cache revalidation.", "ETag: \"33a64df551425fcc55e4d42a148795d9\""],
  ["Expires", "Response", "Legacy HTTP/1.0 date after which a response is stale; Cache-Control wins if both exist.", "Expires: Wed, 21 Oct 2026 07:28:00 GMT"],
  ["Host", "Request", "Domain name (and port) the request is for — required in HTTP/1.1.", "Host: hamzixtech-studio.vercel.app"],
  ["If-Modified-Since", "Request", "Asks for the resource only if it changed after this date (conditional request).", "If-Modified-Since: Wed, 21 Oct 2026 07:28:00 GMT"],
  ["If-None-Match", "Request", "Asks for the resource only if its ETag differs — enables 304 Not Modified.", "If-None-Match: \"33a64df551425fcc55e4d42a148795d9\""],
  ["Last-Modified", "Response", "When the resource was last changed on the server.", "Last-Modified: Tue, 20 Oct 2026 12:00:00 GMT"],
  ["Location", "Response", "URL to redirect to (with 3xx status) or where a new resource was created.", "Location: https://example.com/new-page"],
  ["Origin", "Request", "Origin that initiated a CORS request; the server checks it before sharing data.", "Origin: https://example.com"],
  ["Access-Control-Allow-Origin", "Response", "Which origins may read this response via JavaScript (CORS).", "Access-Control-Allow-Origin: https://example.com"],
  ["Referer", "Request", "URL of the page that linked here (spelled with one 'r' historically).", "Referer: https://www.google.com/"],
  ["Referrer-Policy", "Response", "Controls how much referrer information the browser sends onward.", "Referrer-Policy: strict-origin-when-cross-origin"],
  ["Retry-After", "Response", "How long to wait before retrying — sent with 429/503 responses.", "Retry-After: 120"],
  ["Server", "Response", "Software handling the request; often hidden or generic for security.", "Server: nginx"],
  ["Set-Cookie", "Response", "Asks the browser to store a cookie with attributes like HttpOnly and SameSite.", "Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax"],
  ["Strict-Transport-Security", "Response", "Forces HTTPS for future visits (HSTS) for the given duration.", "Strict-Transport-Security: max-age=31536000; includeSubDomains"],
  ["User-Agent", "Request", "String identifying the browser/client software (see the UA Parser tool).", "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) …"],
  ["Vary", "Response", "Which request headers the cached response varies by (e.g. encoding or language).", "Vary: Accept-Encoding"],
  ["X-Content-Type-Options", "Response", "With 'nosniff', stops browsers guessing a different content type than declared.", "X-Content-Type-Options: nosniff"],
  ["X-Frame-Options", "Response", "Controls whether the page may be framed by other sites (clickjacking defence).", "X-Frame-Options: SAMEORIGIN"],
  ["X-Request-Id", "Both", "Non-standard correlation ID for tracing a request through logs and services.", "X-Request-Id: 550e8400-e29b-41d4-a716-446655440000"],
  ["X-Robots-Tag", "Response", "Indexing directives for search engines, like the robots meta tag but for any file type.", "X-Robots-Tag: noindex"],
  ["Accept-Ranges", "Response", "Advertises that the server supports partial (range) downloads.", "Accept-Ranges: bytes"],
  ["Range", "Request", "Requests a byte range of a resource — used for resumable downloads and video seeking.", "Range: bytes=0-1023"],
  ["Upgrade-Insecure-Requests", "Request", "Browser signals it prefers HTTPS versions of resources.", "Upgrade-Insecure-Requests: 1"],
  ["Permissions-Policy", "Response", "Enables/disables browser features like camera, microphone and geolocation for the page.", "Permissions-Policy: camera=(), microphone=(), geolocation=(self)"],
];

function HttpHeaderReference() {
  const [query, setQuery] = useState("");
  const [dir, setDir] = useState("all");
  const filtered = HTTP_HEADERS.filter(([name, direction, desc]) => {
    const q = query.trim().toLowerCase();
    const matchesQ = !q || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
    const matchesDir = dir === "all" || direction === dir || direction === "Both";
    return matchesQ && matchesDir;
  });
  return (
    <div className="widget">
      <div className="row">
        <TextField id="hdr-search" label="Search headers" value={query} onChange={setQuery}
          placeholder="cache, cookie, security…" />
        <SelectField id="hdr-dir" label="Direction" value={dir} onChange={setDir}
          choices={[["all", "All headers"], ["Request", "Request (client → server)"], ["Response", "Response (server → client)"]]} />
      </div>
      <ActionRow onSample={() => { setQuery("cache"); setDir("all"); }}
        onReset={() => { setQuery(""); setDir("all"); }}
        copyText={filtered.map(([n, d, , ex]) => `${ex}  (${d})`).join("\n")} />
      <p className="hint" aria-live="polite">
        Showing {filtered.length} of {HTTP_HEADERS.length} headers. Header names are case-insensitive;
        HTTP/2 sends them lowercase.
      </p>
      {filtered.length === 0 ? (
        <div className="note-box">No headers match “{query}”. Try a shorter search like “cache” or “content”, or clear the direction filter.</div>
      ) : (
        <div className="table-wrap" style={{ maxHeight: 520, overflow: "auto" }}>
          <table className="data-table">
            <thead>
              <tr><th>Header</th><th>Direction</th><th>What it does</th><th>Example</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map(([name, direction, desc, example]) => (
                <tr key={name}>
                  <td><strong>{name}</strong></td>
                  <td>{direction}</td>
                  <td>{desc}</td>
                  <td style={{ fontFamily: "var(--font-code)", fontSize: "0.85rem" }}>{example}</td>
                  <td><CopyButton text={example} label="Copy" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── SEO: Twitter card ───────────────────────── */

const TWITTER_SAMPLE = {
  card: "summary_large_image",
  site: "@hamzixtech",
  creator: "@hamzixtech",
  title: "HamzixTech Studio — 200+ Free Online Tools",
  desc: "Free calculators, converters, developer and SEO tools that run entirely in your browser. No sign-up, no uploads.",
  image: "https://hamzixtech-studio.vercel.app/og-image.png",
  url: "https://hamzixtech-studio.vercel.app/",
  domain: "hamzixtech-studio.vercel.app",
};

function TwitterCardPreviewGenerator() {
  const [vals, setVals] = useState(TWITTER_SAMPLE);
  const [imgError, setImgError] = useState(false);
  const set = (k) => (v) => { setVals((s) => ({ ...s, [k]: v })); if (k === "image") setImgError(false); };
  const warnings = [];
  if (!vals.title.trim()) warnings.push("Title is empty — X will fall back to og:title or the page <title>, which may not be what you want.");
  if (vals.title.length > 70) warnings.push(`Title is ${vals.title.length} characters; X truncates around 70. Shorten it so the key words survive.`);
  if (vals.desc.length > 200) warnings.push(`Description is ${vals.desc.length} characters; X truncates around 200. Trim it to the strongest sentence.`);
  if (vals.card === "summary_large_image" && !vals.image.trim())
    warnings.push("A large-image card without an image URL renders as a plain summary — add a 1200×630 image.");
  if (vals.image.trim() && !/^https:\/\//i.test(vals.image.trim()))
    warnings.push("Image URL should be absolute and HTTPS — relative paths and http:// images are often ignored by X's crawler.");
  const handle = (h) => {
    const t = h.trim();
    if (!t) return "";
    return t.startsWith("@") ? t : `@${t}`;
  };
  const tags = [
    `<meta name="twitter:card" content="${vals.card}">`,
    handle(vals.site) && `<meta name="twitter:site" content="${escAttr(handle(vals.site))}">`,
    handle(vals.creator) && `<meta name="twitter:creator" content="${escAttr(handle(vals.creator))}">`,
    vals.title.trim() && `<meta name="twitter:title" content="${escAttr(vals.title.trim())}">`,
    vals.desc.trim() && `<meta name="twitter:description" content="${escAttr(vals.desc.trim())}">`,
    vals.image.trim() && `<meta name="twitter:image" content="${escAttr(vals.image.trim())}">`,
    vals.url.trim() && `<meta property="og:url" content="${escAttr(vals.url.trim())}">`,
  ].filter(Boolean).join("\n");
  const large = vals.card === "summary_large_image";
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="tw-card" label="Card type" value={vals.card} onChange={set("card")}
          choices={[["summary_large_image", "Summary with large image"], ["summary", "Summary (small thumbnail)"]]} />
        <TextField id="tw-site" label="Site @handle" value={vals.site} onChange={set("site")} placeholder="@yourbrand" />
        <TextField id="tw-creator" label="Creator @handle" value={vals.creator} onChange={set("creator")} placeholder="@author" />
      </div>
      <div className="row">
        <TextField id="tw-title" label={`Title (${vals.title.length}/70 chars)`} value={vals.title} onChange={set("title")} placeholder="Your page title" />
        <TextField id="tw-domain" label="Domain shown on card" value={vals.domain} onChange={set("domain")} placeholder="example.com" />
      </div>
      <div>
        <label className="field-label" htmlFor="tw-desc">Description ({vals.desc.length}/200 chars)</label>
        <textarea id="tw-desc" value={vals.desc} onChange={(e) => set("desc")(e.target.value)}
          placeholder="One or two sentences that make people click…" style={{ minHeight: 80 }} />
      </div>
      <div className="row">
        <TextField id="tw-image" label="Image URL (1200×630 recommended)" value={vals.image} onChange={set("image")} placeholder="https://example.com/card.png" />
        <TextField id="tw-url" label="Page URL (og:url)" value={vals.url} onChange={set("url")} placeholder="https://example.com/page" />
      </div>
      <ActionRow onSample={() => { setVals(TWITTER_SAMPLE); setImgError(false); }}
        onReset={() => setVals({ card: "summary_large_image", site: "", creator: "", title: "", desc: "", image: "", url: "", domain: "" })}
        copyText={tags} />
      {warnings.map((w, i) => <div className="note-box" key={i}>{w}</div>)}
      <div>
        <span className="field-label" style={{ fontWeight: 700, display: "block", marginBottom: 7 }}>
          Approximate preview
        </span>
        <div style={{ border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden",
          background: "var(--surface)", maxWidth: 520 }}>
          {large && vals.image.trim() && !imgError && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={vals.image.trim()} alt="Card preview" onError={() => setImgError(true)}
              style={{ width: "100%", aspectRatio: "1.91 / 1", objectFit: "cover", display: "block" }} />
          )}
          {large && (!vals.image.trim() || imgError) && (
            <div style={{ aspectRatio: "1.91 / 1", display: "grid", placeContent: "center",
              background: "var(--accent-soft)", color: "var(--muted)", padding: 16, textAlign: "center" }}>
              {imgError ? "Image could not be loaded — check the URL is public and HTTPS." : "Large image preview (1200×630)"}
            </div>
          )}
          <div style={{ display: "flex", gap: 12, padding: 14, alignItems: "flex-start" }}>
            {!large && vals.image.trim() && !imgError && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={vals.image.trim()} alt="Card thumbnail" onError={() => setImgError(true)}
                style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>{vals.domain || "example.com"}</div>
              <div style={{ fontWeight: 750, color: "var(--text)", overflowWrap: "anywhere" }}>
                {vals.title || "Your title will appear here"}
              </div>
              <div style={{ color: "var(--muted)", fontSize: "0.92rem", overflowWrap: "anywhere" }}>
                {vals.desc || "Your description will appear here."}
              </div>
            </div>
          </div>
        </div>
        <p className="hint">Preview is approximate — X may crop images and truncate text differently, and it caches card data per URL, so changes can take time to appear.</p>
      </div>
      <div>
        <span className="field-label" style={{ fontWeight: 700, display: "block", marginBottom: 7 }}>
          Meta tags — paste inside &lt;head&gt;
        </span>
        <div className="output-box mono">{tags}</div>
      </div>
    </div>
  );
}

/* ───────────────────────── SEO: canonical URL ───────────────────────── */

const TRACKING_PARAMS = /^(utm_.+|fbclid|gclid|gclsrc|dclid|msclkid|mc_cid|mc_eid|igshid|yclid|_ga|_gl|ref|ref_src|spm)$/i;

function CanonicalUrlGenerator() {
  return (
    <GenericCalc
      idPrefix="canon"
      fields={[
        { k: "url", label: "Page URL (messy is fine)", type: "text",
          placeholder: "http://www.example.com/page/?utm_source=facebook&id=42" },
        { k: "https", label: "Protocol", type: "select",
          choices: [["https", "Force https://"], ["keep", "Keep as entered"]] },
        { k: "www", label: "www subdomain", type: "select",
          choices: [["keep", "Keep as entered"], ["strip", "Remove www."], ["add", "Add www."]] },
        { k: "slash", label: "Trailing slash", type: "select",
          choices: [["keep", "Keep as entered"], ["add", "Always add /"], ["remove", "Always remove /"]] },
        { k: "params", label: "Query parameters", type: "select",
          choices: [["strip-tracking", "Remove tracking (utm, fbclid…), keep the rest"],
            ["strip-all", "Remove all parameters"], ["keep", "Keep all parameters"]] },
        { k: "sort", label: "Parameter order", type: "select",
          choices: [["sort", "Sort alphabetically"], ["keep", "Keep original order"]] },
      ]}
      sample={{ url: "http://www.example.com/Blog/Post/?utm_source=facebook&fbclid=AbC123&page=2#comments",
        https: "https", www: "strip", slash: "keep", params: "strip-tracking", sort: "sort" }}
      prompt="Paste a page URL to generate its canonical form and link tag."
      note="The canonical URL must be indexable and return HTTP 200, and every variant of the page should point to the same canonical. Path letter-case is preserved because paths can be case-sensitive."
      compute={(v) => {
        const raw = String(v.url ?? "").trim();
        if (!raw) return null;
        const warnings = [];
        let url;
        try {
          url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
          if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw))
            warnings.push("No protocol was entered, so https:// was assumed.");
        } catch {
          return { error: `“${raw}” could not be parsed as a URL. Include a domain, e.g. https://www.example.com/page.` };
        }
        if (!url.hostname.includes("."))
          return { error: `“${url.hostname}” does not look like a public domain name — a canonical URL needs a full domain, e.g. example.com.` };
        if (v.https === "https" && url.protocol !== "https:") {
          url.protocol = "https:";
          if (url.port === "80") url.port = "";
          warnings.push("Protocol upgraded to https:// — make sure the https version actually works and redirects from http.");
        }
        if (v.www === "strip" && url.hostname.startsWith("www.")) url.hostname = url.hostname.slice(4);
        if (v.www === "add" && !url.hostname.startsWith("www.")) url.hostname = `www.${url.hostname}`;
        if (url.hash) {
          warnings.push(`Fragment ${url.hash} removed — canonical URLs never include #fragments.`);
          url.hash = "";
        }
        const before = [...url.searchParams.keys()];
        if (v.params === "strip-all") {
          url.search = "";
          if (before.length) warnings.push(`Removed all ${before.length} query parameter(s). Only do this if the page content does not depend on them.`);
        } else if (v.params === "strip-tracking") {
          const removed = before.filter((k) => TRACKING_PARAMS.test(k));
          removed.forEach((k) => url.searchParams.delete(k));
          if (removed.length) warnings.push(`Removed tracking parameter(s): ${[...new Set(removed)].join(", ")}.`);
        }
        if (v.sort === "sort" && url.searchParams.toString()) url.searchParams.sort();
        if (v.slash === "add" && !url.pathname.endsWith("/") && !/\.[a-z0-9]+$/i.test(url.pathname))
          url.pathname = `${url.pathname}/`;
        if (v.slash === "remove" && url.pathname.length > 1 && url.pathname.endsWith("/"))
          url.pathname = url.pathname.replace(/\/+$/, "");
        const canonical = url.toString();
        const tag = `<link rel="canonical" href="${escAttr(canonical)}">`;
        return {
          rows: [[canonical, "Canonical URL"]],
          code: tag,
          formula: "Place this tag in the <head> of the page (and of every duplicate variant). Search engines treat it as a strong hint for which URL to index and consolidate ranking signals onto.",
          warnings,
          copy: tag,
        };
      }}
    />
  );
}

/* ───────────────────────── SEO: web manifest ───────────────────────── */

const MANIFEST_SAMPLE = {
  name: "HamzixTech Studio",
  shortName: "HT Studio",
  description: "Free online tools that run in your browser.",
  startUrl: "/",
  scope: "/",
  display: "standalone",
  orientation: "any",
  theme: "#4f46e5",
  background: "#ffffff",
  lang: "en",
  iconDir: "/icons",
  icon192: true,
  icon512: true,
  maskable: true,
};

function WebManifestGenerator() {
  const [vals, setVals] = useState(MANIFEST_SAMPLE);
  const set = (k) => (v) => setVals((s) => ({ ...s, [k]: v }));
  const warnings = [];
  if (!vals.name.trim()) warnings.push("App name is empty — browsers need a name for the install prompt.");
  if (vals.shortName.trim().length > 12)
    warnings.push(`Short name is ${vals.shortName.trim().length} characters; home-screen labels usually fit about 12, so it may be truncated.`);
  if (!vals.icon192 && !vals.icon512)
    warnings.push("No icons selected — an installable PWA needs at least 192×192 and 512×512 PNG icons.");
  if (vals.icon512 && !vals.icon192)
    warnings.push("192×192 icon is missing; many install prompts require both 192 and 512 sizes.");
  const dir = vals.iconDir.trim().replace(/\/+$/, "") || "/icons";
  const icons = [];
  if (vals.icon192) icons.push({ src: `${dir}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" });
  if (vals.icon512) icons.push({ src: `${dir}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" });
  if (vals.maskable) icons.push({ src: `${dir}/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" });
  const manifest = {
    name: vals.name.trim() || "My App",
    short_name: vals.shortName.trim() || vals.name.trim() || "App",
    ...(vals.description.trim() ? { description: vals.description.trim() } : {}),
    start_url: vals.startUrl.trim() || "/",
    scope: vals.scope.trim() || "/",
    display: vals.display,
    ...(vals.orientation !== "any" ? { orientation: vals.orientation } : {}),
    theme_color: vals.theme,
    background_color: vals.background,
    lang: vals.lang.trim() || "en",
    icons,
  };
  const json = JSON.stringify(manifest, null, 2);
  const linkTag = `<link rel="manifest" href="/manifest.webmanifest">\n<meta name="theme-color" content="${vals.theme}">`;
  const colorField = (k, label) => (
    <div className="grow">
      <label className="field-label" htmlFor={`mf-${k}`}>{label}</label>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input id={`mf-${k}`} type="color" value={vals[k]} onChange={(e) => set(k)(e.target.value)}
          style={{ width: 56, minHeight: 44, padding: 2 }} />
        <input type="text" aria-label={`${label} hex value`} value={vals[k]}
          onChange={(e) => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) set(k)(e.target.value); }}
          style={{ flex: 1 }} />
      </div>
    </div>
  );
  return (
    <div className="widget">
      <div className="row">
        <TextField id="mf-name" label="App name" value={vals.name} onChange={set("name")} placeholder="My App" />
        <TextField id="mf-short" label="Short name (home screen, ≤12 chars)" value={vals.shortName} onChange={set("shortName")} placeholder="App" />
        <TextField id="mf-desc" label="Description" value={vals.description} onChange={set("description")} placeholder="What the app does" />
      </div>
      <div className="row">
        <TextField id="mf-start" label="Start URL" value={vals.startUrl} onChange={set("startUrl")} placeholder="/" />
        <TextField id="mf-scope" label="Scope" value={vals.scope} onChange={set("scope")} placeholder="/" />
        <SelectField id="mf-display" label="Display mode" value={vals.display} onChange={set("display")}
          choices={[["standalone", "Standalone (app-like)"], ["minimal-ui", "Minimal UI"], ["fullscreen", "Fullscreen"], ["browser", "Browser"]]} />
        <SelectField id="mf-orient" label="Orientation" value={vals.orientation} onChange={set("orientation")}
          choices={[["any", "Any"], ["portrait", "Portrait"], ["landscape", "Landscape"]]} />
      </div>
      <div className="row">
        {colorField("theme", "Theme colour")}
        {colorField("background", "Background colour")}
        <TextField id="mf-lang" label="Language (lang)" value={vals.lang} onChange={set("lang")} placeholder="en" />
        <TextField id="mf-icondir" label="Icons folder" value={vals.iconDir} onChange={set("iconDir")} placeholder="/icons" />
      </div>
      <div className="check-row">
        <label>
          <input type="checkbox" checked={vals.icon192}
            onChange={(e) => set("icon192")(e.target.checked)} /> 192×192 icon
        </label>
        <label>
          <input type="checkbox" checked={vals.icon512}
            onChange={(e) => set("icon512")(e.target.checked)} /> 512×512 icon
        </label>
        <label>
          <input type="checkbox" checked={vals.maskable}
            onChange={(e) => set("maskable")(e.target.checked)} /> Maskable 512 icon
        </label>
      </div>
      <ActionRow onSample={() => setVals(MANIFEST_SAMPLE)}
        onReset={() => setVals({ ...MANIFEST_SAMPLE, name: "", shortName: "", description: "" })}
        copyText={json}
        extra={
          <button type="button" className="btn secondary small"
            onClick={() => downloadText(json, "manifest.webmanifest", "application/manifest+json")}>
            ⬇ Download manifest.webmanifest
          </button>
        } />
      {warnings.map((w, i) => <div className="note-box" key={i}>{w}</div>)}
      <div>
        <span className="field-label" style={{ fontWeight: 700, display: "block", marginBottom: 7 }}>
          manifest.webmanifest
        </span>
        <div className="output-box mono">{json}</div>
      </div>
      <div>
        <span className="field-label" style={{ fontWeight: 700, display: "block", marginBottom: 7 }}>
          Add to every page's &lt;head&gt;
        </span>
        <div className="output-box mono">{linkTag}</div>
      </div>
      <p className="hint">
        You still need the actual PNG icon files at the paths listed, served over HTTPS, plus a service
        worker for full installability in most browsers. Keep icon artwork inside the central safe zone
        for the maskable icon so Android's adaptive crop does not cut it off.
      </p>
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsMasterC = {
  "break-even-calculator": BreakEvenCalculator,
  "markup-calculator": MarkupCalculator,
  "commission-calculator": CommissionCalculator,
  "hourly-rate-calculator": HourlyRateCalculator,
  "freelance-project-pricing-calculator": FreelanceProjectPricingCalculator,
  "revenue-growth-calculator": RevenueGrowthCalculator,
  "depreciation-calculator": DepreciationCalculator,
  "inventory-turnover-calculator": InventoryTurnoverCalculator,
  "cash-flow-calculator": CashFlowCalculator,
  "unit-economics-calculator": UnitEconomicsCalculator,
  "customer-acquisition-cost-calculator": CustomerAcquisitionCostCalculator,
  "customer-lifetime-value-calculator": CustomerLifetimeValueCalculator,
  "scientific-notation-converter": ScientificNotationConverter,
  "matrix-calculator": MatrixCalculator,
  "gcd-calculator": GcdCalculator,
  "lcm-calculator": LcmCalculator,
  "statistics-calculator": StatisticsCalculator,
  "standard-deviation-calculator": StandardDeviationCalculator,
  "probability-calculator": ProbabilityCalculator,
  "permutation-calculator": PermutationCalculator,
  "combination-calculator": CombinationCalculator,
  "triangle-calculator": TriangleCalculator,
  "geometry-calculator": GeometryCalculator,
  "ipv6-address-analyzer": Ipv6AddressAnalyzer,
  "mac-address-formatter": MacAddressFormatter,
  "user-agent-parser": UserAgentParser,
  "http-header-reference": HttpHeaderReference,
  "twitter-card-preview-generator": TwitterCardPreviewGenerator,
  "canonical-url-generator": CanonicalUrlGenerator,
  "web-manifest-generator": WebManifestGenerator,
};
