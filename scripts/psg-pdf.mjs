// Build the B Corp public-record PDFs from the same JSON the pages render.
//
//   node scripts/psg-pdf.mjs          -> public/psg/*.pdf  (+ .html)
//   node scripts/psg-pdf.mjs --png    -> also public/psg/preview/page-N.png
//
// Four A4 documents:
//   purpose-1.1.1      /purpose                 Compliance Criteria 1.1.1
//   psg-2.1.1          /stakeholders  § 2.1.1   identified & prioritized
//   psg-2.1.2          /stakeholders  § 2.1.2   engaged in decision-making
//   psg-2.1.3          /stakeholders  § 2.1.3   engagement mechanisms
//
// The HTML is written next to the PDF so the documents stay printable and
// reviewable without a build step. Re-run this after editing data/purpose.json
// or data/stakeholders.json — the site and the PDFs share one source.
import { createRequire } from "node:module"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..")
const outDir = path.join(root, "public", "psg")

const read = (p) => JSON.parse(readFileSync(path.join(root, p), "utf8"))
const purpose = read("data/purpose.json")
const stakeholders = read("data/stakeholders.json")
const grievance = read("data/grievance.json")
const grievanceLog = read("data/grievance-log.json")
const company = read("data/company.json")

/* ---------------- document identity ---------------- */

const ORG = company.eu.sections.registration.fields.find((f) => f.key === "companyName").value
const CONTACT = "hi@kindhealth.com"
const DOMAIN = "www.kindhealth.com"
const VERSION = "1.0"
// Bump when the published content changes, so printed copies stay traceable.
const PUBLISHED = "11 November 2026"

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const pill = (text, solid = false) =>
  `<span class="pill${solid ? " solid" : ""}">${esc(text)}</span>`

const chips = (items) => `<div class="chips">${items.map((i) => pill(i)).join("")}</div>`

/* Split an array into chunks of n — one chunk per printable grid row. */
const chunk = (arr, n) =>
  arr.reduce((acc, x, i) => {
    if (i % n === 0) acc.push([])
    acc[acc.length - 1].push(x)
    return acc
  }, [])

/* Cards -> unbreakable row blocks. cols = cards per row. */
const gridRows = (cards, cols) =>
  chunk(cards, cols)
    .map((row) => `<div class="grid c${cols} avoid">${row.join("")}</div>`)
    .join("")

const dashList = (items) =>
  `<ul class="dash">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`

const section = ({ eyebrow, pill: p, title, lede, body, tone }) => `
  <section class="sec${tone ? ` tone-${tone}` : ""}">
    <div class="sec-head">
      <span class="eyebrow"><i class="dot"></i>${esc(eyebrow)}</span>
      ${p ? pill(p) : ""}
    </div>
    <h2>${esc(title)}</h2>
    ${lede ? `<p class="lede">${esc(lede)}</p>` : ""}
    ${body || ""}
  </section>`

const criteriaTable = (rows, current) => `
  <table class="crit">
    <thead><tr><th>Ref</th><th>Requirement</th><th>Where satisfied</th></tr></thead>
    <tbody>
      ${rows
        .map(
          (r) => `<tr${r.ref === current ? ' class="current"' : ""}>
            <td class="ref">${esc(r.ref)}</td>
            <td>${esc(r.requirement)}</td>
            <td class="where">${esc(r.where)}</td>
          </tr>`,
        )
        .join("")}
    </tbody>
  </table>`

/* ---------------- 1.1.1 — purpose ---------------- */

const society = purpose.impact.society
const environment = purpose.impact.environment

