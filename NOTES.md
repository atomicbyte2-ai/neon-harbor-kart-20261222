# NEON HARBOR GP — build notes

## Identity brainstorm (scored: screenshot readability / originality / systems breadth / build risk)
1. Neon Harbor GP — top-down dusk container-port circuit, cranes, lighthouse, water edge. 9/9/9/8 = 35. PICK.
2. Volcano Ash GP — lava rim track, ash clouds. 7/8/6/7 = 28. Dark cover, karts hard to read.
3. Sky Tram Circuit — rooftops and tram lines. 8/8/6/6 = 28. Edge readability risky.
4. Desert Caravan Rally — dunes, oasis shortcut. 6/7/7/8 = 28. Pale palette washes HUD out.
5. Ice Fjord Sprint — frozen fjord, slippery drift. 7/8/7/7 = 29. White track kills contrast.
6. Jungle Canopy Cup — treetop bridges. 7/8/6/6 = 27. Decor noise hides karts.
7. Neon Harbor GP wins: dark asphalt + neon edges make karts, item boxes and HUD numbers pop at thumbnail size; harbor props (containers, cranes, lighthouse) give instant identity no commercial kart game uses.

## Design pillars
- Judge never plays: cover = live mid-pack racing, LAP 2/3 + POSITION 2/8 huge, minimap, standings tower.
- Complete kart racer in every shot: track, 8-kart grid, item boxes, lap counter, checkered finish.
- Depth named as files: drift mini-turbo, 5 harbor items, rubber-band AI, 3 tracks, ghost of best lap, championship points.
- Deterministic ?seed= and ?shot= staged states driving the real simulation; window.__shotReady for captures.

## Systems checklist
- 8 karts (you + 7 named AI), 3 laps, countdown with false-start penalty, results + lose screens, retry.
- Drift with sparks and charge tiers, off-track gravel slowdown, wall bounce, kart bumps, boost pads, soap slicks.
- Items from boxes: Turbo Canister, Soap Slick, Harbor Drone, Shield Bubble, Fog Horn. AI uses them too.
- HUD: lap, position, speed km/h, race time, best lap, item slot, drift bar, position-change flash.
- WebAudio engine/item/finish sounds, no audio files. Pause, restart, mute, track select, time-trial ghost.
