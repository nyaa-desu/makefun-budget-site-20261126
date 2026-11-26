# Hearth Ledger — the Rivera family budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/nyaa-desu/makefun-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/nyaa-desu/makefun-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working zero-based household budget site for the Rivera family — Maya & Daniel, and Leo (9) — showing their November 2026 as a real budget book, not a mockup. Every dollar of the $7,200 take-home pay has a job: $6,508 planned across 17 categories, $4,808 spent in 53 ledger entries, $1,700 moved to savings, debt and giving, $692 still unassigned — a 33% savings rate.

## What it does

- **Dashboard** — take-home vs spent vs saved, money left to spend ($173 a day for the last 4 days), a six-month spending chart against the pay line, where the plan puts every dollar (59/12/29 vs the 50/30/20 rule), categories closest to the line, goals at a glance, latest spending.
- **Budget** — a zero-based plan for all 17 categories. Edit any planned amount, or move money between categories (the YNAB move); the planned total never changes, only where the plan puts it.
- **Transactions** — the full 53-entry November ledger, filterable by category, searchable, with an add form and delete. Adding one moves every total, bar and chart on the site.
- **Goals** — three savings goals with progress, months-to-go and quick-add buttons, plus a form to start a new goal.
- **Subscriptions** — a recurring-bills audit: six monthly and three yearly bills, cancel/restore with live totals, and an add form.
- **How it works** — the zero-based method in five steps, the 50/30/20 rule against this household's real split, and five habits that make it stick.

One data file (`app/data.js`) drives every figure: each category's spent total is the sum of its own transactions, so the numbers can never drift apart. Edits are saved only in the visitor's own browser (localStorage); a "Reset the example data" link in the footer restores the example.

## How it is built

Plain HTML, CSS and ES modules — no build step, no libraries, no network requests. Charts are drawn on plain canvas. Serve `app/` with any static server:

```sh
node serve.ts
# or: python3 -m http.server --directory app 8080
```

Then open http://localhost:8080 — desktop or phone.

## Handing it in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Check it yourself

The entry is deterministic — run the program twice into two folders and the
outputs are byte-identical:

```sh
mkdir -p out1 out2
MAKEFUN_OUTPUT_DIR=out1 node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out1 out2
```

The site loads nothing over the network: open it with the network off and
every page, total and chart still works. Edits live in the browser's own
storage; "Reset the example data" in the footer restores the example.

## License

MIT — see [LICENSE](LICENSE).
