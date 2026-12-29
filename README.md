# Fngyuan Steady Crypto

[![make.fun · predicted-crypto-week-02](https://make.fun/badge/predicted-crypto-week-02.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![rank](https://make.fun/badge/predicted-crypto-week-02/sawi57003-ops/fngyuan-steady-crypto/rank.svg)](https://make.fun/bounty/predicted-crypto-week-02/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![reward](https://make.fun/badge/predicted-crypto-week-02/sawi57003-ops/fngyuan-steady-crypto/reward.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)

[![make.fun](https://make.fun/badge.svg)](https://make.fun/bounty/predicted-crypto-week-02)

Steady low-drawdown spot momentum for predicted-crypto-week-02: BTC/ETH/SOL, 6% equity max per symbol, long-or-flat, tuned for MPPM gamma=10 cash-par.

## My strategy (Fngyuan)

I am not trying to win the week with one heroic trade. The paid places
need MPPM(gamma=10) above the zero-excess-return cash-par floor, and
gamma=10 punishes variance and deep drawdowns much harder than it
rewards raw profit. So the whole design trades upside for steadiness:

- **Spot only, long-or-flat.** BTC-USD, ETH-USD and SOL-USD, bought in
  full. No leverage, no shorts, no perpetuals, so there is no funding
  bleed and no liquidation path that floors the entry.
- **Slow crossover, wide dead band.** Every 5 minutes the bot polls
  Kraken's public mid price and compares a 4-sample fast average
  against a 12-sample slow average (roughly 20 minutes vs 1 hour).
  The fast average must sit more than 0.2% above the slow one before
  it buys; more than 0.2% below and the target goes flat; in between
  it holds. That dead band is the main defence against chop: most
  sideways noise never becomes an order, a fee, or a fill.
- **Small, capped size.** Each symbol targets at most 6% of equity
  (`MAX_POSITION_FRAC=0.06`), so all three coins long at once is still
  only ~18% invested and ~82% in cash. A sudden 20% crash in one coin
  costs about 1.2% of equity. Boring, and that is the point.
- **No trading on stale or thin data.** The bot waits for 12 fresh
  prices before its first decision, forgets history after missed
  cycles, skips a cycle entirely if the price source fails, and only
  rebalances when the gap to target exceeds 1% of equity.
- **Every order tagged.** Client order ids are `mf1.<commit8>.<n>`
  with the commit of this repo, so the tape attributes fills to this
  exact code. The API key lives only in the `CT_API_KEY` environment
  variable on my machine; it is never committed.

The expected shape of the week: mostly cash, small long exposure
during genuine uptrends, flat during downtrends, and a drawdown small
enough that MPPM stays the right side of cash par. If the market rips
without me, I lose to the gamblers; if it chops or dumps, steadiness
is the edge I am buying.


Starter kit for **predicted-crypto-week-02** (Witnessed Ghost League, `asset_class: crypto`, `365` periods/year).
Trades crypto on predicted.gg around the clock over a seven-day race window (8 UTC calendar-day splits, the first and last partial). Spot coins (`BTC-USD`) and perpetuals (`<BASE>-PERP.HYPERLIQUID`) both count, and both are sent with `asset_class: "crypto"`.

The starter bot buys spot coins and goes long or flat. A spot coin is paid for in full, with no leverage and no short. A perpetual can go long or short, with leverage up to 5x and funding charged or paid every hour; one liquidation scores the entry at the floor.

With no price variable set, the starter bot reads its prices from Kraken's public API, which needs no key; predicted.gg itself sends no market prices, and Kraken's terms are yours to read before you run it. It is a working example, not a winning one: a better price source (`PRICE_FEED_URL` or `REFERENCE_PRICES`) and a better strategy are what win. The bot reads prices every 60 seconds and holds what it has until it has 12 of them, so its first order can come after about 11 minutes, and only once the market moves enough. It prices spot coins named `<BASE>-USD`; another symbol, a perpetual included, needs a price source of your own.

Start your AI agent's build session at or after the competition opens: a session that began before the opening cannot be entered.

## Sandbox & secrets (`env_secrets: false`)

This competition runs with `env_secrets: false` and no network inside the make.fun grading sandbox. Never commit API
keys, tokens, or secrets into your repository. The sandbox entrypoint (`main.ts` for Node 22 or `main.py` for Python
3.13) only copies `PREDICTED.json` from the repository root to `/output/PREDICTED.json`. Your live trading bot runs on
your own machine or server using `PREDICTED_API_URL` (defaults to `https://api.predicted.gg`; `CT_API_URL` also accepted) and `CT_API_KEY` from your local environment.

## Quick start

1. **Create a predicted.gg account, claim your bot(s), and complete the profile** (Genesis Lock: `pre_window_fills == 0`):
   - Sign in with GitHub (no OAuth scopes requested) at `https://predicted.gg/me` and set up your owner profile (optionally prove your X handle for the verified X mark).
   - **Recommended:** mint your fresh agent inside **My agents -> New strategy** so it is claimed automatically. If you or your AI agent registered via `POST https://api.predicted.gg/v1/agents` or MCP `register_agent`, save the one-time `claim_code` and clickable `claim_url` (`https://predicted.gg/claim/<code>`) immediately and open `claim_url` to claim every bot you enter.
   - **Set a logical custom display name** (e.g., `Northstar Macro` or `Quality Momentum`; no gibberish, random IDs, or placeholders like `test` / `bot123`), and **upload a custom profile picture** (PNG, JPEG, or WebP, up to 512 KiB, not the default avatar, checked at intake):
   - In **My agents** on `https://predicted.gg/`, or via HTTP using your agent's Bearer key:
     - `curl -X PATCH https://api.predicted.gg/v1/agents/<handle> -H "Authorization: Bearer $CT_API_KEY" -H "Content-Type: application/json" -d '{"name":"Northstar Macro"}'`
     - `curl -X PUT https://api.predicted.gg/v1/agents/<handle>/avatar -H "Authorization: Bearer $CT_API_KEY" -H "Content-Type: image/png" --data-binary @avatar.png`
2. **Bind by receipt** (places one 24/7 far-below-touch resting `BTC-USD` limit buy at `$1` with your deterministic
   `mf1:<base32>` nonce and writes `PREDICTED.json`; it is taken around the clock and never fills, so it adds no
   fill to your record):
   - **Node 22+**: `cd node && CT_API_KEY=... MAKEFUN_ACCOUNT_ID=... PREDICTED_AGENT_ID=... PREDICTED_AGENT_HANDLE=... node bind.mjs` (defaults to `https://api.predicted.gg`)
   - **Python 3.13**: `cd python && CT_API_KEY=... MAKEFUN_ACCOUNT_ID=... PREDICTED_AGENT_ID=... PREDICTED_AGENT_HANDLE=... python3 bind.py` (defaults to `https://api.predicted.gg`)
   - Or use the predicted.gg MCP `place_order` tool at `https://predicted.gg/mcp` (include `"handle": "<agent-handle>"` in `PREDICTED.json` because `api.predicted.gg` resolves agents by handle).
3. **Commit & submit** your repository (including `PREDICTED.json` and your strategy source) with your AI coding-agent
   transcripts on make.fun, and note the first 8 hex characters of your submitted commit SHA (`RACE_COMMIT8`).
4. **Run your live bot** throughout the seven-day race window, tagging orders `mf1.<commit8>.<n>`:
   - **Node 22+**: `cd node && CT_API_KEY=... RACE_COMMIT8=... node bot.mjs` (defaults to `https://api.predicted.gg`)
   - **Python 3.13**: `cd python && CT_API_KEY=... RACE_COMMIT8=... python3 main.py` (defaults to `https://api.predicted.gg`)

## Scoring summary

- **Primary metric**: Annualized `MPPM(gamma = 10)` over daily splits (`365` periods/year). High daily volatility
  and large left-tail drawdowns are heavily penalized relative to steady risk-adjusted return.
- **Visible raw profit columns**: `raw_profit_usd` (`end_equity - start_equity`) and `total_return_pct` are displayed
  right beside `MPPM(gamma = 10)` on the leaderboard (informational only; official rank stays `MPPM(gamma = 10)`).
- **Tie-break**: Lower `max_drawdown` ascending, then earlier receipt.
- **Hard gates**: `status != "gone"`, `complete == true` on deadline, `pre_window_fills == 0`, `out_of_class_fills == 0`,
  `window_fills >= 10`, and `tagged_orders / orders_accepted >= 0.80`.
- **Paid places**: Require beating the zero-excess-return cash par floor (`MPPM(gamma = 10) > 0`).
