"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets master batch D (23 tools)
// Pakistan utilities, Islamic tools, YouTube/social creators.
// Client-side and free; prayer times call the free Aladhan API
// (no key). Rate-based tools keep rates editable + disclaimer.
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
    ? `${sym} ${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
    : "—";
const pct = (n, digits = 2) => (Number.isFinite(n) ? `${fmt(n, digits)}%` : "—");

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
const downloadText = (text, filename) =>
  downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), filename);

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

/* Generic calculator shell (same contract as master batch C).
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
  const downloadBtn = result && !result.error && result.table ? (
    <button
      type="button" className="btn secondary small"
      onClick={() => downloadText(
        [result.table.head.join("\t"), ...result.table.rows.map((r) => r.join("\t"))].join("\n"),
        `${idPrefix}-result.txt`
      )}
    >
      ⬇ Download table
    </button>
  ) : null;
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
      <ActionRow onSample={() => setVals({ ...sample })} onReset={reset} copyText={copyText} extra={downloadBtn} />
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

const RATE_DISCLAIMER =
  "Rates change often — the defaults are illustrative starting points. Edit them to current rates and confirm the exact amount with the official source before paying.";

/* ───────────────────────── Pakistan finance ───────────────────────── */

function SolarPanelCalculator() {
  return (
    <GenericCalc
      idPrefix="solar"
      fields={[
        { k: "units", label: "Monthly units used", suffix: "kWh", min: 0, placeholder: "e.g. 600" },
        { k: "bill", label: "…or monthly bill", suffix: "Rs, optional", min: 0, placeholder: "e.g. 30000" },
        { k: "unitRate", label: "Unit price", suffix: "Rs/kWh, editable", min: 0 },
        { k: "sunHours", label: "Average sun hours", suffix: "hrs/day", min: 0, max: 12 },
        { k: "panelWatt", label: "Panel wattage", suffix: "W", min: 1 },
        { k: "loss", label: "System losses", suffix: "%", min: 0, max: 90 },
        { k: "costPerKw", label: "Installed cost per kW", suffix: "Rs, editable", min: 0 },
      ]}
      sample={{ units: "600", bill: "", unitRate: "50", sunHours: "5.2", panelWatt: "580", loss: "20", costPerKw: "160000" }}
      prompt="Enter your monthly units (from your electricity bill) to size your solar system."
      note="Estimate only: actual generation depends on roof direction, shading, season and equipment quality. Get a site survey and written quotes, and confirm current net-metering/export terms with your distribution company."
      compute={(v) => {
        const rate = num(v.unitRate), sun = num(v.sunHours), watt = num(v.panelWatt);
        const loss = num(v.loss), cpk = num(v.costPerKw);
        let units = num(v.units);
        const bill = num(v.bill);
        if (!Number.isFinite(units) && Number.isFinite(bill) && rate > 0) units = bill / rate;
        if (!Number.isFinite(units)) return null;
        if (units <= 0) return { error: "Monthly units must be greater than zero." };
        if (!(sun > 0 && sun <= 12)) return { error: "Sun hours should be between 0 and 12 (about 5–5.5 for most of Pakistan)." };
        if (!(watt > 0)) return { error: "Panel wattage must be greater than zero." };
        if (!(loss >= 0 && loss < 100)) return { error: "System losses must be between 0% and under 100%." };
        const dailyKwh = units / 30;
        const kw = dailyKwh / (sun * (1 - loss / 100));
        const panels = Math.ceil((kw * 1000) / watt);
        const actualKw = (panels * watt) / 1000;
        const genMonthly = actualKw * sun * 30 * (1 - loss / 100);
        const rows = [
          [`${fmt(kw, 2)} kW`, "Recommended system size"],
          [`${panels}`, `Panels (${fmt(watt, 0)}W each)`],
          [`${fmt(actualKw, 2)} kW`, "Installed capacity"],
          [`${fmt(genMonthly, 0)} units`, "Est. monthly generation"],
        ];
        const warnings = [];
        if (rate > 0) {
          const saveM = Math.min(genMonthly, units) * rate;
          rows.push([money(saveM), "Est. monthly saving"], [money(saveM * 12), "Est. yearly saving"]);
          if (cpk > 0) {
            const cost = actualKw * cpk;
            const payback = saveM > 0 ? cost / (saveM * 12) : NaN;
            rows.push([money(cost), "Est. system cost"], [`${fmt(payback, 1)} years`, "Payback period"],
              [money(saveM * 12 * 25 - cost), "25-year net saving (est.)"]);
          }
          if (genMonthly > units) warnings.push("Estimated generation exceeds your usage — surplus value depends on net-metering export rates, which are usually lower than the unit price. Savings above are capped at your own usage.");
        } else {
          warnings.push("Enter a unit price to see savings and payback.");
        }
        return {
          rows, warnings,
          formula: "System kW = (monthly units ÷ 30) ÷ (sun hours × (1 − losses))",
        };
      }}
    />
  );
}

function UpsBatteryCalculator() {
  return (
    <GenericCalc
      idPrefix="ups"
      fields={[
        { k: "ah", label: "Battery capacity", suffix: "Ah", min: 0 },
        { k: "volts", label: "System voltage", type: "select", choices: [["12", "12V (1 battery)"], ["24", "24V (2 batteries)"], ["36", "36V (3 batteries)"], ["48", "48V (4 batteries)"]] },
        { k: "count", label: "Number of batteries", min: 1, step: 1 },
        { k: "load", label: "Total load", suffix: "W", min: 0 },
        { k: "dod", label: "Depth of discharge", suffix: "%", min: 1, max: 100 },
        { k: "eff", label: "Inverter efficiency", suffix: "%", min: 1, max: 100 },
        { k: "target", label: "Target backup (optional)", suffix: "hours", min: 0 },
      ]}
      sample={{ ah: "200", volts: "24", count: "2", load: "400", dod: "50", eff: "85", target: "6" }}
      prompt="Enter battery Ah, voltage and load in watts to estimate backup time."
      note="Tip: lead-acid/tubular batteries last longest at ~50% depth of discharge; lithium can use 80–90%. Old batteries hold less than their label capacity."
      compute={(v) => {
        const ah = num(v.ah), volts = num(v.volts), count = num(v.count), load = num(v.load);
        const dod = num(v.dod), eff = num(v.eff), target = num(v.target);
        if (![ah, load].every(Number.isFinite)) return null;
        if (ah <= 0 || load <= 0) return { error: "Battery capacity and load must both be greater than zero." };
        if (!(count >= 1)) return { error: "Number of batteries must be at least 1." };
        if (!(dod > 0 && dod <= 100) || !(eff > 0 && eff <= 100)) return { error: "Depth of discharge and efficiency must be between 1% and 100%." };
        const perBatteryV = volts / count;
        const totalWh = ah * volts; // series string: Ah same, voltage adds
        const usableWh = totalWh * (dod / 100) * (eff / 100);
        const hours = usableWh / load;
        const rows = [
          [`${fmt(hours, 2)} hrs`, "Estimated backup"],
          [`${fmt(Math.floor(hours), 0)}h ${fmt(Math.round((hours % 1) * 60), 0)}m`, "Backup (h : m)"],
          [`${fmt(usableWh, 0)} Wh`, "Usable energy"],
          [`${fmt(totalWh, 0)} Wh`, "Total battery energy"],
        ];
        const warnings = [];
        if (Number.isFinite(target) && target > 0) {
          const needAh = (load * target) / (volts * (dod / 100) * (eff / 100));
          rows.push([`${fmt(Math.ceil(needAh), 0)} Ah`, `Battery needed for ${fmt(target, 1)}h backup`]);
        }
        if (perBatteryV !== 12) warnings.push(`Note: ${fmt(volts, 0)}V with ${fmt(count, 0)} batteries means ${fmt(perBatteryV, 1)}V per battery — check your wiring (series adds voltage, parallel adds Ah).`);
        return { rows, warnings, formula: "Backup hours = (Ah × volts × depth of discharge × efficiency) ÷ load watts" };
      }}
    />
  );
}

function ConstructionCostCalculator() {
  return (
    <GenericCalc
      idPrefix="construction"
      fields={[
        { k: "area", label: "Covered area", suffix: "sq ft", min: 0, placeholder: "5 marla ≈ 1361" },
        { k: "floors", label: "Floors", min: 1, max: 10, step: 1 },
        { k: "greyRate", label: "Grey structure rate", suffix: "Rs/sq ft, editable", min: 0 },
        { k: "finishRate", label: "Finishing rate", suffix: "Rs/sq ft, editable", min: 0 },
        { k: "contingency", label: "Contingency margin", suffix: "%", min: 0, max: 50 },
      ]}
      sample={{ area: "1361", floors: "2", greyRate: "3200", finishRate: "2800", contingency: "5" }}
      prompt="Enter covered area in square feet to estimate construction cost."
      note={RATE_DISCLAIMER + " Excludes plot price, map/approval fees, boundary wall, gate, and utility connections unless your rates include them."}
      compute={(v) => {
        const area = num(v.area), floors = num(v.floors), grey = num(v.greyRate), fin = num(v.finishRate);
        const cont = Number.isFinite(num(v.contingency)) ? num(v.contingency) : 0;
        if (!Number.isFinite(area)) return null;
        if (area <= 0) return { error: "Covered area must be greater than zero." };
        if (!(floors >= 1)) return { error: "Floors must be at least 1." };
        if (!(grey >= 0) || !(fin >= 0) || grey + fin <= 0) return { error: "Enter grey-structure and/or finishing rates above zero." };
        const totalArea = area * floors;
        const greyCost = totalArea * grey, finCost = totalArea * fin;
        const subtotal = greyCost + finCost;
        const total = subtotal * (1 + cont / 100);
        const split = [
          ["Cement & concrete", 0.16], ["Steel (sariya)", 0.15], ["Bricks & blocks", 0.11],
          ["Sand, crush & aggregate", 0.08], ["Labour (grey structure)", 0.14],
          ["Plumbing & electrical (rough)", 0.06], ["Flooring, tiles & marble", 0.09],
          ["Paint & polish", 0.05], ["Doors, windows & woodwork", 0.08],
          ["Sanitary, kitchen & fixtures", 0.08],
        ];
        return {
          rows: [
            [money(total), "Estimated total cost"],
            [money(greyCost), "Grey structure"],
            [money(finCost), "Finishing"],
            [`${fmt(totalArea, 0)} sq ft`, "Total covered area"],
            [money(total / totalArea), "All-in cost per sq ft"],
          ],
          table: {
            head: ["Indicative breakdown", "Share", "Estimated amount"],
            rows: split.map(([name, share]) => [name, pct(share * 100, 0), money(subtotal * share)]),
          },
          formula: "Total = covered area × floors × (grey rate + finishing rate) × (1 + contingency)",
          note: "Breakdown shares are typical proportions for planning only — your design, soil, city and material choices will shift them.",
        };
      }}
    />
  );
}

function PtaTaxCalculator() {
  return (
    <GenericCalc
      idPrefix="pta"
      fields={[
        { k: "mode", label: "Phone value in", type: "select", choices: [["pkr", "PKR (Rs)"], ["usd", "USD ($)"]] },
        { k: "value", label: "Phone value", min: 0, placeholder: "e.g. 150000 or 500" },
        { k: "fx", label: "Exchange rate", suffix: "Rs per $1, editable", min: 0, when: (v) => v.mode === "usd" },
        { k: "customs", label: "Customs duty", suffix: "%, editable", min: 0 },
        { k: "regulatory", label: "Regulatory duty", suffix: "%, editable", min: 0 },
        { k: "salesTax", label: "Sales tax", suffix: "%, editable", min: 0 },
        { k: "incomeTax", label: "Income tax", suffix: "%, editable", min: 0 },
        { k: "fixedFee", label: "Fixed fee (if any)", suffix: "Rs", min: 0 },
      ]}
      sample={{ mode: "usd", value: "500", fx: "280", customs: "0", regulatory: "0", salesTax: "17", incomeTax: "6", fixedFee: "0" }}
      prompt="Enter the phone's value to estimate PTA registration tax."
      note={RATE_DISCLAIMER + " PTA values phones by model and slab; confirm the exact payable amount on the official PTA DIRBS portal with the IMEI before paying."}
      compute={(v) => {
        const value = num(v.value);
        if (!Number.isFinite(value)) return null;
        if (value <= 0) return { error: "Phone value must be greater than zero." };
        const fx = num(v.fx);
        if (v.mode === "usd" && !(fx > 0)) return { error: "Enter a valid exchange rate (Rs per dollar)." };
        const base = v.mode === "usd" ? value * fx : value;
        const parts = [
          ["Customs duty", num(v.customs)], ["Regulatory duty", num(v.regulatory)],
          ["Sales tax", num(v.salesTax)], ["Income tax", num(v.incomeTax)],
        ];
        if (parts.some(([, r]) => !(r >= 0))) return { error: "Tax percentages cannot be negative — set unused components to 0." };
        const fee = Number.isFinite(num(v.fixedFee)) ? num(v.fixedFee) : 0;
        const rowsTax = parts.map(([name, r]) => [name, pct(r, 1), money((base * r) / 100)]);
        const taxTotal = parts.reduce((s, [, r]) => s + (base * r) / 100, 0) + fee;
        return {
          rows: [
            [money(taxTotal), "Estimated total PTA tax"],
            [money(base), "Assessed phone value"],
            [money(base + taxTotal), "Value + tax"],
            [pct((taxTotal / base) * 100, 1), "Tax as % of value"],
          ],
          table: { head: ["Component", "Rate", "Amount"], rows: [...rowsTax, ["Fixed fee", "—", money(fee)]] },
          formula: "Each component = assessed value × its editable percentage; total is their sum plus fixed fee.",
          warnings: ["Passport vs CNIC registration and filer status can change applicable rates — enter the percentages that apply to your case."],
        };
      }}
    />
  );
}

function VehicleTokenTaxCalculator() {
  return (
    <GenericCalc
      idPrefix="token"
      fields={[
        { k: "province", label: "Province / region", type: "select", choices: [["Punjab", "Punjab"], ["Sindh", "Sindh"], ["Khyber Pakhtunkhwa", "Khyber Pakhtunkhwa"], ["Balochistan", "Balochistan"], ["Islamabad (ICT)", "Islamabad (ICT)"], ["Other", "Other"]] },
        { k: "cc", label: "Engine capacity", suffix: "cc", min: 0, placeholder: "e.g. 1300" },
        { k: "ratePerCc", label: "Token rate per cc", suffix: "Rs/year, editable", min: 0 },
        { k: "fixedFee", label: "Fixed annual charges", suffix: "Rs, editable", min: 0 },
        { k: "years", label: "Years to pay", min: 1, max: 10, step: 1 },
        { k: "discount", label: "Discount (early/lump-sum)", suffix: "%, editable", min: 0, max: 100 },
      ]}
      sample={{ province: "Punjab", cc: "1300", ratePerCc: "1.5", fixedFee: "500", years: "1", discount: "0" }}
      prompt="Enter engine capacity in cc to estimate annual token tax."
      note={RATE_DISCLAIMER + " Confirm on your provincial excise portal/app with your registration number — arrears and penalties are not included here."}
      compute={(v) => {
        const cc = num(v.cc), rate = num(v.ratePerCc), fee = num(v.fixedFee);
        const years = num(v.years), disc = Number.isFinite(num(v.discount)) ? num(v.discount) : 0;
        if (!Number.isFinite(cc)) return null;
        if (cc <= 0) return { error: "Engine capacity must be greater than zero." };
        if (!(rate >= 0) || !(fee >= 0) || rate + fee <= 0) return { error: "Enter a per-cc rate and/or fixed charges above zero." };
        if (!(years >= 1)) return { error: "Years to pay must be at least 1." };
        if (disc < 0 || disc > 100) return { error: "Discount must be between 0% and 100%." };
        const annual = cc * rate + fee;
        const gross = annual * years;
        const total = gross * (1 - disc / 100);
        return {
          rows: [
            [money(total), `Total for ${fmt(years, 0)} year(s) — ${v.province}`],
            [money(annual), "Annual token tax (est.)"],
            [money(cc * rate), "Engine-capacity part / year"],
            [money(gross - total), "Discount saved"],
          ],
          formula: "Annual tax = (cc × editable rate per cc) + fixed charges; total applies years and discount.",
        };
      }}
    />
  );
}

function GasBillCalculator() {
  return (
    <GenericCalc
      idPrefix="gas"
      fields={[
        { k: "units", label: "Units consumed", suffix: "hm³", min: 0, placeholder: "e.g. 1.2" },
        { k: "r1", label: "Slab 1 rate (first 0.5 hm³)", suffix: "Rs/hm³, editable", min: 0 },
        { k: "r2", label: "Slab 2 rate (0.5–1.0)", suffix: "Rs/hm³, editable", min: 0 },
        { k: "r3", label: "Slab 3 rate (1.0–2.0)", suffix: "Rs/hm³, editable", min: 0 },
        { k: "r4", label: "Slab 4 rate (above 2.0)", suffix: "Rs/hm³, editable", min: 0 },
        { k: "fixed", label: "Fixed / meter charges", suffix: "Rs, editable", min: 0 },
        { k: "gst", label: "GST", suffix: "%, editable", min: 0 },
      ]}
      sample={{ units: "1.2", r1: "200", r2: "300", r3: "600", r4: "1100", fixed: "500", gst: "18" }}
      prompt="Enter units consumed in hm³ (as printed on your gas bill) to estimate the bill."
      note={RATE_DISCLAIMER + " Copy slab rates from your latest SNGPL/SSGC bill — protected and non-protected consumers have different tariffs, revised by OGRA."}
      compute={(v) => {
        const units = num(v.units);
        if (!Number.isFinite(units)) return null;
        if (units < 0) return { error: "Units consumed cannot be negative." };
        const rates = [num(v.r1), num(v.r2), num(v.r3), num(v.r4)];
        if (rates.some((r) => !(r >= 0))) return { error: "Slab rates cannot be negative — set unused slabs to 0." };
        const fixed = Number.isFinite(num(v.fixed)) ? num(v.fixed) : 0;
        const gst = Number.isFinite(num(v.gst)) ? num(v.gst) : 0;
        const bounds = [0.5, 1.0, 2.0, Infinity];
        let prev = 0, gasCost = 0;
        const tableRows = rates.map((rate, i) => {
          const inSlab = Math.max(0, Math.min(units, bounds[i]) - prev);
          prev = bounds[i];
          const cost = inSlab * rate;
          gasCost += cost;
          return [`Slab ${i + 1}`, `${fmt(inSlab, 3)} hm³`, money(rate), money(cost)];
        });
        const gstAmt = ((gasCost + fixed) * gst) / 100;
        const total = gasCost + fixed + gstAmt;
        return {
          rows: [
            [money(total), "Estimated gas bill"],
            [money(gasCost), "Gas charges (slabs)"],
            [money(fixed), "Fixed charges"],
            [money(gstAmt), `GST (${fmt(gst, 1)}%)`],
          ],
          table: { head: ["Slab", "Units in slab", "Rate / hm³", "Amount"], rows: tableRows },
          formula: "Each slab's units × its editable rate, plus fixed charges and GST.",
        };
      }}
    />
  );
}

function InstallmentCalculator() {
  return (
    <GenericCalc
      idPrefix="installment"
      fields={[
        { k: "price", label: "Cash price", suffix: "Rs", min: 0 },
        { k: "downPct", label: "Down payment", suffix: "%", min: 0, max: 100 },
        { k: "months", label: "Installments", suffix: "months", min: 1, max: 120, step: 1 },
        { k: "rate", label: "Markup / interest rate", suffix: "% per year", min: 0 },
        { k: "mode", label: "Markup type", type: "select", choices: [["flat", "Flat markup (shop qist)"], ["reducing", "Reducing balance (bank)"]] },
      ]}
      sample={{ price: "120000", downPct: "20", months: "12", rate: "24", mode: "flat" }}
      prompt="Enter cash price, down payment and months to calculate the monthly qist."
      note="Add processing/documentation fees to the price if the seller charges them. Always compare total payable, not just the monthly qist."
      compute={(v) => {
        const price = num(v.price), downPct = num(v.downPct), months = num(v.months), rate = num(v.rate);
        if (!Number.isFinite(price)) return null;
        if (price <= 0) return { error: "Cash price must be greater than zero." };
        if (!(downPct >= 0 && downPct < 100)) return { error: "Down payment must be between 0% and under 100%." };
        if (!(months >= 1 && months <= 120)) return { error: "Installments must be between 1 and 120 months." };
        if (!(rate >= 0)) return { error: "Markup rate cannot be negative." };
        const down = (price * downPct) / 100;
        const principal = price - down;
        let monthly, totalMarkup;
        const schedule = [];
        if (v.mode === "flat") {
          totalMarkup = principal * (rate / 100) * (months / 12);
          monthly = (principal + totalMarkup) / months;
          let balance = principal + totalMarkup;
          for (let m = 1; m <= months; m++) {
            balance -= monthly;
            schedule.push([`${m}`, money(monthly), money(Math.max(balance, 0))]);
          }
        } else {
          const r = rate / 100 / 12;
          monthly = r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months));
          totalMarkup = monthly * months - principal;
          let balance = principal;
          for (let m = 1; m <= months; m++) {
            const interest = balance * r;
            balance -= monthly - interest;
            schedule.push([`${m}`, money(monthly), money(Math.max(balance, 0))]);
          }
        }
        return {
          rows: [
            [money(monthly), "Monthly qist"],
            [money(down), "Down payment"],
            [money(totalMarkup), "Total markup"],
            [money(down + monthly * months), "Total payable"],
          ],
          table: { head: ["Month", "Installment", "Remaining balance"], rows: schedule },
          formula: v.mode === "flat"
            ? "Flat: markup = financed amount × yearly rate × years; qist = (financed + markup) ÷ months."
            : "Reducing: qist = P × r ÷ (1 − (1+r)^−n), where r is the monthly rate.",
        };
      }}
    />
  );
}

/* ───────────────────────── aggregate calculators ───────────────────────── */

function AggregateCalc({ idPrefix, labels, weights, sampleMarks, note }) {
  const fields = [
    { k: "mObt", label: `${labels[0]} obtained`, min: 0 },
    { k: "mTot", label: `${labels[0]} total`, min: 1 },
    { k: "iObt", label: `${labels[1]} obtained`, min: 0 },
    { k: "iTot", label: `${labels[1]} total`, min: 1 },
    { k: "tObt", label: `${labels[2]} obtained`, min: 0 },
    { k: "tTot", label: `${labels[2]} total`, min: 1 },
    { k: "wM", label: `${labels[0]} weight`, suffix: "%, editable", min: 0, max: 100 },
    { k: "wI", label: `${labels[1]} weight`, suffix: "%, editable", min: 0, max: 100 },
    { k: "wT", label: `${labels[2]} weight`, suffix: "%, editable", min: 0, max: 100 },
  ];
  return (
    <GenericCalc
      idPrefix={idPrefix}
      fields={fields}
      sample={{ ...sampleMarks, wM: String(weights[0]), wI: String(weights[1]), wT: String(weights[2]) }}
      prompt={`Enter obtained and total marks for ${labels.join(", ")} to calculate your aggregate.`}
      note={note}
      compute={(v) => {
        const parts = [
          [labels[0], num(v.mObt), num(v.mTot), num(v.wM)],
          [labels[1], num(v.iObt), num(v.iTot), num(v.wI)],
          [labels[2], num(v.tObt), num(v.tTot), num(v.wT)],
        ];
        if (parts.some(([, o]) => !Number.isFinite(o))) return null;
        for (const [name, o, tot, w] of parts) {
          if (!(tot > 0)) return { error: `${name} total marks must be greater than zero.` };
          if (o < 0 || o > tot) return { error: `${name} obtained marks must be between 0 and the total (${fmt(tot, 0)}).` };
          if (!(w >= 0 && w <= 100)) return { error: `${name} weight must be between 0% and 100%.` };
        }
        const wSum = parts.reduce((s, [, , , w]) => s + w, 0);
        if (wSum <= 0) return { error: "Weights must add up to more than zero." };
        const contributions = parts.map(([name, o, tot, w]) => {
          const percentage = (o / tot) * 100;
          return [name, percentage, w, (percentage * w) / wSum];
        });
        const aggregate = contributions.reduce((s, c) => s + c[3], 0);
        const warnings = [];
        if (Math.abs(wSum - 100) > 0.001) warnings.push(`Weights add up to ${fmt(wSum, 1)}%, not 100% — the aggregate has been normalised proportionally. Adjust weights if this was a mistake.`);
        return {
          rows: [
            [pct(aggregate), "Aggregate"],
            ...contributions.map(([name, percentage, , contrib]) => [`${fmt(contrib, 2)} pts`, `${name} (${pct(percentage, 1)})`]),
          ],
          table: {
            head: ["Component", "Your %", "Weight", "Aggregate points"],
            rows: contributions.map(([name, percentage, w, contrib]) => [name, pct(percentage), pct(w, 0), fmt(contrib, 2)]),
          },
          formula: `Aggregate = ${labels.map((l, i) => `${l} % × ${weights[i]}%`).join(" + ")} (weights editable)`,
          warnings,
        };
      }}
    />
  );
}

function MdcatAggregateCalculator() {
  return (
    <AggregateCalc
      idPrefix="mdcat"
      labels={["Matric", "FSc", "MDCAT"]}
      weights={[10, 40, 50]}
      sampleMarks={{ mObt: "1000", mTot: "1100", iObt: "1020", iTot: "1100", tObt: "170", tTot: "200" }}
      note="Default weightage: matric 10%, FSc 40%, MDCAT 50%. Confirm the current PMDC/provincial admission policy — if it changes, edit the weights."
    />
  );
}
function EcatAggregateCalculator() {
  return (
    <AggregateCalc
      idPrefix="ecat"
      labels={["Matric", "Intermediate", "ECAT"]}
      weights={[25, 45, 30]}
      sampleMarks={{ mObt: "1000", mTot: "1100", iObt: "1000", iTot: "1100", tObt: "300", tTot: "400" }}
      note="Default UET weightage: matric 25%, intermediate 45%, ECAT 30%. Confirm your university's current admission notice — if it differs, edit the weights."
    />
  );
}

/* ───────────────────────── Islamic tools ───────────────────────── */

const PRAYER_METHODS = [
  ["1", "Univ. of Islamic Sciences, Karachi (Pakistan)"],
  ["2", "ISNA (North America)"],
  ["3", "Muslim World League"],
  ["4", "Umm al-Qura, Makkah"],
  ["5", "Egyptian General Authority"],
  ["7", "Institute of Geophysics, Tehran"],
  ["8", "Gulf Region"],
  ["9", "Kuwait"],
  ["10", "Qatar"],
  ["11", "Singapore (MUIS)"],
  ["12", "France (UOIF)"],
  ["13", "Turkey (Diyanet)"],
  ["14", "Russia"],
  ["15", "Moonsighting Committee"],
  ["16", "Dubai (UAE)"],
];
const PRAYER_ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

function todayInputValue() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function to12h(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function PrayerTimes() {
  const [city, setCity] = useState("Lahore");
  const [country, setCountry] = useState("Pakistan");
  const [method, setMethod] = useState("1");
  const [date, setDate] = useState(todayInputValue);
  const [status, setStatus] = useState("idle"); // idle | loading | ok | error
  const [error, setError] = useState("");
  const [timings, setTimings] = useState(null);
  const [meta, setMeta] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const abortRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(id); if (abortRef.current) abortRef.current.abort(); };
  }, []);

  const fetchTimes = async () => {
    if (!city.trim() || !country.trim()) {
      setStatus("error");
      setError("Please enter both a city and a country, for example Lahore and Pakistan.");
      return;
    }
    if (abortRef.current) abortRef.current.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStatus("loading");
    setError("");
    try {
      const [y, mo, d] = (date || todayInputValue()).split("-");
      const apiDate = `${d}-${mo}-${y}`; // Aladhan expects DD-MM-YYYY
      const url = `https://api.aladhan.com/v1/timingsByCity/${apiDate}?city=${encodeURIComponent(city.trim())}&country=${encodeURIComponent(country.trim())}&method=${encodeURIComponent(method)}`;
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json = await res.json();
      const t = json && json.data && json.data.timings;
      if (!t || !t.Fajr) throw new Error("No timings in response");
      const clean = {};
      PRAYER_ORDER.forEach((p) => { clean[p] = String(t[p] || "").slice(0, 5); });
      setTimings(clean);
      setMeta({
        hijri: json.data.date && json.data.date.hijri
          ? `${json.data.date.hijri.day} ${json.data.date.hijri.month.en} ${json.data.date.hijri.year} AH`
          : "",
        timezone: (json.data.meta && json.data.meta.timezone) || "",
        forDate: date || todayInputValue(),
      });
      setStatus("ok");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      setStatus("error");
      setTimings(null);
      setError("Could not fetch prayer times. Check your internet connection and the city/country spelling, then try again. (The free Aladhan API may also be temporarily unavailable.)");
    }
  };

  const isToday = meta && meta.forDate === todayInputValue();
  let next = null;
  if (timings && isToday) {
    const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    for (const p of PRAYER_ORDER) {
      if (p === "Sunrise") continue;
      const [h, m] = timings[p].split(":").map(Number);
      const tMin = h * 60 + m;
      if (tMin > nowMin) { next = { name: p, inMin: tMin - nowMin, tomorrow: false }; break; }
    }
    if (!next) {
      const [h, m] = timings.Fajr.split(":").map(Number);
      next = { name: "Fajr", inMin: h * 60 + m + 24 * 60 - nowMin, tomorrow: true };
    }
  }
  const countdown = next
    ? `${Math.floor(next.inMin / 60)}h ${String(Math.floor(next.inMin % 60)).padStart(2, "0")}m ${String(Math.floor((next.inMin % 1) * 60)).padStart(2, "0")}s`
    : "";
  const copyText = timings
    ? `Prayer times — ${city}, ${country} (${meta ? meta.forDate : ""})${meta && meta.hijri ? ` · ${meta.hijri}` : ""}\n` +
      PRAYER_ORDER.map((p) => `${p}: ${to12h(timings[p])}`).join("\n")
    : "";

  return (
    <div className="widget">
      <div className="row">
        <TextField id="prayer-city" label="City" value={city} onChange={setCity} placeholder="e.g. Lahore" />
        <TextField id="prayer-country" label="Country" value={country} onChange={setCountry} placeholder="e.g. Pakistan" />
        <SelectField id="prayer-method" label="Calculation method" value={method} onChange={setMethod} choices={PRAYER_METHODS} />
        <TextField id="prayer-date" label="Date" type="date" value={date} onChange={setDate} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn primary small" onClick={fetchTimes} disabled={status === "loading"}>
          {status === "loading" ? "Fetching…" : "🕌 Get prayer times"}
        </button>
        <button type="button" className="btn secondary small" onClick={() => { setCity("Karachi"); setCountry("Pakistan"); setMethod("1"); setDate(todayInputValue()); }}>
          ↺ Sample (Karachi)
        </button>
        <button type="button" className="btn secondary small" onClick={() => { setCity(""); setCountry(""); setTimings(null); setMeta(null); setStatus("idle"); setError(""); }}>
          ✕ Reset
        </button>
        <CopyButton text={copyText} label="Copy timings" />
      </div>
      {status === "idle" && <div className="note-box">Enter a city and press “Get prayer times”. Timings come from the free Aladhan API (internet required, no account).</div>}
      {status === "error" && <div className="error-box" role="alert">{error}</div>}
      {status === "ok" && timings && (
        <>
          {next && (
            <div className="note-box" aria-live="polite">
              <strong>Next prayer: {next.name}{next.tomorrow ? " (tomorrow)" : ""}</strong> — in {countdown}
              {meta && meta.hijri ? ` · ${meta.hijri}` : ""}
            </div>
          )}
          <ResultGrid rows={PRAYER_ORDER.map((p) => [to12h(timings[p]), p])} />
          {meta && meta.timezone && <p className="hint">Timezone: {meta.timezone}. Calculated times — follow your local masjid for jamaat timings.</p>}
        </>
      )}
    </div>
  );
}

