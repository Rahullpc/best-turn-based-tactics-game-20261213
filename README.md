[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Rahullpc/best-turn-based-tactics-game-20261213/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Rahullpc/best-turn-based-tactics-game-20261213/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# BENTENG PASANG — Tactics of the Drowning Terraces

**12 maps · 9 hero classes · 36 abilities · 14 enemy kinds · 4 bosses · 18 pusaka relics · 9 terrain kinds · 10 status effects · 4 weathers · 4 modes · 1 tide clock that drowns the battlefield.**

Turn-based tactics on Indonesian rice terraces and mangrove coasts. The sharp
idea: a **4-phase tide clock — SURUT (low) → NAIK (rising) → PASANG (flood) →
TURUN (falling)** — turns every 2 rounds. At PASANG every low tile (paddy,
mangrove, channel) drowns: land units cannot enter, amphibious heroes rule the
flood, units caught on flooded ground take current damage and are slowed, and
the high terraces, hills and shrines become fortresses with +1 range. You read
the tide clock the way you read the enemy turn order.

## Counted systems (all implemented, all visible in-game)

- **12 campaign maps in 3 named regions** — Pesisir Bakau (Mangrove Coast,
  maps 1–4), Terasering Sawah (Rice Terraces, 5–8), Kawah & Candi (Crater &
  Temples, 9–12). Each map is named, has an objective (rout / seize the shrine
  / defend the shrine 6 rounds / slay the boss), a weather, a starting tide
  phase, and a deterministic seed that rebuilds identical terraces.
- **9 hero classes** with Indonesian names and English glosses — Pendekar Keris,
  Pemanah Bambu, Dukun Hujan, Pawang Buaya (amphibious), Penombak Perahu
  (amphibious), Tabib Daun, Pengintai Bakau (amphibious), Penjaga Candi,
  Dalang Bayangan — **4 abilities each = 36 abilities**, all implemented:
  damage, AoE, heal, shield, stun, poison, burn, knockback, pull, teleport,
  summon a shadow puppet, +move/+range buffs, cleanse, regen, mark, weaken,
  lifesteal, and tide-push (advance the tide clock itself).
- **14 enemy kinds** (river raiders, swamp spirits, estuary crocodiles,
  kuntilanak, genderuwo, Javan tigers, dark menders…) with behavior AI —
  tide-aware pathfinding, weakest-target hunters, ranged kiting, healers —
  plus **4 named bosses** (Ratu Buaya Muara, Raja Kawah Bromo, Nyai Pasang
  Agung, Dalang Purba) who **telegraph a red 3×3 AoE one round before it
  explodes**.
- **9 terrain kinds** — low paddy, mangrove (cover), water channel, high
  terrace (+range), teak forest (strong cover), hill, shrine (heals), boulder,
  bamboo bridge.
- **18 pusaka relics** — draft 1 of 3 after every campaign map; every effect is
  real (flood immunity, crit, cooldowns, shrine healing, tide blessings…).
- **10 status effects** — poison, burn, stun, root, slow, haste, shield,
  regen, weak, marked. **4 weathers** — Cerah/Hujan/Kabut/Angin modify hit
  chance and range. **4 modes** — Campaign, Skirmish, Daily Seed, Endless
  Pasang (scaling waves, boss every 5th).
- **Initiative turn order strip** (portraits in acting order), blue movement
  highlights, red attack range, **damage forecast before attacking** (damage,
  hit %, crit %, counter), battle log, and a permanent right-hand ledger:
  round, tide phase + countdown, enemies left, kills, objective, boss HP bar.
- Campaign progress and relics persist in `localStorage`. Synthesized WebAudio
  sounds (clicks, hits, flood splash, fanfares). No network, no libraries, no
  external fonts or images — every tile and figurine is drawn in canvas code.

## How to play

Open `game/index.html` (or serve the folder). Pick a mode; in Campaign click an
unlocked node on the 12-map path.

- **Click** a blue tile to move, a red-range enemy to attack (hover first for
  the forecast), ability buttons or keys **1–4** then click a target.
- **Space** end turn · **Tab** inspect next hero · **Esc** cancel · **M** mute.
- Watch the tide clock: retreat to terraces before PASANG, or send amphibious
  heroes (marked `~`) through the flood. Red telegraph tiles explode next
  round — move off them. End a turn on the gold shrine to seize/heal.

## Screenshots

1. `screenshots/1-cover.jpg` — mid-battle at PASANG: flooded low paddy,
   movement/range highlights, turn order, full ledger.
2. `screenshots/2-campaign.jpg` — 12-node campaign map, 3 regions, 18 pusaka.
3. `screenshots/3-codex.jpg` — 9 classes with 36 abilities, 14 foes, 4 bosses.
4. `screenshots/4-boss.jpg` — Nyai Pasang Agung boss fight, telegraphed AoE.

## Build

`main.ts` (Node 22) copies `game/` + `screenshots/` to `MAKEFUN_OUTPUT_DIR`
(or `/output`) and writes `dossier.json` via `vendor/makefun-game.ts`.
`serve.ts` is a dependency-free static server for local screenshots
(`node serve.ts --port 8125`).

## License

MIT © 2026 Rahullpc. See `LICENSE`.