const purposeBody = [
  section({
    eyebrow: purpose.statement.eyebrow,
    pill: purpose.statement.criteriaPill,
    title: "The statement, adopted verbatim.",
    body: `<blockquote class="quote">${esc(purpose.statement.quote)}</blockquote>
      <p class="attr">${esc(purpose.statement.attribution)}</p>`,
  }),
  section({
    eyebrow: purpose.impact.eyebrow,
    pill: purpose.impact.criteriaPill,
    title: purpose.impact.title,
    lede: purpose.impact.lead,
    body: gridRows(
      [society, environment].flatMap((group) =>
        group.items.map(
          (item, i) => `<article class="card">
            <div class="meta">${esc(group.tag)} · ${String(i + 1).padStart(2, "0")}</div>
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.body)}</p>
          </article>`,
        ),
      ),
      2,
    ),
  }),
  section({
    eyebrow: purpose.strategy.eyebrow,
    pill: purpose.strategy.criteriaPill,
    title: purpose.strategy.title,
    lede: purpose.strategy.lead,
    body: gridRows(
      purpose.strategy.pillars.map(
        (p, i) => `<article class="card">
          <div class="meta accent">${String(i + 1).padStart(2, "0")}</div>
          <h3>${esc(p.pillar)}</h3>
          <p>${esc(p.practice)}</p>
          <hr class="rule">
          <div class="meta">Business relevance</div>
          <p>${esc(p.relevance)}</p>
        </article>`,
      ),
      2,
    ),
  }),
  section({
    eyebrow: purpose.governance.eyebrow,
    pill: purpose.governance.criteriaPill,
    title: purpose.governance.title,
    lede: purpose.governance.lead,
    tone: "dark",
    body: `<dl class="gov">
      ${purpose.governance.rows
        .map(
          (row) => `<div class="gov-row">
            <dt>${esc(row.label)}</dt>
            <dd>${esc(row.value)}</dd>
          </div>`,
        )
        .join("")}
    </dl>`,
  }),
  section({
    eyebrow: purpose.availability.eyebrow,
    pill: purpose.availability.criteriaPill,
    title: purpose.availability.title,
    lede: purpose.availability.lead,
    body: `${criteriaTable(
      purpose.availability.criteriaMap.map((r) => ({
        ref: `1.1.1 (${r.letter})`,
        requirement: r.requirement,
        where: r.where,
      })),
    )}
    <p class="note">${esc(purpose.availability.body)}</p>
    <code class="url">https://${DOMAIN}/purpose</code>`,
  }),
].join("")

/* ---------------- PSG 2.1 — three parts ---------------- */

const PARTS = [
  {
    ref: "2.1.1",
    title: stakeholders.map.title,
    short: "Mapped & prioritized",
    file: "psg-2.1.1.pdf",
    criteria: stakeholders.map.criteriaTag,
  },
  {
    ref: "2.1.2",
    title: stakeholders.decisions.title,
    short: "Engaged in decisions",
    file: "psg-2.1.2.pdf",
    criteria: stakeholders.decisions.criteriaTag,
  },
  {
    ref: "2.1.3",
    title: stakeholders.mechanisms.title,
    short: "Mechanisms for every group",
    file: "psg-2.1.3.pdf",
    criteria: stakeholders.mechanisms.criteriaTag,
  },
]

const partsNav = (current) => `
  <div class="parts">
    <div class="meta">The PSG 2.1 record · three parts</div>
    <p>
      ${PARTS.map(
        (p) => `<span class="part${p.ref === current ? " current" : ""}">
          <span class="ref">${p.ref}</span> ${esc(p.short)}
          <span class="f">${p.ref === current ? "this document" : `/psg/${p.file}`}</span>
        </span>`,
      ).join('<span class="sep">·</span>')}
    </p>
  </div>`

const groupCard = (g) => `<article class="card">
    <div class="card-top">
      <span class="pill solid ref">${esc(g.ref)}</span>
      ${pill(g.priority)}
    </div>
    <h3>${esc(g.name)}</h3>
    <p>${esc(g.who)}</p>
    <hr class="rule">
    <div class="meta">Interests</div>
    ${dashList(g.interests)}
  </article>`

const psg211Body = [
  section({
    eyebrow: stakeholders.map.eyebrow,
    pill: stakeholders.map.criteriaPill,
    title: stakeholders.map.title,
    lede: stakeholders.map.lead,
    body: gridRows(stakeholders.map.groups.map(groupCard), 3),
  }),
  section({
    eyebrow: "Criteria record",
    title: "Criterion 2.1.1, mapped.",
    lede: "This document satisfies 2.1.1. The complete 2.1 record is shown for context; 2.1.2 and 2.1.3 are published as separate parts of the same series.",
    body: criteriaTable(stakeholders.criteriaMap, "2.1.1"),
  }),
  partsNav("2.1.1"),
].join("")

const psg212Body = [
  section({
    eyebrow: stakeholders.decisions.eyebrow,
    pill: stakeholders.decisions.criteriaPill,
    title: stakeholders.decisions.title,
    lede: stakeholders.decisions.lead,
    body: gridRows(
      stakeholders.decisions.cards.map(
        (card) => `<article class="card">
          <div class="meta accent">${esc(card.area)}</div>
          <p class="body">${esc(card.body)}</p>
          <div class="chips">${card.groups
            .map((g) => `<span class="pill soft">${esc(g)}</span>`)
            .join("")}</div>
        </article>`,
      ),
      2,
    ),
  }),
  section({
    eyebrow: "Criteria record",
    title: "Criterion 2.1.2, mapped.",
    lede: "This document satisfies 2.1.2. The complete 2.1 record is shown for context; 2.1.1 and 2.1.3 are published as separate parts of the same series.",
    body: criteriaTable(stakeholders.criteriaMap, "2.1.2"),
  }),
  partsNav("2.1.2"),
].join("")