const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Awwal", "Jumada al-Thani",
  "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah",
];
const islamicFmt = () => new Intl.DateTimeFormat("en-u-ca-islamic", { day: "numeric", month: "numeric", year: "numeric" });
function hijriParts(date) {
  const parts = islamicFmt().formatToParts(date);
  const get = (type) => {
    const p = parts.find((x) => x.type === type);
    return p ? parseInt(p.value, 10) : NaN;
  };
  return { day: get("day"), month: get("month"), year: get("year") };
}
function hijriToGregorian(hDay, hMonth, hYear) {
  // Estimate then scan day-by-day for an exact calculated-calendar match.
  const estYear = 622 + (hYear - 1) * 0.970224;
  const start = new Date(Math.floor(estYear), 0, 1);
  start.setDate(start.getDate() - 200);
  for (let i = 0; i < 900; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const p = hijriParts(d);
    if (p.day === hDay && p.month === hMonth && p.year === hYear) return d;
  }
  return null;
}

function HijriConverter() {
  const [gDate, setGDate] = useState(todayInputValue);
  const [hDay, setHDay] = useState("1");
  const [hMonth, setHMonth] = useState("9");
  const [hYear, setHYear] = useState("1447");
  const [reverse, setReverse] = useState(null); // { text } | { error }

  const forward = useMemo(() => {
    if (!gDate) return null;
    const d = new Date(`${gDate}T12:00:00`);
    if (Number.isNaN(d.getTime())) return { error: "Please pick a valid Gregorian date." };
    try {
      const p = hijriParts(d);
      const arabic = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", { day: "numeric", month: "long", year: "numeric" }).format(d);
      return {
        rows: [
          [`${p.day} ${HIJRI_MONTHS[p.month - 1] || ""} ${p.year} AH`, "Hijri date"],
          [arabic, "Hijri (Arabic)"],
          [d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }), "Gregorian date"],
        ],
      };
    } catch {
      return { error: "Your browser does not support the Islamic calendar conversion." };
    }
  }, [gDate]);

  const convertReverse = () => {
    const d = num(hDay), m = num(hMonth), y = num(hYear);
    if (!(d >= 1 && d <= 30)) { setReverse({ error: "Hijri day must be between 1 and 30." }); return; }
    if (!(m >= 1 && m <= 12)) { setReverse({ error: "Please choose a Hijri month." }); return; }
    if (!(y >= 1 && y <= 2000)) { setReverse({ error: "Hijri year must be between 1 and 2000." }); return; }
    try {
      const g = hijriToGregorian(d, m, y);
      if (!g) {
        setReverse({ error: `That Hijri date does not exist in the calculated calendar (for example, 30th of a 29-day month). Try day 29.` });
        return;
      }
      setReverse({
        rows: [
          [g.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }), "Gregorian date"],
          [`${d} ${HIJRI_MONTHS[m - 1]} ${y} AH`, "Hijri date"],
        ],
      });
    } catch {
      setReverse({ error: "Your browser does not support the Islamic calendar conversion." });
    }
  };

  const copyText = [
    forward && !forward.error ? forward.rows.map(([v, l]) => `${l}: ${v}`).join("\n") : "",
    reverse && !reverse.error ? reverse.rows.map(([v, l]) => `${l}: ${v}`).join("\n") : "",
  ].filter(Boolean).join("\n");

  return (
    <div className="widget">
      <p className="hint"><strong>Gregorian → Hijri</strong></p>
      <div className="row">
        <TextField id="hijri-gdate" label="Gregorian date" type="date" value={gDate} onChange={setGDate} />
      </div>
      {forward && forward.error && <div className="error-box" role="alert">{forward.error}</div>}
      {forward && !forward.error && <ResultGrid rows={forward.rows} />}
      {!forward && <div className="note-box">Pick a Gregorian date to see its Hijri equivalent.</div>}

      <p className="hint"><strong>Hijri → Gregorian</strong></p>
      <div className="row">
        <NumField id="hijri-day" label="Hijri day" value={hDay} onChange={setHDay} min={1} max={30} step={1} />
        <SelectField id="hijri-month" label="Hijri month" value={hMonth} onChange={setHMonth}
          choices={HIJRI_MONTHS.map((name, i) => [String(i + 1), `${i + 1}. ${name}`])} />
        <NumField id="hijri-year" label="Hijri year (AH)" value={hYear} onChange={setHYear} min={1} max={2000} step={1} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn primary small" onClick={convertReverse}>🌙 Convert to Gregorian</button>
        <button type="button" className="btn secondary small" onClick={() => { setGDate(todayInputValue()); setHDay("1"); setHMonth("9"); setHYear("1447"); setReverse(null); }}>
          ↺ Sample (1 Ramadan 1447)
        </button>
        <button type="button" className="btn secondary small" onClick={() => { setGDate(""); setHDay(""); setHYear(""); setReverse(null); }}>
          ✕ Reset
        </button>
        <CopyButton text={copyText} />
      </div>
      {reverse && reverse.error && <div className="error-box" role="alert">{reverse.error}</div>}
      {reverse && !reverse.error && <ResultGrid rows={reverse.rows} />}
      <p className="hint">
        Honest note: this uses the calculated Islamic calendar built into your browser. Real months begin with moon
        sighting, so Ramadan/Eid dates can differ by one day from official announcements — always follow those.
      </p>
    </div>
  );
}

