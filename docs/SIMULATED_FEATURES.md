# Simulated Features

The original backend, source code and credentials were not accessible. Login, user accounts and data storage are **real** (database-backed). The items below are still simulated: **none of them calls a real AI model, CRM or third-party service.**

| Area | Original (per guide / live site) | This replica |
|---|---|---|
| Data store | App database via API | **Real database** (SQLite by default, PostgreSQL supported) via SQLAlchemy. Sample data from `backend/app/data/*.json` is loaded once, into an empty database |
| Lead, insight and talking-point records | Live workspace records | Hand-built sample matching the live screenshots (8 leads, 7 insights, 7 talking points). Contact names/emails/phones for leads not fully shown are invented |
| Home AI Workflow Assistant | LLM-backed | Keyword parser (`backend/app/ai.py`) that maps the question to Leads filters |
| Lead-profile chat | LLM-backed | Template answers by keyword (competitors, email, score, general) |
| Lead research sections | AI-generated | Context matches the capture verbatim; the other five are templated from the lead record |
| Import from Salesforce | Integration | Returns a "simulated" message; nothing imported |
| Generate Prospects | Look-alike generation | Parses CSV columns (industry / location) and generates sample companies; "Add to Leads" creates real mock records |
| Sales Opportunities | Generated from leads (also mock in original) | Sample pipeline generated once (`backend/app/opportunities.py`); **New Opportunity is saved to the database**; proposal / demo buttons are simulated |
| ROI calculator | — | Illustrative 30 % saving assumption |
| Outreach "Generate Custom" | AI | Alternate-tone template variant |
| Call practice score | Randomized mock (original) | Randomized 70–95 with fixed feedback (same behaviour) |
| Lead practice recording | Mock (original) | Timer + state only; **no microphone access, nothing recorded or stored** |
| Materials / Sales Materials files | Placeholder URLs | View shows a preview dialog; Download saves a placeholder `.txt` |
| Materials "Filter" button | "Action not implemented" toast (live) | Same toast |
| Materials Q&A | AI | Keyword search over the in-page catalogue |
| Data source status / Sync | Connector status | Status flags in memory; Sync flips to *Syncing* for 2.5 s then back to *Connected* |
| Add Source / Connect Data Source | OAuth flows | Toast only — no credentials requested |
| Settings save | Server persistence | Saved per user in the database |
| Settings Export | — | Real JSON/CSV download of the mock data |
| Personalized Hub preferences | Unknown | Saved per user in the database |
