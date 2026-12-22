---
name: talking-head-reel-editor
description: Edits a talking-head video (one person speaking to camera) into a polished 9:16 reel that alternates speaker shots with full-screen animated graphics, with yellow-highlight captions, 3D emoji cards, sound effects and clean cuts. Use it whenever someone gives a video of a person talking and asks to edit it, add captions, motion graphics or B-roll scenes, make it look professional, or turn it into a Reel, Short or TikTok, in Bengali, English or another language, even if they never say "reel". Also for requests such as "ভিডিওটা এডিট করে দাও". Not for making a video with no footage.
---

# Talking-head reel editor

Turn plain footage of someone speaking into a reel: **speaker, graphics, speaker, graphics, speaker.** The voice runs unbroken underneath, and every word, card and tick lands when the speaker says it. That timing is what makes the edit feel professional, so most of the work is listening and planning. Rendering is automatic.

You write one `project.json`. The scripts do the rest.

## Workflow

`S` is this skill's folder and `W` a new work folder outside it. Needs ffmpeg, Node, Python 3 and Chrome or Chromium.

1. **Set up.** `bash S/scripts/setup.sh W`, then copy the footage to `W/assets/source.mp4`. If a download is blocked, tell the person which site to allow.
2. **Look.** `python3 S/scripts/analyze.py VIDEO W/analysis`, then view every sheet. Note where the speaker's head sits, what is behind them, and any text or logos already burned in, with times.
3. **Listen.** `python3 S/scripts/transcribe.py VIDEO --lang bn` (or `en`, `hi`...). Then correct it, as described below.
4. **Plan** the segments, then write `W/project.json`. Start from `examples/project.example.json`. Read `references/components.md` for every field.
5. **Check.** `python3 S/scripts/render.py W/project.json --stills 1.5,4,7.2,...` with two or three times per segment, including the moment just before each cut. Fix every warning, view `W/stills.jpg`, repeat.
6. **Render.** `python3 S/scripts/render.py W/project.json --out W/reel.mp4`. A minute of video takes several minutes, so run it with a long timeout or in the background.
7. **Verify.** `python3 S/scripts/verify.py W/project.json W/reel.mp4`, view `W/cuts.jpg`, then go through the checklist at the end.

To remove mistakes or long pauses, trim the footage with ffmpeg first and use the trimmed file as the source. All times in the project refer to that file.

## The transcript is a draft

Speech models mishear names, brands and mixed-language words, and a misspelled caption is the first thing viewers notice. So:

- Rewrite the raw output into sentences that make sense. Check them against any text visible in the footage.
- Spell names, brands, prices, dates and web addresses only from a reliable source: the footage, the person's message, or their answer. If one remains unclear, ask, or leave it off the screen.
- You cannot hear the audio. Say so when you deliver, and ask the person to watch once with sound.
- For Bengali text, read `references/bengali.md`.

## Planning the segments

- Start and end on the speaker: a face earns the first second, and closes with trust.
- Speaker shots run 2 to 5 seconds, graphics 4 to 9. Speaker time is about 40 to 45 percent of the total. Never put two graphics segments in a row unless one idea needs it.
- Cut to graphics when the speaker **lists, compares, counts or explains steps**. Return to the face for greetings, opinions, warnings and the call to action.
- Cut between phrases, never inside a word. Segments must join exactly: each `start` equals the previous `end`.
- If the footage has burned-in captions, logos or messy transitions, place graphics segments over exactly those times. This hides them completely, where erasing leaves smears. Leave 0.1 s of margin and check the frame on each side. If they run through the whole video, say they cannot be removed cleanly, and offer to crop or to work from the original file.

Choose the graphic by what is being said:

| The speaker... | Use |
|---|---|
| names 2 or 3 things | `iconCards` or `columns` |
| lists 3 to 5 items | `checklist`, with a `hero` above it for a picture per item |
| compares two options | `columns` with `lines` |
| gives an amount or goal | `counter` |
| describes a process | `steps` |
| says "go to the site and sign up" | `browser` |
| compares results | `bars` |
| says "link in the description" | `chips` |

Two components fill a scene well. Give neighbouring graphics segments different backgrounds.

## Captions on the speaker

Captions carry the key phrase, not every word. Small white line on top for the setup, large line below for the point, which the yellow bar then highlights.

- Use the speaker's own words in the speaker's own order. A rearranged phrase reads as an error to anyone listening.
- Two to four words in the large line. One idea at a time; use `out` to clear a caption before the next one in the same shot.
- Time each line to the transcript. Highlight on the word that matters, at least 0.6 s before the cut.
- Captions sit on the chest (`captionY` about 1120), never over the face or mouth.

Frame the speaker with `zoom`, `cx` and `cy` so the eyes are about 30 percent from the top and the hair is not cut. If they move or the camera drifts, set these per segment.

## Honesty

- Show only what the speaker says or the person confirms. Do not add claims, results, prices or testimonials.
- Numbers in a `counter` or `bars` look like facts. Use the speaker's figures, or label them as an example or goal.
- Leave out dates and offers you have not confirmed are current.
- Do not alter the speaker's face, body or voice. Cropping and mild colour are fine.
- Use a logo or picture only if the person supplied it or it appears in their own footage. Otherwise write the name as text.

## Before you deliver

View the stills at full size for the dense scenes, then confirm:

- [ ] Every word is spelled correctly and matches the voice
- [ ] No burned-in text shows in any speaker shot, including the first and last frame
- [ ] Nothing covers the face, and nothing sits within 45 px of the sides or below y = 1600
- [ ] No cut shows an empty scene for more than about half a second
- [ ] `verify.py` reports lag 0, audio within 40 ms and loudness near -14

Deliver the MP4 with a short note: what you made, anything you were unsure of, and which figures are only illustrative.

For exact sizes, colours and motion values, or to change the look, read `references/style.md`.
