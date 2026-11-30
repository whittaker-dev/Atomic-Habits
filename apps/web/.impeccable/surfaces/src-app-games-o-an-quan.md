---
version: 1
slug: 'src-app-games-o-an-quan'
primary_target: 'src/app/games/o-an-quan'
related_targets: ['src/games/o-an-quan']
---

# Ô Ăn Quan (/games/o-an-quan)

Scope: the game's own screens: loading screen, home (two names, rule toggle, start, Cẩm nang), the full-screen 3D match, the end screen. Mode: operate. One phone lying flat between two players who sit facing each other (owner's choice): each player's text faces them, nobody turns the phone.
Audience/job: two people play the folk game Ô ăn quan on one device; pick a cell on your own row, pick a direction, watch the pebbles sow one by one, capture, and count at the end. 3D board and pebbles that can be rotated and zoomed (owner's choice). The quan non rule is on by default and can be switched off before a match (owner's choice). F5 keeps the match.
Constraints: original art and world; must look unlike the other nine games. No online mode, no bots in this delivery. The banner is the owner's own image (original file to come); the two children appear only on the banner, not in play (owner's choice). Board has the real 5 pockets a row, not the 6 in the reference image.
Unresolved: quan value (10 dân, chosen as default), borrowing rule wording when a player's row is empty and their store is short.

## Direction contract

THESIS: Ô ăn quan played on a carved wooden board laid on a red-bordered sedge mat in a sunny home courtyard, the way children play it, with titles and buttons as carved wooden signs (owner-pinned from a reference image; replaces the earlier Đông Hồ pick). Refuses flat app chrome and a blue primary button.
OWN-WORLD: Warm 3D scene: honey wood board #c98a4b with pockets carved into it, straw mat #d8b46a with a red #b8322a woven border, sun-warm light. Pebbles are mixed white #efe8da and dark #2d2723 glossy stones; quan stones are larger polished stones. UI is carved wood: planks #c98a4b to #a86a34 with a darker rim #7a4a22, carved brown text #5b3214, rounded corners. Player A is red #c0392b, player B is leaf green #2f7a3b, everywhere. Paytone One for signs and numbers, Quicksand bold for body.
STORY: Both players see whose turn it is, what each has eaten, the count in every pocket, and exactly which two directions they can sow; they watch every pebble land and every capture fly into the eater's basket.
FIRST VIEWPORT: Phone lying flat between two players sitting at its long sides: the board runs along the screen's long axis seen from above, each player's wooden name plank sits along their own edge and faces them, counts float over each pocket facing that row's owner, a chosen pocket shows two wooden arrow pills facing its owner, and each player's basket of eaten pebbles sits on their side of the mat. Landscape screens show the same with A at the bottom and B at the top.
FORM: User-pinned direction from the owner's reference image (sân nhà, chiếu cói, bàn gỗ khắc), overriding the roll seed:fc82cfda1ca9583d and the earlier Đông Hồ pick. Kept raises: everything on A's half is mirrored on B's half (labanotation); once a pocket is chosen the rest of the board quiets (datamatics focus); starting a new match sits alone in the menu behind a confirmation (console's isolated destructive action).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
