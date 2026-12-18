"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets master E (23 tools)
// Business documents, finance planning, image/design makers and
// pickers. Everything is client-side and free: documents print
// via a print window (Save as PDF), images are drawn on canvas,
// expense data lives in localStorage only. No dependencies.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const money = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "—";
const fmt = (n, d = 2) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: d }) : "—";
const todayISO = () => new Date().toISOString().slice(0, 10);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
const downloadText = (text, filename, type = "text/plain;charset=utf-8") =>
  downloadBlob(new Blob([text], { type }), filename);

function CopyButton({ text, label = "Copy" }) {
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

function Stat({ value, label }) {
  return (
    <div className="result-stat">
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}
function ResultGrid({ rows }) {
  return (
    <div className="result-grid" aria-live="polite">
      {rows.map((r, i) => (
        <Stat key={`${r.label}-${i}`} value={r.value} label={r.label} />
      ))}
    </div>
  );
}

function TextField({ id, label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function NumField({ id, label, value, onChange, min, max, step = "any", suffix }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}{suffix ? ` (${suffix})` : ""}</label>
      <input id={id} type="number" inputMode="decimal" value={value} min={min} max={max} step={step}
        onChange={(e) => onChange(e.target.value)} />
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
function ColorField({ id, label, value, onChange }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="row" style={{ alignItems: "center", gap: 8 }}>
        <input id={id} type="color" value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)}
          style={{ width: 52, height: 38, padding: 2, flex: "0 0 auto" }} />
        <input aria-label={`${label} hex`} type="text" value={value}
          onChange={(e) => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) onChange(e.target.value); }}
          style={{ textTransform: "uppercase" }} />
      </div>
    </div>
  );
}

/* Print a self-contained HTML document (browser "Save as PDF" ready). */
function printHTML(title, bodyHTML, extraCSS = "") {
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title>` +
    `<style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0}` +
    `table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:7px 9px;text-align:left;font-size:14px}` +
    `th{background:#f1f5f9}.r{text-align:right}.muted{color:#555;font-size:13px}h1{margin:0 0 4px}` +
    `${extraCSS}</style></head><body>${bodyHTML}` +
    `<script>window.onload=function(){setTimeout(function(){window.print()},150)}<\/script></body></html>`
  );
  w.document.close();
  return true;
}
const downloadHTML = (title, bodyHTML, filename) =>
  downloadText(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title>` +
    `<style>body{font-family:Arial,Helvetica,sans-serif;color:#111;max-width:800px;margin:24px auto;padding:0 16px}` +
    `table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:7px 9px;text-align:left}` +
    `th{background:#f1f5f9}.r{text-align:right}.muted{color:#555}</style></head><body>${bodyHTML}</body></html>`,
    filename, "text/html;charset=utf-8"
  );

/* White document preview card (looks like paper in both themes). */
function DocPreview({ children }) {
  return (
    <div style={{
      background: "#ffffff", color: "#111827", borderRadius: 10, padding: "22px 20px",
      border: "1px solid rgba(127,127,127,.35)", overflowX: "auto", lineHeight: 1.5,
    }}>{children}</div>
  );
}
const docTable = { width: "100%", borderCollapse: "collapse", fontSize: 14 };
const docCell = { border: "1px solid #d1d5db", padding: "7px 9px", textAlign: "left" };
const docHead = { ...docCell, background: "#f1f5f9" };
const docRight = { ...docCell, textAlign: "right" };

function DocButtons({ title, bodyHTML, filename, onReset, extraCSS }) {
  const [blocked, setBlocked] = useState(false);
  return (
    <div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => setBlocked(!printHTML(title, bodyHTML, extraCSS))}>
          🖨️ Print / Save as PDF
        </button>
        <button type="button" className="btn secondary" onClick={() => downloadHTML(title, bodyHTML, filename)}>
          ⬇ Download HTML
        </button>
        {onReset && <button type="button" className="btn secondary" onClick={onReset}>↺ Reset</button>}
      </div>
      {blocked && (
        <div className="error-box" role="alert">
          Your browser blocked the print window. Allow pop-ups for this site, or use Download HTML and print that file.
        </div>
      )}
      <p className="hint">In the print dialog choose “Save as PDF” to get a PDF file. Nothing is uploaded.</p>
    </div>
  );
}

