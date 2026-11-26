# The CEO's App — Production Roadmap

How to turn the prototype in `ceos-app` into a functional system that can hold real
employee records. Written against the current code (React 19 + Vite 8 + TypeScript,
no backend) and the 15 sections of the Adobe XD prototype guide.

---

## 1. What you have, and what it is worth

Every screen, the design system, the navigation model, the two role journeys, the
charts and the responsive mobile/desktop shells are done and verified. **None of the
interface work needs to be redone.** What is missing is everything behind it:

| Layer | Prototype today | Needs |
|---|---|---|
| Data | Fictional fixtures in `src/data/*.ts`, loaded at runtime | Postgres + migrations + real records |
| Auth | `SessionContext` compares a hardcoded password in the browser | Real identity provider with MFA |
| Permissions | `account.role !== "ceo"` checks in the component tree | Server-side enforcement + database isolation |
| State | `WorkspaceContext` holds everything in React memory | API + query cache |
| Audit | A static `auditLog` array in `src/data/workflow.ts` | Append-only table written by the database |
| Documents | Nothing — documents are names in an array | Object storage with signed URLs |
| Reminders | Alerts are hardcoded | Scheduled job worker |

Two things in the prototype are **security problems the moment real data is involved**:

1. **Salary data is sent to the browser and hidden with CSS.** `Salary.tsx` renders
   `employee.salary?.base` and the gate is the client-side `salaryAccess` boolean.
   Anyone with dev tools, or a direct API call, sees every salary. In production the
   server must never serialize those fields to an unauthorised client.
2. **Nothing separates the two workspaces.** "Meridian Media Group" and "Kakum Trading
   Company" are a dropdown label. Tenant separation has to be enforced in the database.

---

## 2. Recommended target architecture

```
Browser (React SPA)  ──HTTPS──▶  API (FastAPI)  ──▶  Postgres (RLS enforced)
   │                                  │                    │
   │                                  ├──▶  Object storage (S3: documents, photos)
   │                                  ├──▶  Worker (reminders, PDF, imports)
   │                                  └──▶  Identity provider (sign-in + MFA)
```

**Why FastAPI and not a Node backend:** the hard parts of this system are permission
logic, audit correctness, retention rules and append-only history — all of which are
business rules, not I/O. They are much easier to demonstrate to a compliance reviewer
as a pytest suite than as TypeScript tests, and you already run FastAPI in
Sermon-Snip, so the patterns are familiar. Keep the frontend in TypeScript.

**Why Postgres:** it gives you Row Level Security, which is the cleanest way to make
"tenant separation between companies" true by construction rather than by hoping every
query remembers to filter. Append-only history is also trivial with a trigger that
raises on `UPDATE`/`DELETE`.

**Why a managed identity provider:** do not build sign-in yourself. MFA, account
recovery, session expiry and audit of sign-ins are solved problems that are expensive
and dangerous to rebuild, and the spec asks for MFA for every user.

**Concrete stack (all with usable free tiers):**

| Piece | Recommendation | Free tier |
|---|---|---|
| Database + API hosting | Supabase (Postgres + Auth + Storage + RLS) or Neon + Railway | Yes |
| Identity | Supabase Auth, or Auth0 / Clerk | Yes |
| Frontend hosting | Cloudflare Pages or Vercel (static SPA) | Yes |
| Background jobs | Supabase cron/Edge Functions, or a small worker on the same host | Yes |
| PDF export | WeasyPrint or ReportLab on the API | Open source |
| Monitoring | Sentry (free) + a uptime check | Yes |

The conservative alternative, if you would rather not have a vendor relationship with
employee data: Postgres on a managed VPS (Hetzner/DigitalOcean), Keycloak for identity,
MinIO for object storage, all self-hosted behind one small VPS. More operational work,
full control, no vendor.

---

## 3. Data model

Two rules drive everything:

1. **History is append-only.** The guide is explicit (§07): "Do not overwrite earlier
   roles or compensation events." Promotions and salary changes create new rows with
   an effective date; nothing is updated in place.
