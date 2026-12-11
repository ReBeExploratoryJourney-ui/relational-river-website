# The River's scenes: how to keep them growing

Many waters on the Relational River (RR) open as a picture rather than a long scroll: Your Boat, Wooville, the Riparian, Springs, the Ocean, Groundwater, the Delta, the Well, Ways of seeing, Local currents, Tributaries and Islands of coherence. Each shows one thing at a time, with a way back to the picture and out onto the whole River, and a "See it all as a list" view.

When new things arrive (a spring, a wellspring, a thread, a film, a Woo, a group), the picture has to make room for them. Most scenes do this by themselves; a few need a small adjustment. Whoever adds something (Joe, a weekly run, a helper) should follow this, then build (`python3 build.py`) and look at the page on a computer and a phone.

## Scenes that grow by themselves (just add the data)

- **Springs** (`tools/springs.py`): every open spring becomes a bubble in the pool, placed by days left. Nothing else to do.
- **The Ocean** (`tools/partners.py`): every wellspring becomes an island in its theme's archipelago; threads that link two islands become currents. A new theme needs a place for its archipelago: check the chart looks balanced. If one theme passes about 40 islands, the layout constants in `source/Ocean.dc.html` may need retuning.
- **Groundwater** (`tools/threads.py`): every thread and organisation is drawn from the data, and the scene grows taller as threads are added.
- **The Lighthouse** (`tools/lighthouse.py`): the weekly vessel and its sail.

## Scenes that need a small adjustment

- **Tributaries** (`source/Tributary.dc.html`): add the film, talk or reading as an `<article id="..." class="torn tl room k-...">` inside `<div class="rooms">` (copy an existing one; `k-watch`, `k-listen`, `k-read`, `k-learn` drive the filters). Then add its line to `STREAMS` in `tools/tributaries.py` and run `python3 tools/tributaries.py`. That redraws every stream evenly and links each room to the next.
- **Wooville** (`source/Wooville.dc.html`): since 10 December 2026 Wooville has four lanes off the square, each loosely gathering Woos whose work is kin: *Dreamers’ Lane* (dreaming, story and enchantment), *Oracle Row* (divination, ritual and the old crafts), *Voice and Way Alley* (voice, wayfinding, ancestral craft and becoming human) and *Root and Wild Lane* (soil, land, wild ethics and healing with place). The grouping stays loose and kind, never a ranking or a box anyone must fit; a Woo can be asked which lane feels like home, and can move.
  - Add a Woo: put them in the Woo list in the page's script with `lane: 'dreamers' | 'oracle' | 'way' | 'root'`. Their house appears in that lane by itself (houses spread evenly along the lane, alternating above and below the path); the square's lane sign updates its lantern count. A lane reads well up to about seven houses on a computer; past that, consider a new lane.
  - Add a lane: add it to `LANES` in the script (key, id `lane-…`, name, a few words in `about`, two or four `spots` from `SPOT` for its houses on the square, and `sign`, the spot where its sign hangs). The square has twelve house spots, all in use, so a fifth lane means redrawing the square a little (and checking it on a phone).
  - "Lanterns visited" counts Woos visited; a lane counts as walked when every lantern in it has been visited.
- **Local currents** (`source/LocalCurrents.dc.html`): each bioregion's groups take the places in `SLOTS` in turn (eight per map, Hylo groups in `HSLOTS`). A ninth group shares a place with the first; add more positions along the drawn creeks when a bioregion grows past eight. Positions are on a sketch, never real locations.
- **The Riparian, the Delta, the Well, Ways of seeing, Islands of coherence, Your Boat**: these pictures hold fixed places (bends, channels, stones, lenses, islands, compartments). A new section needs its own place in the picture: a new hotspot (`<a class="..." href="#new-id">` positioned in %), a room with the top and bottom navs (copy a neighbour), and the previous/next links of its neighbours updated. Keep everything reachable from "See it all as a list".

## Always

- Keep every existing anchor working (search the repo for links into the page).
- Phones: check there is no sideways scroll and the hotspots are easy to tap (at least 44px).
- Respect Reduce Motion, and keep the voice: RR (never "it"), Beings they/them, "collaborators", nothing claimed that the organisation's own pages don't say.