const psg213Body = [
  section({
    eyebrow: stakeholders.mechanisms.eyebrow,
    pill: stakeholders.mechanisms.criteriaPill,
    title: stakeholders.mechanisms.title,
    lede: stakeholders.mechanisms.lead,
    body: gridRows(
      stakeholders.mechanisms.groups.map(
        (g) => `<article class="card">
          <span class="pill solid ref">${esc(g.ref)}</span>
          <h3>${esc(g.name)}</h3>
          ${dashList(g.items)}
        </article>`,
      ),
      3,
    ),
  }),
  section({
    eyebrow: "Criteria record",
    title: "Criterion 2.1.3, mapped.",
    body: criteriaTable(stakeholders.criteriaMap, "2.1.3"),
    lede:
      "Each listed stakeholder — workers, suppliers, customers, investors, community and environment — is represented by one or more mechanisms that are live today, not planned.",
  }),
  partsNav("2.1.3"),
].join("")

/* ---------------- PSG 3.1 — grievance procedure ---------------- */

const personaRow = (p) => `<tr>
  <td class="ref">${esc(p.ref)}</td>
  <td><strong class="pname">${esc(p.name)}</strong><br><span class="who">${esc(p.who)}</span></td>
  <td class="where">/stakeholders/grievance/${esc(p.slug)}</td>
</tr>`

const stepRow = (s2) => `<div class="step">
  <span class="pill solid ref">${esc(s2.n)}</span>
  <div class="st">
    <div class="st-top"><strong>${esc(s2.title)}</strong><span class="deadline">${esc(s2.deadline)}</span></div>
    <p>${esc(s2.body)}</p>
  </div>
</div>`

/* The published record PDFs — every document's strip lists the whole set. */
const RECORD = [
  { ref: "1.1.1", short: "Purpose statement", file: "purpose-1.1.1.pdf" },
  { ref: "2.1.1", short: "Mapped & prioritized", file: "psg-2.1.1.pdf" },
  { ref: "2.1.2", short: "Engaged in decisions", file: "psg-2.1.2.pdf" },
  { ref: "2.1.3", short: "Mechanisms for every group", file: "psg-2.1.3.pdf" },
  { ref: "3.1", short: "Grievance procedure", file: "psg-3.1.pdf" },
  { ref: "3.2", short: "Grievance tracking", file: "psg-3.2.pdf" },
]

const recordNav = (current) => `
  <div class="parts">
    <div class="meta">The B Corp public record</div>
    <p>
      ${RECORD.map(
        (r) => `<span class="part${r.ref === current ? " current" : ""}"><span class="ref">${r.ref}</span> ${esc(r.short)} <span class="f">${r.ref === current ? "this document" : `/psg/${r.file}`}</span></span>`,
      ).join('<span class="sep">·</span>')}
    </p>
  </div>`