const KAABA = { lat: 21.4225, lng: 39.8262 };
const QIBLA_CITIES = [
  ["Lahore, Pakistan", 31.5497, 74.3436], ["Karachi, Pakistan", 24.8608, 67.0011],
  ["Islamabad, Pakistan", 33.7294, 73.0931], ["Faisalabad, Pakistan", 31.4504, 73.135],
  ["Multan, Pakistan", 30.1575, 71.5249], ["Peshawar, Pakistan", 34.0151, 71.5249],
  ["Quetta, Pakistan", 30.1798, 66.975], ["Taunsa, Pakistan", 30.705, 70.65],
  ["Delhi, India", 28.6139, 77.209], ["Dhaka, Bangladesh", 23.8103, 90.4125],
  ["Dubai, UAE", 25.2048, 55.2708], ["London, UK", 51.5074, -0.1278],
  ["New York, USA", 40.7128, -74.006], ["Toronto, Canada", 43.6532, -79.3832],
  ["Sydney, Australia", -33.8688, 151.2093],
];
function qiblaBearing(lat, lng) {
  const rad = Math.PI / 180;
  const dLng = (KAABA.lng - lng) * rad;
  const y = Math.sin(dLng);
  const x = Math.cos(lat * rad) * Math.tan(KAABA.lat * rad) - Math.sin(lat * rad) * Math.cos(dLng);
  return ((Math.atan2(y, x) / rad) + 360) % 360;
}
function haversineKm(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
const CARDINALS = ["North", "North-Northeast", "Northeast", "East-Northeast", "East", "East-Southeast", "Southeast", "South-Southeast", "South", "South-Southwest", "Southwest", "West-Southwest", "West", "West-Northwest", "Northwest", "North-Northwest"];

function QiblaDirection() {
  const [city, setCity] = useState("Lahore, Pakistan");
  const [lat, setLat] = useState("31.5497");
  const [lng, setLng] = useState("74.3436");
  const [geoError, setGeoError] = useState("");
  const [geoBusy, setGeoBusy] = useState(false);

  const pickCity = (name) => {
    setCity(name);
    const found = QIBLA_CITIES.find(([n]) => n === name);
    if (found) { setLat(String(found[1])); setLng(String(found[2])); }
    setGeoError("");
  };
  const useLocation = () => {
    if (!navigator.geolocation) { setGeoError("Geolocation is not supported by this browser — enter coordinates manually."); return; }
    setGeoBusy(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setCity("");
        setGeoBusy(false);
      },
      () => { setGeoError("Location permission was denied or unavailable — pick a preset city or enter coordinates manually."); setGeoBusy(false); },
      { timeout: 10000 }
    );
  };

  const la = num(lat), ln = num(lng);
  const valid = Number.isFinite(la) && Number.isFinite(ln) && la >= -90 && la <= 90 && ln >= -180 && ln <= 180;
  const bearing = valid ? qiblaBearing(la, ln) : NaN;
  const distance = valid ? haversineKm(la, ln, KAABA.lat, KAABA.lng) : NaN;
  const cardinal = valid ? CARDINALS[Math.round(bearing / 22.5) % 16] : "";
  const copyText = valid
    ? `Qibla direction${city ? ` from ${city}` : ""}: ${fmt(bearing, 1)}° (${cardinal}) from true north. Distance to Makkah: ${fmt(distance, 0)} km.`
    : "";

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="qibla-city" label="Preset city" value={city} onChange={pickCity}
          choices={[["", "— Manual coordinates —"], ...QIBLA_CITIES.map(([n]) => [n, n])]} />
        <NumField id="qibla-lat" label="Latitude" value={lat} onChange={(v) => { setLat(v); setCity(""); }} min={-90} max={90} placeholder="e.g. 31.5497" />
        <NumField id="qibla-lng" label="Longitude" value={lng} onChange={(v) => { setLng(v); setCity(""); }} min={-180} max={180} placeholder="e.g. 74.3436" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn primary small" onClick={useLocation} disabled={geoBusy}>
          {geoBusy ? "Locating…" : "📍 Use my location"}
        </button>
        <button type="button" className="btn secondary small" onClick={() => pickCity("Karachi, Pakistan")}>↺ Sample (Karachi)</button>
        <button type="button" className="btn secondary small" onClick={() => { setCity(""); setLat(""); setLng(""); setGeoError(""); }}>✕ Reset</button>
        <CopyButton text={copyText} />
      </div>
      {geoError && <div className="error-box" role="alert">{geoError}</div>}
      {!valid && <div className="note-box">Choose a preset city, enter latitude (−90 to 90) and longitude (−180 to 180), or use your location.</div>}
      {valid && (
        <>
          <div style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}>
            <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label={`Compass showing Qibla at ${fmt(bearing, 1)} degrees`}>
              <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
              {CARDINALS.filter((_, i) => i % 2 === 0).map((c, i) => {
                const a = (i * 45 * Math.PI) / 180;
                const x = 100 + 78 * Math.sin(a), y = 100 - 78 * Math.cos(a);
                const label = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][i];
                return <text key={c} x={x} y={y + 4} textAnchor="middle" fontSize="13" fontWeight={label === "N" ? "700" : "400"} fill="currentColor">{label}</text>;
              })}
              <g transform={`rotate(${bearing} 100 100)`}>
                <polygon points="100,22 110,100 90,100" fill="#0e9f6e" />
                <polygon points="100,178 108,100 92,100" fill="currentColor" opacity="0.3" />
              </g>
              <circle cx="100" cy="100" r="7" fill="#0e9f6e" />
              <text x="100" y="140" textAnchor="middle" fontSize="12" fill="currentColor">🕋 Qibla</text>
            </svg>
          </div>
          <ResultGrid rows={[
            [`${fmt(bearing, 1)}°`, "Qibla bearing (from true north)"],
            [cardinal, "Compass direction"],
            [`${fmt(distance, 0)} km`, "Distance to Makkah"],
          ]} />
          <p className="hint">Face {fmt(bearing, 1)}° on a compass (clockwise from true north). Phone compasses can be off due to magnetic interference — calibrate away from metal and electronics.</p>
        </>
      )}
    </div>
  );
}

