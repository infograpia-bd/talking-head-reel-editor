# project.json reference

All times are seconds in the source video. Asset paths start at the work folder (`assets/logo.png`). `\n` breaks a line in labels.

## Top level
`video` (required), `segments` (required), `fps` 30, `saturation` 1 (0.85 calms oversaturated phone footage), `accent`, `font`, `sfxVolume` 1.

## Speaker segment
```json
{"type":"talk","start":0,"end":4.2,"zoom":1.2,"cx":0.5,"cy":0.45,"captionY":1120,
 "captions":[{"top":"small setup line","main":"key phrase","emoji":"💡","t":0.3,"tMain":1.2,"hl":1.9,"out":3.8}]}
```
- `zoom` 1 just fills the frame. `cx`, `cy` (0 to 1) are the point of the source placed at the centre; they stop at the edge of the picture. A landscape source works: set `cx` to the speaker.
- `t` first line, `tMain` large line, `hl` highlight. Use `top` alone, `main` alone, or both.
- `topWords`, `words`: one time per word, for exact sync. The count must match the words.
- `size`, `topSize`: optional. `out` fades the caption; without it the caption leaves at the cut.

## Graphics segment
```json
{"type":"graphic","start":4.2,"end":11,"bg":"navy","title":{"text":"Title","t":4.3,"hl":5.1},"items":[ ... ]}
```
Items stack from y 440 (`top` changes it) and must end above y 1600. Heights: pill 124, iconCards 350, hero 430, counter 440, steps 500, checklist 56 + 128 per row, columns about 530, chips about 280, browser 560 or more. Gap 36.

`color` is `blue`, `purple`, `green`, `red`, `orange` or `teal`; without it colours rotate. `emoji` is the character itself.

| Type | Fields |
|---|---|
| `pill` | `text`, `t`, `emoji`, `color` (white if omitted) |
| `iconCards` | `cards`: 1 to 3 of `{emoji, label, t, color}` |
| `checklist` | `t`, `items`: `{emoji, text, t}`. Rows start dim, light up and tick at their `t` |
| `hero` | `t`, `panels`: `{kind, t, text, emoji, color}`. Kinds: `icon`, `prompt` (types `text`, then results appear), `chart` (rising line), `image` (`src`, `fit`) |
| `columns` | `t` (outlines appear), `cols`: 2 or 3 of `{head, t, color, emoji, label}` or `{head, t, color, lines, linesAt}` |
| `counter` | `label`, `sub`, `emoji`, `tag`, `prefix`, `suffix`, `from`, `to`, `t`, `tCount`, `dur`, `fill` (bar percent) |
| `steps` | `title`, `emoji`, `t`, `steps`: 2 to 4 of `{text, t, color}`, `end` (final emoji), `tEnd` |
| `browser` | `t`, `url`, `logo` or `site`, `menu`, `emoji`, `headline`, `tClick`; then optional `fields`, `formTitle`, `tForm`, `tSubmit`, `submit`, `done`. Allow 1.8 s between `t` and `tClick` |
| `bars` | `title`, `t`, `prefix`, `suffix`, `bars`: `{label, value, t, color}` |
| `chips` | `title`, `t`, `chips`: 2 of `{emoji, text, t, color}` |
| `image` | `src`, `h`, `fit` (`cover` or `contain`), `t` |
| `html` | `html`, `h`, `t`, `card` (false removes the white card). Any element with `data-t="6.5"` pops in then. For a scene nothing else covers |

## Warnings
`render.py --check` reports gaps between segments, times outside their segment, text that had to shrink, word-count mismatches, missing pictures, fonts or emoji, and content that runs too low. Aim for none.