/* Editable rows of {label, amount} used by several finance tools. */
function AmountRows({ rows, setRows, labelText, amountText, addText }) {
  const update = (i, key, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  return (
    <div>
      {rows.map((r, i) => (
        <div className="row" key={i} style={{ alignItems: "flex-end", gap: 8 }}>
          <TextField id={`ar-l-${labelText}-${i}`} label={i === 0 ? labelText : ""} value={r.label}
            onChange={(v) => update(i, "label", v)} placeholder={labelText} />
          <NumField id={`ar-a-${labelText}-${i}`} label={i === 0 ? amountText : ""} value={r.amount}
            onChange={(v) => update(i, "amount", v)} min="0" />
          <button type="button" className="btn secondary small" aria-label={`Remove row ${i + 1}`}
            onClick={() => setRows(rows.filter((_, j) => j !== i))} disabled={rows.length <= 1}>✕</button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => setRows([...rows, { label: "", amount: "" }])}>＋ {addText}</button>
      </div>
    </div>
  );
}
const sumRows = (rows) => rows.reduce((s, r) => s + (num(r.amount) || 0), 0);

/* ───────────────────── 1. Quotation Generator ───────────────────── */

const QUOTE_SAMPLE = {
  biz: "HamzixTech", contact: "Taunsa, Pakistan · +92 317 6815009", client: "Ali Traders",
  number: "QT-2027-001", valid: "", currency: "Rs",
  items: [
    { desc: "Business website (5 pages)", qty: "1", rate: "45000" },
    { desc: "Logo + brand colours", qty: "1", rate: "8000" },
    { desc: "Monthly maintenance", qty: "3", rate: "5000" },
  ],
  discount: "10", tax: "0", notes: "50% advance to start. Delivery in 10 working days after advance.",
};
function QuotationGenerator() {
  const [f, setF] = useState(QUOTE_SAMPLE);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const setItem = (i, k, v) => setF({ ...f, items: f.items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) });
  const lines = f.items.map((it) => ({ ...it, total: (num(it.qty) || 0) * (num(it.rate) || 0) }));
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const disc = subtotal * clamp(num(f.discount) || 0, 0, 100) / 100;
  const taxAmt = (subtotal - disc) * clamp(num(f.tax) || 0, 0, 100) / 100;
  const grand = subtotal - disc + taxAmt;
  const cur = f.currency || "";
  const bodyHTML =
    `<h1>${esc(f.biz || "Your Business")}</h1><p class="muted">${esc(f.contact)}</p>` +
    `<h2>QUOTATION ${esc(f.number)}</h2><p>Date: ${todayISO()}${f.valid ? ` · Valid until: ${esc(f.valid)}` : ""}<br>Prepared for: <b>${esc(f.client)}</b></p>` +
    `<table><tr><th>#</th><th>Description</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr>` +
    lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.desc)}</td><td class="r">${esc(l.qty)}</td><td class="r">${money(num(l.rate) || 0)}</td><td class="r">${money(l.total)}</td></tr>`).join("") +
    `<tr><td colspan="4" class="r">Subtotal</td><td class="r">${money(subtotal)}</td></tr>` +
    (disc > 0 ? `<tr><td colspan="4" class="r">Discount (${esc(f.discount)}%)</td><td class="r">−${money(disc)}</td></tr>` : "") +
    (taxAmt > 0 ? `<tr><td colspan="4" class="r">Tax (${esc(f.tax)}%)</td><td class="r">${money(taxAmt)}</td></tr>` : "") +
    `<tr><td colspan="4" class="r"><b>Grand Total</b></td><td class="r"><b>${esc(cur)} ${money(grand)}</b></td></tr></table>` +
    (f.notes ? `<p class="muted">${esc(f.notes)}</p>` : "") +
    `<p style="margin-top:48px">Signature: ______________________</p>`;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="q-biz" label="Your business name" value={f.biz} onChange={set("biz")} placeholder="e.g. HamzixTech" />
        <TextField id="q-contact" label="Contact (address / phone / email)" value={f.contact} onChange={set("contact")} />
      </div>
      <div className="row">
        <TextField id="q-client" label="Client name" value={f.client} onChange={set("client")} />
        <TextField id="q-number" label="Quotation number" value={f.number} onChange={set("number")} />
        <TextField id="q-valid" label="Valid until" type="date" value={f.valid} onChange={set("valid")} />
        <TextField id="q-cur" label="Currency symbol" value={f.currency} onChange={set("currency")} placeholder="Rs / $ / €" />
      </div>
      <p className="field-label">Items / services</p>
      {f.items.map((it, i) => (
        <div className="row" key={i} style={{ alignItems: "flex-end", gap: 8 }}>
          <TextField id={`q-d-${i}`} label={i === 0 ? "Description" : ""} value={it.desc} onChange={(v) => setItem(i, "desc", v)} />
          <NumField id={`q-q-${i}`} label={i === 0 ? "Qty" : ""} value={it.qty} onChange={(v) => setItem(i, "qty", v)} min="0" />
          <NumField id={`q-r-${i}`} label={i === 0 ? "Rate" : ""} value={it.rate} onChange={(v) => setItem(i, "rate", v)} min="0" />
          <button type="button" className="btn secondary small" aria-label={`Remove item ${i + 1}`}
            onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== i) })} disabled={f.items.length <= 1}>✕</button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => setF({ ...f, items: [...f.items, { desc: "", qty: "1", rate: "" }] })}>＋ Add item</button>
        <button type="button" className="btn secondary small" onClick={() => setF(QUOTE_SAMPLE)}>Load sample</button>
      </div>
      <div className="row">
        <NumField id="q-disc" label="Discount" suffix="%" value={f.discount} onChange={set("discount")} min="0" max="100" />
        <NumField id="q-tax" label="Tax" suffix="%" value={f.tax} onChange={set("tax")} min="0" max="100" />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="q-notes">Notes / terms</label>
        <textarea id="q-notes" rows={2} value={f.notes} onChange={(e) => set("notes")(e.target.value)} />
      </div>
      <ResultGrid rows={[
        { value: `${cur} ${money(subtotal)}`, label: "Subtotal" },
        { value: `−${money(disc)}`, label: "Discount" },
        { value: money(taxAmt), label: "Tax" },
        { value: `${cur} ${money(grand)}`, label: "Grand total" },
      ]} />
      <DocPreview>
        <p className="widget-h3" style={{ margin: "0 0 2px" }}>{f.biz || "Your Business"}</p>
        <div style={{ color: "#555", fontSize: 13 }}>{f.contact}</div>
        <p className="widget-h4" style={{ margin: "14px 0 6px" }}>QUOTATION {f.number}</p>
        <div style={{ fontSize: 14 }}>Date: {todayISO()}{f.valid ? ` · Valid until: ${f.valid}` : ""}<br />Prepared for: <b>{f.client || "—"}</b></div>
        <table style={{ ...docTable, marginTop: 10 }}>
          <thead><tr><th style={docHead}>#</th><th style={docHead}>Description</th><th style={{ ...docHead, textAlign: "right" }}>Qty</th><th style={{ ...docHead, textAlign: "right" }}>Rate</th><th style={{ ...docHead, textAlign: "right" }}>Amount</th></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}><td style={docCell}>{i + 1}</td><td style={docCell}>{l.desc || "—"}</td>
                <td style={docRight}>{l.qty}</td><td style={docRight}>{money(num(l.rate) || 0)}</td><td style={docRight}>{money(l.total)}</td></tr>
            ))}
            <tr><td style={docRight} colSpan={4}>Subtotal</td><td style={docRight}>{money(subtotal)}</td></tr>
            {disc > 0 && <tr><td style={docRight} colSpan={4}>Discount ({f.discount}%)</td><td style={docRight}>−{money(disc)}</td></tr>}
            {taxAmt > 0 && <tr><td style={docRight} colSpan={4}>Tax ({f.tax}%)</td><td style={docRight}>{money(taxAmt)}</td></tr>}
            <tr><td style={{ ...docRight, fontWeight: 700 }} colSpan={4}>Grand Total</td><td style={{ ...docRight, fontWeight: 700 }}>{cur} {money(grand)}</td></tr>
          </tbody>
        </table>
        {f.notes && <p style={{ color: "#555", fontSize: 13 }}>{f.notes}</p>}
      </DocPreview>
      <DocButtons title={`Quotation ${f.number}`} bodyHTML={bodyHTML} filename="quotation.html"
        onReset={() => setF({ ...QUOTE_SAMPLE, biz: "", contact: "", client: "", items: [{ desc: "", qty: "1", rate: "" }], notes: "" })} />
    </div>
  );
}

/* ───────────────────── 2. Receipt Generator ───────────────────── */

function ReceiptGenerator() {
  const sample = {
    biz: "HamzixTech", payer: "Ahmed Raza", number: "RC-1001", date: todayISO(),
    method: "Cash", currency: "Rs", received: "30000",
    items: [{ label: "Website design — advance payment", amount: "22500" }, { label: "Domain + hosting (1 year)", amount: "7500" }],
  };
  const [f, setF] = useState(sample);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const total = sumRows(f.items);
  const received = num(f.received) || 0;
  const balance = total - received;
  const bodyHTML =
    `<h1>${esc(f.biz || "Your Business")}</h1><h2>PAYMENT RECEIPT ${esc(f.number)}</h2>` +
    `<p>Date: ${esc(f.date)}<br>Received from: <b>${esc(f.payer)}</b><br>Payment method: ${esc(f.method)}</p>` +
    `<table><tr><th>Description</th><th class="r">Amount</th></tr>` +
    f.items.map((it) => `<tr><td>${esc(it.label)}</td><td class="r">${money(num(it.amount) || 0)}</td></tr>`).join("") +
    `<tr><td class="r"><b>Total</b></td><td class="r"><b>${esc(f.currency)} ${money(total)}</b></td></tr>` +
    `<tr><td class="r">Amount received</td><td class="r">${money(received)}</td></tr>` +
    `<tr><td class="r">Balance due</td><td class="r">${money(balance)}</td></tr></table>` +
    `<p style="margin-top:48px">Received by: ______________________&nbsp;&nbsp;&nbsp;Signature: ______________________</p>`;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="rc-biz" label="Business / receiver name" value={f.biz} onChange={set("biz")} />
        <TextField id="rc-payer" label="Received from (payer)" value={f.payer} onChange={set("payer")} />
      </div>
      <div className="row">
        <TextField id="rc-number" label="Receipt number" value={f.number} onChange={set("number")} />
        <TextField id="rc-date" label="Date" type="date" value={f.date} onChange={set("date")} />
        <SelectField id="rc-method" label="Payment method" value={f.method} onChange={set("method")}
          choices={[["Cash", "Cash"], ["Bank transfer", "Bank transfer"], ["Card", "Card"], ["Mobile wallet (JazzCash/Easypaisa)", "Mobile wallet"], ["Cheque", "Cheque"]]} />
        <TextField id="rc-cur" label="Currency symbol" value={f.currency} onChange={set("currency")} />
      </div>
      <AmountRows rows={f.items} setRows={(items) => setF({ ...f, items })}
        labelText="Description" amountText="Amount" addText="Add item" />
      <div className="row">
        <NumField id="rc-received" label="Amount received" value={f.received} onChange={set("received")} min="0" />
      </div>
      <ResultGrid rows={[
        { value: `${f.currency} ${money(total)}`, label: "Total" },
        { value: money(received), label: "Received" },
        { value: money(balance), label: balance > 0 ? "Balance due" : "Balance (settled)" },
      ]} />
      {received > total && total > 0 && (
        <div className="note-box">Amount received is more than the total — the balance will show as negative (change/advance).</div>
      )}
      <DocPreview>
        <p className="widget-h3" style={{ margin: "0 0 2px" }}>{f.biz || "Your Business"}</p>
        <p className="widget-h4" style={{ margin: "10px 0 6px" }}>PAYMENT RECEIPT {f.number}</p>
        <div style={{ fontSize: 14 }}>Date: {f.date}<br />Received from: <b>{f.payer || "—"}</b><br />Payment method: {f.method}</div>
        <table style={{ ...docTable, marginTop: 10 }}>
          <thead><tr><th style={docHead}>Description</th><th style={{ ...docHead, textAlign: "right" }}>Amount</th></tr></thead>
          <tbody>
            {f.items.map((it, i) => (
              <tr key={i}><td style={docCell}>{it.label || "—"}</td><td style={docRight}>{money(num(it.amount) || 0)}</td></tr>
            ))}
            <tr><td style={{ ...docRight, fontWeight: 700 }}>Total</td><td style={{ ...docRight, fontWeight: 700 }}>{f.currency} {money(total)}</td></tr>
            <tr><td style={docRight}>Amount received</td><td style={docRight}>{money(received)}</td></tr>
            <tr><td style={docRight}>Balance due</td><td style={docRight}>{money(balance)}</td></tr>
          </tbody>
        </table>
        <p style={{ marginTop: 36, fontSize: 14 }}>Received by: ______________&nbsp;&nbsp; Signature: ______________</p>
      </DocPreview>
      <DocButtons title={`Receipt ${f.number}`} bodyHTML={bodyHTML} filename="receipt.html"
        onReset={() => setF({ ...sample, biz: "", payer: "", received: "", items: [{ label: "", amount: "" }] })} />
    </div>
  );
}

/* ───────────────────── 3. Payslip Generator ───────────────────── */

function PayslipGenerator() {
  const sample = {
    company: "HamzixTech", employee: "Ali Hassan", designation: "Web Developer", empId: "HT-014",
    period: "December 2026", currency: "Rs",
    earnings: [{ label: "Basic salary", amount: "80000" }, { label: "House rent allowance", amount: "20000" }, { label: "Transport allowance", amount: "8000" }, { label: "Overtime", amount: "6000" }],
    deductions: [{ label: "Income tax", amount: "4500" }, { label: "Salary advance recovery", amount: "10000" }],
  };
  const [f, setF] = useState(sample);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const gross = sumRows(f.earnings);
  const ded = sumRows(f.deductions);
  const net = gross - ded;
  const rowsHTML = (rows) => rows.map((r) => `<tr><td>${esc(r.label)}</td><td class="r">${money(num(r.amount) || 0)}</td></tr>`).join("");
  const bodyHTML =
    `<h1>${esc(f.company || "Company")}</h1><h2>PAYSLIP — ${esc(f.period)}</h2>` +
    `<p>Employee: <b>${esc(f.employee)}</b> · ${esc(f.designation)} · ID: ${esc(f.empId)}</p>` +
    `<h3>Earnings</h3><table>${rowsHTML(f.earnings)}<tr><td class="r"><b>Gross pay</b></td><td class="r"><b>${money(gross)}</b></td></tr></table>` +
    `<h3>Deductions</h3><table>${rowsHTML(f.deductions)}<tr><td class="r"><b>Total deductions</b></td><td class="r"><b>${money(ded)}</b></td></tr></table>` +
    `<h3>Net pay: ${esc(f.currency)} ${money(net)}</h3>` +
    `<p style="margin-top:48px">Employer signature: __________________&nbsp;&nbsp;&nbsp;Employee signature: __________________</p>`;
  const sideTable = (title, rows, totalLabel, total) => (
    <div className="grow">
      <p className="widget-h4" style={{ margin: "8px 0 6px" }}>{title}</p>
      <table style={docTable}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}><td style={docCell}>{r.label || "—"}</td><td style={docRight}>{money(num(r.amount) || 0)}</td></tr>
          ))}
          <tr><td style={{ ...docRight, fontWeight: 700 }}>{totalLabel}</td><td style={{ ...docRight, fontWeight: 700 }}>{money(total)}</td></tr>
        </tbody>
      </table>
    </div>
  );
  return (
    <div className="widget">
      <div className="row">
        <TextField id="ps-company" label="Company name" value={f.company} onChange={set("company")} />
        <TextField id="ps-period" label="Pay period" value={f.period} onChange={set("period")} placeholder="e.g. December 2026" />
        <TextField id="ps-cur" label="Currency symbol" value={f.currency} onChange={set("currency")} />
      </div>
      <div className="row">
        <TextField id="ps-employee" label="Employee name" value={f.employee} onChange={set("employee")} />
        <TextField id="ps-desig" label="Designation" value={f.designation} onChange={set("designation")} />
        <TextField id="ps-id" label="Employee ID" value={f.empId} onChange={set("empId")} />
      </div>
      <p className="field-label">Earnings</p>
      <AmountRows rows={f.earnings} setRows={(earnings) => setF({ ...f, earnings })}
        labelText="Earning" amountText="Amount" addText="Add earning" />
      <p className="field-label">Deductions</p>
      <AmountRows rows={f.deductions} setRows={(deductions) => setF({ ...f, deductions })}
        labelText="Deduction" amountText="Amount" addText="Add deduction" />
      <ResultGrid rows={[
        { value: `${f.currency} ${money(gross)}`, label: "Gross pay" },
        { value: money(ded), label: "Total deductions" },
        { value: `${f.currency} ${money(net)}`, label: "Net pay" },
      ]} />
      {net < 0 && <div className="error-box" role="alert">Deductions are more than earnings — net pay is negative. Please check the amounts.</div>}
      <DocPreview>
        <p className="widget-h3" style={{ margin: "0 0 2px" }}>{f.company || "Company"}</p>
        <p className="widget-h4" style={{ margin: "8px 0 6px" }}>PAYSLIP — {f.period}</p>
        <div style={{ fontSize: 14 }}>Employee: <b>{f.employee || "—"}</b> · {f.designation} · ID: {f.empId}</div>
        <div className="row" style={{ gap: 16, alignItems: "flex-start" }}>
          {sideTable("Earnings", f.earnings, "Gross pay", gross)}
          {sideTable("Deductions", f.deductions, "Total deductions", ded)}
        </div>
        <p className="widget-h4" style={{ margin: "14px 0 0" }}>Net pay: {f.currency} {money(net)}</p>
        <p style={{ marginTop: 32, fontSize: 14 }}>Employer signature: ____________&nbsp;&nbsp; Employee signature: ____________</p>
      </DocPreview>
      <DocButtons title={`Payslip ${f.period}`} bodyHTML={bodyHTML} filename="payslip.html"
        onReset={() => setF({ ...sample, company: "", employee: "", earnings: [{ label: "Basic salary", amount: "" }], deductions: [{ label: "", amount: "" }] })} />
    </div>
  );
}

/* ───────────────────── 4. Budget Planner ───────────────────── */

const BUDGET_SAMPLE = [
  { label: "Rent / home", amount: "35000", kind: "need" },
  { label: "Groceries & food", amount: "30000", kind: "need" },
  { label: "Utilities & bills", amount: "12000", kind: "need" },
  { label: "Transport", amount: "10000", kind: "need" },
  { label: "Eating out & fun", amount: "12000", kind: "want" },
  { label: "Shopping", amount: "8000", kind: "want" },
  { label: "Savings & investment", amount: "25000", kind: "saving" },
  { label: "Debt repayment", amount: "8000", kind: "saving" },
];
function BudgetPlanner() {
  const [income, setIncome] = useState("150000");
  const [rows, setRows] = useState(BUDGET_SAMPLE);
  const inc = num(income) || 0;
  const planned = sumRows(rows);
  const left = inc - planned;
  const byKind = (k) => rows.filter((r) => r.kind === k).reduce((s, r) => s + (num(r.amount) || 0), 0);
  const kinds = [
    { key: "need", label: "Needs", target: 50, color: "#2563eb" },
    { key: "want", label: "Wants", target: 30, color: "#d97706" },
    { key: "saving", label: "Savings & debt", target: 20, color: "#059669" },
  ];
  const update = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const summary = inc > 0
    ? `Income ${money(inc)} · Planned ${money(planned)} · Left ${money(left)}\n` +
      kinds.map((k) => `${k.label}: ${money(byKind(k.key))} (${fmt(byKind(k.key) / inc * 100, 1)}%, target ${k.target}%)`).join("\n")
    : "";
  return (
    <div className="widget">
      <div className="row">
        <NumField id="bp-income" label="Monthly take-home income" value={income} onChange={setIncome} min="0" />
      </div>
      {inc <= 0 && <div className="note-box">Enter your monthly income to see percentages and the 50/30/20 comparison.</div>}
      {rows.map((r, i) => (
        <div className="row" key={i} style={{ alignItems: "flex-end", gap: 8 }}>
          <TextField id={`bp-l-${i}`} label={i === 0 ? "Category" : ""} value={r.label} onChange={(v) => update(i, "label", v)} />
          <NumField id={`bp-a-${i}`} label={i === 0 ? "Amount / month" : ""} value={r.amount} onChange={(v) => update(i, "amount", v)} min="0" />
          <SelectField id={`bp-k-${i}`} label={i === 0 ? "Type" : ""} value={r.kind} onChange={(v) => update(i, "kind", v)}
            choices={[["need", "Need"], ["want", "Want"], ["saving", "Savings/debt"]]} />
          <button type="button" className="btn secondary small" aria-label={`Remove ${r.label || "category"}`}
            onClick={() => setRows(rows.filter((_, j) => j !== i))} disabled={rows.length <= 1}>✕</button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => setRows([...rows, { label: "", amount: "", kind: "need" }])}>＋ Add category</button>
        <button type="button" className="btn secondary small" onClick={() => { setIncome("150000"); setRows(BUDGET_SAMPLE); }}>Load sample</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setIncome(""); setRows([{ label: "", amount: "", kind: "need" }]); }}>↺ Reset</button>
        <CopyButton text={summary} label="Copy summary" />
      </div>
      <ResultGrid rows={[
        { value: money(inc), label: "Income" },
        { value: money(planned), label: "Planned" },
        { value: money(left), label: left >= 0 ? "Left unallocated" : "Over budget by" },
        { value: inc > 0 ? `${fmt(planned / inc * 100, 1)}%` : "—", label: "Income planned" },
      ]} />
      {left < 0 && <div className="error-box" role="alert">Your plan spends {money(-left)} more than your income. Trim wants first, then renegotiate needs.</div>}
      {inc > 0 && (
        <div>
          <p className="field-label">50/30/20 comparison</p>
          {kinds.map((k) => {
            const pct = byKind(k.key) / inc * 100;
            return (
              <div key={k.key} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span>{k.label}: <b>{money(byKind(k.key))}</b></span>
                  <span>{fmt(pct, 1)}% (target {k.target}%)</span>
                </div>
                <div style={{ height: 14, borderRadius: 7, background: "rgba(127,127,127,.25)", position: "relative", overflow: "hidden" }}>
                  <div style={{ width: `${clamp(pct, 0, 100)}%`, height: "100%", background: k.color, borderRadius: 7 }} />
                  <div title={`Target ${k.target}%`} style={{ position: "absolute", left: `${k.target}%`, top: 0, bottom: 0, width: 2, background: "currentColor", opacity: 0.7 }} />
                </div>
              </div>
            );
          })}
          <p className="hint">The vertical mark on each bar is the 50/30/20 target. It is a guideline — high rent can push needs above 50%.</p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────── 5. Expense Tracker ───────────────────── */

const EXPENSE_CATS = ["Food", "Transport", "Bills", "Shopping", "Health", "Education", "Entertainment", "Rent", "Other"];
const EXPENSE_KEY = "hamzixtech-expense-tracker-v1";
function ExpenseTracker() {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(EXPENSE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed.filter((x) => x && Number.isFinite(x.amount)));
      }
    } catch { /* storage unavailable */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(EXPENSE_KEY, JSON.stringify(items)); } catch { /* storage full/blocked */ }
  }, [items, loaded]);

  const add = () => {
    const amt = num(amount);
    if (!name.trim()) return setError("Please enter what the expense was for.");
    if (!Number.isFinite(amt) || amt <= 0) return setError("Please enter an amount greater than 0.");
    if (!date) return setError("Please choose a date.");
    setError("");
    setItems([{ id: Date.now(), name: name.trim(), amount: amt, category, date }, ...items]);
    setName(""); setAmount("");
  };
  const total = items.reduce((s, x) => s + x.amount, 0);
  const monthPrefix = todayISO().slice(0, 7);
  const monthTotal = items.filter((x) => String(x.date).startsWith(monthPrefix)).reduce((s, x) => s + x.amount, 0);
  const catTotals = EXPENSE_CATS
    .map((c) => ({ c, total: items.filter((x) => x.category === c).reduce((s, x) => s + x.amount, 0) }))
    .filter((x) => x.total > 0)
    .sort((a, b) => b.total - a.total);
  const maxCat = catTotals.length ? catTotals[0].total : 0;
  const exportCSV = () => {
    const csv = "Date,Name,Category,Amount\n" +
      items.map((x) => [x.date, `"${String(x.name).replace(/"/g, '""')}"`, x.category, x.amount].join(",")).join("\n");
    downloadText(csv, "expenses.csv", "text/csv;charset=utf-8");
  };
  return (
    <div className="widget">
      <div className="note-box">🔒 Your expenses are saved only in this browser (localStorage) on this device — never uploaded. Export a CSV backup regularly.</div>
      <div className="row">
        <TextField id="et-name" label="Expense name" value={name} onChange={setName} placeholder="e.g. Groceries, petrol, chai" />
        <NumField id="et-amount" label="Amount" value={amount} onChange={setAmount} min="0" />
        <SelectField id="et-cat" label="Category" value={category} onChange={setCategory}
          choices={EXPENSE_CATS.map((c) => [c, c])} />
        <TextField id="et-date" label="Date" type="date" value={date} onChange={setDate} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={add}>＋ Add expense</button>
        <button type="button" className="btn secondary small" onClick={() => {
          setItems([
            { id: 3, name: "Groceries", amount: 6500, category: "Food", date: todayISO() },
            { id: 2, name: "Petrol", amount: 3000, category: "Transport", date: todayISO() },
            { id: 1, name: "Electricity bill", amount: 8200, category: "Bills", date: todayISO() },
          ]);
        }}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={exportCSV} disabled={!items.length}>⬇ Export CSV</button>
        <button type="button" className="btn secondary small" disabled={!items.length}
          onClick={() => { if (window.confirm("Delete ALL saved expenses from this browser?")) setItems([]); }}>🗑 Clear all</button>
      </div>
      <ResultGrid rows={[
        { value: money(monthTotal), label: "This month" },
        { value: money(total), label: "All-time total" },
        { value: String(items.length), label: "Entries" },
        { value: catTotals.length ? catTotals[0].c : "—", label: "Top category" },
      ]} />
      {catTotals.length > 0 && (
        <div>
          <p className="field-label">Spending by category</p>
          {catTotals.map(({ c, total: ct }) => (
            <div key={c} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span>{c}</span><span><b>{money(ct)}</b> ({total > 0 ? fmt(ct / total * 100, 1) : 0}%)</span>
              </div>
              <div style={{ height: 12, borderRadius: 6, background: "rgba(127,127,127,.25)", overflow: "hidden" }}>
                <div style={{ width: `${maxCat ? ct / maxCat * 100 : 0}%`, height: "100%", background: "#0f766e", borderRadius: 6 }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {items.length === 0 ? (
        <p className="hint">No expenses yet. Add your first one above — it will still be here when you come back in this browser.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Name</th><th>Category</th><th>Amount</th><th></th></tr></thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id}>
                  <td>{x.date}</td><td>{x.name}</td><td>{x.category}</td><td>{money(x.amount)}</td>
                  <td><button type="button" className="btn secondary small" aria-label={`Delete ${x.name}`}
                    onClick={() => setItems(items.filter((y) => y.id !== x.id))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ───────────────────── 6. Net Worth Calculator ───────────────────── */

function NetWorthCalculator() {
  const sampleA = [
    { label: "Cash & bank accounts", amount: "450000" },
    { label: "Savings / investments", amount: "600000" },
    { label: "Property (market value)", amount: "8500000" },
    { label: "Vehicle", amount: "2800000" },
  ];
  const sampleL = [
    { label: "Home loan", amount: "3200000" },
    { label: "Car loan", amount: "900000" },
    { label: "Credit card balance", amount: "85000" },
  ];
  const [assets, setAssets] = useState(sampleA);
  const [liabs, setLiabs] = useState(sampleL);
  const totalA = sumRows(assets);
  const totalL = sumRows(liabs);
  const net = totalA - totalL;
  const ratio = totalA > 0 ? totalL / totalA * 100 : NaN;
  const summary = `Assets ${money(totalA)} · Liabilities ${money(totalL)} · Net worth ${money(net)}`;
  return (
    <div className="widget">
      <p className="field-label">What you own (assets)</p>
      <AmountRows rows={assets} setRows={setAssets} labelText="Asset" amountText="Value" addText="Add asset" />
      <p className="field-label">What you owe (liabilities)</p>
      <AmountRows rows={liabs} setRows={setLiabs} labelText="Liability" amountText="Amount owed" addText="Add liability" />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => { setAssets(sampleA); setLiabs(sampleL); }}>Load sample</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setAssets([{ label: "", amount: "" }]); setLiabs([{ label: "", amount: "" }]); }}>↺ Reset</button>
        <CopyButton text={summary} label="Copy summary" />
      </div>
      <ResultGrid rows={[
        { value: money(totalA), label: "Total assets" },
        { value: money(totalL), label: "Total liabilities" },
        { value: money(net), label: "Net worth" },
        { value: Number.isFinite(ratio) ? `${fmt(ratio, 1)}%` : "—", label: "Debt-to-asset ratio" },
      ]} />
      {net < 0
        ? <div className="note-box">Net worth is negative right now — debts exceed assets. Track it every few months; paying down expensive debt moves it fastest.</div>
        : <div className="success-box">Positive net worth. Recheck every 3–6 months and watch the trend, not daily noise.</div>}
      <p className="hint">Use realistic resale values for property and vehicles, and include the loans against them as liabilities.</p>
    </div>
  );
}

/* ───────────────────── 7. Credit Card Payoff Calculator ───────────────────── */

function simulatePayoff(balance, apr, payment) {
  let bal = balance, months = 0, interest = 0;
  const monthlyRate = apr / 100 / 12;
  while (bal > 0.005 && months < 1200) {
    const i = bal * monthlyRate;
    if (payment <= i) return null; // never pays off
    interest += i;
    bal = bal + i - Math.min(payment, bal + i);
    months++;
  }
  return months >= 1200 ? null : { months, interest };
}
function simulateMinimum(balance, apr, minPct) {
  let bal = balance, months = 0, interest = 0;
  const monthlyRate = apr / 100 / 12;
  while (bal > 0.005 && months < 1200) {
    const i = bal * monthlyRate;
    const pay = Math.max(bal * minPct / 100, 25);
    if (pay <= i && bal > 25) return null;
    interest += i;
    bal = bal + i - Math.min(pay, bal + i);
    months++;
  }
  return months >= 1200 ? null : { months, interest };
}
function CreditCardPayoffCalculator() {
  const [balance, setBalance] = useState("250000");
  const [apr, setApr] = useState("36");
  const [payment, setPayment] = useState("15000");
  const [minPct, setMinPct] = useState("5");
  const bal = num(balance), rate = num(apr), pay = num(payment), mp = num(minPct);
  const valid = bal > 0 && rate >= 0 && pay > 0;
  const result = valid ? simulatePayoff(bal, rate, pay) : null;
  const minResult = valid && mp > 0 ? simulateMinimum(bal, rate, mp) : null;
  const monthlyInterest = valid ? bal * rate / 100 / 12 : NaN;
  const payoffDate = result
    ? new Date(new Date().setMonth(new Date().getMonth() + result.months))
        .toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : "—";
  const yearsMonths = (m) => `${Math.floor(m / 12)}y ${m % 12}m (${m} months)`;
  return (
    <div className="widget">
      <div className="row">
        <NumField id="cc-balance" label="Card balance" value={balance} onChange={setBalance} min="0" />
        <NumField id="cc-apr" label="APR" suffix="% / year" value={apr} onChange={setApr} min="0" />
        <NumField id="cc-payment" label="Monthly payment" value={payment} onChange={setPayment} min="0" />
        <NumField id="cc-minpct" label="Minimum payment" suffix="% of balance" value={minPct} onChange={setMinPct} min="0" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => { setBalance("250000"); setApr("36"); setPayment("15000"); setMinPct("5"); }}>Load sample</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setBalance(""); setApr(""); setPayment(""); setMinPct("5"); }}>↺ Reset</button>
      </div>
      {!valid && <div className="note-box">Enter a balance, APR and monthly payment to see your payoff timeline.</div>}
      {valid && !result && (
        <div className="error-box" role="alert">
          Your payment ({money(pay)}) does not cover the monthly interest ({money(monthlyInterest)}),
          so the balance would never fall. Increase the payment above {money(monthlyInterest)}.
        </div>
      )}
      {valid && result && (
        <div>
          <ResultGrid rows={[
            { value: yearsMonths(result.months), label: "Time to debt-free" },
            { value: payoffDate, label: "Payoff date" },
            { value: money(result.interest), label: "Total interest" },
            { value: money(bal + result.interest), label: "Total you will pay" },
          ]} />
          {minResult ? (
            <div className="note-box">
              Paying only the minimum ({mp}% of balance) would take {yearsMonths(minResult.months)} and cost{" "}
              {money(minResult.interest)} in interest — your plan saves{" "}
              <b>{money(Math.max(0, minResult.interest - result.interest))}</b> and finishes{" "}
              {Math.max(0, minResult.months - result.months)} months sooner.
            </div>
          ) : (
            <div className="note-box">At this APR, minimum-only payments would not clear the balance in a reasonable time — a fixed higher payment is essential.</div>
          )}
          <p className="hint">Assumes no new spending, fees or rate changes while you pay the card down. Try adding a little extra each month and watch the interest fall.</p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────── 8. Price Tag Generator ───────────────────── */

function PriceTagGenerator() {
  const [f, setF] = useState({ product: "Wireless Earbuds", shop: "HamzixTech Store", oldPrice: "6500", salePrice: "4499", currency: "Rs", color: "#dc2626", count: "12", badge: "SALE" });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const oldP = num(f.oldPrice), saleP = num(f.salePrice);
  const discount = oldP > 0 && saleP >= 0 && saleP < oldP ? Math.round((oldP - saleP) / oldP * 100) : 0;
  const count = clamp(Math.round(num(f.count) || 1), 1, 48);
  const tagHTML =
    `<div style="border:2px dashed #999;border-radius:10px;padding:12px;text-align:center;break-inside:avoid">` +
    (discount > 0 ? `<div style="display:inline-block;background:${esc(f.color)};color:#fff;font-weight:bold;border-radius:999px;padding:2px 12px">${esc(f.badge)} −${discount}%</div>` : "") +
    `<div style="font-size:18px;font-weight:bold;margin:6px 0">${esc(f.product)}</div>` +
    (oldP > saleP ? `<div style="color:#888;text-decoration:line-through">${esc(f.currency)} ${money(oldP)}</div>` : "") +
    `<div style="font-size:26px;font-weight:bold;color:${esc(f.color)}">${esc(f.currency)} ${money(saleP || 0)}</div>` +
    `<div style="color:#555;font-size:12px">${esc(f.shop)}</div></div>`;
  const bodyHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${tagHTML.repeat(count)}</div>`;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="pt-product" label="Product name" value={f.product} onChange={set("product")} />
        <TextField id="pt-shop" label="Shop name" value={f.shop} onChange={set("shop")} />
        <TextField id="pt-badge" label="Badge text" value={f.badge} onChange={set("badge")} placeholder="SALE / NEW / CLEARANCE" />
      </div>
      <div className="row">
        <NumField id="pt-old" label="Old price" value={f.oldPrice} onChange={set("oldPrice")} min="0" />
        <NumField id="pt-sale" label="Sale price" value={f.salePrice} onChange={set("salePrice")} min="0" />
        <TextField id="pt-cur" label="Currency symbol" value={f.currency} onChange={set("currency")} />
        <NumField id="pt-count" label="Tags per sheet" value={f.count} onChange={set("count")} min="1" max="48" step="1" />
        <ColorField id="pt-color" label="Tag colour" value={f.color} onChange={set("color")} />
      </div>
      {discount > 0
        ? <div className="success-box">{discount}% discount — customers save {f.currency} {money(oldP - saleP)}.</div>
        : <div className="note-box">Enter an old price higher than the sale price to show a discount badge.</div>}
      <DocPreview>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 }}>
          {Array.from({ length: Math.min(count, 12) }).map((_, i) => (
            <div key={i} style={{ border: "2px dashed #9ca3af", borderRadius: 10, padding: 12, textAlign: "center" }}>
              {discount > 0 && (
                <span style={{ display: "inline-block", background: f.color, color: "#fff", fontWeight: 700, borderRadius: 999, padding: "2px 12px", fontSize: 13 }}>
                  {f.badge} −{discount}%
                </span>
              )}
              <div style={{ fontSize: 17, fontWeight: 700, margin: "6px 0" }}>{f.product || "Product"}</div>
              {oldP > saleP && <div style={{ color: "#6b7280", textDecoration: "line-through" }}>{f.currency} {money(oldP)}</div>}
              <div style={{ fontSize: 25, fontWeight: 800, color: f.color }}>{f.currency} {money(saleP || 0)}</div>
              <div style={{ color: "#555", fontSize: 12 }}>{f.shop}</div>
            </div>
          ))}
        </div>
        {count > 12 && <p style={{ color: "#555", fontSize: 13 }}>Preview shows 12 of {count} tags — all {count} will print.</p>}
      </DocPreview>
      <DocButtons title="Price tags" bodyHTML={bodyHTML} filename="price-tags.html"
        onReset={() => setF({ ...f, product: "", oldPrice: "", salePrice: "" })} />
      <p className="hint">Print on thick card at 100% scale, then cut along the dashed borders.</p>
    </div>
  );
}

/* ───────────────────── 9. Employee ID Card Generator ───────────────────── */

function EmployeeIdCardGenerator() {
  const [f, setF] = useState({
    org: "HamzixTech", name: "Ali Hassan", role: "Web Developer", empId: "HT-014",
    blood: "B+", valid: "Dec 2027", phone: "+92 317 6815009", color: "#0f766e",
  });
  const [photo, setPhoto] = useState("");
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const onPhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result || ""));
    reader.readAsDataURL(file);
  };
  const cardHTML =
    `<div style="width:85.6mm;height:54mm;border:2px solid ${esc(f.color)};border-radius:4mm;overflow:hidden;font-family:Arial,sans-serif">` +
    `<div style="background:${esc(f.color)};color:#fff;text-align:center;padding:3mm;font-weight:bold;font-size:15px">${esc(f.org)}</div>` +
    `<div style="display:flex;gap:4mm;padding:3mm">` +
    (photo
      ? `<img src="${photo}" style="width:22mm;height:26mm;object-fit:cover;border-radius:2mm" alt="">`
      : `<div style="width:22mm;height:26mm;background:#e5e7eb;border-radius:2mm;text-align:center;line-height:26mm;font-size:20px">👤</div>`) +
    `<div style="font-size:12px;line-height:1.55"><b style="font-size:15px">${esc(f.name)}</b><br>${esc(f.role)}<br>ID: ${esc(f.empId)}<br>Blood: ${esc(f.blood)}<br>Valid: ${esc(f.valid)}<br>${esc(f.phone)}</div>` +
    `</div></div>`;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="id-org" label="Organisation name" value={f.org} onChange={set("org")} />
        <TextField id="id-name" label="Employee name" value={f.name} onChange={set("name")} />
        <TextField id="id-role" label="Designation" value={f.role} onChange={set("role")} />
      </div>
      <div className="row">
        <TextField id="id-empid" label="ID number" value={f.empId} onChange={set("empId")} />
        <SelectField id="id-blood" label="Blood group" value={f.blood} onChange={set("blood")}
          choices={["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"].map((b) => [b, b])} />
        <TextField id="id-valid" label="Valid until" value={f.valid} onChange={set("valid")} placeholder="e.g. Dec 2027" />
        <TextField id="id-phone" label="Contact phone" value={f.phone} onChange={set("phone")} />
        <ColorField id="id-color" label="Card colour" value={f.color} onChange={set("color")} />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="id-photo">Employee photo (optional, stays on your device)</label>
        <input id="id-photo" type="file" accept="image/*" onChange={onPhoto} />
      </div>
      <DocPreview>
        <div style={{ width: "min(340px,100%)", margin: "0 auto", border: `2px solid ${f.color}`, borderRadius: 14, overflow: "hidden", background: "#fff" }}>
          <div style={{ background: f.color, color: "#fff", textAlign: "center", padding: "10px 8px", fontWeight: 700, fontSize: 16 }}>
            {f.org || "Organisation"}
          </div>
          <div style={{ display: "flex", gap: 14, padding: 14 }}>
            {photo
              ? <img src={photo} alt="Employee" style={{ width: 84, height: 100, objectFit: "cover", borderRadius: 8 }} />
              : <div style={{ width: 84, height: 100, background: "#e5e7eb", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>👤</div>}
            <div style={{ fontSize: 14, lineHeight: 1.6 }}>
              <b style={{ fontSize: 17 }}>{f.name || "Employee Name"}</b><br />
              {f.role}<br />ID: {f.empId}<br />Blood: {f.blood}<br />Valid: {f.valid}<br />{f.phone}
            </div>
          </div>
        </div>
      </DocPreview>
      <DocButtons title={`ID Card ${f.name}`} bodyHTML={cardHTML} filename="id-card.html"
        onReset={() => { setF({ ...f, name: "", role: "", empId: "" }); setPhoto(""); }} />
      <p className="hint">Prints at standard card size (85.6 × 54 mm). Print on card stock at 100% scale, cut and laminate.</p>
    </div>
  );
}

/* ───────────────────── 10. School Timetable Generator ───────────────────── */

const TT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TT_SAMPLE_TIMES = ["8:00–8:45", "8:45–9:30", "9:30–10:15", "10:15–10:35", "10:35–11:20", "11:20–12:05", "12:05–12:50"];
const TT_SAMPLE = [
  ["English", "Maths", "Science", "Break", "Urdu", "Computer", "Art"],
  ["Maths", "English", "Urdu", "Break", "Science", "Maths", "Sports"],
  ["Science", "Urdu", "English", "Break", "Maths", "Islamiyat", "Library"],
  ["English", "Science", "Maths", "Break", "Urdu", "English", "Computer"],
  ["Urdu", "Maths", "English", "Break", "Science", "Art", "—"],
  ["Maths", "English", "Computer", "Break", "Sports", "—", "—"],
];
function SchoolTimetableGenerator() {
  const [title, setTitle] = useState("Class 8-A — Weekly Timetable");
  const [periods, setPeriods] = useState(7);
  const [times, setTimes] = useState(TT_SAMPLE_TIMES);
  const [grid, setGrid] = useState(TT_SAMPLE);
  const setCell = (d, p, v) => setGrid(grid.map((row, i) => (i === d ? row.map((c, j) => (j === p ? v : c)) : row)));
  const changePeriods = (n) => {
    const count = clamp(n, 1, 10);
    setPeriods(count);
    setTimes(Array.from({ length: count }, (_, i) => times[i] || ""));
    setGrid(grid.map((row) => Array.from({ length: count }, (_, i) => row[i] || "")));
  };
  const bodyHTML =
    `<h1 style="text-align:center">${esc(title)}</h1><table><tr><th>Day</th>` +
    times.map((tm) => `<th>${esc(tm)}</th>`).join("") + `</tr>` +
    TT_DAYS.map((day, d) => `<tr><th>${day}</th>${grid[d].map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("") +
    `</table>`;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="tt-title" label="Timetable title" value={title} onChange={setTitle} />
        <SelectField id="tt-periods" label="Periods per day" value={String(periods)}
          onChange={(v) => changePeriods(parseInt(v, 10))}
          choices={[4, 5, 6, 7, 8, 9, 10].map((n) => [String(n), String(n)])} />
      </div>
      <p className="hint">Type the time for each period, then fill subjects. Leave a cell blank for a free period.</p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Day</th>
              {times.map((tm, p) => (
                <th key={p}>
                  <input aria-label={`Period ${p + 1} time`} value={tm} placeholder={`Period ${p + 1}`}
                    onChange={(e) => setTimes(times.map((x, j) => (j === p ? e.target.value : x)))}
                    style={{ minWidth: 86 }} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TT_DAYS.map((day, d) => (
              <tr key={day}>
                <th>{day}</th>
                {grid[d].map((cell, p) => (
                  <td key={p}>
                    <input aria-label={`${day} period ${p + 1}`} value={cell}
                      onChange={(e) => setCell(d, p, e.target.value)} style={{ minWidth: 86 }} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => { setTitle("Class 8-A — Weekly Timetable"); setPeriods(7); setTimes(TT_SAMPLE_TIMES); setGrid(TT_SAMPLE); }}>Load sample</button>
        <button type="button" className="btn secondary small"
          onClick={() => setGrid(TT_DAYS.map(() => Array(periods).fill("")))}>↺ Clear subjects</button>
      </div>
      <DocPreview>
        <p className="widget-h3" style={{ textAlign: "center", margin: "0 0 10px" }}>{title}</p>
        <div style={{ overflowX: "auto" }}>
          <table style={docTable}>
            <thead><tr><th style={docHead}>Day</th>{times.map((tm, p) => <th key={p} style={docHead}>{tm || `P${p + 1}`}</th>)}</tr></thead>
            <tbody>
              {TT_DAYS.map((day, d) => (
                <tr key={day}>
                  <th style={docHead}>{day}</th>
                  {grid[d].map((c, p) => (
                    <td key={p} style={{ ...docCell, background: /break|lunch/i.test(c) ? "#fef3c7" : undefined, fontWeight: /break|lunch/i.test(c) ? 700 : undefined }}>
                      {c || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocPreview>
      <DocButtons title={title} bodyHTML={bodyHTML} filename="timetable.html" extraCSS="@page{size:A4 landscape;margin:12mm}" />
    </div>
  );
}

/* ───────────────────── 11. Experience Letter Generator ───────────────────── */

function ExperienceLetterGenerator() {
  const [f, setF] = useState({
    company: "HamzixTech", address: "Taunsa, Pakistan · +92 317 6815009 · ah9596685@gmail.com",
    employee: "Ali Hassan", designation: "Web Developer", from: "2024-01-15", to: "2026-12-15",
    duties: "He was responsible for developing and maintaining client websites, and his conduct, punctuality and teamwork were found to be excellent throughout his service.",
    signer: "HR Manager",
  });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const duration = useMemo(() => {
    const a = new Date(f.from), b = new Date(f.to);
    if (isNaN(a) || isNaN(b) || b < a) return "";
    let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (b.getDate() < a.getDate()) months--;
    const y = Math.floor(months / 12), m = months % 12;
    return [y ? `${y} year${y > 1 ? "s" : ""}` : "", m ? `${m} month${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ") || "less than a month";
  }, [f.from, f.to]);
  const niceDate = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  };
  const letter =
    `This is to certify that ${f.employee || "[Employee Name]"} worked with ${f.company || "[Company]"} as ${f.designation || "[Designation]"} ` +
    `from ${niceDate(f.from)} to ${niceDate(f.to)}${duration ? ` (${duration})` : ""}. ${f.duties} ` +
    `We wish ${f.employee ? f.employee.split(" ")[0] : "them"} every success in future endeavours.`;
  const bodyHTML =
    `<div style="text-align:center;border-bottom:2px solid #0f766e;padding-bottom:10px"><h1>${esc(f.company)}</h1>` +
    `<p class="muted">${esc(f.address)}</p></div>` +
    `<p style="text-align:right">Date: ${niceDate(todayISO())}</p>` +
    `<h2 style="text-align:center;text-decoration:underline">EXPERIENCE LETTER</h2>` +
    `<p style="line-height:1.8;font-size:15px">${esc(letter)}</p>` +
    `<p style="margin-top:64px">______________________<br><b>${esc(f.signer)}</b><br>${esc(f.company)}<br><span class="muted">(Signature &amp; company stamp)</span></p>`;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="el-company" label="Company name" value={f.company} onChange={set("company")} />
        <TextField id="el-address" label="Company address / contact" value={f.address} onChange={set("address")} />
      </div>
      <div className="row">
        <TextField id="el-employee" label="Employee name" value={f.employee} onChange={set("employee")} />
        <TextField id="el-desig" label="Designation" value={f.designation} onChange={set("designation")} />
        <TextField id="el-from" label="Joining date" type="date" value={f.from} onChange={set("from")} />
        <TextField id="el-to" label="Last working day" type="date" value={f.to} onChange={set("to")} />
        <TextField id="el-signer" label="Signatory title" value={f.signer} onChange={set("signer")} />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="el-duties">Duties &amp; conduct paragraph</label>
        <textarea id="el-duties" rows={3} value={f.duties} onChange={(e) => set("duties")(e.target.value)} />
      </div>
      {duration
        ? <div className="success-box">Employment duration: {duration}.</div>
        : <div className="error-box" role="alert">Please check the dates — the last working day must be after the joining date.</div>}
      <DocPreview>
        <div style={{ textAlign: "center", borderBottom: "2px solid #0f766e", paddingBottom: 10 }}>
          <p className="widget-h3" style={{ margin: 0 }}>{f.company || "Company"}</p>
          <div style={{ color: "#555", fontSize: 13 }}>{f.address}</div>
        </div>
        <p style={{ textAlign: "right", fontSize: 14 }}>Date: {niceDate(todayISO())}</p>
        <p className="widget-h4" style={{ textAlign: "center", textDecoration: "underline" }}>EXPERIENCE LETTER</p>
        <p style={{ lineHeight: 1.8, fontSize: 15 }}>{letter}</p>
        <p style={{ marginTop: 48, fontSize: 14 }}>______________________<br /><b>{f.signer}</b><br />{f.company}<br />
          <span style={{ color: "#555" }}>(Signature &amp; company stamp)</span></p>
      </DocPreview>
      <div className="btn-row"><CopyButton text={letter} label="Copy letter text" /></div>
      <DocButtons title="Experience Letter" bodyHTML={bodyHTML} filename="experience-letter.html"
        onReset={() => setF({ ...f, employee: "", designation: "", duties: "" })} />
    </div>
  );
}

/* ───────────────────── 12. Resignation Letter Generator ───────────────────── */

function ResignationLetterGenerator() {
  const [f, setF] = useState({
    name: "Ali Hassan", designation: "Web Developer", company: "HamzixTech",
    manager: "Mr. Khan", date: todayISO(), lastDay: "", tone: "formal",
    reason: "I have accepted a new opportunity that aligns with my long-term career goals.",
    handover: true,
  });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const noticeDays = useMemo(() => {
    const a = new Date(f.date), b = new Date(f.lastDay);
    if (isNaN(a) || isNaN(b)) return NaN;
    return Math.round((b - a) / 86400000);
  }, [f.date, f.lastDay]);
  const niceDate = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  };
  const first = (f.name || "I").split(" ")[0];
  const letter = f.tone === "formal"
    ? `Dear ${f.manager || "Sir/Madam"},\n\n` +
      `Please accept this letter as formal notice of my resignation from the position of ${f.designation || "[Designation]"} at ${f.company || "[Company]"}, effective ${f.lastDay ? niceDate(f.lastDay) : "[last working day]"}.` +
      (f.reason ? `\n\n${f.reason}` : "") +
      `\n\nI am grateful for the opportunities for professional and personal development that you have provided me. I have enjoyed working with the team and appreciate the support I received during my time here.` +
      (f.handover ? `\n\nDuring my notice period, I will do everything possible to hand over my responsibilities smoothly and train whoever takes over my role.` : "") +
      `\n\nThank you again for the opportunity to be part of ${f.company || "the company"}. I wish you and the team continued success.\n\n` +
      `Sincerely,\n${f.name || "[Your Name]"}\n${f.designation}`
    : `Dear ${f.manager || "team"},\n\n` +
      `I am writing to let you know that I have decided to resign from my role as ${f.designation || "[Designation]"} at ${f.company || "[Company]"}. My last working day will be ${f.lastDay ? niceDate(f.lastDay) : "[last working day]"}.` +
      (f.reason ? `\n\n${f.reason}` : "") +
      `\n\nThank you for everything — I have learned a lot here and truly enjoyed working with this team.` +
      (f.handover ? ` I will make sure my work is properly handed over before I leave, so nothing falls through the cracks.` : "") +
      `\n\nWishing you all the very best, and I hope our paths cross again.\n\n` +
      `Warm regards,\n${first}\n${f.name || "[Your Name]"} · ${f.designation}`;
  const bodyHTML =
    `<p style="text-align:right">${niceDate(f.date)}</p>` +
    letter.split("\n\n").map((p) => `<p style="line-height:1.8;font-size:15px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  return (
    <div className="widget">
      <div className="row">
        <TextField id="rl-name" label="Your name" value={f.name} onChange={set("name")} />
        <TextField id="rl-desig" label="Your designation" value={f.designation} onChange={set("designation")} />
        <TextField id="rl-company" label="Company" value={f.company} onChange={set("company")} />
        <TextField id="rl-manager" label="Manager's name" value={f.manager} onChange={set("manager")} />
      </div>
      <div className="row">
        <TextField id="rl-date" label="Letter date" type="date" value={f.date} onChange={set("date")} />
        <TextField id="rl-last" label="Last working day" type="date" value={f.lastDay} onChange={set("lastDay")} />
        <SelectField id="rl-tone" label="Tone" value={f.tone} onChange={set("tone")}
          choices={[["formal", "Formal"], ["friendly", "Friendly / warm"]]} />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="rl-reason">Reason (optional — keep it brief and positive)</label>
        <textarea id="rl-reason" rows={2} value={f.reason} onChange={(e) => set("reason")(e.target.value)} />
      </div>
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
        <input type="checkbox" checked={f.handover} onChange={(e) => set("handover")(e.target.checked)} />
        Offer to hand over responsibilities during the notice period
      </label>
      {Number.isFinite(noticeDays) && (
        noticeDays >= 0
          ? <div className="success-box">Notice period: {noticeDays} days. Check your contract — one month is common.</div>
          : <div className="error-box" role="alert">Your last working day is before the letter date. Please fix the dates.</div>
      )}
      {!f.lastDay && <div className="note-box">Pick your last working day so the letter states it clearly.</div>}
      <DocPreview>
        <p style={{ textAlign: "right", fontSize: 14, marginTop: 0 }}>{niceDate(f.date)}</p>
        {letter.split("\n\n").map((p, i) => (
          <p key={i} style={{ lineHeight: 1.8, fontSize: 15, whiteSpace: "pre-line" }}>{p}</p>
        ))}
      </DocPreview>
      <div className="btn-row">
        <CopyButton text={letter} label="Copy letter" />
        <button type="button" className="btn secondary small" onClick={() => downloadText(letter, "resignation-letter.txt")}>⬇ Download .txt</button>
      </div>
      <DocButtons title="Resignation Letter" bodyHTML={bodyHTML} filename="resignation-letter.html"
        onReset={() => setF({ ...f, name: "", designation: "", company: "", manager: "", lastDay: "", reason: "" })} />
      <p className="hint">Speak to your manager first, then hand over or email this letter as the formal record.</p>
    </div>
  );
}

/* ───────────────────── canvas helpers ───────────────────── */

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image.")); };
    img.src = url;
  });
}
function drawCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}
function downloadCanvas(canvas, filename, type = "image/png", quality) {
  if (!canvas) return;
  canvas.toBlob((blob) => { if (blob) downloadBlob(blob, filename); }, type, quality);
}
const canvasStyle = { width: "100%", height: "auto", borderRadius: 10, border: "1px solid rgba(127,127,127,.35)", display: "block" };
function wrapText(ctx, text, maxWidth) {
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

/* ───────────────────── 13. Photo Collage Maker ───────────────────── */

const COLLAGE_LAYOUTS = {
  "2x2": { label: "2 × 2 grid (4 photos)", cols: 2, rows: 2, w: 1600, h: 1600 },
  "3x3": { label: "3 × 3 grid (9 photos)", cols: 3, rows: 3, w: 1800, h: 1800 },
  "2x1": { label: "Side by side (2 photos)", cols: 2, rows: 1, w: 2000, h: 1200 },
  "1x2": { label: "Stacked (2 photos)", cols: 1, rows: 2, w: 1200, h: 2000 },
  "3x1": { label: "Row of 3", cols: 3, rows: 1, w: 2400, h: 1000 },
  "2x3": { label: "2 × 3 grid (6 photos)", cols: 2, rows: 3, w: 1400, h: 2100 },
};
function PhotoCollageMaker() {
  const [layout, setLayout] = useState("2x2");
  const [gap, setGap] = useState("16");
  const [bg, setBg] = useState("#ffffff");
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  const spec = COLLAGE_LAYOUTS[layout];
  const cells = spec.cols * spec.rows;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = spec.w; canvas.height = spec.h;
    const ctx = canvas.getContext("2d");
    const g = clamp(num(gap) || 0, 0, 120);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, spec.w, spec.h);
    const cw = (spec.w - g * (spec.cols + 1)) / spec.cols;
    const ch = (spec.h - g * (spec.rows + 1)) / spec.rows;
    for (let i = 0; i < cells; i++) {
      const x = g + (i % spec.cols) * (cw + g);
      const y = g + Math.floor(i / spec.cols) * (ch + g);
      if (images[i]) drawCover(ctx, images[i].img, x, y, cw, ch);
      else {
        ctx.fillStyle = "rgba(127,127,127,.25)";
        ctx.fillRect(x, y, cw, ch);
        ctx.fillStyle = "rgba(90,90,90,.9)";
        ctx.font = `600 ${Math.round(Math.min(cw, ch) / 7)}px Arial`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(`Photo ${i + 1}`, x + cw / 2, y + ch / 2);
      }
    }
  }, [spec, gap, bg, images, cells]);
  useEffect(() => { draw(); }, [draw]);

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    try {
      const loaded = await Promise.all(files.map(loadImageFile));
      setImages((prev) => [...prev, ...loaded].slice(0, 9));
      setError("");
    } catch {
      setError("One of those files could not be read as an image. Try JPG or PNG photos.");
    }
    e.target.value = "";
  };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="col-layout" label="Layout" value={layout} onChange={setLayout}
          choices={Object.entries(COLLAGE_LAYOUTS).map(([v, s]) => [v, s.label])} />
        <NumField id="col-gap" label="Gap" suffix="px" value={gap} onChange={setGap} min="0" max="120" />
        <ColorField id="col-bg" label="Background / gap colour" value={bg} onChange={setBg} />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="col-files">Add photos (they fill cells in order, {images.length}/{cells} added)</label>
        <input id="col-files" type="file" accept="image/*" multiple onChange={onFiles} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {images.length < cells && <p className="hint">Add {cells - images.length} more photo{cells - images.length > 1 ? "s" : ""} to fill every cell — empty cells show as grey boxes.</p>}
      <canvas ref={canvasRef} style={canvasStyle} aria-label="Collage preview" />
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => downloadCanvas(canvasRef.current, "collage.png")}>⬇ Download PNG</button>
        <button type="button" className="btn secondary small" disabled={!images.length}
          onClick={() => setImages(images.slice(0, -1))}>Remove last photo</button>
        <button type="button" className="btn secondary small" onClick={() => { setImages([]); setGap("16"); setBg("#ffffff"); }}>↺ Reset</button>
      </div>
      <p className="hint">Exports at {spec.w} × {spec.h} px. Photos are centre-cropped to each cell and never uploaded.</p>
    </div>
  );
}

/* ───────────────────── 14. Logo Maker ───────────────────── */

const LOGO_ICONS = ["🚀", "💡", "🌿", "⚡", "🎨", "🛒", "🏠", "🍔", "💻", "📱", "🎓", "❤️", "⭐", "🔥", "🌊", "🦁", "☕", "✂️", "🔧", "📷"];
function drawShape(ctx, shape, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === "circle") ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else if (shape === "square") ctx.rect(cx - r, cy - r, r * 2, r * 2);
  else if (shape === "hexagon" || shape === "star") {
    const points = shape === "hexagon" ? 6 : 10;
    for (let i = 0; i < points; i++) {
      const rad = shape === "star" && i % 2 === 1 ? r * 0.45 : r;
      const a = (Math.PI * 2 * i) / points - Math.PI / 2;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === "diamond") {
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
    ctx.closePath();
  }
  ctx.fill();
}
function LogoMaker() {
  const [f, setF] = useState({
    name: "HamzixTech", tagline: "Software · Web · AI", iconType: "emoji", icon: "🚀",
    shape: "hexagon", iconColor: "#0f766e", textColor: "#111827", bg: "#ffffff",
    transparent: true, layout: "stacked",
  });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 1024, H = 1024;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    if (!f.transparent) { ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H); }
    const stacked = f.layout === "stacked";
    const iconCx = stacked ? W / 2 : 250;
    const iconCy = stacked ? 330 : H / 2 - 40;
    if (f.iconType === "emoji") {
      ctx.font = "300px Arial";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(f.icon || "⭐", iconCx, iconCy);
    } else {
      drawShape(ctx, f.shape, iconCx, iconCy, 170, f.iconColor);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 170px Arial";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText((f.name || "H").trim().charAt(0).toUpperCase() || "H", iconCx, iconCy + 8);
    }
    const textX = stacked ? W / 2 : 470;
    ctx.textAlign = stacked ? "center" : "left";
    ctx.fillStyle = f.textColor;
    let size = 120;
    ctx.font = `bold ${size}px Arial`;
    const maxW = stacked ? W - 120 : W - textX - 60;
    while (ctx.measureText(f.name || "Brand").width > maxW && size > 40) {
      size -= 6; ctx.font = `bold ${size}px Arial`;
    }
    ctx.fillText(f.name || "Brand", textX, stacked ? 640 : H / 2 - 40);
    if (f.tagline) {
      ctx.font = "44px Arial";
      ctx.globalAlpha = 0.75;
      ctx.fillText(f.tagline, textX, stacked ? 740 : H / 2 + 60);
      ctx.globalAlpha = 1;
    }
  }, [f]);

  return (
    <div className="widget">
      <div className="row">
        <TextField id="lg-name" label="Brand name" value={f.name} onChange={set("name")} />
        <TextField id="lg-tagline" label="Tagline (optional)" value={f.tagline} onChange={set("tagline")} />
      </div>
      <div className="row">
        <SelectField id="lg-icontype" label="Icon type" value={f.iconType} onChange={set("iconType")}
          choices={[["emoji", "Emoji icon"], ["shape", "Shape + initial letter"]]} />
        {f.iconType === "shape" && (
          <SelectField id="lg-shape" label="Shape" value={f.shape} onChange={set("shape")}
            choices={[["circle", "Circle"], ["square", "Square"], ["hexagon", "Hexagon"], ["star", "Star"], ["diamond", "Diamond"]]} />
        )}
        <SelectField id="lg-layout" label="Layout" value={f.layout} onChange={set("layout")}
          choices={[["stacked", "Icon above text"], ["horizontal", "Icon left of text"]]} />
      </div>
      {f.iconType === "emoji" && (
        <div>
          <p className="field-label">Choose an icon</p>
          <div className="chips">
            {LOGO_ICONS.map((e) => (
              <button key={e} type="button" className="chip" aria-label={`Icon ${e}`}
                style={f.icon === e ? { outline: "2px solid currentColor", fontSize: 22 } : { fontSize: 22 }}
                onClick={() => set("icon")(e)}>{e}</button>
            ))}
          </div>
          <div className="row">
            <TextField id="lg-custom-icon" label="Or type any emoji" value={f.icon} onChange={set("icon")} />
          </div>
        </div>
      )}
      <div className="row">
        <ColorField id="lg-iconcolor" label="Shape colour" value={f.iconColor} onChange={set("iconColor")} />
        <ColorField id="lg-textcolor" label="Text colour" value={f.textColor} onChange={set("textColor")} />
        <ColorField id="lg-bg" label="Background colour" value={f.bg} onChange={set("bg")} />
      </div>
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
        <input type="checkbox" checked={f.transparent} onChange={(e) => set("transparent")(e.target.checked)} />
        Transparent background (PNG)
      </label>
      <div style={{
        borderRadius: 10, padding: 12,
        background: f.transparent
          ? "repeating-conic-gradient(rgba(127,127,127,.25) 0% 25%, transparent 0% 50%) 0 0/24px 24px"
          : undefined,
      }}>
        <canvas ref={canvasRef} style={{ ...canvasStyle, border: "none", maxWidth: 420, margin: "0 auto" }} aria-label="Logo preview" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => downloadCanvas(canvasRef.current, "logo.png")}>⬇ Download PNG (1024px)</button>
        <button type="button" className="btn secondary small"
          onClick={() => setF({ ...f, name: "", tagline: "" })}>↺ Clear text</button>
      </div>
      <p className="hint">The checkerboard only marks transparency in the preview — the PNG itself is transparent.</p>
    </div>
  );
}

/* ───────────────────── 15. Banner Maker ───────────────────── */

const BANNER_PRESETS = {
  facebook: { label: "Facebook cover (1640×624)", w: 1640, h: 624 },
  youtube: { label: "YouTube banner (2560×1440)", w: 2560, h: 1440 },
  x: { label: "X / Twitter header (1500×500)", w: 1500, h: 500 },
  linkedin: { label: "LinkedIn banner (1584×396)", w: 1584, h: 396 },
  custom: { label: "Custom size", w: 1600, h: 900 },
};
function BannerMaker() {
  const [f, setF] = useState({
    preset: "facebook", cw: "1600", ch: "900",
    headline: "HamzixTech", subtitle: "Websites · Apps · AI Solutions — Taunsa, Pakistan",
    c1: "#0f766e", c2: "#134e4a", textColor: "#ffffff", textScale: "100", overlay: "35",
  });
  const [bgImage, setBgImage] = useState(null);
  const [error, setError] = useState("");
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const canvasRef = useRef(null);
  const spec = f.preset === "custom"
    ? { w: clamp(Math.round(num(f.cw) || 1600), 100, 4000), h: clamp(Math.round(num(f.ch) || 900), 100, 4000) }
    : BANNER_PRESETS[f.preset];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = spec.w; canvas.height = spec.h;
    const ctx = canvas.getContext("2d");
    if (bgImage) {
      drawCover(ctx, bgImage.img, 0, 0, spec.w, spec.h);
      ctx.fillStyle = `rgba(0,0,0,${clamp(num(f.overlay) || 0, 0, 90) / 100})`;
      ctx.fillRect(0, 0, spec.w, spec.h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, spec.w, spec.h);
      grad.addColorStop(0, f.c1);
      grad.addColorStop(1, f.c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, spec.w, spec.h);
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(spec.w * 0.88, spec.h * 0.1, spec.h * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(spec.w * 0.06, spec.h * 0.95, spec.h * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    const scale = clamp(num(f.textScale) || 100, 40, 200) / 100;
    ctx.fillStyle = f.textColor;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let hSize = Math.round(spec.h * 0.24 * scale);
    ctx.font = `bold ${hSize}px Arial`;
    while (ctx.measureText(f.headline || "Headline").width > spec.w * 0.88 && hSize > 24) {
      hSize -= 4; ctx.font = `bold ${hSize}px Arial`;
    }
    const headLines = wrapText(ctx, f.headline || "Headline", spec.w * 0.88);
    const subSize = Math.round(hSize * 0.42);
    ctx.font = `${subSize}px Arial`;
    const subLines = f.subtitle ? wrapText(ctx, f.subtitle, spec.w * 0.82) : [];
    const totalH = headLines.length * hSize * 1.15 + (subLines.length ? subLines.length * subSize * 1.3 + hSize * 0.35 : 0);
    let y = spec.h / 2 - totalH / 2;
    ctx.font = `bold ${hSize}px Arial`;
    for (const line of headLines) { ctx.fillText(line, spec.w / 2, y + hSize / 2); y += hSize * 1.15; }
    if (subLines.length) {
      y += hSize * 0.35;
      ctx.font = `${subSize}px Arial`;
      ctx.globalAlpha = 0.92;
      for (const line of subLines) { ctx.fillText(line, spec.w / 2, y + subSize / 2); y += subSize * 1.3; }
      ctx.globalAlpha = 1;
    }
  }, [f, spec.w, spec.h, bgImage]);

  const onBg = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try { setBgImage(await loadImageFile(file)); setError(""); }
    catch { setError("That file could not be read as an image."); }
    e.target.value = "";
  };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="bn-preset" label="Banner size" value={f.preset} onChange={set("preset")}
          choices={Object.entries(BANNER_PRESETS).map(([v, s]) => [v, s.label])} />
        {f.preset === "custom" && (
          <>
            <NumField id="bn-cw" label="Width" suffix="px" value={f.cw} onChange={set("cw")} min="100" max="4000" />
            <NumField id="bn-ch" label="Height" suffix="px" value={f.ch} onChange={set("ch")} min="100" max="4000" />
          </>
        )}
      </div>
      <div className="row">
        <TextField id="bn-headline" label="Headline" value={f.headline} onChange={set("headline")} />
        <TextField id="bn-subtitle" label="Subtitle" value={f.subtitle} onChange={set("subtitle")} />
      </div>
      <div className="row">
        <ColorField id="bn-c1" label="Gradient start" value={f.c1} onChange={set("c1")} />
        <ColorField id="bn-c2" label="Gradient end" value={f.c2} onChange={set("c2")} />
        <ColorField id="bn-text" label="Text colour" value={f.textColor} onChange={set("textColor")} />
        <NumField id="bn-scale" label="Text size" suffix="%" value={f.textScale} onChange={set("textScale")} min="40" max="200" />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="bn-bg">Background photo (optional — replaces gradient)</label>
        <input id="bn-bg" type="file" accept="image/*" onChange={onBg} />
      </div>
      {bgImage && (
        <div className="row">
          <NumField id="bn-overlay" label="Dark overlay" suffix="%" value={f.overlay} onChange={set("overlay")} min="0" max="90" />
          <button type="button" className="btn secondary small" onClick={() => setBgImage(null)}>Remove photo</button>
        </div>
      )}
      {error && <div className="error-box" role="alert">{error}</div>}
      <canvas ref={canvasRef} style={canvasStyle} aria-label="Banner preview" />
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => downloadCanvas(canvasRef.current, `banner-${f.preset}.png`)}>
          ⬇ Download PNG ({spec.w}×{spec.h})
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { setF({ ...f, headline: "", subtitle: "" }); setBgImage(null); }}>↺ Reset</button>
      </div>
      <p className="hint">Text stays centred, inside the safe area every platform shows. YouTube crops differently per device — keep the headline short.</p>
    </div>
  );
}

/* ───────────────────── 16. Flyer Maker ───────────────────── */

function FlyerMaker() {
  const [f, setF] = useState({
    kicker: "GRAND OPENING", headline: "50% OFF Everything!",
    sub: "This weekend only at our Taunsa store",
    details: "📅 Saturday & Sunday, 10 AM – 10 PM\n📍 Main Bazaar Road, Taunsa\n🎁 Free gift on orders over Rs 2,000",
    footer: "📞 +92 317 6815009 · HamzixTech",
    color: "#b45309", bg: "#fffbeb", textColor: "#1f2937",
  });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const canvasRef = useRef(null);
  const W = 1240, H = 1754; // A4 at 150 DPI

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = f.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = f.color;
    ctx.fillRect(0, 0, W, 300);
    ctx.fillRect(0, H - 170, W, 170);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 54px Arial";
    ctx.fillText((f.kicker || "").toUpperCase(), W / 2, 150);
    ctx.fillStyle = f.textColor;
    let hSize = 150;
    ctx.font = `bold ${hSize}px Arial`;
    let headLines = wrapText(ctx, f.headline || "Your Headline", W - 160);
    while ((headLines.length > 3 || headLines.some((l) => ctx.measureText(l).width > W - 160)) && hSize > 56) {
      hSize -= 8; ctx.font = `bold ${hSize}px Arial`;
      headLines = wrapText(ctx, f.headline || "Your Headline", W - 160);
    }
    let y = 470;
    for (const line of headLines) { ctx.fillText(line, W / 2, y); y += hSize * 1.12; }
    if (f.sub) {
      ctx.font = "56px Arial";
      ctx.globalAlpha = 0.85;
      for (const line of wrapText(ctx, f.sub, W - 200)) { ctx.fillText(line, W / 2, y + 30); y += 74; }
      ctx.globalAlpha = 1;
    }
    y += 90;
    ctx.fillStyle = f.color;
    ctx.fillRect(W / 2 - 140, y, 280, 8);
    y += 110;
    ctx.fillStyle = f.textColor;
    ctx.font = "58px Arial";
    for (const raw of (f.details || "").split("\n").filter((l) => l.trim())) {
      for (const line of wrapText(ctx, raw.trim(), W - 180)) { ctx.fillText(line, W / 2, y); y += 86; }
      y += 26;
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px Arial";
    const footLines = wrapText(ctx, f.footer || "", W - 140);
    footLines.forEach((line, i) => ctx.fillText(line, W / 2, H - 85 + (i - (footLines.length - 1) / 2) * 68));
  }, [f]);

  const printFlyer = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    printHTML("Flyer", `<img src="${dataUrl}" style="width:100%;height:auto" alt="Flyer">`, "@page{size:A4;margin:8mm}");
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="fl-kicker" label="Top banner text" value={f.kicker} onChange={set("kicker")} placeholder="SALE / EVENT / ADMISSIONS OPEN" />
        <TextField id="fl-headline" label="Headline" value={f.headline} onChange={set("headline")} />
      </div>
      <div className="row">
        <TextField id="fl-sub" label="Supporting line" value={f.sub} onChange={set("sub")} />
        <TextField id="fl-footer" label="Footer (contact)" value={f.footer} onChange={set("footer")} />
      </div>
      <div className="grow">
        <label className="field-label" htmlFor="fl-details">Detail lines (one per line — date, place, price)</label>
        <textarea id="fl-details" rows={4} value={f.details} onChange={(e) => set("details")(e.target.value)} />
      </div>
      <div className="row">
        <ColorField id="fl-color" label="Theme colour" value={f.color} onChange={set("color")} />
        <ColorField id="fl-bg" label="Background" value={f.bg} onChange={set("bg")} />
        <ColorField id="fl-text" label="Text colour" value={f.textColor} onChange={set("textColor")} />
      </div>
      <canvas ref={canvasRef} style={{ ...canvasStyle, maxWidth: 440, margin: "0 auto" }} aria-label="Flyer preview" />
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => downloadCanvas(canvasRef.current, "flyer.png")}>⬇ Download PNG (A4)</button>
        <button type="button" className="btn secondary" onClick={printFlyer}>🖨️ Print flyer</button>
        <button type="button" className="btn secondary small"
          onClick={() => setF({ ...f, kicker: "", headline: "", sub: "", details: "", footer: "" })}>↺ Clear text</button>
      </div>
      <p className="hint">One headline, essential details, one contact method — that is what makes people stop and read.</p>
    </div>
  );
}

/* ───────────────────── 17. Image Filters ───────────────────── */

const FILTER_DEFAULTS = { brightness: 100, contrast: 100, saturation: 100, sepia: 0, grayscale: 0, blur: 0, hue: 0 };
const FILTER_PRESETS = {
  Original: { ...FILTER_DEFAULTS },
  Vivid: { ...FILTER_DEFAULTS, brightness: 105, contrast: 115, saturation: 160 },
  Vintage: { ...FILTER_DEFAULTS, brightness: 105, contrast: 90, saturation: 70, sepia: 55 },
  Mono: { ...FILTER_DEFAULTS, contrast: 110, grayscale: 100 },
  Warm: { ...FILTER_DEFAULTS, brightness: 104, saturation: 120, sepia: 28 },
  Cool: { ...FILTER_DEFAULTS, brightness: 102, saturation: 110, hue: 18 },
  Soft: { ...FILTER_DEFAULTS, brightness: 108, contrast: 88, saturation: 90, blur: 1 },
};
function ImageFilters() {
  const [image, setImage] = useState(null);
  const [name, setName] = useState("photo");
  const [filters, setFilters] = useState(FILTER_DEFAULTS);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  const filterString =
    `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) ` +
    `sepia(${filters.sepia}%) grayscale(${filters.grayscale}%) blur(${filters.blur}px) hue-rotate(${filters.hue}deg)`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    canvas.width = image.img.naturalWidth;
    canvas.height = image.img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.filter = filterString;
    ctx.drawImage(image.img, 0, 0);
  }, [image, filterString]);

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      setImage(await loadImageFile(file));
      setName(file.name.replace(/\.[^.]+$/, "") || "photo");
      setError("");
    } catch { setError("That file could not be read as an image. Try JPG or PNG."); }
    e.target.value = "";
  };
  const slider = (key, label, min, max, unit) => (
    <div className="grow" key={key}>
      <label className="field-label" htmlFor={`if-${key}`}>{label}: {filters[key]}{unit}</label>
      <input id={`if-${key}`} type="range" min={min} max={max} value={filters[key]}
        onChange={(e) => setFilters({ ...filters, [key]: Number(e.target.value) })}
        style={{ width: "100%" }} />
    </div>
  );
  return (
    <div className="widget">
      <div className="grow">
        <label className="field-label" htmlFor="if-file">Choose a photo (processed locally, never uploaded)</label>
        <input id="if-file" type="file" accept="image/*" onChange={onFile} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {!image && <p className="hint">Upload a photo to start filtering. Sliders and presets appear here.</p>}
      {image && (
        <div>
          <div className="chips" role="group" aria-label="Filter presets">
            {Object.entries(FILTER_PRESETS).map(([label, preset]) => (
              <button key={label} type="button" className="chip" onClick={() => setFilters(preset)}>{label}</button>
            ))}
          </div>
          <div className="row">
            {slider("brightness", "Brightness", 0, 200, "%")}
            {slider("contrast", "Contrast", 0, 200, "%")}
            {slider("saturation", "Saturation", 0, 300, "%")}
          </div>
          <div className="row">
            {slider("sepia", "Sepia", 0, 100, "%")}
            {slider("grayscale", "Grayscale", 0, 100, "%")}
            {slider("hue", "Hue shift", 0, 360, "°")}
            {slider("blur", "Blur", 0, 20, "px")}
          </div>
          <canvas ref={canvasRef} style={canvasStyle} aria-label="Filtered image preview" />
          <p className="hint">{image.img.naturalWidth} × {image.img.naturalHeight} px · CSS filter: <span className="mono">{filterString}</span></p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => downloadCanvas(canvasRef.current, `${name}-filtered.png`)}>⬇ Download PNG</button>
            <button type="button" className="btn secondary" onClick={() => downloadCanvas(canvasRef.current, `${name}-filtered.jpg`, "image/jpeg", 0.92)}>⬇ Download JPG</button>
            <CopyButton text={filterString} label="Copy CSS filter" />
            <button type="button" className="btn secondary small" onClick={() => setFilters(FILTER_DEFAULTS)}>↺ Reset filters</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────── 18. Color Shades Generator ───────────────────── */

function hexToRgb(hex) {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(String(hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
const rgbToHex = ({ r, g, b }) =>
  "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (c, target, t) => ({
  r: c.r + (target.r - c.r) * t,
  g: c.g + (target.g - c.g) * t,
  b: c.b + (target.b - c.b) * t,
});
function ColorShadesGenerator() {
  const [base, setBase] = useState("#0F766E");
  const [copied, setCopied] = useState("");
  const rgb = hexToRgb(base);
  const steps = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0];
  const rows = rgb ? [
    { label: "Tints (mixed with white)", colors: steps.map((t) => rgbToHex(mix(rgb, { r: 255, g: 255, b: 255 }, t))) },
    { label: "Shades (mixed with black)", colors: [...steps].reverse().map((t) => rgbToHex(mix(rgb, { r: 0, g: 0, b: 0 }, t))) },
    { label: "Tones (mixed with grey)", colors: steps.map((t) => rgbToHex(mix(rgb, { r: 128, g: 128, b: 128 }, t))) },
  ] : [];
  const copyHex = async (hex) => {
    try { await navigator.clipboard.writeText(hex); } catch { /* clipboard unavailable */ }
    setCopied(hex);
    setTimeout(() => setCopied(""), 1400);
  };
  const cssVars = rgb
    ? ":root {\n" +
      rows[0].colors.map((c, i) => `  --brand-tint-${i + 1}: ${c};`).join("\n") + "\n" +
      rows[1].colors.map((c, i) => `  --brand-shade-${i + 1}: ${c};`).join("\n") + "\n}"
    : "";
  const textOn = (hex) => {
    const c = hexToRgb(hex);
    if (!c) return "#111";
    const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
    return lum > 0.6 ? "#111827" : "#ffffff";
  };
  return (
    <div className="widget">
      <div className="row">
        <ColorField id="cs-base" label="Base colour" value={/^#[0-9a-fA-F]{6}$/.test(base) ? base : "#0F766E"} onChange={setBase} />
        <TextField id="cs-hex" label="Or paste HEX" value={base} onChange={setBase} placeholder="#0F766E" />
      </div>
      <div className="chips" role="group" aria-label="Sample colours">
        {["#0F766E", "#2563EB", "#DC2626", "#D97706", "#7C3AED", "#DB2777", "#059669", "#111827"].map((c) => (
          <button key={c} type="button" className="chip" onClick={() => setBase(c)}
            style={{ background: c, color: textOn(c) }}>{c}</button>
        ))}
      </div>
      {!rgb && <div className="error-box" role="alert">Enter a valid 6-digit HEX colour, for example #0F766E.</div>}
      {rgb && rows.map((row) => (
        <div key={row.label}>
          <p className="field-label">{row.label}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(104px,1fr))", gap: 8 }}>
            {row.colors.map((hex) => (
              <button key={hex} type="button" onClick={() => copyHex(hex)} title={`Copy ${hex}`}
                style={{
                  background: hex, color: textOn(hex), border: "1px solid rgba(127,127,127,.4)",
                  borderRadius: 10, padding: "18px 6px 10px", cursor: "pointer", fontFamily: "monospace", fontSize: 13,
                }}>
                {copied === hex ? "✓ Copied" : hex}
              </button>
            ))}
          </div>
        </div>
      ))}
      {rgb && (
        <div>
          <div className="btn-row">
            <CopyButton text={cssVars} label="Copy CSS variables" />
            <button type="button" className="btn secondary small" onClick={() => setBase("#0F766E")}>↺ Reset</button>
          </div>
          <p className="hint">Click any swatch to copy its HEX. Use the base for buttons, a darker shade for hover, light tints for backgrounds.</p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────── 19. Print Size Calculator ───────────────────── */

function PrintSizeCalculator() {
  const [w, setW] = useState("4000");
  const [h, setH] = useState("3000");
  const [dpi, setDpi] = useState("300");
  const [targetW, setTargetW] = useState("8.27");
  const [targetH, setTargetH] = useState("11.69");
  const pxW = num(w), pxH = num(h), d = num(dpi);
  const valid = pxW > 0 && pxH > 0 && d > 0;
  const inW = valid ? pxW / d : NaN, inH = valid ? pxH / d : NaN;
  const megapixels = valid ? pxW * pxH / 1e6 : NaN;
  const tw = num(targetW), th = num(targetH);
  const needW = tw > 0 && d > 0 ? Math.ceil(tw * d) : NaN;
  const needH = th > 0 && d > 0 ? Math.ceil(th * d) : NaN;
  const verdict = !valid ? "" :
    d >= 300 ? "Excellent — sharp photo-print quality at this size." :
    d >= 200 ? "Good — fine for most prints and posters." :
    d >= 150 ? "Acceptable for posters viewed from a distance." :
    "Low for print — this DPI suits screens, not paper.";
  const commonSizes = [
    ["4×6 in photo", 4, 6], ["5×7 in", 5, 7], ["A5 (5.8×8.3 in)", 5.83, 8.27],
    ["A4 (8.3×11.7 in)", 8.27, 11.69], ["A3 (11.7×16.5 in)", 11.69, 16.54], ["12×18 in poster", 12, 18],
  ];
  return (
    <div className="widget">
      <div className="row">
        <NumField id="pr-w" label="Image width" suffix="px" value={w} onChange={setW} min="1" />
        <NumField id="pr-h" label="Image height" suffix="px" value={h} onChange={setH} min="1" />
        <SelectField id="pr-dpi" label="Print DPI" value={dpi} onChange={setDpi}
          choices={[["72", "72 (screen)"], ["96", "96 (screen)"], ["150", "150 (poster)"], ["200", "200 (good)"], ["300", "300 (photo print)"], ["600", "600 (fine art)"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => { setW("4000"); setH("3000"); setDpi("300"); }}>Load sample (12 MP photo)</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setW(""); setH(""); }}>↺ Reset</button>
      </div>
      {!valid && <div className="note-box">Enter the image pixel dimensions to see the maximum sharp print size.</div>}
      {valid && (
        <div>
          <ResultGrid rows={[
            { value: `${fmt(inW)} × ${fmt(inH)} in`, label: `Print size at ${d} DPI` },
            { value: `${fmt(inW * 2.54, 1)} × ${fmt(inH * 2.54, 1)} cm`, label: "Print size (cm)" },
            { value: `${fmt(megapixels, 1)} MP`, label: "Resolution" },
            { value: `${fmt(pxW / pxH, 2)} : 1`, label: "Aspect ratio" },
          ]} />
          <div className="note-box">{verdict}</div>
          <p className="field-label">How this image covers common print sizes (at {d} DPI)</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Print size</th><th>Pixels needed</th><th>Your image</th></tr></thead>
              <tbody>
                {commonSizes.map(([label, sw, sh]) => {
                  const need = [Math.ceil(sw * d), Math.ceil(sh * d)];
                  const fits = (pxW >= need[0] && pxH >= need[1]) || (pxW >= need[1] && pxH >= need[0]);
                  return (
                    <tr key={label}>
                      <td>{label}</td>
                      <td>{need[0]} × {need[1]} px</td>
                      <td>{fits ? "✓ Sharp" : "⚠ May look soft"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="field-label">Working backwards: pixels needed for a target print size</p>
      <div className="row">
        <NumField id="pr-tw" label="Target width" suffix="inches" value={targetW} onChange={setTargetW} min="0" />
        <NumField id="pr-th" label="Target height" suffix="inches" value={targetH} onChange={setTargetH} min="0" />
      </div>
      {Number.isFinite(needW) && Number.isFinite(needH) && (
        <div className="success-box">
          For {targetW} × {targetH} inches at {d} DPI you need at least <b>{needW} × {needH} px</b>
          {" "}({fmt(needW * needH / 1e6, 1)} MP).
        </div>
      )}
    </div>
  );
}

/* ───────────────────── 20. Paper Size Converter ───────────────────── */

const PAPER_SIZES = [
  ["A0", 841, 1189], ["A1", 594, 841], ["A2", 420, 594], ["A3", 297, 420],
  ["A4", 210, 297], ["A5", 148, 210], ["A6", 105, 148], ["A7", 74, 105],
  ["B4", 250, 353], ["B5", 176, 250],
  ["US Letter", 215.9, 279.4], ["US Legal", 215.9, 355.6], ["US Tabloid / Ledger", 279.4, 431.8],
  ["Executive", 184.2, 266.7], ["Foolscap", 203.2, 330.2],
];
function PaperSizeConverter() {
  const [dpi, setDpi] = useState("300");
  const [query, setQuery] = useState("");
  const d = clamp(num(dpi) || 300, 1, 2400);
  const rows = PAPER_SIZES.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
  const px = (mm) => Math.round(mm / 25.4 * d);
  const tableText = rows.map(([name, w, h]) =>
    `${name}: ${w}×${h} mm · ${fmt(w / 25.4)}×${fmt(h / 25.4)} in · ${px(w)}×${px(h)} px @${d}dpi`).join("\n");
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="pp-dpi" label="DPI for pixel sizes" value={dpi} onChange={setDpi}
          choices={[["72", "72 DPI (screen)"], ["96", "96 DPI (screen)"], ["150", "150 DPI"], ["300", "300 DPI (print)"], ["600", "600 DPI"]]} />
        <TextField id="pp-search" label="Search paper size" value={query} onChange={setQuery} placeholder="e.g. A4, Letter, Legal" />
      </div>
      <div className="btn-row">
        <CopyButton text={tableText} label="Copy table" />
        <button type="button" className="btn secondary small" onClick={() => { setQuery(""); setDpi("300"); }}>↺ Reset</button>
      </div>
      {rows.length === 0
        ? <div className="note-box">No paper size matches “{query}”. Try A4, A3, Letter or Legal.</div>
        : (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Size</th><th>Millimetres</th><th>Inches</th><th>Pixels @ {d} DPI</th></tr></thead>
              <tbody>
                {rows.map(([name, w, h]) => (
                  <tr key={name} style={name === "A4" ? { fontWeight: 700 } : undefined}>
                    <td>{name}</td>
                    <td>{w} × {h} mm</td>
                    <td>{fmt(w / 25.4)} × {fmt(h / 25.4)} in</td>
                    <td>{px(w)} × {px(h)} px</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <p className="hint">A4 at 300 DPI is 2480 × 3508 px — the standard canvas for print design. Each A size is half the previous one.</p>
    </div>
  );
}

/* ───────────────────── pickers (shared) ───────────────────── */

const parsePickerData = (raw) =>
  Object.entries(raw).map(([category, entries]) => ({
    category,
    items: entries.split(";").map((e) => {
      const [char, ...rest] = e.trim().split(" ");
      return { char, name: rest.join(" ") || char };
    }).filter((x) => x.char),
  }));

function Picker({ data, idPrefix, searchPlaceholder }) {
  const categories = useMemo(() => parsePickerData(data), [data]);
  const [active, setActive] = useState(categories[0].category);
  const [query, setQuery] = useState("");
  const [tray, setTray] = useState("");
  const [copied, setCopied] = useState("");
  const total = categories.reduce((s, c) => s + c.items.length, 0);
  const shown = query.trim()
    ? categories.flatMap((c) => c.items).filter((x) => x.name.toLowerCase().includes(query.trim().toLowerCase()))
    : (categories.find((c) => c.category === active) || categories[0]).items;

  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
    setCopied(text);
    setTimeout(() => setCopied(""), 1400);
  };
  const pick = (char) => {
    copyText(char);
    setTray((prev) => (prev + char).slice(0, 120));
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id={`${idPrefix}-search`} label={`Search ${total} items by name`} value={query}
          onChange={setQuery} placeholder={searchPlaceholder} />
      </div>
      <div className="chips" role="tablist" aria-label="Categories">
        {categories.map((c) => (
          <button key={c.category} type="button" role="tab" aria-selected={!query && active === c.category}
            className="chip"
            style={!query && active === c.category ? { outline: "2px solid currentColor", fontWeight: 700 } : undefined}
            onClick={() => { setActive(c.category); setQuery(""); }}>
            {c.category}
          </button>
        ))}
      </div>
      {copied && <div className="success-box" role="status">Copied: <span style={{ fontSize: 20 }}>{copied}</span> — paste it anywhere.</div>}
      {shown.length === 0
        ? <div className="note-box">Nothing matches “{query}”. Try a shorter word, like “heart”, “star” or “arrow”.</div>
        : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(52px,1fr))", gap: 6 }}>
            {shown.map((x, i) => (
              <button key={`${x.char}-${i}`} type="button" title={x.name} aria-label={`Copy ${x.name}`}
                onClick={() => pick(x.char)}
                style={{
                  fontSize: 26, padding: "8px 2px", borderRadius: 10, cursor: "pointer",
                  border: "1px solid rgba(127,127,127,.3)", background: "transparent", color: "inherit",
                }}>
                {x.char}
              </button>
            ))}
          </div>
        )}
      <div className="grow">
        <label className="field-label" htmlFor={`${idPrefix}-tray`}>Your combo (click items to add)</label>
        <input id={`${idPrefix}-tray`} type="text" value={tray} onChange={(e) => setTray(e.target.value)}
          placeholder="Clicked items collect here…" style={{ fontSize: 20 }} />
      </div>
      <div className="btn-row">
        <CopyButton text={tray} label="Copy combo" />
        <button type="button" className="btn secondary small" onClick={() => setTray("")} disabled={!tray}>↺ Clear tray</button>
      </div>
    </div>
  );
}

/* ───────────────────── 21. Emoji Picker ───────────────────── */

const EMOJI_DATA = {
  "😀 Smileys": "😀 grinning face;😁 beaming smile;😂 joy laugh tears;🤣 rolling laughing;😊 smiling blush;😍 heart eyes love;😘 kiss blowing;😎 cool sunglasses;🤩 star struck;🥳 party face;😴 sleepy;🤔 thinking;🙄 eye roll;😬 grimace;🤗 hug;🤫 shushing quiet;🤐 zipper mouth;😐 neutral;😑 expressionless;😶 no mouth;😏 smirk;😌 relieved;😔 pensive sad;😪 sleepy tired;🤤 drooling;😷 mask sick;🤒 thermometer sick;🤕 head bandage hurt;🥵 hot face;🥶 cold freezing;🥴 woozy;😵 dizzy;🤯 exploding head mind blown;🥺 pleading puppy eyes;😢 cry tear;😭 sob crying loud;😱 scream fear;😤 triumph steam;😡 angry rage red;😠 angry mad;🤬 cursing swearing;😈 devil smile;👿 devil angry;💀 skull death;💩 poop;🤡 clown;👹 ogre;👺 goblin;👻 ghost;👽 alien;🤖 robot;😺 cat smile;😸 cat grin;😹 cat joy;😻 cat heart eyes;🙈 see no evil monkey;🙉 hear no evil;🙊 speak no evil",
  "👋 People": "👋 wave hello hand;🤚 raised hand;🖐️ hand fingers;✋ stop hand;🖖 vulcan;👌 ok hand;🤌 pinched fingers;🤏 pinching small;✌️ victory peace;🤞 crossed fingers luck;🤟 love you gesture;🤘 rock horns;🤙 call me shaka;👈 point left;👉 point right;👆 point up;👇 point down;☝️ index up;👍 thumbs up like;👎 thumbs down dislike;✊ fist;👊 punch fist bump;🤛 fist left;🤜 fist right;👏 clap applause;🙌 raised hands celebrate;👐 open hands;🤲 palms together;🤝 handshake deal;🙏 pray thanks please;✍️ writing hand;💅 nail polish;🤳 selfie;💪 muscle strong flex;🦾 mechanical arm;🦵 leg;🦶 foot;👂 ear;👃 nose;🧠 brain;🦷 tooth;👀 eyes look;👁️ eye;👅 tongue;👄 lips mouth;👶 baby;🧒 child;👦 boy;👧 girl;🧑 person;👨 man;👩 woman;🧓 older person;👴 old man;👵 old woman;👮 police officer;🕵️ detective;💂 guard;👷 construction worker;🤴 prince;👸 princess;👳 turban person;🧕 hijab woman;👲 cap person;🤵 tuxedo groom;👰 bride wedding;🤰 pregnant;🦸 superhero;🦹 supervillain;🧙 wizard mage;🧚 fairy;🧛 vampire;🧜 merperson;🧝 elf;🧞 genie;🧟 zombie",
  "🐶 Animals": "🐶 dog puppy;🐱 cat kitten;🐭 mouse;🐹 hamster;🐰 rabbit bunny;🦊 fox;🐻 bear;🐼 panda;🐨 koala;🐯 tiger;🦁 lion;🐮 cow;🐷 pig;🐸 frog;🐵 monkey;🙈 monkey see;🐔 chicken hen;🐧 penguin;🐦 bird;🐤 chick baby;🦆 duck;🦅 eagle;🦉 owl;🦇 bat;🐺 wolf;🐗 boar;🐴 horse;🦄 unicorn;🐝 bee honey;🐛 bug caterpillar;🦋 butterfly;🐌 snail;🐞 ladybug;🐜 ant;🦟 mosquito;🦗 cricket;🕷️ spider;🦂 scorpion;🐢 turtle;🐍 snake;🦎 lizard;🐙 octopus;🦑 squid;🦐 shrimp;🦀 crab;🐡 pufferfish;🐠 tropical fish;🐟 fish;🐬 dolphin;🐳 whale;🦈 shark;🐊 crocodile;🐅 tiger walking;🦓 zebra;🦍 gorilla;🐘 elephant;🦛 hippo;🦏 rhino;🐪 camel;🦒 giraffe;🦘 kangaroo;🐃 water buffalo;🐂 ox bull;🐄 cow dairy;🐎 horse race;🐖 pig farm;🐏 ram sheep;🐑 sheep ewe;🦙 llama;🐐 goat;🦌 deer;🐕 dog pet;🐈 cat pet;🦢 swan;🕊️ dove peace;🐇 rabbit white;🦝 raccoon;🦨 skunk;🦡 badger;🦢 swan lake",
  "🍔 Food": "🍎 apple red;🍐 pear;🍊 orange tangerine;🍋 lemon;🍌 banana;🍉 watermelon;🍇 grapes;🍓 strawberry;🫐 blueberries;🍈 melon;🍒 cherries;🍑 peach;🥭 mango;🍍 pineapple;🥥 coconut;🥝 kiwi;🍅 tomato;🍆 eggplant brinjal;🥑 avocado;🥦 broccoli;🥬 lettuce greens;🥒 cucumber;🌶️ hot pepper chili;🫑 bell pepper;🌽 corn;🥕 carrot;🧄 garlic;🧅 onion;🥔 potato;🍠 sweet potato;🥐 croissant;🍞 bread loaf;🥖 baguette;🥨 pretzel;🧀 cheese;🥚 egg;🍳 fried egg cooking;🥞 pancakes;🧇 waffle;🥓 bacon;🍔 burger hamburger;🍟 fries french;🍕 pizza;🌭 hot dog;🥪 sandwich;🌮 taco;🌯 burrito wrap;🥙 pita falafel;🍝 spaghetti pasta;🍜 noodles ramen;🍲 stew soup pot;🍛 curry rice;🍣 sushi;🍱 bento box;🥟 dumpling;🍤 fried shrimp;🍦 ice cream cone;🍨 ice cream bowl;🍧 shaved ice;🧁 cupcake;🍰 cake slice;🎂 birthday cake;🍮 custard pudding;🍭 lollipop candy;🍬 candy sweet;🍫 chocolate;🍿 popcorn;🍩 donut doughnut;🍪 cookie biscuit;🌰 chestnut;🥜 peanuts;🍯 honey pot;🥛 milk glass;☕ coffee tea cup;🍵 tea green;🧃 juice box;🥤 soda drink cup;🍺 beer mug;🍻 beer cheers;🍷 wine glass;🥂 champagne toast;🍸 cocktail martini;🧋 bubble tea boba",
  "✈️ Travel": "🚗 car automobile;🚕 taxi cab;🚙 suv vehicle;🚌 bus;🚎 trolleybus;🏎️ racing car;🚓 police car;🚑 ambulance;🚒 fire truck;🚐 van minibus;🛻 pickup truck;🚚 truck delivery;🚛 lorry semi;🚜 tractor;🏍️ motorcycle bike;🛵 scooter motor;🚲 bicycle cycle;🛴 kick scooter;🚏 bus stop;⛽ fuel gas petrol;🚨 police light siren;🚥 traffic light;🚦 traffic signal;🛑 stop sign;🚧 construction barrier;⚓ anchor ship;⛵ sailboat;🛶 canoe;🚤 speedboat;🛳️ passenger ship;⛴️ ferry;🛥️ motor boat;🚢 ship cruise;✈️ airplane plane flight;🛩️ small plane;🛫 departure takeoff;🛬 arrival landing;🪂 parachute;💺 seat;🚁 helicopter;🚀 rocket launch space;🛸 ufo flying saucer;🛰️ satellite;🌍 earth globe europe africa;🌎 earth americas;🌏 earth asia australia;🗺️ world map;🧭 compass;🏔️ mountain snow;⛰️ mountain;🌋 volcano;🏖️ beach umbrella;🏜️ desert;🏝️ island palm;🏙️ city skyline;🌆 city sunset;🌇 city sunrise;🌉 bridge night;🎡 ferris wheel;🎢 roller coaster;🎠 carousel merry;⛲ fountain;🏠 house home;🏡 house garden;🏢 office building;🏥 hospital;🏦 bank;🏨 hotel;🏫 school;🏰 castle;🗼 tower tokyo;🗽 statue liberty;⛪ church;🕌 mosque;🛕 temple hindu;🕍 synagogue;⛩️ shrine torii;🕋 kaaba;⛺ tent camping;🌁 foggy;🌃 night stars city;🏞️ national park;🛣️ motorway highway;🛤️ railway track;🌅 sunrise;🌄 sunrise mountains;🌠 shooting star;🎆 fireworks;🎇 sparkler",
  "⚽ Activities": "⚽ soccer football;🏀 basketball;🏈 american football;⚾ baseball;🥎 softball;🎾 tennis;🏐 volleyball;🏉 rugby;🥏 frisbee;🎱 billiards pool;🪀 yo-yo;🏓 ping pong table tennis;🏸 badminton;🏒 ice hockey;🏑 field hockey;🥍 lacrosse;🏏 cricket bat ball;🥅 goal net;⛳ golf flag hole;🏹 archery bow arrow;🎣 fishing rod;🤿 diving mask;🥊 boxing glove;🥋 martial arts karate;🎽 running shirt;🛹 skateboard;🛼 roller skate;🛷 sled;⛸️ ice skate;🥌 curling;🎿 skis ski;⛷️ skier;🏂 snowboarder;🏋️ weightlifting gym;🤼 wrestling;🤸 gymnastics cartwheel;⛹️ bouncing ball;🤺 fencing;🤾 handball;🏌️ golfer golf;🏇 horse racing jockey;🧘 yoga meditation;🏄 surfing surfer;🏊 swimming swimmer;🚣 rowing boat;🧗 climbing climber;🚵 mountain biking;🚴 cycling cyclist;🤽 water polo;🎪 circus tent;🎭 theatre masks drama;🎨 art palette painting;🎬 clapper film movie;🎤 microphone karaoke;🎧 headphones music;🎼 musical score;🎹 piano keyboard;🥁 drum;🎷 saxophone;🎺 trumpet;🎸 guitar;🪕 banjo;🎻 violin;🎲 dice game;♟️ chess pawn;🎯 target dart bullseye;🎳 bowling;🎮 video game controller;🎰 slot machine;🧩 puzzle piece jigsaw",
  "💡 Objects": "⌚ watch wrist;📱 phone mobile smartphone;📲 phone incoming call;💻 laptop computer;⌨️ keyboard;🖥️ desktop monitor;🖨️ printer;🖱️ mouse computer;🖲️ trackball;🕹️ joystick;💽 minidisk;💾 floppy disk save;💿 cd disc;📀 dvd;📼 videocassette tape;📷 camera photo;📸 camera flash;📹 video camera;🎥 movie camera;📽️ film projector;🎞️ film frames;📞 telephone receiver;☎️ telephone phone;📟 pager;📠 fax machine;📺 television tv;📻 radio;🎙️ studio microphone;🎚️ level slider;🎛️ control knobs;🧭 compass direction;⏰ alarm clock;⏱️ stopwatch;⏲️ timer clock;🕰️ mantelpiece clock;⌛ hourglass done;⏳ hourglass flowing;📡 satellite antenna dish;🔋 battery;🔌 electric plug;💡 light bulb idea;🔦 flashlight torch;🕯️ candle;🪔 diya lamp oil;🧯 fire extinguisher;🛢️ oil drum barrel;💸 money wings flying;💵 dollar banknote;💴 yen banknote;💶 euro banknote;💷 pound banknote;🪙 coin;💰 money bag;💳 credit card;💎 gem diamond jewel;⚖️ balance scale justice;🧰 toolbox;🔧 wrench spanner;🔨 hammer;⚒️ hammer pick;🛠️ tools hammer wrench;⛏️ pick mining;🔩 nut bolt;⚙️ gear settings;🧲 magnet;🔫 water pistol gun;💣 bomb;🧨 firecracker;🪓 axe;🔪 knife kitchen;🗡️ dagger sword;⚔️ crossed swords;🛡️ shield;🚬 cigarette smoking;⚰️ coffin;⚱️ urn funeral;🔮 crystal ball fortune;📿 prayer beads tasbih;🧿 nazar evil eye amulet;💈 barber pole;⚗️ alembic chemistry;🔭 telescope;🔬 microscope science;🕳️ hole;💊 pill medicine;💉 syringe injection vaccine;🩸 blood drop;🧬 dna genetics;🦠 microbe virus bacteria;🧫 petri dish;🧪 test tube lab;🌡️ thermometer temperature;🧹 broom sweep;🧺 basket laundry;🧻 toilet paper roll;🚽 toilet;🚿 shower;🛁 bathtub bath;🧼 soap;🧽 sponge;🧴 lotion bottle;🛎️ bellhop bell;🔑 key;🗝️ old key;🚪 door;🪑 chair;🛋️ couch sofa;🛏️ bed;🧸 teddy bear toy;🪆 nesting dolls;🖼️ framed picture;🪞 mirror;🪟 window;🛍️ shopping bags;🛒 shopping cart trolley;🎁 gift present box;🎈 balloon;🎏 carp streamer;🎀 ribbon bow;🎊 confetti ball;🎉 party popper celebration;🧧 red envelope hongbao;✉️ envelope mail letter;📧 email e-mail;📨 incoming envelope;📩 envelope arrow;📤 outbox tray;📥 inbox tray;📦 package parcel box;🏷️ label tag;📪 mailbox closed;📫 mailbox open;📬 mailbox mail;📭 mailbox empty;📮 postbox;📜 scroll;📃 page curl document;📄 page document file;📑 bookmark tabs;🧾 receipt;📊 bar chart graph;📈 chart increasing growth;📉 chart decreasing;🗒️ spiral notepad;🗓️ spiral calendar;📆 tear-off calendar;📅 calendar date;🗑️ wastebasket trash delete;📇 card index;🗃️ card file box;🗳️ ballot box vote;🗄️ file cabinet;📋 clipboard;📁 folder file;📂 open folder;🗂️ card index dividers;🗞️ rolled newspaper;📰 newspaper news;📓 notebook;📔 notebook decorated;📒 ledger book;📕 red book;📗 green book;📘 blue book;📙 orange book;📚 books stack;📖 open book reading;🔖 bookmark;🧷 safety pin;🔗 link chain;📎 paperclip;🖇️ linked paperclips;📐 triangular ruler set square;📏 straight ruler scale;🧮 abacus;📌 pushpin pin;📍 round pushpin location;✂️ scissors cut;🖊️ pen ballpoint;🖋️ fountain pen;✒️ black nib pen;🖌️ paintbrush;🖍️ crayon;📝 memo pencil note;✏️ pencil;🔍 magnifying glass search zoom;🔎 magnifier right;🔒 lock locked secure;🔓 unlock open lock;🔏 lock pen privacy;🔐 lock key secure;🔐 lock closed key",
  "❤️ Symbols & Flags": "❤️ red heart love;🧡 orange heart;💛 yellow heart;💚 green heart;💙 blue heart;💜 purple heart;🖤 black heart;🤍 white heart;🤎 brown heart;💔 broken heart;❣️ heart exclamation;💕 two hearts;💞 revolving hearts;💓 beating heart;💗 growing heart;💖 sparkling heart;💘 heart arrow cupid;💝 heart ribbon gift;💟 heart decoration;☮️ peace symbol;✝️ cross christian;☪️ crescent islam muslim;🕉️ om hindu;☸️ dharma wheel buddhist;✡️ star david jewish;🔯 six pointed star;🕎 menorah;☯️ yin yang;☦️ orthodox cross;🛐 place worship;⛎ ophiuchus;♈ aries zodiac;♉ taurus;♊ gemini;♋ cancer;♌ leo;♍ virgo;♎ libra;♏ scorpio;♐ sagittarius;♑ capricorn;♒ aquarius;♓ pisces;🆔 id identity;⚛️ atom symbol science;🉑 acceptable japanese;☢️ radioactive warning;☣️ biohazard;📴 mobile phone off;📳 vibration mode;🈶 not free japanese;🈚 free japanese;🈸 application japanese;🈺 open business japanese;🈷️ monthly japanese;✴️ eight pointed star;🆚 versus vs;💮 white flower;🉐 bargain japanese;㊙️ secret japanese;㊗️ congratulations japanese;🈴 passing grade japanese;🈵 full japanese;🈹 discount japanese;🈲 prohibited japanese;🅰️ a blood type;🅱️ b blood type;🆎 ab blood type;🆑 cl clear;🅾️ o blood type;🆘 sos help emergency;❌ cross mark wrong no;⭕ circle o correct;🛑 stop sign octagon;⛔ no entry forbidden;📛 name badge;🚫 prohibited no;💯 hundred points perfect score;💢 anger symbol vein;♨️ hot springs onsen;🚷 no pedestrians;🚯 no littering;🚳 no bicycles;🚱 non potable water;🔞 no under eighteen adult;📵 no mobile phones;🚭 no smoking;❗ exclamation mark important;❕ white exclamation;❓ question mark;❔ white question;‼️ double exclamation;⁉️ exclamation question;🔅 dim low brightness;🔆 bright high brightness;〽️ part alternation mark;⚠️ warning caution alert;🚸 children crossing school;🔱 trident emblem;⚜️ fleur de lis;🔰 beginner japanese symbol;♻️ recycling recycle;✅ check mark button done yes;🈯 reserved japanese;💹 chart yen increasing;❇️ sparkle asterisk;✳️ eight spoked asterisk;❎ cross mark button;🌐 globe meridians internet web;💠 diamond dot;Ⓜ️ circled m metro;🌀 cyclone spiral swirl;💤 zzz sleep snore;🏧 atm sign cash;🚾 water closet wc toilet;♿ wheelchair accessible disabled;🅿️ parking p;🛗 elevator lift;🈳 vacancy japanese;🈂️ service charge japanese;🛂 passport control;🛃 customs;🛄 baggage claim luggage;🛅 left luggage;🚹 mens room men;🚺 womens room women;🚼 baby symbol;🚻 restroom toilet;🚮 litter bin trash;🎦 cinema film;📶 signal bars antenna;🈁 here japanese;🔣 symbols input;ℹ️ information info;🔤 letters abc input;🔡 lowercase abcd input;🔠 uppercase abcd input;🆖 ng no good;🆗 ok button okay;🆙 up button;🆒 cool button;🆕 new button;🆓 free button;0️⃣ zero keycap;1️⃣ one keycap;2️⃣ two keycap;3️⃣ three keycap;4️⃣ four keycap;5️⃣ five keycap;6️⃣ six keycap;7️⃣ seven keycap;8️⃣ eight keycap;9️⃣ nine keycap;🔟 ten keycap;🔢 numbers input 1234;#️⃣ hash keycap;*️⃣ asterisk keycap;▶️ play button;⏸️ pause button;⏯️ play pause;⏹️ stop button;⏺️ record button;⏭️ next track fast forward;⏮️ previous track rewind;⏩ fast forward double;⏪ rewind double;⏫ fast up double;⏬ fast down double;◀️ reverse play;🔼 up triangle small;🔽 down triangle small;➡️ right arrow;⬅️ left arrow;⬆️ up arrow;⬇️ down arrow;↗️ up right arrow;↘️ down right arrow;↙️ down left arrow;↖️ up left arrow;↕️ up down arrow;↔️ left right arrow;↪️ right arrow curving left;↩️ left arrow curving right;⤴️ arrow curving up;⤵️ arrow curving down;🔀 shuffle tracks random;🔁 repeat loop;🔂 repeat one single;🔄 counterclockwise arrows refresh reload;🔃 clockwise arrows vertical;🎵 musical note music song;🎶 musical notes;➕ plus add;➖ minus subtract;➗ divide division;✖️ multiply multiplication;♾️ infinity forever;💲 heavy dollar sign money;💱 currency exchange;™️ trademark tm;©️ copyright;®️ registered;〰️ wavy dash;➰ curly loop;➿ double curly loop;🔚 end arrow;🔙 back arrow;🔛 on arrow;🔝 top arrow;🔜 soon arrow;✔️ check mark tick;☑️ check box ballot;🔘 radio button;⚪ white circle;⚫ black circle;🔴 red circle;🔵 blue circle;🟠 orange circle;🟡 yellow circle;🟢 green circle;🟣 purple circle;🟤 brown circle;⬛ black large square;⬜ white large square;🟥 red square;🟧 orange square;🟨 yellow square;🟩 green square;🟦 blue square;🟪 purple square;🟫 brown square;🔶 large orange diamond;🔷 large blue diamond;🔸 small orange diamond;🔹 small blue diamond;🔺 red triangle up;🔻 red triangle down;💠 diamond with dot;🔲 black square button;🔳 white square button;🏁 chequered flag finish race;🚩 triangular flag red;🎌 crossed flags japan;🏴 black flag;🏳️ white flag surrender;🏳️‍🌈 rainbow flag pride;🏴‍☠️ pirate flag skull;🇵🇰 pakistan flag;🇮🇳 india flag;🇧🇩 bangladesh flag;🇦🇪 uae emirates flag;🇸🇦 saudi arabia flag;🇬🇧 uk britain flag;🇺🇸 usa america flag;🇨🇦 canada flag;🇦🇺 australia flag;🇨🇳 china flag;🇯🇵 japan flag;🇰🇷 korea flag;🇹🇷 turkey turkiye flag;🇮🇷 iran flag;🇦🇫 afghanistan flag;🇳🇵 nepal flag;🇱🇰 sri lanka flag;🇶🇦 qatar flag;🇰🇼 kuwait flag;🇲🇾 malaysia flag;🇮🇩 indonesia flag;🇩🇪 germany flag;🇫🇷 france flag;🇮🇹 italy flag;🇪🇸 spain flag",
};
function EmojiPicker() {
  return <Picker data={EMOJI_DATA} idPrefix="emoji" searchPlaceholder="Search: heart, fire, cat, rocket…" />;
}

/* ───────────────────── 22. Symbol Picker ───────────────────── */

const SYMBOL_DATA = {
  "★ Stars & Hearts": "★ black star;☆ white star;✦ four point star sparkle;✧ hollow sparkle;✪ circled star;✫ open star;✬ star;✭ star outline;✮ star;✯ star;✰ star;⭐ star emoji;🌟 glowing star;💫 dizzy star;✨ sparkles shine;❋ asterisk flower;✻ teardrop asterisk;✽ heavy asterisk;✱ heavy asterisk star;✲ asterisk;✳ eight spoke asterisk;✴ eight point star;❂ circled star;✵ pinwheel star;♥ heart suit love;♡ white heart;❤ heavy heart;❥ rotated heart bullet;❦ floral heart;❧ floral heart reversed;ღ georgian heart;დ georgian letter;♥︎ heart suit;💟 heart decoration;♠ spade suit;♣ club suit;♦ diamond suit;♤ white spade;♧ white club;♢ white diamond;⚜ fleur de lis;❀ white flower;✿ black flower;❁ flower;✾ flower asterisk;✼ flower;❃ flower;🌸 cherry blossom flower;🌺 hibiscus flower;🌻 sunflower;🌹 rose flower;🌷 tulip flower;💐 bouquet flowers",
  "→ Arrows": "→ right arrow;← left arrow;↑ up arrow;↓ down arrow;↔ left right arrow;↕ up down arrow;↗ north east arrow;↘ south east arrow;↙ south west arrow;↖ north west arrow;⇒ double right arrow implies;⇐ double left arrow;⇑ double up arrow;⇓ double down arrow;⇔ double left right arrow iff;⇕ double up down;➔ heavy arrow right;➜ heavy round arrow;➤ arrowhead right;➢ arrowhead;➣ arrowhead;➥ arrow;➦ arrow;➧ arrow;➨ arrow;➩ arrow;➪ arrow;➫ arrow;➬ arrow;➭ arrow;➮ arrow;➯ arrow;➱ arrow;➲ circled arrow;↪ hook arrow right;↩ hook arrow left;⤴ arrow curving up;⤵ arrow curving down;⤶ arrow;⤷ arrow;⤸ arrow;⤹ arrow;⤺ arrow;⤻ arrow;⤼ arrow;⤽ arrow;⤾ arrow;⤿ arrow;⟶ long right arrow;⟵ long left arrow;⟷ long left right;⟹ long double right;⟸ long double left;⟺ long double iff;↺ anticlockwise open circle arrow;↻ clockwise open circle arrow;⟲ anticlockwise gapped circle;⟳ clockwise gapped circle;⇄ right arrow over left;⇆ left arrow over right;⇇ left paired arrows;⇈ up paired arrows;⇉ right paired arrows;⇊ down paired arrows;⇋ left harpoon over right;⇌ right harpoon over left;⇍ left double stroke;⇎ left right double stroke;⇏ right double stroke;⇐ left double;⇒ right double;⇔ iff;⇕ up down double;⇖ north west double;⇗ north east double;⇘ south east double;⇙ south west double;⇚ left triple arrow;⇛ right triple arrow;⇜ left squiggle arrow;⇝ right squiggle arrow;⇞ up double stroke;⇟ down double stroke;⇠ left dashed arrow;⇡ up dashed arrow;⇢ right dashed arrow;⇣ down dashed arrow;⇤ left arrow bar;⇥ right arrow bar;⇦ left white arrow;⇧ up white arrow;⇨ right white arrow;⇩ down white arrow;⇪ up white arrow bar;⏎ return symbol enter;⌫ delete backspace erase;⌦ delete forward;⇱ north west arrow corner;⇲ south east arrow corner;⇳ up down white arrow",
  "✓ Checks & Marks": "✓ check tick correct yes;✔ heavy check tick;☑ ballot box check;☒ ballot box x;✗ ballot x wrong no;✘ heavy ballot x;✕ multiplication x close;✖ heavy multiplication x;✚ heavy greek cross plus;✛ open centre cross;✜ heavy open centre cross;✝ latin cross;✞ shadowed cross;✟ outlined cross;✠ maltese cross;✡ star of david;✢ four teardrop asterisk;✣ four balloon asterisk;✤ heavy four balloon;✥ four club asterisk;✦ sparkle star;✧ hollow sparkle;✩ stress star;✪ circled white star;✫ open centre black star;✬ black centre white star;✭ outlined black star;✮ heavy outlined star;✯ pinwheel star;✰ shadowed white star;✱ heavy asterisk;✲ open centre asterisk;✳ eight spoked asterisk;✴ eight pointed star;✵ pinwheel star;✶ six pointed star;✷ eight pointed rectilinear;✸ heavy eight pointed;✹ twelve pointed star;✺ sixteen pointed asterisk;✻ teardrop spoked asterisk;✼ open centre teardrop;✽ heavy teardrop spoked;✾ six petalled flower;✿ black florette flower;❀ white florette;❁ eight petalled flower;❂ circled open centre;❃ heavy teardrop pinwheel;❄ snowflake;❅ tight trifoliate snowflake;❆ heavy chevron snowflake;❇ sparkle;❈ heavy sparkle;❉ balloon spoked asterisk;❊ eight teardrop propeller;❋ heavy eight teardrop;☐ ballot box empty checkbox;☑ ballot box check done;☒ ballot box x;☓ saltire cross;☔ umbrella rain;☕ hot beverage coffee;☖ shogi piece;☗ shogi piece;☘ shamrock clover;☙ reversed rotated floral heart;☚ left pointing index hand;☛ right pointing index;☜ white left pointing index;☝ white up pointing index;☞ white right pointing index;☟ white down pointing index;☠ skull crossbones danger;☡ caution sign;☢ radioactive sign;☣ biohazard sign;☤ caduceus medical;☥ ankh egyptian life;☦ orthodox cross;☧ chi rho;☨ cross of lorraine;☩ cross of jerusalem;☪ star crescent islam;☫ farsi symbol;☬ adi shakti sikh;☭ hammer sickle communism;☮ peace symbol;☯ yin yang balance;☰ trigram heaven;☱ trigram lake;☲ trigram fire;☳ trigram thunder;☴ trigram wind;☵ trigram water;☶ trigram mountain;☷ trigram earth;☸ wheel of dharma;☹ frowning face sad;☺ smiling face happy;☻ black smiling face;☼ white sun weather;☽ first quarter moon;☾ last quarter moon;☿ mercury;♀ female venus woman;♁ earth;♂ male mars man;♃ jupiter;♄ saturn;♅ uranus;♆ neptune;♇ pluto;♈ aries ram;♉ taurus bull;♊ gemini twins;♋ cancer crab;♌ leo lion;♍ virgo virgin;♎ libra scales;♏ scorpius scorpion;♐ sagittarius archer;♑ capricorn goat;♒ aquarius water;♓ pisces fish;♔ white chess king;♕ white chess queen;♖ white chess rook;♗ white chess bishop;♘ white chess knight;♙ white chess pawn;♚ black chess king;♛ black chess queen;♜ black chess rook;♝ black chess bishop;♞ black chess knight;♟ black chess pawn;♠ spade suit cards;♡ heart suit;♢ diamond suit;♣ club suit;♤ white spade;♥ black heart;♦ black diamond;♧ white club;♨ hot springs onsen;♩ quarter note music;♪ eighth note music;♫ beamed eighth notes;♬ beamed sixteenth notes;♭ music flat sign;♮ music natural sign;♯ music sharp sign;♰ western syriac cross;♱ eastern syriac cross;♲ universal recycling;♳ recycling type plastic;♴ recycling;♵ recycling;♶ recycling;♷ recycling;♸ recycling;♹ recycling;♺ recycling;♻ recycling symbol recycle;♼ recycled paper;♽ partially recycled paper;♾ permanent paper sign infinity;♿ wheelchair symbol accessible",
  "₹ Currency": "$ dollar sign money;¢ cent sign;£ pound sterling british;¤ currency generic;¥ yen yuan japan china;₹ indian rupee;₨ rupee pakistan sri lanka;₩ won korea;₽ ruble russia;€ euro europe;₺ lira turkey turkiye;₴ hryvnia ukraine;₸ tenge kazakhstan;₼ manat azerbaijan;₾ lari georgia;₿ bitcoin crypto;₵ cedi ghana;₡ colon costa rica;₢ cruzeiro brazil;₣ franc french;₤ lira old;₦ naira nigeria;₧ peseta spain;₪ shekel israel;₫ dong vietnam;₭ kip laos;₮ tugrik mongolia;₯ drachma greece;₰ german penny;₱ peso philippines;₲ guarani paraguay;₳ austral argentina;₴ hryvnia;₵ cedi;₶ livre tournois;₷ spesmilo;₸ tenge;₹ rupee india;₺ lira;₻ nordic mark;₼ manat;₽ ruble;₾ lari;₿ bitcoin",
  "π Math & Science": "+ plus add;− minus subtract;- hyphen minus;× multiply times;÷ divide division;± plus minus;∓ minus plus;∞ infinity forever endless;√ square root radical;∛ cube root;∜ fourth root;π pi constant;Σ sigma sum total;∑ n-ary summation sum;∏ product pi;∐ coproduct;∫ integral calculus;∬ double integral;∭ triple integral;∮ contour integral;∂ partial derivative;∇ nabla gradient del;∆ increment delta triangle;Δ greek delta capital;α alpha;β beta;γ gamma;δ delta small;ε epsilon;ζ zeta;η eta;θ theta angle;λ lambda;μ mu micro;ν nu;ξ xi;ρ rho;σ sigma small;τ tau;φ phi golden;χ chi;ψ psi;ω omega small;Ω omega capital ohm;≈ approximately equal almost;≠ not equal;≡ identical equivalent congruent;≤ less than or equal;≥ greater than or equal;< less than;> greater than;≪ much less than;≫ much greater than;∝ proportional to;∴ therefore;∵ because since;∠ angle;∟ right angle;° degree temperature angle;′ prime feet arcminute;″ double prime inches;‰ per mille thousand;‱ per ten thousand;∅ empty set null;∈ element of belongs;∉ not element;∋ contains member;⊂ subset of;⊃ superset of;⊆ subset or equal;⊇ superset or equal;∪ union or;∩ intersection and;∧ logical and wedge;∨ logical or vee;¬ not negation;⇒ implies therefore;⇔ if and only if iff;∀ for all universal;∃ there exists existential;∄ there does not exist;⊕ direct sum xor circled plus;⊗ tensor product circled times;⊥ perpendicular orthogonal bottom;∥ parallel to;∦ not parallel;∼ tilde similar operator;≃ asymptotically equal;≅ congruent approximately;≆ not congruent;≇ neither approximately;≉ not almost equal;≊ almost equal or equal;≋ triple tilde;≌ all equal;≍ equivalent to;≎ geometrically equivalent;≏ difference between;≐ approaches limit;≑ geometrically equal;≒ approximately equal image;≓ image of approximately;≔ colon equals defined;≕ equals colon;≖ ring in equal;≗ ring equal;≘ corresponds to;≙ estimates;≚ equiangular;≛ star equals;≜ delta equal definition;≝ equal by definition;≞ measured by;≟ questioned equal;≠ not equal;≡ identical;≢ not identical;≣ strict equivalent;≤ less equal;≥ greater equal;≦ less over equal;≧ greater over equal;≨ less but not equal;≩ greater but not equal;≪ much less;≫ much greater;≬ between;≭ not equivalent;≮ not less than;≯ not greater than;≰ neither less nor equal;≱ neither greater nor equal;≲ less similar;≳ greater similar;≴ neither less nor similar;≵ neither greater nor similar;≶ less or greater;≷ greater or less;≸ neither less nor greater;≹ neither greater nor less;≺ precedes;≻ succeeds;≼ precedes or equal;≽ succeeds or equal;≾ precedes or equivalent;≿ succeeds or equivalent;⊀ does not precede;⊁ does not succeed;⊂ subset;⊃ superset;⊄ not subset;⊅ not superset;⊆ subset equal;⊇ superset equal;⊈ neither subset nor equal;⊉ neither superset nor equal;⊊ subset not equal;⊋ superset not equal;⊌ multiset;⊍ multiset multiplication;⊎ multiset union;⊏ square image original;⊐ square original image;⊑ square image equal;⊒ square original equal;⊓ square cap intersection;⊔ square cup union;⊕ circled plus xor;⊖ circled minus;⊗ circled times;⊘ circled division slash;⊙ circled dot operator;⊚ circled ring operator;⊛ circled asterisk operator;⊜ circled equals;⊝ circled dash;⊞ squared plus;⊟ squared minus;⊠ squared times;⊡ squared dot operator;⊢ right tack proves;⊣ left tack;⊤ down tack top;⊥ up tack bottom perpendicular;⊦ assertion;⊧ models;⊨ true satisfies;⊩ forces;⊪ triple vertical bar turnstile;⊫ double vertical bar;⊬ does not prove;⊭ not true;⊮ does not force;⊯ negated double vertical;⊰ precedes under relation;⊱ succeeds under relation;⊲ normal subgroup of;⊳ contains normal subgroup;⊴ normal subgroup equal;⊵ contains normal subgroup equal;⊶ original of;⊷ image of;⊸ multimap;⊹ hermitian conjugate;⊺ intercalate;⊻ xor exclusive or;⊼ nand;⊽ nor;⊾ right angle arc;⊿ right triangle",
  "© Punctuation & Legal": "© copyright;® registered trademark;™ trademark tm;℗ sound recording copyright;℠ service mark;° degree;§ section sign paragraph;¶ pilcrow paragraph mark;† dagger footnote;‡ double dagger;• bullet point dot;· middle dot interpunct;… ellipsis dots;‥ two dot leader;— em dash long;– en dash range;― horizontal bar quotation dash;‾ overline macron;_ underscore low line;‗ double low line;‘ left single quote;’ right single quote apostrophe;‚ single low quote;‛ single high reversed quote;“ left double quote;” right double quote;„ double low quote;‟ double high reversed quote;‹ single left guillemet;› single right guillemet;« left guillemet quote;» right guillemet quote;¿ inverted question spanish;¡ inverted exclamation spanish;‽ interrobang;⁂ asterism;⁃ hyphen bullet;⁄ fraction slash;⁅ left square bracket quill;⁆ right square bracket quill;⁇ double question mark;⁈ question exclamation;⁉ exclamation question;⁊ tironian et;⁋ reversed pilcrow;⁌ black leftwards bullet;⁍ black rightwards bullet;⁎ low asterisk;⁏ reversed semicolon;⁐ close up;⁑ two asterisks aligned;⁒ commercial minus;⁓ swung dash;⁔ inverted undertie;⁕ flower punctuation;⁖ three dot punctuation;⁗ quadruple prime;⁘ four dot punctuation;⁙ five dot punctuation;⁚ two dot punctuation;⁛ four dot mark;⁜ dotted cross;⁝ tricolon;⁞ vertical four dots;№ numero number sign;℀ account of;℁ addressed subject;℃ degree celsius temperature;℄ centre line;℅ care of;℆ cada una;ℇ euler constant;℈ scruple;℉ degree fahrenheit;ℊ script small g;ℋ script capital h;ℌ black letter capital h;ℍ double struck capital h;ℎ planck constant;ℏ planck constant over;ℐ script capital i;ℑ black letter capital i imaginary;ℒ script capital l laplace;ℓ script small l litre;℔ lb bar symbol pound;ℕ double struck capital n natural;№ numero;℗ sound recording;℘ script capital p weierstrass;ℙ double struck capital p prime;ℚ double struck capital q rational;ℛ script capital r;ℜ black letter capital r real;ℝ double struck capital r real numbers;℞ prescription take rx;℟ response;℠ service mark;℡ telephone sign;™ trademark;℣ versicle;ℤ double struck capital z integer;℥ ounce sign;Ω ohm sign resistance;℧ inverted ohm mho;ℨ black letter capital z;℩ turned greek iota;K kelvin sign temperature;Å angstrom sign;ℬ script capital b;ℭ black letter capital c;℮ estimated symbol e mark;ℯ script small e euler;ℰ script capital e;ℱ script capital f;Ⅎ turned capital f;ℳ script capital m;ℴ script small o;ℵ alef symbol infinity;ℶ bet symbol;ℷ gimel symbol;ℸ dalet symbol;ℹ information source info;℺ rotated capital q;℻ facsimile sign fax;ℼ double struck small pi;ℽ double struck small gamma;ℾ double struck capital gamma;ℿ double struck capital pi;⅀ n-ary summation;⅁ turned sans capital g;⅂ turned sans capital l;⅃ reversed sans capital l;⅄ turned sans capital y;ⅅ double struck italic capital d;ⅆ double struck italic small d;ⅇ double struck italic small e;ⅈ double struck italic small i;ⅉ double struck italic small j;⅊ property line;⅋ turned ampersand and;⅌ per sign;⅍ aktieselskab;ⅎ turned small f;⅏ symbol for samaritan source",
  "◆ Shapes": "■ black square;□ white square;▢ white square rounded;▣ white square containing black;▤ square horizontal fill;▥ square vertical fill;▦ square orthogonal crosshatch;▧ square upper left diagonal;▨ square upper right to lower left;▩ square diagonal crosshatch;▪ black small square;▫ white small square;▬ black rectangle;▭ white rectangle;▮ black vertical rectangle;▯ white vertical rectangle;▰ black parallelogram;▱ white parallelogram;▲ black up triangle;△ white up triangle;▴ black up small triangle;▵ white up small triangle;▶ black right triangle play;▷ white right triangle;▸ black right small triangle;▹ white right small triangle;► black right pointer;▻ white right pointer;▼ black down triangle;▽ white down triangle;▾ black down small triangle;▿ white down small triangle;◀ black left triangle;◁ white left triangle;◂ black left small triangle;◃ white left small triangle;◄ black left pointer;◅ white left pointer;◆ black diamond;◇ white diamond;◈ white diamond containing black;◉ fisheye target bullseye;◊ lozenge diamond;○ white circle;◌ dotted circle;◍ circle vertical fill;◎ bullseye circle;● black circle;◐ circle left half black;◑ circle right half black;◒ circle lower half black;◓ circle upper half black;◔ circle upper right quadrant;◕ circle all but upper left;◖ left half black circle;◗ right half black circle;◘ inverse bullet;◙ inverse white circle;◚ upper half inverse white;◛ lower half inverse white;◜ upper left quadrant arc;◝ upper right quadrant arc;◞ lower right quadrant arc;◟ lower left quadrant arc;◠ upper half circle;◡ lower half circle;◢ black lower right triangle;◣ black lower left triangle;◤ black upper left triangle;◥ black upper right triangle;◦ white bullet;◧ square left half black;◨ square right half black;◩ square upper left diagonal half;◪ square lower right diagonal half;◫ square vertical bisecting;◬ white up triangle dot;◭ up triangle left half black;◮ up triangle right half black;◯ large circle;◰ white square upper left quadrant;◱ white square lower left quadrant;◲ white square lower right quadrant;◳ white square upper right quadrant;◴ white circle upper left quadrant;◵ white circle lower left quadrant;◶ white circle lower right quadrant;◷ white circle upper right quadrant;◸ upper left triangle;◹ upper right triangle;◺ lower left triangle;◻ white medium square;◼ black medium square;◽ white medium small square;◾ black medium small square;◿ lower right triangle",
  "✿ Decorative": "✿ flower black;❀ flower white;❁ flower eight petal;✾ flower six petal;✽ flower teardrop;✼ flower open centre;❃ flower pinwheel;❋ flower heavy eight;✻ flower teardrop asterisk;❊ flower propeller;❉ flower balloon;❈ sparkle heavy;❇ sparkle;✦ sparkle four point;✧ sparkle hollow;⋆ star operator;✩ star stress;✪ star circled;✫ star open centre;✬ star black centre;✭ star outlined;✮ star heavy outlined;✯ star pinwheel;✰ star shadowed;✱ asterisk heavy;✲ asterisk open centre;✳ asterisk eight spoked;✴ star eight pointed;✵ star pinwheel;✶ star six pointed;✷ star eight rectilinear;✸ star heavy eight;✹ star twelve pointed;✺ asterisk sixteen pointed;✻ asterisk teardrop;✼ asterisk open teardrop;✽ asterisk heavy teardrop;✾ flower six petalled;✿ florette black;❀ florette white;❁ flower eight petalled;❂ star circled open;❃ pinwheel heavy;❄ snowflake;❅ snowflake tight;❆ snowflake heavy chevron;❇ sparkle;❈ sparkle heavy;❉ asterisk balloon;❊ propeller eight teardrop;❋ propeller heavy;❖ black diamond minus white;❘ light vertical bar;❙ medium vertical bar;❚ heavy vertical bar;❛ single turned comma quote;❜ single comma quote;❝ heavy double turned comma;❞ heavy double comma;❟ heavy single turned comma;❠ heavy single comma;❡ curved stem paragraph;❢ heavy exclamation heart;❣ heavy heart exclamation;❤ heavy black heart;❥ rotated floral heart;❦ floral heart;❧ rotated floral heart;❨ medium left parenthesis;❩ medium right parenthesis;❪ medium flattened left parenthesis;❫ medium flattened right parenthesis;❬ medium left pointing angle bracket;❭ medium right pointing angle;❮ heavy left pointing angle;❯ heavy right pointing angle;❰ heavy left pointing angle ornament;❱ heavy right pointing angle ornament;❲ light left tortoise shell bracket;❳ light right tortoise shell;❴ medium left curly bracket ornament;❵ medium right curly bracket;❶ dingbat negative circled one;❷ dingbat negative circled two;❸ dingbat negative circled three;❹ dingbat negative circled four;❺ dingbat negative circled five;❻ dingbat negative circled six;❼ dingbat negative circled seven;❽ dingbat negative circled eight;❾ dingbat negative circled nine;❿ dingbat negative circled ten;➀ dingbat circled sans one;➁ dingbat circled sans two;➂ dingbat circled sans three;➃ dingbat circled sans four;➄ dingbat circled sans five;➅ dingbat circled sans six;➆ dingbat circled sans seven;➇ dingbat circled sans eight;➈ dingbat circled sans nine;➉ dingbat circled sans ten;➊ dingbat negative circled sans one;➋ dingbat negative circled sans two;➌ dingbat negative circled sans three;➍ dingbat negative circled sans four;➎ dingbat negative circled sans five;➏ dingbat negative circled sans six;➐ dingbat negative circled sans seven;➑ dingbat negative circled sans eight;➒ dingbat negative circled sans nine;➓ dingbat negative circled sans ten;➔ heavy wide headed right arrow;➘ heavy south east arrow;➙ heavy right arrow;➚ heavy north east arrow;➛ drafting point right arrow;➜ heavy round tipped right arrow;➝ triangle headed right arrow;➞ heavy triangle headed right;➟ dashed triangle headed right;➠ heavy dashed triangle headed;➡ black rightwards arrow;➢ three dimensional top lighted;➣ three dimensional bottom lighted;➤ black rightwards arrowhead;➥ heavy black curved down right;➦ heavy black curved up right;➧ squat black rightwards arrow;➨ heavy concave pointed black;➩ right shaded white arrow;➪ left shaded white arrow;➫ back tilted shadowed white;➬ front tilted shadowed white;➭ heavy lower right shadowed;➮ heavy upper right shadowed;➯ notched lower right shadowed;➱ notched upper right shadowed;➲ circled heavy white arrow;➳ white feathered right arrow;➴ black feathered south east;➵ black feathered right arrow;➶ black feathered north east;➷ heavy black feathered south east;➸ heavy black feathered right;➹ heavy black feathered north east;➺ teardrop barbed right arrow;➻ heavy teardrop shanked right;➼ wedge tailed right arrow;➽ heavy wedge tailed right;➾ open outlined right arrow;➿ double curly loop;⟀ three dimensional angle;⟁ white triangle containing small;⟂ perpendicular;⟃ open subset;⟄ open superset;⟅ left s shaped bag delimiter;⟆ right s shaped bag;⟇ or with dot inside;⟈ reverse solidus preceding subset;⟉ superset preceding solidus;⟊ vertical bar with horizontal stroke;⟋ mathematical rising diagonal;⟍ mathematical falling diagonal;⟎ squared logical and;⟏ squared logical or;⟐ white diamond with centred dot;⟑ and with dot;⟒ element of opening upwards;⟓ lower right corner with dot;⟔ upper left corner with dot;⟕ left outer join;⟖ right outer join;⟗ full outer join;⟘ large up tack;⟙ large down tack;⟚ left and right double turnstile;⟛ left and right tack;⟜ left multimap;⟝ long right tack;⟞ long left tack;⟟ up tack with circle above;⟠ lozenge divided by horizontal;⟡ white concave sided diamond;⟢ white concave sided diamond tick;⟣ white concave sided diamond tick left;⟤ white square with leftwards tick;⟥ white square with rightwards tick;⟦ mathematical left white square bracket;⟧ mathematical right white square;⟨ mathematical left angle bracket;⟩ mathematical right angle bracket;⟪ mathematical left double angle;⟫ mathematical right double angle;⟬ mathematical left white tortoise;⟭ mathematical right white tortoise;⟮ mathematical left flattened parenthesis;⟯ mathematical right flattened parenthesis;⟰ upward quadruple arrow;⟱ downward quadruple arrow;⟲ anticlockwise gapped circle arrow;⟳ clockwise gapped circle arrow;⟴ right arrow with circled plus;⟵ long leftwards arrow;⟶ long rightwards arrow;⟷ long left right arrow;⟸ long leftwards double arrow;⟹ long rightwards double arrow;⟺ long left right double arrow;⟻ long leftwards arrow from bar;⟼ long rightwards arrow from bar;⟽ long leftwards double arrow from bar;⟾ long rightwards double arrow from bar;⟿ long rightwards squiggle arrow",
};
function SymbolPicker() {
  return <Picker data={SYMBOL_DATA} idPrefix="symbol" searchPlaceholder="Search: star, arrow, rupee, check…" />;
}

/* ───────────────────── 23. ASCII Art Generator ───────────────────── */

/* Hand-built 5-row block font. Rows separated by "/", "#" = filled. */
const ASCII_FONT = {
  A: " ### /#   #/#####/#   #/#   #",
  B: "#### /#   #/#### /#   #/#### ",
  C: " ####/#    /#    /#    / ####",
  D: "#### /#   #/#   #/#   #/#### ",
  E: "#####/#    /#### /#    /#####",
  F: "#####/#    /#### /#    /#    ",
  G: " ####/#    /#  ##/#   #/ ####",
  H: "#   #/#   #/#####/#   #/#   #",
  I: "#####/  #  /  #  /  #  /#####",
  J: "#####/    #/    #/#   #/ ### ",
  K: "#   #/#  # /###  /#  # /#   #",
  L: "#    /#    /#    /#    /#####",
  M: "#   #/## ##/# # #/#   #/#   #",
  N: "#   #/##  #/# # #/#  ##/#   #",
  O: " ### /#   #/#   #/#   #/ ### ",
  P: "#### /#   #/#### /#    /#    ",
  Q: " ### /#   #/#   #/#  # / ## #",
  R: "#### /#   #/#### /#  # /#   #",
  S: " ####/#    / ### /    #/#### ",
  T: "#####/  #  /  #  /  #  /  #  ",
  U: "#   #/#   #/#   #/#   #/ ### ",
  V: "#   #/#   #/#   #/ # # /  #  ",
  W: "#   #/#   #/# # #/## ##/#   #",
  X: "#   #/ # # /  #  / # # /#   #",
  Y: "#   #/ # # /  #  /  #  /  #  ",
  Z: "#####/   # /  #  / #   /#####",
  0: " ### /#  ##/# # #/##  #/ ### ",
  1: "  #  / ##  /  #  /  #  /#####",
  2: " ### /#   #/   # /  #  /#####",
  3: "#####/   # /  ## /   # /#####",
  4: "   # /  ## / # # /#####/   # ",
  5: "#####/#    /#### /    #/#### ",
  6: " ### /#    /#### /#   #/ ### ",
  7: "#####/    #/   # /  #  /  #  ",
  8: " ### /#   #/ ### /#   #/ ### ",
  9: " ### /#   #/ ####/    #/ ### ",
  " ": "   /   /   /   /   ",
  "!": " # / # / # /   / # ",
  "?": " ### /#   #/   # /     /  #  ",
  ".": "   /   /   /   / # ",
  ",": "   /   /   / # /#  ",
  "'": " # / # /   /   /   ",
  "-": "     /     /#####/     /     ",
  "+": "     /  #  /#####/  #  /     ",
  "=": "     /#####/     /#####/     ",
  ":": "   / # /   / # /   ",
  ";": "   / # /   / # /#  ",
  "(": "   #/  # / #  /  # /   #",
  ")": "#   / #  /  # / #  /#   ",
  "/": "    #/   # /  #  / #   /#    ",
  "\\": "#    / #   /  #  /   # /    #",
  "*": "     /# # #/ ### /# # #/     ",
  "#": " # # /#####/ # # /#####/ # # ",
  "@": " ### /#   #/# ###/#    / ####",
  "&": " ##  /#  # / # # /#  # / ## #",
  "%": "##  #/## # /  #  / # ##/#  ##",
  "$": "  #  / ####/# #  /  # #/#### ",
  "_": "     /     /     /     /#####",
  "<": "   # /  #  / #   /  #  /   # ",
  ">": " #   /  #  /   # /  #  / #   ",
};
function renderAscii(text, fill, maxChars) {
  const clean = String(text || "").toUpperCase();
  if (!clean.trim()) return "";
  const words = clean.split(/\s+/).filter(Boolean);
  const chunks = [];
  let current = "";
  for (const word of words) {
    if (word.length > maxChars) {
      if (current) { chunks.push(current); current = ""; }
      for (let i = 0; i < word.length; i += maxChars) chunks.push(word.slice(i, i + maxChars));
    } else if (!current) current = word;
    else if ((current + " " + word).length <= maxChars) current += " " + word;
    else { chunks.push(current); current = word; }
  }
  if (current) chunks.push(current);
  return chunks.map((chunk) => {
    const glyphs = [...chunk].map((ch) => (ASCII_FONT[ch] || "     /     /  #  /     /     ").split("/"));
    return [0, 1, 2, 3, 4]
      .map((row) => glyphs.map((g) => g[row].replace(/#/g, fill)).join(" ").replace(/\s+$/, ""))
      .join("\n");
  }).join("\n\n");
}
function AsciiArtGenerator() {
  const [text, setText] = useState("HAMZIX");
  const [fill, setFill] = useState("#");
  const [width, setWidth] = useState("10");
  const art = useMemo(
    () => renderAscii(text, fill || "#", clamp(Math.round(num(width) || 10), 3, 24)),
    [text, fill, width]
  );
  const unsupported = [...new Set([...String(text).toUpperCase()].filter((c) => c.trim() && !ASCII_FONT[c]))];
  return (
    <div className="widget">
      <div className="row">
        <TextField id="aa-text" label="Your text" value={text} onChange={setText} placeholder="e.g. HELLO 2027" />
        <SelectField id="aa-fill" label="Fill character" value={fill} onChange={setFill}
          choices={[["#", "# hash"], ["█", "█ block"], ["*", "* star"], ["@", "@ at"], ["+", "+ plus"], ["=", "= equals"], ["X", "X letter"], ["♥", "♥ heart"]]} />
        <NumField id="aa-width" label="Letters per line" value={width} onChange={setWidth} min="3" max="24" step="1" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setText("HAMZIX TECH")}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => setText("")}>↺ Clear</button>
      </div>
      {unsupported.length > 0 && (
        <div className="note-box">
          These characters are not in the font and show as a dot: {unsupported.join(" ")}. Supported: A–Z, 0–9 and ! ? . , ' - + = : ; ( ) / \ * # @ &amp; % $ _ &lt; &gt;
        </div>
      )}
      {!art
        ? <p className="hint">Type some text above to generate ASCII banner art.</p>
        : <pre className="output-box mono" aria-live="polite" style={{ overflowX: "auto", lineHeight: 1.15, fontSize: 13 }}>{art}</pre>}
      <div className="btn-row">
        <CopyButton text={art} label="Copy ASCII art" />
        <button type="button" className="btn secondary small" disabled={!art}
          onClick={() => downloadText(art, "ascii-art.txt")}>⬇ Download .txt</button>
      </div>
      <p className="hint">Paste it where a monospace font is used — code comments, README files, terminals — or the columns will misalign.</p>
    </div>
  );
}

/* ───────────────────────── export ───────────────────────── */

export const widgetsMasterE = {
  "quotation-generator": QuotationGenerator,
  "receipt-generator": ReceiptGenerator,
  "payslip-generator": PayslipGenerator,
  "budget-planner": BudgetPlanner,
  "expense-tracker": ExpenseTracker,
  "net-worth-calculator": NetWorthCalculator,
  "credit-card-payoff-calculator": CreditCardPayoffCalculator,
  "price-tag-generator": PriceTagGenerator,
  "employee-id-card-generator": EmployeeIdCardGenerator,
  "school-timetable-generator": SchoolTimetableGenerator,
  "experience-letter-generator": ExperienceLetterGenerator,
  "resignation-letter-generator": ResignationLetterGenerator,
  "photo-collage-maker": PhotoCollageMaker,
  "logo-maker": LogoMaker,
  "banner-maker": BannerMaker,
  "flyer-maker": FlyerMaker,
  "image-filters": ImageFilters,
  "color-shades-generator": ColorShadesGenerator,
  "print-size-calculator": PrintSizeCalculator,
  "paper-size-converter": PaperSizeConverter,
  "emoji-picker": EmojiPicker,
  "symbol-picker": SymbolPicker,
  "ascii-art-generator": AsciiArtGenerator,
};