const DHIKR_PRESETS = ["SubhanAllah", "Alhamdulillah", "Allahu Akbar", "La ilaha illallah", "Astaghfirullah", "Allahumma salli ala Muhammad"];

function TasbeehCounter() {
  const [dhikr, setDhikr] = useState(DHIKR_PRESETS[0]);
  const [custom, setCustom] = useState("");
  const [target, setTarget] = useState("33");
  const [count, setCount] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [total, setTotal] = useState(0);
  const targetNum = num(target);
  const validTarget = Number.isFinite(targetNum) && targetNum >= 1 ? Math.floor(targetNum) : 33;
  const label = custom.trim() || dhikr;
  const progress = Math.min(100, (count / validTarget) * 100);

  const tap = () => {
    const nextCount = count + 1;
    setTotal((t) => t + 1);
    if (nextCount >= validTarget) {
      setRounds((r) => r + 1);
      setCount(0);
      if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
    } else {
      setCount(nextCount);
      if (navigator.vibrate) navigator.vibrate(15);
    }
  };
  const reset = () => { setCount(0); setRounds(0); setTotal(0); };
  const copyText = total > 0 ? `${label}: ${total} total (${rounds} round${rounds === 1 ? "" : "s"} of ${validTarget}${count ? ` + ${count}` : ""})` : "";

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="tasbeeh-dhikr" label="Dhikr" value={dhikr} onChange={(v) => { setDhikr(v); setCustom(""); }}
          choices={DHIKR_PRESETS.map((d) => [d, d])} />
        <TextField id="tasbeeh-custom" label="…or your own dhikr" value={custom} onChange={setCustom} placeholder="Type any dhikr" />
        <SelectField id="tasbeeh-target" label="Target per round" value={target} onChange={setTarget}
          choices={[["33", "33"], ["99", "99"], ["100", "100"], ["500", "500"], ["1000", "1000"]]} />
      </div>
      <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
        <div className="hint" aria-live="polite">{label}</div>
        <button
          type="button" onClick={tap}
          aria-label={`Count ${label}. Current count ${count} of ${validTarget}`}
          style={{
            width: 190, height: 190, borderRadius: "50%", cursor: "pointer",
            border: "6px solid #0e9f6e", background: "transparent", color: "inherit",
            fontSize: 56, fontWeight: 800, lineHeight: 1.1, touchAction: "manipulation",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {count}
          <div style={{ fontSize: 15, fontWeight: 600, opacity: 0.75 }}>of {validTarget} · tap</div>
        </button>
        <div className="strength-track" style={{ maxWidth: 320, margin: "14px auto 0" }} aria-hidden="true">
          <div className="strength-fill" style={{ width: `${progress}%`, background: "#0e9f6e" }} />
        </div>
      </div>
      <ResultGrid rows={[
        [`${count} / ${validTarget}`, "This round"],
        [`${rounds}`, "Rounds completed"],
        [`${total}`, "Total count"],
      ]} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => { setDhikr("SubhanAllah"); setCustom(""); setTarget("33"); reset(); }}>↺ Sample (SubhanAllah ×33)</button>
        <button type="button" className="btn secondary small" onClick={reset}>✕ Reset count</button>
        <CopyButton text={copyText} label="Copy summary" />
      </div>
      <p className="hint">Reaching the target completes a round and starts the next automatically. Vibration works on most Android browsers.</p>
    </div>
  );
}