2. **Every table carries `org_id`,** and Postgres Row Level Security enforces
   `org_id = current_setting('app.org_id')`. A bug in application code cannot leak
   one company's records into another's.

Core tables:

- `organizations` — tenants; each has its own retention policy
- `users` — the people who log in (linked to the identity provider)
- `employees` — the register: name, employee number, title, department, location, status, joined date, manager, record owner
- `employment_events` — **append-only**: joined, promotion, transfer, review, training, salary change, exit, each with an effective date
- `employee_documents` — storage key, kind, retention date
- `leave_requests`, `leave_balances` — with `return_on`, approver, decision note
- `salary_records`, `salary_allowances`, `salary_approvals` — **append-only, effective-dated**
- `candidates`, `candidate_interviews`, `candidate_offers`, `onboarding_tasks`
- `department_reports`, `department_report_items` — one row per section line (objectives, activities, completed, outstanding, challenges, support)
- `audit_log` — append-only, actor, action, target, metadata, timestamp, IP, user agent
- `former_employees` — or `employees` with status `Former` plus `retention_until`

**Salary isolation worth doing properly:** put salary tables in a separate Postgres
schema and give the API a second database role that is only granted after a permission
check passes — and write the audit row *before* the salary connection is used. That
makes "every view is logged" enforceable rather than aspirational. A simpler version
of the same idea: a `SECURITY BARRIER` view plus a view-level audit trigger.

---

## 4. The screen-by-screen work

Most screens change very little — the UI is already right. What changes is where the
data comes from and where the permission check happens.

| Screen | Change |
|---|---|
| Login / MFA | Replace with IdP redirect; keep the workspace picker as org selection after sign-in |
| CEO dashboard | Search calls the API; charts fetch aggregates |
| People directory | Server-side search and filters (the prototype filters 22 records in memory; real filtering must be in SQL with indexes on name, department, status) |
| Employee profile | Contacts split into a separate table; salary tab fetched from the restricted endpoint only when permitted |
| Employment history | Read from `employment_events`; the timeline UI is already right |
| Leave | Server-side filters; conflicts computed in SQL (overlapping date ranges per department) rather than in the browser |
| Department reports | Real submit/review/return transitions with server-side role checks; the CEO's "Mark reviewed" already works in the prototype — it just needs persistence |
| Salary | Server strips the fields; add departmental summaries and export |
| Map | Office coordinates in a table; the SVG map stays as-is |
| Recruitment | Pipeline transitions, onboarding checklist toggles, offer expiry |
| Archive | Reason for leaving restricted to the detail endpoint; retention job deletes or archives on schedule |
| Alerts / Settings | Reminders generated by the worker; audit log read from the table |

---

## 5. What is genuinely new work (not covered by the prototype)

1. **CSV import of existing records.** Your people are almost certainly in Excel today.
   Build a mapping screen: pick a spreadsheet, map columns, run a dry-run validation,
   get a per-row error report, then import. Expect duplicates, inconsistent date
   formats, missing employee numbers and people who appear twice under different
   spellings. Budget real time for this — it is where data projects actually stall.
2. **Reminder worker.** The alerts the prototype hardcodes become scheduled jobs:
   contract renewals (due date minus N days), probation reviews, monthly report
   submission reminders (28th of each month), leave returning, offers expiring.
3. **Audit trail in the database.** Write it from triggers on the sensitive tables so
   it cannot be bypassed by a careless endpoint, and make it exportable for review.
4. **Retention automation.** The archive already has `retainedUntil` dates and a
   seven-year policy. Add a job that acts on them, with a legal-hold flag so nothing
   is deleted while a matter is open.
5. **PDF export** of departmental reports and salary summaries, for the people who
   need a document rather than a screen.
6. **Backup and restore testing.** Backups nobody has restored from are not backups.
7. **Compliance groundwork** — see below.

---

## 6. Compliance (Ghana)

The guide itself says: "Obtain Ghana-specific data-protection and legal review before
a live pilot." That review is a gate, not a formality.

