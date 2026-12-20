# CLOUDBREAKER — 14 valleys, 18 rain clouds, 9 fire fronts

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/Arkaeppz/cloudbreaker/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/Arkaeppz/cloudbreaker/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

**The law: 1 cloud towed = −120 ft/min sink. Release = rain + climb.**

You pilot a rain-tug over fourteen named valleys while a dry front advances.
Hook live rain clouds and tow them — up to three at once — but every cloud on
the cable pulls the aircraft down by a measured 120 ft/min. Tow the third
cloud and Sawah Kering gets its rain at −360 ft/min with 90 ft of stall
margin; rain now instead and you climb, while Sawah Kering burns in 41
seconds. Altitude is the currency, sink is the price, and the loser is named
on the dilemma card in every frame.

## Systems

- Tow / release / rain-in-place with cloud water depletion, drag per cloud,
  stall margin forecast, and guidance to the targeted burning valley
- 14 named valleys, 9 fire fronts with burn timers, combo scoring, score loss
- Analog ALT/KT dial cluster (brass bezels, red arcs, needles driven by
  live altitude/speed) beside sink/towed/saved instruments
- Valley minimap (saved/burning valleys, target ring, dry front, own ship)
- Mission board: all 14 valleys ranked (burning by burn timer, then dry,
  then saved), top 8 rows with timer, hectares and priced reward
  (900 + 24/ha); keys 1–8 pick the target, guidance follows
- Advancing dry front, 6 brass wind gates granting sink relief
- Throttle/fuel/hull discipline: Shift/Ctrl throttle, fuel drains in flight,
  hull takes damage at stall altitude — all live bars in the HUD
- Hangar refit grid at the debrief: nine priced items, pick one and pay its
  cost — +1 rope (sink −480), hull +40% (skip rain bonus), fuel +50% (front
  +0.6 KM), engine +18 KT (fuel burn +30%), rain tank ×1.6 (−6 KT), lift
  wing (stall +40 FT, turn −15%), compass (gate relief 8s, −600 PTS),
  firebreak (all timers +25s, −800 PTS), crew chief (hull +1%/s, front
  +0.3 KM); owned items stay fitted — then fly on
- Fire fronts: tall layered flame tongues on a curved front line, embers
  and smoke over scorched ground on every burning valley
- Home strip landing point (runway, piano keys, edge lights, windsock,
  hangar, in-world label); wind gates labelled with their sink relief
- Keyboard (arrows/WASD, Space tow-release, R rain, 1–8 mission, 1–9 refit,
  Enter apply refit, Shift/Ctrl throttle, P pause, M mute) and touch drag
  + TOW/RAIN buttons
- Dynamic debrief ledger: rain delivered, hectares saved, clouds towed,
  closest stall, grade and stars

## Run

Open `game/index.html` in a desktop browser, or `node serve.ts`.
Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Build notes

Built fresh in-window for the 20 Dec 2026 flight edition after analysing the
field: courier/ember/aurora/ring vocabulary is saturated, so this entry
inverts the decision — instead of delivering cargo through rings, you manage
sink as altitude currency. Screenshots are staged renders of the game's own
code (`?shot=cover|rain|valley|debrief`). Verification: `node --check` on
game JS, main.ts run from outside the repo, cover gate at 768×480.

MIT licensed. Three.js vendored under `game/vendor/`.