/* ───────────────────────── generators ───────────────────────── */

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const titleCase = (s) => s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));

/* Shared list-generator shell: fields + generate(vals) → string[] | {error} */
function ListGenerator({ idPrefix, fields, sample, generate, prompt, note, meta }) {
  const [vals, setVals] = useState(() => ({ ...sample }));
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const set = (k) => (v) => setVals((s) => ({ ...s, [k]: v }));
  const run = () => {
    const out = generate(vals);
    if (out && out.error) { setError(out.error); setItems([]); return; }
    setError("");
    setItems(out || []);
  };
  return (
    <div className="widget">
      <div className="row">
        {fields.map((f) =>
          f.type === "select" ? (
            <SelectField key={f.k} id={`${idPrefix}-${f.k}`} label={f.label} value={vals[f.k] ?? ""}
              onChange={set(f.k)} choices={f.choices} />
          ) : (
            <TextField key={f.k} id={`${idPrefix}-${f.k}`} label={f.label} value={vals[f.k] ?? ""}
              onChange={set(f.k)} placeholder={f.placeholder} />
          )
        )}
      </div>
      <div className="btn-row">
        <button type="button" className="btn primary small" onClick={run}>
          {items.length ? "🔀 Generate again" : "✨ Generate"}
        </button>
        <button type="button" className="btn secondary small" onClick={() => { setVals({ ...sample }); setItems([]); setError(""); }}>↺ Sample values</button>
        <button type="button" className="btn secondary small" onClick={() => { setVals((s) => { const n = { ...s }; fields.forEach((f) => { if (f.type !== "select") n[f.k] = ""; }); return n; }); setItems([]); setError(""); }}>✕ Reset</button>
        <CopyButton text={items.join("\n")} label="Copy all" />
        {items.length > 0 && (
          <button type="button" className="btn secondary small" onClick={() => downloadText(items.join("\n"), `${idPrefix}-ideas.txt`)}>⬇ Download .txt</button>
        )}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {!items.length && !error && <div className="note-box">{prompt}</div>}
      {items.length > 0 && (
        <div className="table-wrap" style={{ maxHeight: 420, overflow: "auto" }}>
          <table className="data-table">
            <thead><tr><th>#</th><th>Idea</th><th>{meta || "Characters"}</th><th></th></tr></thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={`${item}-${i}`}>
                  <td>{i + 1}</td>
                  <td>{item}</td>
                  <td>{meta ? `${item.trim().split(/\s+/).length} words` : item.length}</td>
                  <td><CopyButton text={item} label="Copy" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {note && <p className="hint">{note}</p>}
    </div>
  );
}

function YoutubeTitleGenerator() {
  return (
    <ListGenerator
      idPrefix="yt-title"
      fields={[
        { k: "topic", label: "Video topic", placeholder: "e.g. saving money on a small salary" },
        { k: "style", label: "Title style", type: "select", choices: [["mixed", "Mixed styles"], ["howto", "How-to"], ["list", "List / numbers"], ["curiosity", "Curiosity"], ["beginner", "Beginner friendly"], ["mistakes", "Mistakes to avoid"], ["roman", "Roman Urdu mix"]] },
      ]}
      sample={{ topic: "saving money on a small salary", style: "mixed" }}
      prompt="Enter your video topic and press Generate for title ideas."
      note="Aim for 40–60 characters, put the key words early, and always make the title honestly match the video."
      generate={(v) => {
        const raw = (v.topic || "").trim().replace(/\s+/g, " ");
        if (!raw) return { error: "Please enter your video topic first." };
        const T = titleCase(raw);
        const t = raw.charAt(0).toLowerCase() + raw.slice(1);
        const banks = {
          howto: [
            `How to Start ${T} (Step by Step)`, `How I Do ${T} — Full Beginner Guide`,
            `${T}: The Complete Guide Nobody Shared`, `How to Master ${T} in 30 Days`,
            `The Easiest Way to Start ${T} Today`,
          ],
          list: [
            `7 ${T} Tips That Actually Work`, `5 ${T} Mistakes Costing You Money`,
            `10 ${T} Secrets Beginners Miss`, `3 Simple Rules for ${T}`,
            `7 Days of ${T} — Honest Results`,
          ],
          curiosity: [
            `Nobody Tells You This About ${T}`, `I Tried ${T} for 30 Days… Shocking`,
            `The Truth About ${T} (Watch Before You Start)`, `Why ${T} Is Harder Than You Think`,
            `Stop Doing ${T} Wrong — Do This Instead`,
          ],
          beginner: [
            `${T} for Beginners — Start From Zero`, `New to ${T}? Watch This First`,
            `${T} Explained Simply (No Experience Needed)`, `Your First Week of ${T}, Simplified`,
            `${T} Basics in 10 Minutes`,
          ],
          mistakes: [
            `Stop Making These ${T} Mistakes`, `5 ${T} Mistakes Beginners Always Make`,
            `Why Your ${T} Isn't Working (Fix This)`, `The #1 ${T} Mistake to Avoid`,
            `I Wasted Money on ${T} — Don't Repeat This`,
          ],
          roman: [
            `${T} — Asaan Tareeqa, Step by Step`, `${T} Mein Ye Ghalti Mat Karna!`,
            `Ghar Baithe ${T} Shuru Karen`, `${T} Ka Sach Jo Koi Nahi Batata`,
            `Beginners Ke Liye ${T} — Mukammal Guide`,
          ],
        };
        const pool = v.style === "mixed" ? Object.values(banks).flat() : banks[v.style] || banks.howto;
        return shuffle(pool).slice(0, 12);
      }}
    />
  );
}

function ThumbnailTextGenerator() {
  return (
    <ListGenerator
      idPrefix="thumb-text"
      meta="words"
      fields={[
        { k: "topic", label: "Video topic / result", placeholder: "e.g. lost 10 kg" },
        { k: "tone", label: "Tone", type: "select", choices: [["mixed", "Mixed"], ["shock", "Shocking"], ["result", "Result"], ["warning", "Warning"], ["question", "Question"]] },
      ]}
      sample={{ topic: "lost 10 kg", tone: "mixed" }}
      prompt="Enter your topic or result for short, bold thumbnail text ideas."
      note="Two to four words, huge font, high contrast. Don't repeat the whole title — add emotion or a result."
      generate={(v) => {
        const raw = (v.topic || "").trim().replace(/\s+/g, " ");
        if (!raw) return { error: "Please enter your video topic or result first." };
        const short = raw.split(" ").slice(0, 3).join(" ").toUpperCase();
        const banks = {
          shock: ["WAIT… WHAT?!", "NOBODY EXPECTED THIS", "IT ACTUALLY WORKED!", "SHOCKING RESULT!", "UNBELIEVABLE!"],
          result: [`${short}!`, "IT WORKED!", "BEFORE → AFTER", "REAL RESULTS", "FINALLY DONE!"],
          warning: ["STOP! DON'T DO THIS", "BIG MISTAKE!", "WARNING!", "NEVER DO THIS", "AVOID THIS!"],
          question: ["IS IT POSSIBLE?", "REALLY?", "WHY THOUGH?", "CAN YOU?", "WORTH IT?"],
        };
        const extra = ["WATCH THIS!", "FULL GUIDE", "STEP BY STEP", "FREE METHOD", "BEGINNER FRIENDLY", "30 DAYS LATER", "HONEST REVIEW", "SECRET REVEALED"];
        const pool = v.tone === "mixed" ? [...Object.values(banks).flat(), ...extra] : [...(banks[v.tone] || []), ...extra];
        return [...new Set(shuffle(pool))].slice(0, 12);
      }}
    />
  );
}

function ChannelNameGenerator() {
  return (
    <ListGenerator
      idPrefix="channel-name"
      fields={[
        { k: "keyword", label: "Niche / keyword", placeholder: "e.g. finance, tech, cooking" },
        { k: "style", label: "Name style", type: "select", choices: [["mixed", "Mixed"], ["descriptive", "Descriptive"], ["brandable", "Brandable / short"], ["roman", "Roman Urdu"]] },
      ]}
      sample={{ keyword: "finance", style: "mixed" }}
      prompt="Enter your niche or a keyword you like, then generate channel name ideas."
      note="Check the exact name and handle availability on YouTube, Instagram and TikTok before committing."
      generate={(v) => {
        const raw = (v.keyword || "").trim().replace(/\s+/g, " ");
        if (!raw) return { error: "Please enter your niche or a keyword first." };
        const K = titleCase(raw);
        const one = K.split(" ")[0];
        const banks = {
          descriptive: [
            `${K} Explained`, `The ${K} Channel`, `${K} With Me`, `Daily ${K}`, `${K} Simplified`,
            `${K} School`, `Learn ${K} Fast`, `${K} Hub`, `Practical ${K}`, `${K} Diaries`,
          ],
          brandable: [
            `${one}ly`, `${one}Nest`, `${one}Loop`, `${one}Spark`, `${one}wise`,
            `The${one}Lab`, `${one}Orbit`, `${one}Mint`, `${one}Pulse`, `${one}Forge`,
          ],
          roman: [
            `${K} Seekho`, `${K} Wala`, `Asaan ${K}`, `${K} Ka Adda`, `${K} Guru PK`,
            `${K} Bhai`, `Rozana ${K}`, `${K} Ki Baat`, `Apna ${K}`, `${K} Studio PK`,
          ],
        };
        const pool = v.style === "mixed" ? Object.values(banks).flat() : banks[v.style] || banks.descriptive;
        return [...new Set(shuffle(pool))].slice(0, 14);
      }}
    />
  );
}

function VideoHookGenerator() {
  return (
    <ListGenerator
      idPrefix="video-hook"
      fields={[
        { k: "topic", label: "Video topic", placeholder: "e.g. starting a YouTube channel" },
        { k: "audience", label: "Audience (optional)", placeholder: "e.g. complete beginners" },
        { k: "pain", label: "Their problem / desire (optional)", placeholder: "e.g. no views after months" },
      ]}
      sample={{ topic: "starting a YouTube channel", audience: "complete beginners", pain: "no views after months of uploading" }}
      prompt="Enter your topic (audience and problem make hooks sharper), then generate opening lines."
      note="Say the hook in the first 3–7 seconds, with energy — and make sure the video pays off the promise fast."
      generate={(v) => {
        const topic = (v.topic || "").trim();
        if (!topic) return { error: "Please enter your video topic first." };
        const audience = (v.audience || "").trim() || "beginners";
        const pain = (v.pain || "").trim();
        const hooks = [
          `Stop scrolling — if you're ${audience} struggling with ${topic}, this video fixes it.`,
          `I wish someone had told me this before I started ${topic}.`,
          `Most people fail at ${topic} because of one simple mistake. Here it is.`,
          pain
            ? `Tired of ${pain}? Watch this before you try anything else.`
            : `What if ${topic} was actually much simpler than everyone makes it look?`,
          `In the next few minutes, I'll show you exactly how ${topic} works — step by step.`,
          `Nobody talks about this side of ${topic}… but you need to hear it.`,
          `Do NOT start ${topic} until you watch this. Seriously.`,
          pain
            ? `The real reason for ${pain} isn't what you think.`
            : `Three things decide whether ${topic} works for you — and number two surprises everyone.`,
          `I tested ${topic} so you don't have to waste your time. Here's what happened.`,
          `If I had to start ${topic} from zero today, this is exactly what I'd do.`,
          `This one change transformed my results with ${topic}. Let me show you.`,
          `You're probably doing ${topic} the hard way. Here's the easy way.`,
        ];
        return shuffle(hooks).slice(0, 10);
      }}
    />
  );
}

/* ───────────────────────── creator finance ───────────────────────── */

function YoutubeEarningsCalculator() {
  return (
    <GenericCalc
      idPrefix="yt-earnings"
      fields={[
        { k: "views", label: "Monthly views", min: 0, placeholder: "e.g. 500000" },
        { k: "rpmLow", label: "RPM — low estimate", suffix: "$ per 1,000 views", min: 0 },
        { k: "rpmHigh", label: "RPM — high estimate", suffix: "$ per 1,000 views", min: 0 },
        { k: "currency", label: "Show earnings in", type: "select", choices: [["usd", "USD ($)"], ["pkr", "PKR (Rs)"]] },
        { k: "fx", label: "Exchange rate", suffix: "Rs per $1, editable", min: 0, when: (v) => v.currency === "pkr" },
      ]}
      sample={{ views: "500000", rpmLow: "1", rpmHigh: "3", currency: "pkr", fx: "280" }}
      prompt="Enter monthly views and an RPM range to estimate ad earnings."
      note="RPM varies hugely by niche, audience country and season. Your YouTube Studio RPM is the only reliable figure for your channel; this excludes sponsorships and other income."
      compute={(v) => {
        const views = num(v.views), low = num(v.rpmLow), high = num(v.rpmHigh);
        if (!Number.isFinite(views)) return null;
        if (views <= 0) return { error: "Monthly views must be greater than zero." };
        if (!(low >= 0) || !(high >= 0)) return { error: "RPM values cannot be negative." };
        if (high < low) return { error: "High RPM should be greater than or equal to low RPM." };
        const fx = num(v.fx);
        if (v.currency === "pkr" && !(fx > 0)) return { error: "Enter a valid exchange rate (Rs per dollar)." };
        const conv = v.currency === "pkr" ? fx : 1;
        const sym = v.currency === "pkr" ? "Rs" : "$";
        const mLow = (views / 1000) * low * conv;
        const mHigh = (views / 1000) * high * conv;
        const range = (a, b) => (a === b ? money(a, sym) : `${money(a, sym)} – ${money(b, sym)}`);
        return {
          rows: [
            [range(mLow, mHigh), "Estimated monthly earnings"],
            [range(mLow / 30, mHigh / 30), "Per day"],
            [range(mLow * 12, mHigh * 12), "Per year"],
            [`${fmt(views / 30, 0)}`, "Views per day"],
          ],
          formula: "Earnings = (monthly views ÷ 1,000) × RPM (converted at your editable exchange rate).",
        };
      }}
    />
  );
}

function EngagementRateCalculator() {
  return (
    <GenericCalc
      idPrefix="engagement"
      fields={[
        { k: "followers", label: "Followers", min: 0 },
        { k: "posts", label: "Posts included", min: 1, step: 1 },
        { k: "likes", label: "Total likes (those posts)", min: 0 },
        { k: "comments", label: "Total comments", min: 0 },
        { k: "shares", label: "Total shares", min: 0 },
        { k: "saves", label: "Total saves", min: 0 },
        { k: "reach", label: "Total reach (optional)", min: 0 },
      ]}
      sample={{ followers: "25000", posts: "10", likes: "8500", comments: "640", shares: "320", saves: "540", reach: "180000" }}
      prompt="Enter followers and total interactions across your recent posts."
      note="Rough guide: under 1% low, 1–3% average, 3–6% good, above 6% excellent. Smaller accounts naturally score higher — compare with similar-sized accounts."
      compute={(v) => {
        const followers = num(v.followers), posts = num(v.posts);
        if (!Number.isFinite(followers)) return null;
        if (followers <= 0) return { error: "Followers must be greater than zero." };
        if (!(posts >= 1)) return { error: "Posts included must be at least 1." };
        const parts = [["Likes", num(v.likes)], ["Comments", num(v.comments)], ["Shares", num(v.shares)], ["Saves", num(v.saves)]];
        if (parts.some(([, n]) => Number.isFinite(n) && n < 0)) return { error: "Interaction counts cannot be negative." };
        const total = parts.reduce((s, [, n]) => s + (Number.isFinite(n) ? n : 0), 0);
        if (total <= 0) return { error: "Enter at least some likes, comments, shares or saves." };
        const perPost = total / posts;
        const byFollowers = (perPost / followers) * 100;
        const reach = num(v.reach);
        const rows = [
          [pct(byFollowers), "Engagement rate (by followers)"],
          [`${fmt(perPost, 0)}`, "Avg interactions per post"],
          [`${fmt(total, 0)}`, "Total interactions"],
        ];
        if (Number.isFinite(reach) && reach > 0) {
          rows.push([pct((perPost / (reach / posts)) * 100), "Engagement rate (by reach)"]);
        }
        const verdict = byFollowers < 1 ? "Low — focus on stronger hooks and posting when your audience is active."
          : byFollowers < 3 ? "Average — solid base; questions and save-worthy posts can push it up."
          : byFollowers < 6 ? "Good — your audience is genuinely engaged. Brands notice this range."
          : "Excellent — well above typical rates for most account sizes.";
        return {
          rows,
          table: { head: ["Interaction", "Total", "Share"], rows: parts.map(([name, n]) => [name, fmt(Number.isFinite(n) ? n : 0, 0), pct(((Number.isFinite(n) ? n : 0) / total) * 100, 1)]) },
          formula: "Engagement rate = (total interactions ÷ posts) ÷ followers × 100",
          warnings: [verdict],
        };
      }}
    />
  );
}

function CpmCalculator() {
  return (
    <GenericCalc
      idPrefix="cpm"
      fields={[
        { k: "mode", label: "Calculate", type: "select", choices: [["cpm", "CPM (from cost + impressions)"], ["impressions", "Impressions (from cost + CPM)"], ["cost", "Cost (from CPM + impressions)"]] },
        { k: "cost", label: "Total cost", min: 0, when: (v) => v.mode !== "cost" },
        { k: "impressions", label: "Impressions", min: 0, when: (v) => v.mode !== "impressions" },
        { k: "cpm", label: "CPM", suffix: "per 1,000 impressions", min: 0, when: (v) => v.mode !== "cpm" },
        { k: "currency", label: "Currency", type: "select", choices: [["$", "USD ($)"], ["Rs", "PKR (Rs)"], ["€", "EUR (€)"], ["£", "GBP (£)"], ["AED", "AED"]] },
      ]}
      sample={{ mode: "cpm", cost: "500", impressions: "250000", cpm: "2", currency: "$" }}
      prompt="Choose what to calculate and enter the two values you know."
      note="CPM prices awareness (impressions). For sales campaigns compare CPC/CPA as well — a cheap CPM with no clicks is not a bargain."
      compute={(v) => {
        const cost = num(v.cost), imp = num(v.impressions), cpm = num(v.cpm), sym = v.currency || "$";
        if (v.mode === "cpm") {
          if (!Number.isFinite(cost) || !Number.isFinite(imp)) return null;
          if (cost < 0 || imp <= 0) return { error: "Cost cannot be negative and impressions must be greater than zero." };
          const result = (cost / imp) * 1000;
          return {
            rows: [[money(result, sym), "CPM"], [money(cost, sym), "Total cost"], [fmt(imp, 0), "Impressions"]],
            formula: "CPM = (cost ÷ impressions) × 1,000",
          };
        }
        if (v.mode === "impressions") {
          if (!Number.isFinite(cost) || !Number.isFinite(cpm)) return null;
          if (cost < 0 || cpm <= 0) return { error: "Cost cannot be negative and CPM must be greater than zero." };
          const result = (cost / cpm) * 1000;
          return {
            rows: [[fmt(result, 0), "Impressions"], [money(cost, sym), "Total cost"], [money(cpm, sym), "CPM"]],
            formula: "Impressions = (cost ÷ CPM) × 1,000",
          };
        }
        if (!Number.isFinite(cpm) || !Number.isFinite(imp)) return null;
        if (cpm < 0 || imp <= 0) return { error: "CPM cannot be negative and impressions must be greater than zero." };
        const result = (cpm * imp) / 1000;
        return {
          rows: [[money(result, sym), "Total cost"], [money(cpm, sym), "CPM"], [fmt(imp, 0), "Impressions"]],
          formula: "Cost = (CPM × impressions) ÷ 1,000",
        };
      }}
    />
  );
}

/* ───────────────────────── canvas makers ───────────────────────── */

function ColorField({ id, label, value, onChange }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", height: 42, padding: 2, cursor: "pointer" }} />
    </div>
  );
}
function RangeField({ id, label, value, onChange, min, max, step = 1, suffix = "" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}: {value}{suffix}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(e.target.value)} style={{ width: "100%" }} />
    </div>
  );
}
function useUploadedImage() {
  const [img, setImg] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const urlRef = useRef(null);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  const load = (file) => {
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
      setError("That file is not an image. Please choose a JPG or PNG photo.");
      return;
    }
    setError("");
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    const image = new Image();
    image.onload = () => { setImg(image); setName(file.name); };
    image.onerror = () => setError("Could not read that image. Try a different JPG or PNG file.");
    image.src = url;
  };
  const clear = () => { setImg(null); setName(""); setError(""); };
  return { img, name, error, load, clear };
}
function drawCover(ctx, img, w, h) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}
function wrapLines(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}
function downloadCanvas(canvas, filename) {
  if (!canvas) return;
  canvas.toBlob((blob) => { if (blob) downloadBlob(blob, filename); }, "image/png");
}

