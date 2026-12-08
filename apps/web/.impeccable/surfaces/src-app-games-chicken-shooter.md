---
version: 1
slug: 'src-app-games-chicken-shooter'
primary_target: 'src/app/games/chicken-shooter'
related_targets: ['src/games/chicken-shooter']
---

# Chicken Shooter Online (/games/chicken-shooter)

Scope: the game's own screens: loading screen, hangar (pick ship and mode, chapter, Cẩm nang), the full-screen vertical shooter, pause and result, the online lobby (room code, QR) and the co-op match. Mode: operate. Phone-first portrait, desktop centres the 360×640 field.
Audience/job: one player, or two friends each on their own device (owner's choice), fly a chicken-pilot ship that fires automatically, drag a finger to dodge and aim, collect bubble items, and clear a 5-chapter campaign of 10 waves each (wave 10 is a boss); the progress is saved (owner's choice). Gameplay loop modelled on the genre the owner named (weapon gifts change gun type, same colour levels up, food counts towards missiles, power lost on death), with original characters, art, names and levels.
Constraints: original art drawn in SVG by the build (sprites.ts); no assets, names or characters from Chicken Invaders. The campaign is 20 chapters (owner raised it from 5); every 5th chapter is a Christmas chapter (owner asked for Noel). Online co-op uses the shared PeerJS layer; the host's device runs the match.
Unresolved: the banner file from the owner (sent in chat, not yet on disk).

## Direction contract

THESIS: The owner's banner come to life: chicken pilots in round toy ships blast a squad of angry jet-pack chickens in a purple-blue cartoon space, every control a glossy chunky capsule; refuses the flat neon-on-black shooter HUD.
OWN-WORLD: Space gradient #0c0a3e→#2a1a8a→#0e2f8f with soft nebula clouds and two planets; glossy capsules: blue #3d86ff→#1d4fc9 with navy #0b1650 rim, gold #ffe27a→#ffb514 with brown #6a3200 rim for score and selection, red #ff3b2f with #5a0d08 rim for the one main action; wooden plank tag (#e0a463, #5a2a00) for chapter labels like the banner's ONLINE sign. Grandstander 900 display, Lexend body. Everything outlined in thick dark ink like the banner.
STORY: The player always sees lives, score, missiles, the chapter and wave, drumsticks towards the next missile, and the current gun with its level; in co-op also the partner's name and lives.
FIRST VIEWPORT: Play screen at 390×844: top row lives capsule, wide gold score capsule, pause; second row wooden chapter tag and drumstick capsule; the chicken squad in formation across the upper field; the player's ship near the bottom firing its gun (gold comet bolts, a green beam or chained lightning); bottom-left gun capsule with ten level pips, bottom-right big red missile button with count badge.
FORM: Owner-pinned direction from the owner's banner image (Chicken Shooter Online), overriding the roll seed:e613b4953cd659c2; sketches approved in round three (chicken vs chicken, toy ships, comet bolts).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
