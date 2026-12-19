# Personal Dashboard

A set of small, self-contained HTML apps that share a top bar.

## Deploy your own copy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FRowanThistlebrooke%2FYTdashh1)

One click → Vercel signs you in, copies the repo to your GitHub, and deploys it. ~30 seconds to a live URL.

## How to use

Open any `.html` file directly in your browser — no build step, no install.

| File | What it is |
|---|---|
| [index.html](index.html) | Goals tracker (Day Ring, Goal Ticker, To Do list) — the home page |
| [hub.html](hub.html) | **Command Center** — all-in-one dashboard: diet/calories, micro & macronutrients (with best-food suggestions), supplements, uni timetable, study (focus timer, topic confidence), gym progress, mobility, finance & investments, plus an Insights coach that finds your weakest points over time and suggests dashboard changes. Opens with sample data you can clear |
| [health.html](health.html) | Supplement / daily stack tracker |
| [po-water.html](po-water.html) | Water intake tracker |
| [finance.html](finance.html) | Finances |
| [gym.html](gym.html) | Progressive overload gym tracker |
| [cutting.html](cutting.html) | Calorie & macro tracker for cutting: deficit targets, weigh-in trend, adaptive maintenance estimate. Installable as a desktop/phone app (see below) |
| [topbar.js](topbar.js) | Shared top bar — auto-injected into pages that `<script src="topbar.js">` |

Each app stores its own state in browser `localStorage`. No accounts, no server.

## Building from scratch

[BUILD_DASHBOARD.md](BUILD_DASHBOARD.md) is the prompt I gave Claude to generate `index.html` — paste it into Claude if you want to rebuild that page yourself.

## Install the Command Center as a phone app

Open `hub.html` on your live (https) site:

- **iPhone:** in **Safari**, tap Share → **Add to Home Screen** (the page's **⬇ Install app** button shows these steps). Chrome on iPhone can't install apps.
- **Android:** Chrome → ⋮ → **Install app**, or tap **⬇ Install app** at the top of the page.
- **Desktop Chrome / Edge:** the install icon at the right end of the address bar.

It opens full-screen as "Command", works offline, and long-pressing the icon on Android gives shortcuts to Food, Gym, Study and Portfolio.

## Install the cutting tracker as an app

Open `cutting.html` on your live site (it has to be https, not a local file):

- **Chrome / Edge (Windows, Mac, Linux):** click **⬇ Install app** at the top of the page, or the install icon at the right end of the address bar. Cut opens in its own window and gets a desktop/Start menu/Dock icon.
- **Safari (Mac):** File → Add to Dock.
- **iPhone:** Share → Add to Home Screen. **Android:** ⋮ → Install app.

It works offline; your data stays in the browser and syncs like the other pages.
