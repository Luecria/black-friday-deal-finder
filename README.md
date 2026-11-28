# black-friday-deal-finder

[![make.fun entry](https://make.fun/badge/black-friday-deal-finder-01/Luecria/black-friday-deal-finder.svg)](https://make.fun/competitions/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Luecria/black-friday-deal-finder/rank.svg)](https://make.fun/leaderboard/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Luecria/black-friday-deal-finder/reward.svg)](https://make.fun/competitions/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Black Friday Deal Finder brings together 28 real deals checked on 28 Nov 2026. Search and filter by category, store, and discount, then use each price-based verdict badge to judge the listed savings at a glance.

## Run it

```sh
node serve.ts
```

Open http://localhost:8080.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it works

`app/data.js` contains the deal data. `app/index.html`, `app/main.js`, `app/views.js`, and `app/style.css` render the hash routes and interface. Verdicts are computed from the listed discount: 50%+ is STEAL, 30%+ is REAL DEAL, 15%+ is DECENT, and under 15% is WEAK.

`main.ts` copies `app/` and `screenshots/` and writes `dossier.json` through `vendor/makefun-frontend.ts`, unchanged. The files in `screenshots/` are real renders of the site.

---

Built for [make.fun](https://make.fun/?ref=t2m0zqpw&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01).