const grievanceBody = [
  section({
    eyebrow: grievance.raise.eyebrow,
    pill: grievance.raise.criteriaPill,
    title: grievance.raise.title,
    lede: grievance.raise.lead,
    body: `<p class="note">The live form for every stakeholder group is on the site —
      <code class="url">https://${DOMAIN}/stakeholders/grievance</code> — one route per group, pre-tagged so the
      matter lands on the right review track:</p>
      <table class="crit pers">
        <thead><tr><th>Ref</th><th>Raise as</th><th>Form</th></tr></thead>
        <tbody>${grievance.personas.map(personaRow).join("")}</tbody>
      </table>
      ${gridRows(
        grievance.raise.channels.map(
          (c) => `<article class="card">
            <div class="meta accent">${esc(c.label)}</div>
            <p style="margin-top: 1.5mm">${esc(c.value)}</p>
          </article>`,
        ),
        3,
      )}`,
  }),
  section({
    eyebrow: grievance.procedure.eyebrow,
    pill: grievance.procedure.criteriaPill,
    title: grievance.procedure.title,
    body: `<h3>${esc(grievance.procedure.grounds.title)}</h3>
      <p class="note">${esc(grievance.procedure.grounds.lead)}</p>
      ${dashList(grievance.procedure.grounds.items)}
      <h3>${esc(grievance.procedure.steps.title)}</h3>
      <div class="steps">${grievance.procedure.steps.items.map(stepRow).join("")}</div>
      <h3>${esc(grievance.procedure.resolution.title)}</h3>
      <p class="note">${esc(grievance.procedure.resolution.lead)}</p>
      ${dashList(grievance.procedure.resolution.items)}
      <p class="note">${esc(grievance.procedure.resolution.note)}</p>`,
  }),
  section({
    eyebrow: grievance.protection.eyebrow,
    pill: grievance.protection.criteriaPill,
    title: grievance.protection.title,
    lede: grievance.protection.lead,
    body: gridRows(
      grievance.protection.items.map(
        (i) => `<article class="card">
          <h3>${esc(i.title)}</h3>
          <p>${esc(i.body)}</p>
        </article>`,
      ),
      2,
    ),
  }),
  section({
    eyebrow: grievance.response.eyebrow,
    pill: grievance.response.criteriaPill,
    title: grievance.response.title,
    body: `<div class="grid c2 avoid">
        <article class="card">
          <h3>${esc(grievance.response.accepted.title)}</h3>
          ${dashList(grievance.response.accepted.items)}
        </article>
        <article class="card">
          <h3>${esc(grievance.response.declined.title)}</h3>
          <p>${esc(grievance.response.declined.body)}</p>
        </article>
      </div>`,
    tone: "dark",
  }),
  section({
    eyebrow: "Criteria record",
    title: "Every criterion of 3.1, mapped.",
    lede: "All four criteria are satisfied within this document; the live form — the heart of 3.1.1 — is on the site at the permalink below.",
    body: criteriaTable(grievance.criteriaMap),
  }),
  recordNav("3.1"),
].join("")

/* ---------------- PSG 3.2 — grievance tracking & accountability ---------------- */

const grievance32Body = [
  section({
    eyebrow: grievanceLog.tracking.eyebrow,
    pill: grievanceLog.tracking.criteriaPill,
    title: grievanceLog.tracking.title,
    lede: grievanceLog.tracking.lead,
    body: `${gridRows(
      grievanceLog.tracking.flow.map(
        (f) => `<article class="card">
          <div class="meta accent">${esc(f.n)}</div>
          <h3>${esc(f.title)}</h3>
          <p>${esc(f.body)}</p>
        </article>`,
      ),
      2,
    )}
    <div class="chips">
      <span class="meta">${esc(grievanceLog.tracking.statusesLabel)}</span>
      ${grievanceLog.tracking.statuses.map((x) => pill(x)).join("")}
    </div>
    <div class="chips">
      <span class="meta">${esc(grievanceLog.tracking.subjectsLabel)}</span>
      ${grievanceLog.tracking.subjects.map((x) => pill(x)).join("")}
    </div>
    <h3>${esc(grievanceLog.tracking.summary.title)}</h3>
    <p class="note">${esc(grievanceLog.tracking.summary.lead)}</p>
    <table class="crit">
      <thead><tr><th>Period</th><th>Published</th></tr></thead>
      <tbody>
        ${grievanceLog.tracking.summary.schedule
          .map(
            (r) => `<tr><td>${esc(r.period)}</td><td class="where">${esc(r.publication)}</td></tr>`,
          )
          .join("")}
      </tbody>
    </table>
    <p class="note">${esc(grievanceLog.tracking.summary.note)}</p>`,
  }),
  section({
    eyebrow: grievanceLog.officers.eyebrow,
    pill: grievanceLog.officers.criteriaPill,
    title: grievanceLog.officers.title,
    lede: grievanceLog.officers.lead,
    tone: "dark",
    body: `${gridRows(
      grievanceLog.officers.people.map(
        (p) => `<article class="card">
          <div class="meta accent">${esc(p.ref)}</div>
          <h3 class="big">${esc(p.name)}</h3>
          <div class="meta">${esc(p.role)}</div>
          ${dashList(p.duties)}
        </article>`,
      ),
      2,
    )}
    <p class="note">${esc(grievanceLog.officers.firewall)}</p>`,
  }),
  section({
    eyebrow: grievanceLog.effectiveness.eyebrow,
    pill: grievanceLog.effectiveness.criteriaPill,
    title: grievanceLog.effectiveness.title,
    lede: grievanceLog.effectiveness.lead,
    body: `<div class="grid c2 avoid">
      <article class="card">
        <div class="meta accent">${esc(grievanceLog.effectiveness.statement.title)}</div>
        <p style="font-size: 9.4pt; line-height: 1.55; color: #101216; margin-top: 1.5mm">
          ${esc(grievanceLog.effectiveness.statement.body)}
        </p>
      </article>
      <article class="card">
        <div class="meta">${esc(grievanceLog.effectiveness.whenFiled.title)}</div>
        ${dashList(grievanceLog.effectiveness.whenFiled.items)}
      </article>
    </div>`,
  }),
  section({
    eyebrow: "Criteria record",
    title: "Every criterion of 3.2, mapped.",
    lede: "All three criteria are satisfied within this document; the tracking behind them is reviewed quarterly by the Board and annually as part of the purpose review.",
    body: criteriaTable(grievanceLog.criteriaMap),
  }),
  recordNav("3.2"),
].join("")