- Ghana's **Data Protection Act, 2012 (Act 843)** and the **Data Protection
  Commission** are the relevant framework, as amended. Confirm the current position
  and your obligations with the Commission or local counsel before a pilot — I am not
  giving you legal advice here.
- Practical work you can start now: a **data inventory** (what is collected, why, who
  has access), a **lawful-basis note** per field, a **retention schedule** per data
  category, a **subject access / correction procedure**, and a **data-processing
  agreement** per workspace tenant.
- If Meridian and Kakum Trading Company are separate legal entities, they are
  separate data controllers. That decides whether this is one tenant of a shared
  service or two tenants of a hosted product, and it affects contracts, invoicing and
  who your clients are.
- Keep employee data in the region where the company operates. A Ghana or South
  Africa region avoids the cross-border transfer question entirely.
- Have the pilot reviewed by an external security reviewer, and run an OWASP ASVS
  or similar check on the API before real records go in.

---

## 7. Sequence

Rough sizing for one experienced developer; halve it with two.

| Phase | Work | Size | Outcome |
|---|---|---|---|
| **0. Foundations** | `apps/web` + `apps/api` layout, shared types generated from the API's OpenAPI schema, data-access seam so screens work against fixtures or the API, `.env` config, CI, git init, replace the Vite README | ~1 week | The prototype still runs; the API exists |
| **1. Core backend** | Postgres schema + Alembic migrations + RLS, seed from today's fixtures, identity provider with mandatory MFA, session cookies, the People/Profile/History screens against real data | ~2 weeks | Real records in, real sign-in |
| **2. Feature migration** | Screen by screen, each behind a feature flag with the fixture path kept as fallback: Leave → Reports → Recruitment → Salary → Archive → Map/Reports | ~3–4 weeks | The whole app live |
| **3. Operational** | Audit triggers, reminder worker, PDF export, CSV import tool, retention job, backups | ~2 weeks | It runs itself |
| **4. Pilot** | Compliance review, import of real records, pilot with one department, training, support runbook, then rollout | ~2 weeks+ | Real use |

Total around **10–12 weeks** for one developer, **6–8** with two.

The most important sequencing discipline: **get the schema right before the screens
move.** Rewriting screens against a wrong data model is the expensive mistake, and
`employees` + `employment_events` + `salary_records` are the three tables to get right
first. Leave can be wrong for a week; the employment history of 248 people cannot be
rewritten later.

---

## 8. Decisions only you can make

1. **Hosting region and vendor** — managed (Supabase/Neon) vs self-hosted, and which
   country the data sits in.
2. **Identity provider** — Supabase Auth, Auth0, Clerk, or Keycloak.
3. **Are Meridian and Kakum separate legal entities?** This decides the tenancy and
   contracting model.
4. **Does salary live in the same database or a separate one?** Separate is cleaner;
   same with a restricted schema is cheaper.
5. **Who operates it after launch** — you, or the Head of People Operations? This
   decides how much operational tooling (monitoring, backups, a support runbook) you
   need to build.
6. **Where the current records live today** — Excel? A previous system? That drives
   the import work in Phase 4.
7. **Is it one company with two departments, or a product sold to several companies?**
   The guide's "tenant separation between companies" suggests the latter is intended.

Keep scope where the guide put it: salary records and summaries, **not** automatic bank
payment processing. That is a different product with different regulatory weight.

---

## 9. Quick wins available today, without a backend

If you want movement before committing to the architecture:

- **Version control.** `ceos-app` is not a git repository. Initialise it, commit the
  current state, and put it on a private remote. This is the single highest-value hour
  of work available.
- **Replace the Vite README** with a real one: what the app is, how to run it, the
  demo accounts, and where the spec lives.
- **Write the data model as SQL DDL** before any code — a `schema.sql` you can review
  with a lawyer and an accountant as easily as with a developer.
- **Add a `.env.example` and configuration layer** now, so secrets never end up in
  `src/data/`.
