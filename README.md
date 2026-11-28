[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/funfunin/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/funfunin/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Hearth & Ledger — Household Budget Planner

A household budget site that runs entirely offline in the browser, from its
own files. No account, no uploads, nothing leaves the device.

## What it does

- **Dashboard** — monthly income vs spending, savings rate, a donut chart of
  spending by category, a 6-month spent-vs-saved bar chart, budget alerts and
  recent expenses. Every figure is computed live from the expense list.
- **Expense tracker** — add, edit and delete expenses (saved in localStorage),
  with search, category filter and sorting.
- **Budget planner** — set a monthly limit per category; progress bars and
  over-budget warnings; editable household income; reset to the example data.
- **Savings goals** — target + monthly saving → months to reach it and the
  month you get there, with progress bars; add or remove goals.
- **50/30/20 rule** — enter take-home pay and the needs/wants/savings split is
  computed live, side by side with what the example household actually spends.

The site ships with realistic example figures for one household (November
2026, clearly labelled as an example) so no page is empty — and every control
works on the user's own numbers.

## Run it

Serve `app/` with any static server, e.g. `python3 -m http.server` in `app/`,
then open `http://localhost:8000` in a desktop or phone browser.

## Hand in

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory
and writes `dossier.json` via `buildDossier` from `vendor/makefun-frontend.ts`.