const CANVAS_SAMPLES = {
  thumbnail: { text: "IT WORKED!", sub: "30 days later…", bg1: "#0b1e3a", bg2: "#7c2d12", textColor: "#ffffff", stroke: "#000000", size: "150", align: "center" },
  post: { text: "Your Business Deserves a Website", sub: "Professional websites for Pakistani businesses", brand: "HamzixTech", bg1: "#0b1e3a", bg2: "#0e9f6e", textColor: "#ffffff", size: "84", align: "center" },
};

/* Shared design canvas: thumbnail (1280×720) and social posts (size select). */
function DesignMaker({ kind }) {
  const isThumb = kind === "thumbnail";
  const sample = CANVAS_SAMPLES[kind];
  const [sizeKey, setSizeKey] = useState("facebook");
  const [text, setText] = useState(sample.text);
  const [sub, setSub] = useState(sample.sub);
  const [brand, setBrand] = useState(sample.brand || "");
  const [bg1, setBg1] = useState(sample.bg1);
  const [bg2, setBg2] = useState(sample.bg2);
  const [gradient, setGradient] = useState(true);
  const [textColor, setTextColor] = useState(sample.textColor);
  const [stroke, setStroke] = useState(sample.stroke || "#000000");
  const [strokeWidth, setStrokeWidth] = useState("10");
  const [fontSize, setFontSize] = useState(sample.size);
  const [align, setAlign] = useState(sample.align);
  const upload = useUploadedImage();
  const canvasRef = useRef(null);
  const fileRef = useRef(null);

  const SIZES = {
    facebook: [1200, 630, "Facebook post (1200×630)"],
    instagram: [1080, 1080, "Instagram post (1080×1080)"],
    x: [1600, 900, "X post (1600×900)"],
  };
  const [W, H] = isThumb ? [1280, 720] : SIZES[sizeKey];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (upload.img) {
      drawCover(ctx, upload.img, W, H);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(0, 0, W, H);
    } else if (gradient) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, bg1);
      g.addColorStop(1, bg2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = bg1;
      ctx.fillRect(0, 0, W, H);
    }
    // accent bar
    ctx.fillStyle = bg2;
    ctx.fillRect(0, H - Math.max(10, H * 0.02), W, Math.max(10, H * 0.02));

    const pad = W * 0.07;
    const maxW = W - pad * 2;
    const x = align === "left" ? pad : align === "right" ? W - pad : W / 2;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";

    const size = Math.max(20, num(fontSize) || 80);
    ctx.font = `900 ${size}px Arial, Helvetica, sans-serif`;
    const headline = (text || "").trim() || (isThumb ? "YOUR TEXT" : "Your headline");
    const lines = wrapLines(ctx, isThumb ? headline.toUpperCase() : headline, maxW);
    const lineH = size * 1.12;
    const subSize = Math.max(18, size * 0.34);
    const brandSize = Math.max(16, size * 0.3);
    const blockH = lines.length * lineH + (sub.trim() ? subSize * 1.7 : 0) + (!isThumb && brand.trim() ? brandSize * 1.8 : 0);
    let y = H / 2 - blockH / 2 + lineH / 2;

    ctx.lineJoin = "round";
    lines.forEach((line) => {
      if (isThumb && num(strokeWidth) > 0) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = num(strokeWidth);
        ctx.strokeText(line, x, y);
      }
      ctx.fillStyle = textColor;
      ctx.fillText(line, x, y);
      y += lineH;
    });
    if (sub.trim()) {
      ctx.font = `600 ${subSize}px Arial, Helvetica, sans-serif`;
      ctx.fillStyle = textColor;
      ctx.globalAlpha = 0.92;
      wrapLines(ctx, sub.trim(), maxW).forEach((line) => { ctx.fillText(line, x, y + subSize * 0.35); y += subSize * 1.25; });
      ctx.globalAlpha = 1;
    }
    if (!isThumb && brand.trim()) {
      ctx.font = `800 ${brandSize}px Arial, Helvetica, sans-serif`;
      ctx.fillStyle = textColor;
      ctx.fillText(brand.trim(), x, H - brandSize * 1.4);
    }
  }, [W, H, text, sub, brand, bg1, bg2, gradient, textColor, stroke, strokeWidth, fontSize, align, upload.img, isThumb]);

  const reset = () => {
    setText(""); setSub(""); setBrand(""); upload.clear();
  };
  const loadSample = () => {
    setText(sample.text); setSub(sample.sub); setBrand(sample.brand || "");
    setBg1(sample.bg1); setBg2(sample.bg2); setTextColor(sample.textColor);
    setStroke(sample.stroke || "#000000"); setFontSize(sample.size); setAlign(sample.align);
    setGradient(true); upload.clear();
  };
  const idp = isThumb ? "thumb" : "post";

  return (
    <div className="widget">
      <div className="row">
        {!isThumb && (
          <SelectField id="post-platform" label="Platform size" value={sizeKey} onChange={setSizeKey}
            choices={Object.entries(SIZES).map(([k, [, , label]]) => [k, label])} />
        )}
        <TextField id={`${idp}-text`} label={isThumb ? "Thumbnail text (2–4 words)" : "Headline"} value={text}
          onChange={setText} placeholder={isThumb ? "e.g. IT WORKED!" : "Your headline"} />
        <TextField id={`${idp}-sub`} label={isThumb ? "Small line (optional)" : "Sub-text (optional)"} value={sub}
          onChange={setSub} placeholder="Optional supporting line" />
        {!isThumb && (
          <TextField id="post-brand" label="Brand name (optional)" value={brand} onChange={setBrand} placeholder="e.g. HamzixTech" />
        )}
      </div>
      <div className="row">
        <ColorField id={`${idp}-bg1`} label="Background colour 1" value={bg1} onChange={setBg1} />
        <ColorField id={`${idp}-bg2`} label="Background colour 2 / accent" value={bg2} onChange={setBg2} />
        <ColorField id={`${idp}-tc`} label="Text colour" value={textColor} onChange={setTextColor} />
        {isThumb && <ColorField id="thumb-stroke" label="Text outline colour" value={stroke} onChange={setStroke} />}
        <SelectField id={`${idp}-align`} label="Text alignment" value={align} onChange={setAlign}
          choices={[["left", "Left"], ["center", "Center"], ["right", "Right"]]} />
        <SelectField id={`${idp}-grad`} label="Background style" value={gradient ? "gradient" : "solid"}
          onChange={(v) => setGradient(v === "gradient")}
          choices={[["gradient", "Gradient"], ["solid", "Solid colour"]]} />
      </div>
      <div className="row">
        <RangeField id={`${idp}-size`} label="Font size" value={fontSize} onChange={setFontSize} min={28} max={220} suffix="px" />
        {isThumb && <RangeField id="thumb-sw" label="Outline thickness" value={strokeWidth} onChange={setStrokeWidth} min={0} max={28} suffix="px" />}
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => fileRef.current && fileRef.current.click()}>
          🖼️ {upload.img ? "Change background photo" : "Upload background photo"}
        </button>
        {upload.img && (
          <button type="button" className="btn secondary small" onClick={upload.clear}>Remove photo</button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Upload background photo"
          onChange={(e) => { upload.load(e.target.files && e.target.files[0]); e.target.value = ""; }} />
        <button type="button" className="btn secondary small" onClick={loadSample}>↺ Sample design</button>
        <button type="button" className="btn secondary small" onClick={reset}>✕ Reset text</button>
        <button type="button" className="btn primary small"
          onClick={() => downloadCanvas(canvasRef.current, isThumb ? "youtube-thumbnail-1280x720.png" : `social-post-${sizeKey}-${W}x${H}.png`)}>
          ⬇ Download PNG ({W}×{H})
        </button>
      </div>
      {upload.error && <div className="error-box" role="alert">{upload.error}</div>}
      {upload.name && <p className="hint">Background photo: {upload.name} (processed locally, never uploaded)</p>}
      <canvas ref={canvasRef} width={W} height={H}
        style={{ width: "100%", height: "auto", borderRadius: 12, display: "block" }}
        role="img" aria-label={`${isThumb ? "YouTube thumbnail" : "Social media post"} preview, ${W} by ${H} pixels`} />
      <p className="hint">
        {isThumb
          ? "Keep text huge and short, avoid the bottom-right corner (YouTube shows duration there), and check readability at small size."
          : "Short headline, two colours maximum, plenty of margin — simple and bold wins on a phone feed."}
      </p>
    </div>
  );
}

