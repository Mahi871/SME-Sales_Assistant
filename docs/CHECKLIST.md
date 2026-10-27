# Implementation Checklist

Stack: React 18 + JavaScript (Vite) frontend, Python FastAPI backend.

Source of truth, in priority order:
1. **Live-site screenshots supplied on 26 Oct 2026** (Home, Leads, Insights, Generate Prospects, Talking Points, Materials, Analytics, Settings).
2. **User guide captures (13 Oct 2026)** for every screen not covered by (1).
3. Guide text for behaviour that is not visible in any capture.

The reference site itself could not be opened from this environment (browser navigation and network access to `salesadvisor.zinger.ai` were refused), so no live DOM inspection was possible.

Legend: ✅ done & tested · 🟡 done, reconstructed (not visible in any reference) · 🔶 simulated backend

## Shared layout
| Item | Status |
|---|---|
| Fixed 256px sidebar, brand block, 8 nav items in live order (Home, Leads, Insights, Generate Prospects, Talking Points, Materials, Analytics, Settings) | ✅ |
| Active state: red tint + 3px right border | ✅ |
| User block (JS avatar, John Smith / Sales Rep) | ✅ |
| Collapse / expand toggle (remembered per browser) | ✅ |
| Scrollable main work area with fixed shell | ✅ |
| White page header band (title + subtitle + actions) for sidebar modules | ✅ |
| Toast notifications | ✅ |
| Brand logo | 🟡 neutral placeholder at `frontend/public/logo.svg` – replace with licensed asset |

## Routes
| Route | Screen | Components / interactions | Status |
|---|---|---|---|
| `/` | Home – Seller Workflow 360° | Add Lead dialog; Import from Salesforce 🔶; AI Workflow Assistant (input, send, upload, data-source menu, 4 suggestion chips, Generate similar prospects) 🔶; 5 KPI cards; AI Workflow Guidance (3 cards w/ links); Overview / Leads / Deals tabs; Top Qualified Leads; AI Insights panel | ✅ (Leads/Deals tab bodies 🟡) |
| `/leads` | Leads | Expanding search; Status, Intent, Region, Size, Sort selects; result count; lead cards (View, message); empty state; Add Lead (company required); query-string filters from Home assistant | ✅ |
| `/leads/:id` | Lead profile | Back link; identity, score, intent; 6 research sections; AI Sales Assistant header; welcome message; section research card; Company Overview with inline edit (website, location, contact, email, phone, description); chat composer 🔶; 404 for unknown id | ✅ Context · 🟡 other 5 sections |
| `/generate-prospects` | Generate Prospects | Upload File / Connect Data Source selector; file input (.xlsx/.xls/.csv, 10MB check); Upload & Generate (disabled until file); results list with Add to Leads 🔶; connector list 🔶 | ✅ (results 🟡) |
| `/sales-deals` | Sales Opportunities | 4 KPI cards (€734,458.8 / 33 / 54% / 33 match reference); search; stage, product, sort; 9-column table; row actions: details dialog, proposal 🔶, demo 🔶, ROI dialog; New Opportunity dialog 🔶 | ✅ |
| `/sales-outreach` | Sales Outreach Center | Target Lead / Message Type / Tone / Sales Stage; Clear; 4 quick actions (Email Templates, Social lookup → LinkedIn search, Company News → Google News, Timing Optimizer dialog); template card: edit, practice, copy, download; lead personalisation of placeholders; Generate Custom 🔶 | ✅ |
| `/sales-outreach/practice` | Call Script Practice | Back; timer; Beginner/Intermediate/Advanced; 5+ script sections with tips & active highlight; Start/Stop, Play (replay progress), Reset; Show Comparison; feedback card with randomized score 🔶 | ✅ |
| `/lead/:id/practice-call` | Practice Call Recording | Back to Lead Profile; lead-personalised Opening / Value / Close; Key Tips; timer; Start, Pause/Resume, Stop, Reset — **mock, no audio** 🔶 | ✅ |
| `/materials` | Materials (live) | Search; category select (7 options from live dropdown); Filter → "Action not implemented" toast (matches live); library grid w/ preview & download; Ask About Materials with 5 quick questions + input 🔶 | ✅ (page header 🟡 – top of page not in screenshot) |
| `/sales-materials` | Sales Materials & Competitive Intelligence | Request Custom Material dialog 🔶; search, lead, type, industry filters (lead boosts relevance); Sales Materials / Competitive Intelligence tabs; View / Download (placeholder files) | ✅ (Competitive tab 🟡) |
| `/insights` | AI Insights | Search; type filter; count; 7 live insight cards (icon, type badge, company link, date, source, relevance, Actionable) | ✅ |
| `/talking-points` | Talking Points | 5 counters; search; type (live options), lead, status; cards with copy, expand, Use This Pitch, Used Successfully, rating | ✅ |
| `/analytics` | Analytics & Insights (live layout) | Period select; Total Leads, Qualification, Conversion, Avg Score KPIs; Lead Pipeline; Intent Analysis; Content & AI Performance; Performance Summary — all computed from data and matching live numbers | ✅ |
| `/personalized` | Personalized Sales Hub | Time-of-day greeting; role badge; AI recommendations derived from leads; smart recommendations; role/layout/style selects; 4 notification switches; working hours — persisted in browser | ✅ |
| `/data-sources` | Data Source Management | Sync All, Add Source 🔶; Data Sources / Monitoring / Settings tabs; search, type filter, count; 6 source cards with enable switch, status, quality bar, records, cadence, Sync 🔶, settings dialog | ✅ (Monitoring & Settings tabs 🟡) |
| `/settings` | Settings | User Profile + Save; 6 notification switches + Save; AI Configuration + Save; Data Management (auto sync, retention, export format, backup, Export (real JSON/CSV download), Import (JSON), Clear Local Data with confirm) + Save; System Information | ✅ |
| `*` | 404 | Centered card | ✅ |

## Verification
- `scripts/screenshot.cjs` captures every route at **1600 × 1100**; `scripts/compare.py` builds side-by-side images and a mean pixel-difference score. Results are in `docs/screenshots/compare/` (reference left, local right). Current scores 0.1–5% — residual differences are mainly the dataset change between the 13 Oct guide and the live site, and font anti-aliasing.
- `scripts/interaction-test.cjs` runs 23 end-to-end interaction checks — **23/23 passing**.
