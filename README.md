# Night shift

Play the scrub tech in a 3D operating room: four fictional surgery cases, real instrument physics, and a drill for 50 surgical instruments.

**Play it:** https://soraeverglades-dot.github.io/night-shift/

## What you can do

- **Work four cases** with a surgical team: a laparoscopic appendectomy, an open hernia repair, an ankle fracture repair and a trauma splenectomy.
- **Pass the right instrument** at the right moment, and keep the counts correct.
- **Choose a level:** Learn, Practice or Test.
- **Study 50 instruments** in a 3D viewer, then drill yourself on them.

## How it's built

Plain HTML, CSS and JavaScript, with [Three.js](https://threejs.org) for 3D and [cannon-es](https://github.com/pmndrs/cannon-es) for physics. There is nothing to install or build.

| File | What it is |
|---|---|
| `index.html` | The page: words, layout and colors |
| `pieces/or3d.js` | The 3D operating room, physics and play |
| `pieces/cases.js` | The four patients |
| `pieces/instruments.js` | The 50 instruments and their 3D models |
| `pieces/library.js` | The instrument viewer and the drill |
| `pieces/or-scene.js`, `pieces/making.js` | The first 2D room, its music, and "How it was made" |
| `vendor/` | Three.js 0.160 and cannon-es 0.20, both under the MIT license |

## Please note

All patients are made up. This is a student study project, not medical advice or official training. Steps, instrument names, trays and counts vary between hospitals, and the cases have not yet been reviewed by a surgical technology instructor.

Made with help from Claude.
