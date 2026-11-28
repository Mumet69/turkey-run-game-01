# BUILD-NOTES — turkey-run-game-01 ("Turkey Run: Thanksgiving Escape")

Built 2026-11-27 (WIB) in a single fresh session. No GitHub repo created, no
bundle, no submit — parent handles that.

## Authorship / starter rule — CONFIRMED

- I did NOT read anything under the kit's `starter/` directory EXCEPT
  `starter/vendor/makefun-game.ts` (the dossier library, copied unchanged,
  sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- I never opened `starter/main.ts`, `starter/game/*`, `starter/serve.ts`,
  `starter/shots.json` or `starter/screenshots/*`.
- Sources I did read: `competition.yaml`, `RULES.txt` (key sections),
  `kit.json`, `starter/vendor/makefun-game.ts` only, plus the README of the
  earlier news-image-20261124 entry for the badge pattern.
- All entry code (game/, main.ts, README, LICENSE) was written fresh in this
  session. The shots script was written fresh here too. The flight game's
  shots.mjs was NOT read or copied.

## The game

Tom the turkey auto-runs right across 1500 m of farm to the forest gate.
Four stages: Farmyard (0–500 m) → Cornfield (500–1000) → Kitchen Yard
(1000–1300, ovens) → Forest Gate (1300–1500). The farmer chases behind:
every stumble closes the gap, clean running and pickups push him back, and
a gap of zero means caught. 3 hearts; corn +50, golden feather +150,
pumpkin pie +25 and +1 heart. Hazards: fences, hay bales, pumpkins, ground
carving knives, hot ovens, and falling knives telegraphed by a red marker.
Jump (SPACE/↑/click), duck (↓), P pause, M sound, R restart. WebAudio
synth SFX (gobble, jump, corn, thud, stomps, win fanfare, caught sting);
no audio files. Deterministic scenes for screenshots:
`?scene=title|play|kitchen|escaped|caught&seed=7` (paused still frames).

## Entry layout

```
main.ts                  Node 22 stdlib only; copies game/ + screenshots/
                         to MAKEFUN_OUTPUT_DIR (or /output) and writes
                         dossier.json via buildDossier
vendor/makefun-game.ts   kit copy, UNCHANGED (sha256 dc671875…)
game/
  index.html             537 bytes; canvas + hint line
  style.css
  src/seed.js            mulberry32 + value noise
  src/audio.js           WebAudio synth SFX
  src/world.js           stages, difficulty ramp, obstacle/pickup spawning
  src/turkey.js          run/jump/duck/stumble physics, forgiving hitbox
  src/farmer.js          chase AI: gap closes on stumble, opens when clean
  src/render.js          all drawing: farm/corn/kitchen/forest, HUD, screens
  src/input.js           keyboard + mouse/touch
  src/main.js            loop, state machine, collisions, scoring, scenes
screenshots/             4 real renders, 1280x800 JPEG
  1-title.jpg  68,708 bytes — title screen, turkey + barn
  2-play.jpg   56,269 bytes — farmyard run, HUD, farmer behind, fence+hay
  3-kitchen.jpg 59,460 bytes — kitchen stage, oven, falling knife + warning
  4-escaped.jpg 54,003 bytes — ESCAPED! end screen at the forest gate
LICENSE                  MIT, contains literal "SPDX-License-Identifier: MIT"
README.md                3 LIVE make.fun badges for turkey-run-game-01
                         (pattern from Mumet69/news-image-20261124,
                         slug replaced, footer ref x8txzvb2 kept)
package.json             {"type":"module"}
.makefun/owner.json      58 bytes, {"wallet": "8AT83Fm2aQThQyquSHvXziQT5ymPMxosCczduENn6RTZ"}
```

Workdir root (NOT in entry, gitignored): `shots.mjs` (serve + screenshot +
play-test driver).

## Sizes

- Entry total (all tracked files): **341,644 bytes** (vendor lib 56,282 of it)
- game/: 12 entries, **42,860 bytes** (limit 993 / 48 MiB)
- game/index.html: 537 bytes (limit 1 MiB)
- Screenshots: 4 files, 1280x800, each 54–69 KiB (limit 256 KiB)
- dossier.json: **363,307 bytes** (limit 1.5 MiB); text 43,571 bytes, all 10
  source files in whole, nothing left out
- No symlinks in game/ or screenshots/. No external/network references in
  game/ (grep: no http(s)://, fetch, XHR, eval). No audio files — synth only.

## Dossier sha256

- `5d912c95e13f86ef25aa679f4a2b9adb8537cfdfe7622ae79162195f8d45c5d9`
- Two runs (`MAKEFUN_OUTPUT_DIR=/tmp/out1` and `/tmp/out2`): byte-identical
  (cmp clean, same sha256).

## Verification results

1. **Two-run determinism: PASS** — dossier.json byte-identical across two
   fresh output dirs, sha256 5d912c95…c5d9.
2. **Read-only `nobody` run: PASS** — copied entry to /tmp/entry-ro, chmod
   a-w (+a+rX so nobody could read), ran as `nobody` with
   MAKEFUN_OUTPUT_DIR=/tmp/out-ro: exit 0, dossier byte-identical
   (sha256 5d912c95…c5d9). (First attempt failed only because /tmp/out-ro
   was root-owned under /tmp's sticky bit and nobody could rm it — a
   test-harness artifact, fixed by creating the dir as nobody; no code
   change.)
3. **Gate limits: PASS** — see Sizes above; all within limits.
4. **Zero console/page errors: PASS** — every `node shots.mjs` run reported
   `ERRORS: none`.
5. **Play-test (headless Chromium 1187, puppeteer-core): PASS**
   - title → Enter: phase playing, distance/score advance.
   - Space: turkey y 536 → 415 (jump rises).
   - Idle (no input): caught at ~56 m, hearts 0 — the run punishes
     inaction, as designed.
   - R restart: phase playing, hearts 3, distance reset.
   - P: paused, P again resumes.
6. **Balance probe (scripted decent player, jumps at 175 px): PASS** —
   survived 60 s / 600 m with 1 heart left (2 hits taken, farmer gap
   recovered to max). Earlier tuning round: jump velocity -790 was too
   short for two-obstacle groups and the farmer closed in too fast;
   fixed to -880, second-obstacle gap 90 → 150 px (double-jump rhythm),
   farmer start gap 300 → 340, close-by 95 → 70, clean recovery
   26/s after 6 s → 34/s after 5 s, pickup pushback 6 → 8 px.
7. **Visual check: PASS** — viewed all 4 screenshots. Two real bugs found
   and fixed by looking: HUD stage showed `[object Object]` (stage object
   printed raw — now `.name`), and the sun sat behind the "FARMER … px"
   HUD text (moved to 1150,185). The farmer's shout bubble was wider
   than its box (widened 118 → 150 px).

## Game controls

- SPACE / ↑ / W: jump · ↓ / S: duck (slam down in the air) · click/tap: jump
- ENTER: start / restart from end screens · R: restart · P: pause · M: sound
- Score: 2 per metre + 50 corn / 150 feather / 25 pie + 10 per cleared
  obstacle. Escape at 1500 m.

## Notes / open items

- Headless Chromium used: /home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome
  (the Hatch-patched /opt/meta-chromium/chrome refuses to launch, as before).
- Not done (per brief): no GitHub repo, no bundle, no submit.
- Parent note: today's quota is reserved for the two earlier entries
  (thankful + news-image-20261127) awaiting the user's go-ahead; this
  entry is built and ready to submit when quota allows (deadline
  29 Nov 09:00 WIB).