function YoutubeThumbnailMaker() { return <DesignMaker kind="thumbnail" />; }
function SocialMediaPostMaker() { return <DesignMaker kind="post" />; }

function ProfilePictureMaker() {
  const [mode, setMode] = useState("photo"); // photo | initials
  const [name, setName] = useState("Hamzix Tech");
  const [bg, setBg] = useState("#0b1e3a");
  const [fg, setFg] = useState("#ffffff");
  const [ring, setRing] = useState("#0e9f6e");
  const [ringWidth, setRingWidth] = useState("28");
  const [zoom, setZoom] = useState("1");
  const [offX, setOffX] = useState("0");
  const [offY, setOffY] = useState("0");
  const upload = useUploadedImage();
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const S = 1024;

  const initials = (name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("") || "?";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, S, S);
    const rw = Math.max(0, num(ringWidth) || 0);
    const r = S / 2 - rw / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    ctx.clip();
    if (mode === "photo" && upload.img) {
      const img = upload.img;
      const scale = Math.max(S / img.naturalWidth, S / img.naturalHeight) * (num(zoom) || 1);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.drawImage(img, (S - dw) / 2 + (num(offX) || 0) * 4, (S - dh) / 2 + (num(offY) || 0) * 4, dw, dh);
    } else {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = fg;
      ctx.font = `800 ${initials.length > 1 ? 400 : 480}px Arial, Helvetica, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials, S / 2, S / 2 + 16);
    }
    ctx.restore();
    if (rw > 0) {
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
      ctx.strokeStyle = ring;
      ctx.lineWidth = rw;
      ctx.stroke();
    }
  }, [mode, upload.img, zoom, offX, offY, bg, fg, ring, ringWidth, initials]);

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="dp-mode" label="Mode" value={mode} onChange={setMode}
          choices={[["photo", "Photo crop"], ["initials", "Initials avatar"]]} />
        {mode === "initials" && (
          <>
            <TextField id="dp-name" label="Your name" value={name} onChange={setName} placeholder="e.g. Hamzix Tech" />
            <ColorField id="dp-bg" label="Background colour" value={bg} onChange={setBg} />
            <ColorField id="dp-fg" label="Letter colour" value={fg} onChange={setFg} />
          </>
        )}
        <ColorField id="dp-ring" label="Ring colour" value={ring} onChange={setRing} />
      </div>
      {mode === "photo" && (
        <div className="row">
          <RangeField id="dp-zoom" label="Zoom" value={zoom} onChange={setZoom} min={1} max={3} step={0.05} suffix="×" />
          <RangeField id="dp-x" label="Move left / right" value={offX} onChange={setOffX} min={-60} max={60} />
          <RangeField id="dp-y" label="Move up / down" value={offY} onChange={setOffY} min={-60} max={60} />
        </div>
      )}
      <div className="row">
        <RangeField id="dp-rw" label="Ring thickness" value={ringWidth} onChange={setRingWidth} min={0} max={80} suffix="px" />
      </div>
      <div className="btn-row">
        {mode === "photo" && (
          <button type="button" className="btn secondary small" onClick={() => fileRef.current && fileRef.current.click()}>
            🖼️ {upload.img ? "Change photo" : "Upload photo"}
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Upload profile photo"
          onChange={(e) => { upload.load(e.target.files && e.target.files[0]); e.target.value = ""; }} />
        <button type="button" className="btn secondary small"
          onClick={() => { setMode("initials"); setName("Hamzix Tech"); setBg("#0b1e3a"); setFg("#ffffff"); setRing("#0e9f6e"); setRingWidth("28"); }}>
          ↺ Sample (initials)
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { upload.clear(); setZoom("1"); setOffX("0"); setOffY("0"); setName(""); }}>
          ✕ Reset
        </button>
        <button type="button" className="btn primary small"
          onClick={() => downloadCanvas(canvasRef.current, "profile-picture-1024.png")}>
          ⬇ Download PNG (1024×1024)
        </button>
      </div>
      {upload.error && <div className="error-box" role="alert">{upload.error}</div>}
      {mode === "photo" && !upload.img && (
        <div className="note-box">Upload a photo to crop it into a circle — or switch to initials mode. Until then, an initials preview is shown. Your photo never leaves your device.</div>
      )}
      <div style={{ display: "flex", justifyContent: "center", padding: "6px 0" }}>
        <canvas ref={canvasRef} width={S} height={S}
          style={{ width: 260, height: 260, maxWidth: "80vw", borderRadius: "50%" }}
          role="img" aria-label="Circular profile picture preview" />
      </div>
      <p className="hint">Exports 1024×1024 PNG with transparent corners — crisp for YouTube, Facebook, WhatsApp and Instagram.</p>
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsMasterD = {
  "solar-panel-calculator": SolarPanelCalculator,
  "ups-battery-backup-calculator": UpsBatteryCalculator,
  "construction-cost-calculator": ConstructionCostCalculator,
  "pta-mobile-tax-calculator": PtaTaxCalculator,
  "vehicle-token-tax-calculator": VehicleTokenTaxCalculator,
  "gas-bill-calculator": GasBillCalculator,
  "installment-calculator": InstallmentCalculator,
  "mdcat-aggregate-calculator": MdcatAggregateCalculator,
  "ecat-aggregate-calculator": EcatAggregateCalculator,
  "prayer-times": PrayerTimes,
  "hijri-calendar-converter": HijriConverter,
  "qibla-direction": QiblaDirection,
  "tasbeeh-counter": TasbeehCounter,
  "youtube-title-generator": YoutubeTitleGenerator,
  "thumbnail-text-generator": ThumbnailTextGenerator,
  "channel-name-generator": ChannelNameGenerator,
  "video-hook-generator": VideoHookGenerator,
  "youtube-thumbnail-maker": YoutubeThumbnailMaker,
  "social-media-post-maker": SocialMediaPostMaker,
  "profile-picture-maker": ProfilePictureMaker,
  "youtube-earnings-calculator": YoutubeEarningsCalculator,
  "engagement-rate-calculator": EngagementRateCalculator,
  "cpm-calculator": CpmCalculator,
};