/* ---------------- documents ---------------- */

const DOCS = [
  {
    slug: "purpose-1.1.1",
    ref: "Criteria 1.1.1",
    kicker: "Purpose statement",
    title: purpose.hero.title,
    subtitle: purpose.hero.subtitle,
    chips: purpose.hero.pills,
    stats: purpose.hero.side,
    permalink: `https://${DOMAIN}/purpose`,
    body: purposeBody,
    footnote: purpose.footnote,
  },
  {
    slug: "psg-2.1.1",
    ref: "PSG 2.1.1",
    kicker: "Purpose & Stakeholder Governance · Part 1 of 3",
    // Cover title is the document's own name; the section below keeps the
    // page headline, so the two do not repeat each other.
    title: "Stakeholders, identified and prioritized.",
    subtitle: stakeholders.hero.subtitle,
    chips: ["2.1.1 · Mapped & prioritized"],
    stats: stakeholders.hero.side,
    permalink: `https://${DOMAIN}/stakeholders#2-1-1`,
    body: psg211Body,
    footnote: stakeholders.footnote,
  },
  {
    slug: "psg-2.1.2",
    ref: "PSG 2.1.2",
    kicker: "Purpose & Stakeholder Governance · Part 2 of 3",
    title: "Stakeholder interests in our decisions.",
    subtitle:
      "How stakeholder interests enter the decisions the company makes — product, commercial terms, purpose and governance, and buyer specifications.",
    chips: ["2.1.2 · Engaged in decisions"],
    stats: stakeholders.hero.side,
    permalink: `https://${DOMAIN}/stakeholders#2-1-2`,
    body: psg212Body,
    footnote: stakeholders.footnote,
  },
  {
    slug: "psg-2.1.3",
    ref: "PSG 2.1.3",
    kicker: "Purpose & Stakeholder Governance · Part 3 of 3",
    title: "Engagement mechanisms, group by group.",
    subtitle:
      "The full inventory of engagement mechanisms, per stakeholder group — each one live now, not planned and not aspirational.",
    chips: ["2.1.3 · Mechanisms for every group"],
    stats: stakeholders.hero.side,
    permalink: `https://${DOMAIN}/stakeholders#2-1-3`,
    body: psg213Body,
    footnote: stakeholders.footnote,
  },
  {
    slug: "psg-3.1",
    ref: "PSG 3.1",
    kicker: "Purpose & Stakeholder Governance · Grievance procedure",
    title: grievance.hero.title,
    subtitle: grievance.hero.subtitle,
    chips: grievance.hero.pills,
    stats: grievance.hero.side,
    permalink: `https://${DOMAIN}/stakeholders/grievance`,
    body: grievanceBody,
    footnote: grievance.footnote,
  },
  {
    slug: "psg-3.2",
    ref: "PSG 3.2",
    kicker: "Purpose & Stakeholder Governance · Tracking & accountability",
    title: grievanceLog.hero.title,
    subtitle: grievanceLog.hero.subtitle,
    chips: grievanceLog.hero.pills,
    stats: grievanceLog.hero.side,
    permalink: `https://${DOMAIN}/stakeholders/grievance/accountability`,
    body: grievance32Body,
    footnote: grievanceLog.footnote,
  },
]

/* ---------------- shell ---------------- */

