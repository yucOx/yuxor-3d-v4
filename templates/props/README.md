# Three.js prop library

Yuxor V4 builds props directly in Three.js. `props.ts` contains reusable parametrized builders that return
fresh `THREE.Group` hierarchies. All dimensions are metres, Y is up and +Z is the front. Moving pieces have
stable names such as `saturn_s1`, `crate_lid` and `plane_prop_l` so the story can animate them.

Copy `props.ts` into a film folder beside `world.ts`, then import the builders you need. Construct each kit once
in `loadKit()`. For a new prop, add a typed `build<Name>()` function using Three.js primitives, named groups and
materials that match the film's look. Simple background furniture can stay inline in `world.ts`.

Available builders include microscope, jar, petri dish, tray, stool, oil lamp, lantern, crate, cat crate, cargo
plane, mousetrap, stilt hut, beacon, crown, hand saw, Lewis gun, Nell rocket, Saturn V, V-2, telescope and gantry.
External modelling tools, intermediate model files and GLB export are not part of the V4 workflow.
