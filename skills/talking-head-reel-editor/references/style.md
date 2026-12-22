# Style values

**Canvas:** 1080x1920, 30 fps, H.264, about -14 LUFS.

**Type:** Hind Siliguri Bold for display (Bengali and Latin), Inter Bold for interface labels. For another script set `"font": {"family": "Hind", "package": "@fontsource/hind"}` and pass that package to `setup.sh`.

| Element | Size |
|---|---|
| Scene title | 108 px at y 262 |
| Caption, small line | 66 px at y 1120 |
| Caption, large line | 75 to 104 px, 94 px lower |
| Card text | 36 to 52 px |

Text shrinks to fit 960 px. A warning means shorten the text, not accept the small size.

**Colour**

| Use | Value |
|---|---|
| Highlight | `#FCC40C`, text `#141414` (change with `accent`) |
| Blue, green, red | `#0F62FE`, `#21A659`, `#E5484D` |
| Purple, orange, teal | `#7A3FF2`, `#F08A24`, `#1296AB` |
| Card | white, radius 44 px, soft shadow |

Red means problem, old way or warning. Green means solution, done or money. Keep this consistent.

**Backgrounds** (`bg`): `navy`, `teal`, `plum` are dark glows; `dawn`, `sunset` are light. Any CSS background works too. `bgImage` takes a 1080x1920 picture from `assets/`.

**Motion**
- Words rise 0.28 s each, 0.13 s apart, or at the exact `words` times.
- The yellow bar sweeps left to right in 0.36 s and turns the text black.
- Cards pop from 60 to 90 percent size with a slight overshoot, 0.5 s.
- Every cut is hard, then the new shot slides 46 px into place over 0.55 s. It is scaled up while it moves so that no edge shows.

**Sound:** whoosh on cuts, pop on cards, tick on typing and counting, ding on completion, swish on highlights. All synthesized, so there is nothing to license. They sit well under the voice; `sfxVolume` changes them (0 turns them off). Music is not added: if the person supplies a licensed track, mix it about 20 dB below the voice.