const CSS = `
  @font-face {
    font-family: "PS Times";
    src: url("../fonts/PSTimesTrial-Regular.otf") format("opentype");
    font-weight: 400; font-style: normal;
  }
  @page { size: A4; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    font-family: "Rethink Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 9.6pt; line-height: 1.55; color: #101216; background: #fff;
    font-variant-numeric: tabular-nums;
  }
  @media screen {
    body { background: #8a8f96; padding: 24px 12px; }
    .sheet { max-width: 210mm; margin: 0 auto; background: #fff; padding: 20mm 18mm 18mm; box-shadow: 0 6px 30px rgba(0,0,0,.25); }
  }
  @media print { .sheet { padding: 0; } }

  h1, h2, h3 { font-family: "PS Times", "Times New Roman", Georgia, serif; font-weight: 400; letter-spacing: -0.02em; }
  .meta {
    font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 6.8pt;
    letter-spacing: .12em; text-transform: uppercase; color: #6a6e76;
  }
  .meta.accent { color: #425594; }

  /* ---------- cover ---------- */
  .cover { border-bottom: .35mm solid #101216; padding-bottom: 7mm; margin-bottom: 9mm; }
  .cover-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8mm; margin-bottom: 12mm; }
  .mark { font-family: "PS Times", serif; font-size: 13pt; line-height: 1.1; }
  .mark span { display: block; font-family: "JetBrains Mono", monospace; font-size: 6.4pt; letter-spacing: .16em; text-transform: uppercase; color: #6a6e76; margin-top: 1.5mm; }
  .stamp {
    max-width: 62mm; text-align: right; font-family: "JetBrains Mono", monospace;
    font-size: 6.2pt; line-height: 1.5; letter-spacing: .1em; text-transform: uppercase; color: #6a6e76;
  }
  .kicker { font-family: "JetBrains Mono", monospace; font-size: 7pt; letter-spacing: .16em; text-transform: uppercase; color: #425594; }
  .cover h1 { font-size: 29pt; line-height: 1.04; letter-spacing: -0.03em; margin: 4mm 0 4mm; text-wrap: balance; }
  .cover .sub { font-size: 10.5pt; line-height: 1.55; color: #3f434b; max-width: 150mm; }
  .chips { display: flex; flex-wrap: wrap; gap: 2mm; margin-top: 5mm; }
  .pill {
    display: inline-block; border: .3mm solid #b5c0d7; border-radius: 999px;
    padding: .9mm 2.6mm; font-family: "JetBrains Mono", monospace; font-size: 6.4pt;
    letter-spacing: .07em; text-transform: uppercase; color: #425594; white-space: nowrap;
  }
  .pill.solid { background: #425594; border-color: #425594; color: #fff; }
  .pill.soft { border-color: #d3d7de; color: #3f434b; }
  .pill.ref { padding: .7mm 2.2mm; }

  .facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; margin-top: 8mm; }
  .fact { border-top: .35mm solid #101216; padding-top: 2.5mm; }
  .fact .k { font-family: "JetBrains Mono", monospace; font-size: 6.2pt; letter-spacing: .12em; text-transform: uppercase; color: #6a6e76; }
  .fact .v { font-family: "PS Times", serif; font-size: 14pt; line-height: 1.1; margin-top: 1mm; }

  /* ---------- sections ---------- */
  .sec { margin-bottom: 9mm; break-inside: auto; }
  /* Keep the eyebrow + criteria pill welded to the heading, and the heading
     to its lede — otherwise a section starts as a lone label at a page foot. */
  .sec-head { display: flex; justify-content: space-between; align-items: center; gap: 6mm; margin-bottom: 4mm; break-after: avoid; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 2.2mm;
    font-family: "JetBrains Mono", monospace; font-size: 6.8pt;
    letter-spacing: .14em; text-transform: uppercase; color: #3f434b;
  }
  .dot { width: 1.9mm; height: 1.9mm; border-radius: 50%; background: #4670bc; display: inline-block; flex: none; }
  .sec h2 { font-size: 18pt; line-height: 1.1; margin-bottom: 3mm; text-wrap: balance; break-after: avoid; }
  .lede { font-size: 10.4pt; line-height: 1.6; color: #3f434b; max-width: 152mm; margin-bottom: 5mm; break-after: avoid; break-inside: avoid; }

  .grid { display: grid; gap: 4mm; align-items: start; }
  .c2 { grid-template-columns: 1fr 1fr; }
  .c3 { grid-template-columns: repeat(3, 1fr); }
  .card {
    border: .3mm solid #e5e8ec; border-radius: 2.5mm; padding: 4.5mm 5mm;
    break-inside: avoid; background: #fff;
  }
  .card-top { display: flex; justify-content: space-between; align-items: center; gap: 3mm; margin-bottom: 2mm; }
  .card h3 { font-size: 12.5pt; line-height: 1.2; margin: 2mm 0 2mm; }
  .card p { font-size: 8.7pt; line-height: 1.5; color: #3f434b; }
  .card p.body { font-size: 9.4pt; color: #101216; margin: 2mm 0 3mm; }
  .rule { border: 0; border-top: .3mm solid #e5e8ec; margin: 3.5mm 0 2.5mm; }
  .dash { list-style: none; }
  .dash li { position: relative; padding-left: 4mm; font-size: 8.5pt; line-height: 1.45; color: #3f434b; margin-bottom: 1.1mm; }
  .dash li::before { content: "–"; position: absolute; left: 0; color: #6a6e76; }

  .quote {
    font-family: "PS Times", serif; font-size: 13pt; line-height: 1.42; letter-spacing: -0.01em;
    border-left: .8mm solid #4670bc; padding-left: 6mm; margin: 1mm 0 4mm; break-inside: avoid;
  }
  .attr { font-family: "JetBrains Mono", monospace; font-size: 6.8pt; letter-spacing: .1em; text-transform: uppercase; color: #6a6e76; }

  /* ---------- dark panel ---------- */
  .sec.tone-dark {
    background: #1e2540; color: #f5f6f8; border-radius: 3mm; padding: 7mm 7mm 3mm;
    break-inside: avoid;
  }
  .sec.tone-dark .eyebrow { color: #b5c0d7; }
  .sec.tone-dark .lede { color: #c6cde0; }
  .sec.tone-dark h2 { color: #f5f6f8; }
  .sec.tone-dark .pill { border-color: #34405f; color: #d9e1f5; }
  .gov { display: grid; grid-template-columns: 1fr 1fr; gap: 0 7mm; }
  .gov-row { border-top: .3mm solid #34405f; padding: 3mm 0; break-inside: avoid; }
  .gov-row dt { font-family: "JetBrains Mono", monospace; font-size: 6.4pt; letter-spacing: .12em; text-transform: uppercase; color: #b5c0d7; margin-bottom: 1mm; }
  .gov-row dd { font-family: "PS Times", serif; font-size: 11pt; line-height: 1.3; }

  /* ---------- criteria table ---------- */
  .crit { width: 100%; border-collapse: collapse; margin-top: 1mm; break-inside: avoid; }
  .crit th {
    text-align: left; font-family: "JetBrains Mono", monospace; font-size: 6.2pt;
    letter-spacing: .12em; text-transform: uppercase; color: #6a6e76;
    border-bottom: .35mm solid #101216; padding: 0 3mm 2mm 0; font-weight: 400;
  }
  .crit td { border-bottom: .3mm solid #e5e8ec; padding: 2.6mm 3mm 2.6mm 0; vertical-align: top; font-size: 8.6pt; line-height: 1.45; }
  .crit td.ref { font-family: "JetBrains Mono", monospace; font-size: 7pt; color: #425594; white-space: nowrap; width: 22mm; }
  .crit td.where { color: #6a6e76; width: 42mm; }
  .crit tr.current td { background: #f5f6f8; }
  .crit tr.current td.ref { font-weight: 500; }
  .crit tr.current td.ref::after { content: " · this document"; font-size: 5.6pt; letter-spacing: .04em; color: #6a6e76; }
  .note { font-size: 8.4pt; line-height: 1.5; color: #3f434b; margin-top: 4mm; max-width: 150mm; }
  .url {
    display: inline-block; margin-top: 3mm; padding: 2mm 4mm; border: .3mm solid #d3d7de;
    border-radius: 2mm; font-family: "JetBrains Mono", monospace; font-size: 7pt; color: #101216;
  }

  /* ---------- parts nav ---------- */
  .parts { margin-top: 8mm; border-top: .35mm solid #101216; padding-top: 3.5mm; break-inside: avoid; }
  .parts p { margin-top: 2mm; font-size: 7.9pt; line-height: 1.9; color: #3f434b; }
  .parts .part { white-space: nowrap; }
  .parts .ref { font-family: "JetBrains Mono", monospace; font-size: 6.8pt; color: #425594; }
  .parts .f { font-family: "JetBrains Mono", monospace; font-size: 6pt; color: #6a6e76; margin-left: 1.4mm; }
  .parts .current .f { color: #101216; }
  .parts .sep { color: #b5c0d7; padding: 0 2.2mm; }

  .avoid { break-inside: avoid; }

  /* ---------- grievance procedure ---------- */
  .sec h3 { font-size: 13pt; line-height: 1.2; margin: 7mm 0 2mm; break-after: avoid; }
  .sec h3:first-child { margin-top: 0; }
  .steps { margin-top: 1mm; }
  .step {
    display: flex; gap: 4mm; align-items: flex-start;
    padding: 3mm 0; border-top: .3mm solid #e5e8ec; break-inside: avoid;
  }
  .step .st-top { display: flex; justify-content: space-between; gap: 4mm; align-items: baseline; margin-bottom: 1mm; }
  .step strong { font-family: "PS Times", serif; font-weight: 400; font-size: 11pt; }
  .step .deadline {
    font-family: "JetBrains Mono", monospace; font-size: 6.6pt; letter-spacing: .08em;
    text-transform: uppercase; color: #425594; white-space: nowrap;
  }
  .step p { font-size: 8.6pt; line-height: 1.5; color: #3f434b; margin: 0; }
  .crit.pers td.ref { width: 12mm; }
  .crit.pers td.who { font-size: 7.8pt; color: #6a6e76; }
  .crit.pers td.where { width: 66mm; word-break: break-all; }
  .crit.pers .pname { font-family: "PS Times", serif; font-weight: 400; font-size: 10.5pt; }
  .card h3.big { font-size: 15pt; }
  .sec.tone-dark .note { color: #c6cde0; }
  .sec .chips { margin-top: 4mm; align-items: center; }
`

