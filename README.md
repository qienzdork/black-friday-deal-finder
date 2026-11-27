[![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/qienzdork/black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/qienzdork/black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealHound — Real Black Friday Deals 2026

A static deal finder with 35 real Black Friday / Cyber Monday deals, each checked live on Black Friday day (Nov 27, 2026) at the store itself or in The Verge's live tracker. Every card shows the product, store, store link, sale price, usual price, discount, when the price was checked, and an honest verdict (new low, strong price, or routine sale) with the evidence behind it.

Search and filters (category, store, discount band, new-lows-only) all work, results can be sorted by discount, saving, price or name, and the filter state lives in the URL so a filtered view can be shared. Plain static files under `app/` — no build step, no network loads.

Run it: serve `app/` with any static server and open `index.html`. Hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
