# Baku and the Blockout Kit

[Baku](https://github.com/anomalyco/baku) runs Blender with no window, from a
command called `ba`. Scenes are JavaScript. `scripts/blockout.js` in this skill
adds figures, sets, cameras, captions and checks, so a scene file holds only the
scene. Written against Baku 0.7.5 on a Mac (December 2026), which was changing
weekly: when a command fails, trust `ba describe <command>` over this page.

## Install

Check `ba --version`. If it's missing, ask the author before installing. It is a
free download for Mac (Apple silicon), Linux and Windows; the README has the
command. It ships its own skill, `~/.local/share/baku/current/skills/baku`: read
that for anything beyond this kit.

## Run

Work in a folder of your own, with a copy of the kit beside the scene file. Use
absolute paths and one session name throughout.

```bash
cp <skill-folder>/scripts/blockout.js "$DIR"/
ba --session mock script "$DIR/scene.js" --root "$DIR"
ba --session mock render.contact_sheet --json '{"path":"'$DIR'/sheet.png","preset":"workbench","frames":[1,40,80],"tile_width":480,"tile_height":270,"cols":3}'
ba --session mock render.sequence --json '{"out_dir":"'$DIR'/frames","frame_start":1,"frame_end":120,"encode_mp4":"'$DIR'/mock.mp4"}'
ba --session mock session.shutdown
```

Look at a contact sheet before you render the video, and give a new sheet a new
filename. Delete `frames/` afterwards. Keep `scene.js`, `blockout.js` and the
video: running the script again rebuilds the scene.

## Scene File

Metres, degrees, seconds, Z up. At `face: 0` a figure looks along +x; at 90, +y.

```js
import { stage } from './blockout.js';
const S = stage({ seconds: 5 });            // leave seconds out for stills
S.ground([-6, 6], [-5, 5]);
S.box('Table', [0, 0, .4], [1.6, .8, .8]);  // centre, dimensions
S.actor('Clerk', { color: 'blue', keys: [
  [0, { at: [0, .75], face: -90, look: 'Guard.head' }],
  [3, { rh: [-.12, .36, .86], lean: 14 }],  // leans in, hand on the table
] });
S.actor('Guard', { color: 'red', height: 1.85, hold: { r: { kind: 'spear', length: 2.2 } }, keys: [
  [0, { at: [-4, -.8], face: 0, rhAim: [0, 0, 1] }],
  [2.5, { at: [-.6, -.9] }, 'linear'],      // walks there
  [3, { face: 60, look: 'Clerk.rh' }, 'snap'],
] });
S.shots([
  { id: 'wide', a: 0, b: 3, from: [1, -6, 1.6], at: [-1, 0, 1], mm: 30, show: ['Clerk.head', 'Guard.head'] },
  { id: 'hand', a: 3, b: 5, from: [1.1, -1.5, 1.6], at: [0, .4, 1.15], mm: 30, show: ['Clerk.rh', 'Clerk.head'] },
]);
S.captions([[3.2, 4.4, 'Leave it.']]);
return S.finish({ sight: [['Guard', 'Clerk.rh', 3.5]] });
```

- **`actor` keys:** `at` [x, y], `face`, `posture` (`stand`, `crouch`, `kneel`,
  `sit`, `prone`, `supine`), `look`, `lh` and `rh` (where a hand goes; `null` puts
  it back at rest), `lf` and `rf` (where a foot goes), `lhAim` and `rhAim` (the direction a held thing points),
  `lift` (height of the ground or seat), `lean`. Values carry forward, so an
  empty key `[2, {}]` holds the pose until then. Lying down, `face` is where the
  head points.
- **How a key arrives:** `smooth` (default), `linear` (walking), `snap` (a yank or
  flinch), `fall`.
- **Held things:** `hold: { r: { kind: 'blade' | 'spear' | 'stick', length } }`. For a
  spear, `grip` is how far along it the hand sits, from 0 (the butt) to 1. A held
  thing can't be dropped or drawn: use a `thing` for one that changes hands.
- **Names you can point at:** `Name.head`, `.chest`, `.hips`, `.feet`, `.lh`,
  `.rh`, `.lf`, `.rf`, `.rtip` and `.ltip` (the end of a held thing), and the name
  of any `thing`; for a `beast`, also
  `.halter` and `.back`. Add an offset with `['Name.head', 0, 0, .3]`.
- **Set:** `box`, `rod`, `ball`, `ground`, `wheel`,
  `wagon(name, at, face, { length, load, bed, wheel })`,
  `within(at, turn, fn)`. **Others:** `beast`, `rope(name, from, to, { sag })`,
  `thing(name, { dims, keys })`.
- **Shots:** `from`, `at` and `mm`; add `to` or `atTo` to move the camera. `mm` is
  the lens: 24 is wide, 50 is tight. `{ plan: [x, y], width }` looks straight down
  with names. `{ eyes: 'Name', at }` looks out of someone's head.
- **Stills:** each shot is one frame. Give it `t`, the moment it shows, instead of
  `a` and `b`; without `t` it shows second 0.
- **Colors:** blue, yellow, red, green, purple, orange, teal, pink, grey, light,
  dark, or `[r, g, b]`. Give each person one.

## What `finish` Tells You

- **`problems`:** anyone in a shot's `show` list who is out of frame or hidden at
  its start, middle or end, any hand that can't reach its target, and any caption
  wider than the frame.
- **`sight`:** whether one person has a clear line to another, to a `thing` or to a
  point, what blocks it, and the distance. It ignores darkness and which way
  they're facing.
- **`sweep`:** the same question from everywhere in a space, for when the text
  doesn't fix where someone's eyes are. Only the set blocks; people don't.
  `sweep: [{ from: [[x0, x1], [y0, y1], [z0, z1]], to: 'Guard.rtip', t: 2 }]`
  returns how many positions can see it. None means the text can't be right
  wherever they are. Repeat it with other sizes if you guessed the set.

`problems` and `sight` are only as good as the positions you guessed. Neither
notices a body passing through the set, so look for that on the sheet.

## Traps

- **An arm reaches about a third of a person's height.** If a hand misses, move
  the body.
- **A blade pointed at the camera disappears.** Turn it across the view.
- **The figures are baked frame by frame.** Change the script, not the `.blend`.
- **Wide lenses up close** make the nearest person fill the frame. Move the camera
  back before you change the lens.
