# Build notes

Built 2026-12-15 by Muse (the entrant's AI assistant) for the make.fun
spot-the-difference bounty, after the entrant asked Muse to find a free
task and prepare the project for submission.

- Design: 5 original canvas-drawn scenes (café, snowy street, beach,
  park, library), each rendered twice from the same drawing code — once
  plain, once with 7 deliberate changes — so every difference is exact
  and clickable on either board.
- Game systems: per-scene timer, score with streak bonus, wrong-click
  penalty (+5s / −25), 3 pulsing hints, progress bar, scene-complete
  bonus, final rank, synthesised WebAudio sounds, keyboard shortcuts.
- Verified locally: `node --check` on the game script, headless-Chrome
  renders of scenes 1, 2, 3 and 5 (saved under `screenshots/`), and a
  full `main.ts` hand-in run producing `dossier.json`.
- `vendor/makefun-game.ts` is the official make.fun kit file, copied
  unchanged from the entrant's previous (fishing game) project.

## Polish pass (same day, at the entrant's request: “做精良点做好一点”)

- Scenes redrawn richer: gradients, soft shadows, deterministic texture
  speckle, curtains/bunting/shelves in the café, brick house + chimney
  smoke + streetlamp in the snow, palm/lighthouse/sandcastle on the
  beach, path/pond/butterflies in the park, arched window/reading nook
  in the library.
- Ambient animation on a requestAnimationFrame loop, identical phase on
  both boards: coffee steam, falling snow, drifting clouds and waves,
  butterflies, dust motes. Markers pop in with a check badge and sparkle
  burst; wrong clicks flash a red ✘ and shake; hints pulse gold;
  floating +points, streak flame, confetti and a star rating on scene
  complete, title/start screen, big “still hiding” remaining counter
  with pips, richer WebAudio chimes (find/wrong/hint/win fanfare).
- Re-verified in headless Chromium by really playing: start screen,
  correct clicks on both boards, a wrong click, a hint, completing
  scenes 1–5 (all 35 differences clickable), next-scene flow, final
  rank overlay, zero page errors. Four fresh mid-game screenshots
  (3 found, 4 still hiding) saved under `screenshots/`.

## Cute picture-book rework (same day, entrant feedback)

The entrant reviewed the polished version and said it still looked fake
and sticker-like (“一看就是ai做的，就是很假都像是贴纸一样，你可以搞得更可爱”).
The art direction was reworked end to end:

- One consistent illustrated style across all 5 scenes: warm brown
  outlines with rounded joins, soft pastel palette, chubby rounded
  shapes, soft bottom shading + top-left highlights, contact shadows
  under every object, foreground/midground/background layering with
  overlapping props, and a paper-grain + vignette finish.
- A cute character per scene with expressive faces and blush: café cat
  with a bow, snowman + penguin, crab + seagull, bunny + duck, owl +
  sleeping cat. Several differences now involve their accessories
  (bow colour, hat vs earmuffs, glasses, cushion pattern).
- UI restyled to match: cream/pink bubbly panels, paw logo, striped
  progress bar, mint-and-pink dashed marker rings with star badges,
  heart confetti, cute game-cover start screen.
- Difference coordinates were re-aligned to the actual changed objects
  after visual inspection of every scene screenshot (clouds, curtains,
  moon, boat/palm overlap, hidden window and similar precision fixes).
- Re-verified in headless Chromium by really playing all 5 scenes:
  wrong click, hint, all 35 differences clickable on either board,
  every scene completable, final Eagle Eye overlay, zero page errors.
  Four fresh clean mid-game screenshots (3 found with markers, 4 still
  hiding, remaining counter prominent) saved under `screenshots/`.
  No fabricated session files; this file is the honest build record.

## Precision / grounding pass (same day, entrant feedback)

The entrant pointed at the café flower pot: “还是很假，你看这个花都漂浮了”
(the flowers look like they are floating). A full audit of all 5 scenes at
full resolution found the same class of problem everywhere, and each item
was fixed in the drawing code, then re-screenshotted and re-inspected:

- Café: flower stems now visibly grow out of the soil in the pot (leaves
  attached along the stems, the extra-flower difference is a bud on its
  own stem when absent); sill plant rooted the same way; counter reaches
  the floor with a plinth; cake stand has plate/stem/base on the counter;
  clock moved clear of the shelf with a hanging pin; shelf brackets;
  bunting ends on wall hooks; pendant bulb socketed under the shade;
  curtain tieback bands fit the curtains; teapot/cup handles meet the
  bodies; cat tail thick and joined to the body.
- Snow: houses stand on the snow with drifts against their bases; pine
  trunks reach the ground with snow mounds, ornaments inside the foliage,
  star on a stem clear of the chimney; snowman stick arms rooted in the
  body with twig fingers; penguin wings overlap the body, scarf tail ends
  on the belly; lamp base planted in snow, bulb socketed; sled runners
  joined to the legs with a connected front curl; small gift sits on the
  snow; chimney smoke is a connected column; snowballs filled and
  shadowed.
- Beach: sailboat lowered into the water (sails meet the deck, waves lap
  the hull); umbrella pole planted through the towel into the sand; palm
  fronds are filled leaves on stems from the crown, trunk root flare on
  the sand; crab claws on arms rooted in the body, legs jointed down to
  feet on the sand; seagull wing and tail attached to the body; picnic
  basket and apple grounded on the towel clear of the crab; bucket
  handle riveted to the rim, spade stuck in the bucket sand; shells and
  starfish have contact shadows.
- Park: swing ropes tie to a branch growing out of the apple tree, cat
  seated on the swing with body, paws and tail; scattered flowers have
  stems into the grass and avoid the bunny, pond, blanket, bench and
  path; kite string runs to the bunny's paw and the tail bows sit on a
  tail string; birdhouse post reaches the grass with braces; lily pads
  clear of the duck's face, reed heads aligned on their stems; picnic
  items grounded on the blanket; balloon string knotted to the bench;
  distant trees stand on the horizon grass.
- Library: globe table pedestal reaches the rug; bookshelf frame runs to
  the floor and the owl's book stack, plant and clock stand on its bottom
  board; poster hangs from a pin and string with tape corners; floor lamp
  moved clear of the armchair with a socketed bulb and base on the rug;
  armchair front legs end in feet on the rug; window-sill plant rooted;
  sleeping cat's tail joined to its body; mug on a saucer with the handle
  attached.
- Difference coordinates re-aligned where art moved (café clock, pine
  star, boat sail, reading lamp). Re-verified in headless Chromium by
  really playing: wrong click, hint, all 35 differences clickable on
  either board, all 5 scenes completable, zero page errors. Four fresh
  mid-game screenshots (3 found, 4 still hiding) saved under
  `screenshots/`, each under 256 KiB.

## Cat character redesign (same day, entrant feedback)

The entrant said “这个小猫有点丑呀” (the little cat is a bit ugly).
Web research on kawaii/chibi character design was used for inspiration
only (head roughly half the character, facial features set low on a big
forehead, large glossy eyes, rounded ears, bean body, tail curled around
the front paws); no copyrighted art or assets were copied — everything
remains original canvas code and the game stays offline.

- One shared cute-cat painter now draws all three cats: café cat (big
  round head, wide cheek shape, rounded triangular ears with pink inner
  ears and fluff, large glossy almond eyes with two highlights and
  lashes, tiny pink nose, ω mouth, hatched rosy blush, forehead/cheek
  tabby stripes, cream muzzle/belly/chest fluff, front paws together,
  side feet with pink toe beans, fluffy striped tail curled around the
  front with a cream tip, and a plump ribbon bow with tails and a heart
  centre sitting on the ear; the bow-colour difference coordinate was
  re-aligned to the new bow), park swing cat (mini version, paws gripping
  wider swing ropes, seat visible either side), and library sleeping cat
  (big sleepy head with closed lash eyes, curled loaf body, tail wrapped
  around the front, stretched front paw with toe beans).
- Other animals checked against the same standard: penguin got a white
  face patch with glossy eyes, bunny bigger glossy eyes with buck teeth,
  duck/crab/seagull eyes enlarged with highlights, owl eyelashes. The
  previous floating-object precision fixes were preserved.
- Zoom-inspected every scene, iterated twice (ear width, bow size/place,
  stripe softness, swing ropes/seat), then re-verified in headless
  Chromium by really playing: wrong click each scene, hint, all 35
  differences clickable on either board, all 5 scenes completable to the
  Eagle Eye overlay, zero page errors. Four fresh mid-game screenshots
  (3 found, 4 still hiding) saved under `screenshots/`, each under
  256 KiB. No fabricated session files.
