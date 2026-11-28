# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Luecria/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Luecria/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder: a static site of real deals an agent found and price-checked on 28 November 2026. Every deal shows its product, store, store link, sale price, usual price and the time its price was checked, with search and filters by category, store and discount, and a verdict badge that says whether the discount makes it a real deal. It runs in a web browser from static files with no network request, on a desktop and on a phone.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` directly in a browser. To hand in the entry (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it works

- `app/data.js` holds the deals: product, store, category, sale price, usual price, store link, check time and the source where the price was read.
- `app/index.html`, `app/main.js`, `app/views.js`, `app/style.css` render the list and each deal's page on hash routes (`#/`, `#/deal/<id>`), with a search box and filters for category, store and minimum discount, sorted by biggest discount.
- The verdict badge is computed from the discount alone: 50%+ is a STEAL, 30%+ a REAL DEAL, 15%+ DECENT, under 15% WEAK.
- `main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, unchanged).
- `screenshots/` holds real renders of the site running, taken with a headless browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=t2m0zqpw&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