const shell = (doc) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.ref)} — ${esc(doc.title)} · ${esc(ORG)}</title>
<meta name="description" content="${esc(doc.subtitle)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Rethink+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<div class="sheet">
  <header class="cover">
    <div class="cover-top">
      <div class="mark">${esc(ORG)}<span>B Corp public record</span></div>
      <div class="stamp">Candidate for certification<br>Not yet a Certified B Corporation</div>
    </div>
    <div class="kicker">${esc(doc.kicker)}</div>
    <h1>${esc(doc.title)}</h1>
    <p class="sub">${esc(doc.subtitle)}</p>
    ${chips(doc.chips)}
    <div class="facts">
      ${doc.stats
        .map((s) => `<div class="fact"><div class="k">${esc(s.label)}</div><div class="v">${esc(s.value)}</div></div>`)
        .join("")}
    </div>
  </header>

  <main>${doc.body}</main>
</div>
</body>
</html>
`

/* ---------------- render ---------------- */

const playwrightFrom = process.env.PLAYWRIGHT_FROM || path.join(root, "package.json")
const { chromium } = createRequire(playwrightFrom)("playwright")

mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({ channel: "chrome" }).catch(() =>
  chromium.launch(),
)

const headerTemplate = (doc) => `
  <div style="width:100%;padding:0 18mm;font-family:Helvetica,Arial,sans-serif;font-size:6.4pt;letter-spacing:.12em;text-transform:uppercase;color:#6a6e76;display:flex;justify-content:space-between;">
    <span>${esc(ORG)} · B Corp public record</span>
    <span>${esc(doc.ref)}</span>
  </div>`

const footerTemplate = (doc) => `
  <div style="width:100%;padding:0 18mm;font-family:Helvetica,Arial,sans-serif;color:#6a6e76;">
    <div style="font-size:5.8pt;line-height:1.45;border-top:.5px solid #d3d7de;padding-top:2mm;">
      ${esc(doc.footnote)}
    </div>
    <div style="margin-top:1.5mm;font-size:6pt;letter-spacing:.1em;text-transform:uppercase;display:flex;justify-content:space-between;">
      <span>${esc(doc.ref)} · ${esc(doc.permalink)}</span>
      <span>Version ${esc(VERSION)} · ${esc(PUBLISHED)} · ${esc(CONTACT)}</span>
      <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
    </div>
  </div>`

for (const doc of DOCS) {
  const html = shell(doc)
  const htmlPath = path.join(outDir, `${doc.slug}.html`)
  const pdfPath = path.join(outDir, `${doc.slug}.pdf`)
  writeFileSync(htmlPath, html)

  // Screen viewport ~ A4 width so the review PNG shows the sheet, not a
  // print-media page stretched to the default 1280px window.
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 } })
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: headerTemplate(doc),
    footerTemplate: footerTemplate(doc),
    margin: { top: "20mm", bottom: "22mm", left: "18mm", right: "18mm" },
  })

  if (process.argv.includes("--png")) {
    const out = path.join(outDir, "preview")
    mkdirSync(out, { recursive: true })
    await page.screenshot({ path: path.join(out, `${doc.slug}.png`), fullPage: true })
  }

  await page.close()
  console.log("pdf:", path.relative(root, pdfPath))
}

await browser.close()
