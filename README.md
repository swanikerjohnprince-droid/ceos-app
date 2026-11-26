# The CEO's App

Workforce intelligence for Meridian Media Group — a mobile-first web app for the
Chief Executive Officer and the Head of People Operations, with a companion desktop
dashboard.

**Live:** https://swanikerjohnprince-droid.github.io/ceos-app/

Built from the Adobe XD prototype guide in
`Downloads/Telegram Desktop/CEOs_App_Adobe_XD_Prototype_Guide.pdf`. The guide's 15
sections are all implemented.

> **Status: prototype.** Every record in this app is fictional. Sign-in is simulated
> in the browser, and all state is held in memory — reloading the page returns you to
> the sign-in screen. The public deployment contains nothing but invented data.
> See [PRODUCTION_ROADMAP.md](PRODUCTION_ROADMAP.md) for the plan to turn it into a
> system that holds real employee records.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

Node 20 or newer.

## Deploying

Pushes to `main` are deployed to GitHub Pages by
`.github/workflows/deploy.yml`, which typechecks, lints, builds and publishes on
every push.

The build needs to know the path the app is served from. It reads the repository
name from `PAGES_REPO`:

```bash
PAGES_REPO=ceos-app npm run build
```

The variable holds a **name, not a path**. Git Bash rewrites anything resembling an
absolute POSIX path in an argument or environment value, so `BASE_PATH=/ceos-app/`
arrives as `C:/Program Files/Git/ceos-app` and produces broken asset URLs.

### Deep links on GitHub Pages

GitHub serves `404.html` for any path it does not recognise, so a link to
`/ceos-app/leave` would otherwise show an error page. `scripts/pages-fallback.mjs`
generates a `404.html` that stashes the requested URL and sends the browser to the
app root, where `index.html` puts the path back with `history.replaceState` before
React boots. The generated error page deliberately omits the app bundle — a module
script tag there would make the browser try to run the HTML as JavaScript.

## Signing in

Two prototype accounts are available on the sign-in screen — click one to fill the
form. Any six digits are accepted at the MFA step.

| Account | Role | Sees |
|---|---|---|
| Ama Serwaa Boateng | CEO | Executive dashboard, people, reports, salary intelligence, alerts |
| Kwesi Mensah | Head of People Operations | HR dashboard, records, leave, recruitment, archive, reports |

## The two journeys

**CEO** — sign in → executive dashboard → employee directory → employee profile →
employment history → salary records (restricted) → department reports → alerts.

**HR** — sign in → HR dashboard → add employee → leave requests → department reports →
recruitment → archive.

## How it is put together

```
src/
  data/          Fictional seed records: company, employees, workflow
  state/         SessionContext (who is signed in) and WorkspaceContext (the data)
  components/    AppShell (navigation), ui.tsx (primitives), charts.tsx (charts)
  screens/       One file per area of the app
  styles/        Design tokens, base styles, component styles, responsive layout
```

State lives in two React contexts. `SessionContext` holds the signed-in account and
the salary access toggle. `WorkspaceContext` holds the mutable records — leave
decisions, candidate stages, onboarding checklists, report status — and is seeded from
`src/data/`. Both are in memory only.

## Design system

Navy `#0B1730` for brand and navigation, electric blue `#3986FF` for actions, cloud
`#EAF0F8` for cards, slate `#61748F` for secondary text. Manrope throughout. Spacing
on an 8 px scale, card corners between 12 and 18 px. Mobile artboards target
393 × 852; desktop targets 1440 × 900 with a persistent left navigation.

The app renders the mobile and desktop shells at the same time and swaps between them
with CSS, so a resize never remounts the page.

## Data model notes

Employment history and salary changes are **append-only** — a promotion adds a new
event with an effective date rather than editing the old one. Former employees are
retained under a seven-year policy with a retention date, not deleted. Salary figures
are withheld by default and every request for access is recorded.
