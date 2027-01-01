# Night shift

Play a scrub tech's whole night in 3D: get dressed, scrub in, pass the right instruments, care for the patient and clean up after. Nine fictional patients, nine sudden emergencies, a team that talks, and 70 surgical instruments to learn by using them. Play as anyone: choose your body, face, hair, headscarf, beard and pronouns.

**Play it:** https://soraeverglades-dot.github.io/night-shift/

## A night at work

1. **Locker room.** Design your scrub tech, then get ready for the OR in the right order.
2. **Before surgery.** Read the chart, check the room, meet the patient, find the packages you can't trust, scrub, gown and glove. Then set up your own table: sort it, load the blade and needle, label the medicine, and count.
3. **Surgery.** Pass each instrument to the surgeon, answer the team and keep the counts correct. Something goes wrong every night, and you won't know when.
4. **After surgery.** Dress the wound, move the patient, break down the table, clean the room and visit recovery.

## Learn first, then figure it out

- **Five guided nights** use the first 50 instruments. The first time you pass one, you can try it on practice materials and see what it does.
- **Instrument lab:** turn each instrument around, try it, or get drilled by name, picture or job. Twenty more are there for after the first 50.
- **Sutures:** ten threads, six needles, sizes, a quiz and a pad for practicing even stitches.
- **Emergencies:** practice a fire, sudden bleeding, a cardiac arrest, a lost needle, a power failure and more, one at a time.
- **Four real-life cases** open when you finish the guided nights and know all 50. Nobody names an instrument. You read the clues, pull your own tray and think ahead. Visitors can open them early from the Patients page.

## How it's built

HTML, CSS and JavaScript, with [Three.js](https://threejs.org) for 3D and [cannon-es](https://github.com/pmndrs/cannon-es) for physics. There is nothing to install or build. Progress is saved only in your own browser.

- **Voices:** every line is spoken by a computer voice, made ahead of time with [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0). Mouths and masks move with the sound. Turn voices off in the menu.
- **People:** 33 faces and seven body types shaped from [MakeHuman](http://www.makehumancommunity.org) base assets (CC0). Scrubs and gowns were simulated as cloth in [Blender](https://www.blender.org). Skin, hair, caps and masks are made with code and fitted to each head.
- **Rooms:** modeled in Blender, with real bounced light baked in. The surgical lamp, shadows and reflections are live.
- **Graphics setting:** open Menu, then Graphics. Auto lowers the detail on slower computers.

| File | What it is |
|---|---|
| `index.html` | The page and its styles |
| `pieces/shift.js` | The night around the surgery: every stage, the locker room, the menus |
| `pieces/or3d.js` | The operating room, the physics and the surgery |
| `pieces/emergency.js` | The nine emergencies, and the fire, blood and blackout |
| `pieces/table.js` | Setting up your own table |
| `pieces/sutures.js` | Threads, needles, the quiz and practice stitches |
| `pieces/voice.js`, `voice/` | Spoken lines, packed by night |
| `pieces/cases.js` | The nine patients and the sources |
| `pieces/people.js`, `rig.js`, `hair.js` | Skin, clothes, movement and hair |
| `pieces/world.js` | Rooms, the camera effects, and patients under blankets and drapes |
| `pieces/people-data.js`, `pieces/room-*.js`, `art/` | The body shapes, rooms, skin and baked light |
| `pieces/instruments.js` | The first 50 instruments and their 3D models |
| `pieces/more-instruments.js` | Twenty more, and the supplies for your table |
| `pieces/demo.js`, `pieces/library.js` | The instrument lab and the drill |
| `pieces/music.js` | The music, made with code |
| `vendor/` | Three.js 0.160 with its add-ons, and cannon-es 0.20, both under the MIT license |

## Please note

All patients are made up. This is a student study project, not medical advice or official training. Steps, instrument names, trays, attire rules and counts vary between hospitals, and the cases have not yet been reviewed by a surgical technology instructor.

Made with help from Claude.
