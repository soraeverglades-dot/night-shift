# Night shift

Play a scrub tech's whole night in 3D: get dressed, scrub in, pass the right instruments, care for the patient and clean up after. Nine fictional patients, real instrument physics and 50 surgical instruments to learn by using them.

**Play it:** https://soraeverglades-dot.github.io/night-shift/

## A night at work

1. **Locker room.** Design your scrub tech, then get ready for the OR in the right order.
2. **Before surgery.** Read the chart, check the room, meet the patient, find the packages you can't trust, scrub, gown, glove and count.
3. **Surgery.** Pass each instrument to the surgeon, answer the team and keep the counts correct.
4. **After surgery.** Dress the wound, move the patient, break down the table, clean the room and visit recovery.

## Learn first, then figure it out

- **Five guided nights** use all 50 instruments. The first time you pass one, you can try it on practice materials and see what it does.
- **Instrument lab:** turn each instrument around, try it, or get drilled by name, picture or job.
- **Four real-life cases** open when you finish the guided nights and know all 50. Nobody names an instrument. You read the clues, pull your own tray and think ahead. Visitors can open them early from the Patients page.

## How it's built

Plain HTML, CSS and JavaScript, with [Three.js](https://threejs.org) for 3D and [cannon-es](https://github.com/pmndrs/cannon-es) for physics. There is nothing to install or build, and no image or sound files. Progress is saved only in your own browser.

| File | What it is |
|---|---|
| `index.html` | The page and its styles |
| `pieces/shift.js` | The night around the surgery: every stage, the locker room, the menus |
| `pieces/or3d.js` | The operating room, the people, the physics and the surgery |
| `pieces/cases.js` | The nine patients and the sources |
| `pieces/instruments.js` | The 50 instruments and their 3D models |
| `pieces/demo.js` | What each instrument does, on practice materials |
| `pieces/library.js` | The instrument lab and the drill |
| `pieces/music.js` | The music, made with code |
| `vendor/` | Three.js 0.160 and cannon-es 0.20, both under the MIT license |

## Please note

All patients are made up. This is a student study project, not medical advice or official training. Steps, instrument names, trays, attire rules and counts vary between hospitals, and the cases have not yet been reviewed by a surgical technology instructor.

Made with help from Claude.
