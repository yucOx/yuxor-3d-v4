---
name: yuxor-3d-v4
description: Produce Turkish or multilingual cartoon 3D story shorts with Remotion and Three.js, prepare YouTube Shorts titles, descriptions, tags, covers and subtitles, and upload approved videos via YouTube Data API v3. Use for Yuxor V4, Yuxor YouTube workflows, YouTube'a yükle or Shorts paketi requests. Respect explicit V3 requests.
---

# Yuxor 3D V4

## Choose the task first

Read [YouTube workflow](references/YOUTUBE.md) for all V4 deliveries. A separate, designed `cover.jpg` is mandatory for every video and must be wired into the manifest. Use the directory containing this SKILL.md as the skill root, including when a legacy template shows a V3 installation path. Use the working project for all film outputs.

- For an existing video or an upload-only request, skip story production. Inspect its actual content, captions, sources, credits and media streams. Never upload reference videos, draft clips, raw renders or unrelated files.
- For a new story use the production steps below. Before scripting, decide the audience, truthful hook and payoff. Prepare the metadata package as part of delivery even when the user does not request an upload. Follow explicit requests to omit it.
- Treat preparation, OAuth connection and uploading as separate actions. Run local check by default. Upload only if the user requested that upload for this video. Never infer permission to publish from a request to render, set up the pipeline, prepare titles or connect a channel.
- If the task is metadata only, write the copy from supplied evidence and do not require a render or OAuth. Clearly flag missing inputs.
- Follow the conversation language unless a film language was specified. For this user's Turkish stories prefer Turkish.


Proven example: **The Bridge That Fell for a Song** — an original 67 s short about the 1831 Broughton bridge
and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of the Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Style research: `references/`.

The style reference is a channel studied privately. **Never upload, publish or send those videos.**
**Never copy their scripts, characters or shots.** Story, characters and voice are always OUR OWN.
**Never say the channel's name in a voice-over or description.**

## User rules (non-negotiable)
- **Embedded single-line subtitles are the DEFAULT** (`templates/tr-subtitle/Subtitle.tsx` -> `<SubtitleTrack words={WORDS} />`;
  disable with inputProps `{ subs: false }`). The separate green-screen clip (skill `yuxor-3d-v3-captions`) is OPT-IN, only when
  the user explicitly asks. No title cards, no labels.
- Language comes from the script preamble (`Language:` / `Bahasa:`); default English.
- Voice: one steady tone, flowing without pauses.
- Jokes are researched real facts.
- Standard mix (single standard): music +3 dB, SFX -6 dB, voice unchanged. SFX = free recordings only.
- Review pass threshold: 8.5 per category. One light round for new projects, max 2 for full review.
- Nobody is ever frozen: idle at all times, extras included.
- Characters and mobs stay in the Shorts safe zone (top 8, right 16, bottom 25, left 4 %).
- Final export 2K vertical: 1440x2560, `--scale 1.3333333333333333`.
- Save after every step. "Just do it" once the script is approved.

## Read first (cheap, mandatory, before step 1)
1. `references/lessons-summary.md` — the silent failures and one-line commands that cost a whole render.
2. `gold/LESSONS.md` (≤ 60 lines) and `gold/ref_cards/<style>.json` (today: `ink-painted.json`).
   Start from the gold parameters, never from zero.
`references/lessons.md` (full log, newest at the bottom) is on demand. When a lesson there disagrees with this file,
the lesson is new: move it into the file that owns that rule, then follow it. It is on demand: open it only when
the summary does not cover a problem.

## Modular references (read only the file for the task)
| Task | File |
|------|------|
| Index of the bible (style, characters, environment, camera, modes) | `bible/README.md` |
| Director mode, token rules, stages, templates, hard rules | `references/WORKFLOW.md` |
| Story beats, Formula B, Formula C (evolution ladder), script, thumbnails, colour script | `references/STORYTELLING.md` |
| toon.ts, cast.ts, cardshade.ts, poses, acting numbers | `bible/characters.md` |
| Spring rig for leads (rig.ts: overlap, planted feet, weight shift, eyes first) | `bible/characters.md` "Rig layer" |
| Default face (v3.3 emote, 33 names), wide head v3, bald by default (hair only when the story needs it) | `bible/characters.md` "Face v3.3" |
| Framing, camera grammar, story.ts data structure, readability traps | `bible/camera.md` |
| Sets, lighting, world, paint, build, measured targets, assets | `bible/environment.md` |
| Composer order, effects, QA gate, render scripts, disk, delivery | `references/RENDERING.md` |
| Voice (ElevenLabs or local TTS), SFX, music, mix, sound-off test | `references/AUDIO.md`; local engine choices and tested models: `references/TTS_MODELS.md` |
| Review rounds, script gates, final audit, look-match loop | `references/QUALITY_ASSURANCE.md` |
| Director plan: script -> validated animation plan, preview.md, gap report | `references/DIRECTOR.md` |
| PBR look (no world ink, HDRI/IBL, bevelled masonry, lit cards), its traps, the look-match round loop, the diorama style knobs | `bible/modes/pbr.md` |
| Motion presets (expressions, acting, mob, camera) + review rubric; plans name them instead of inventing motion | `presets/` (+ `bible/modes/minecraft.md`, "Motion presets") |
| Painted look numbers (ink, lens, bloom, grade) | `bible/modes/painted.md` |
| Minecraft environment mode: voxel sets from local Minecraft assets, asset extractor + manifest, VoxelSet schema, `mc-validate`, voxel renderer + `mc-preview` stills, 3D mobs + props + 2D cast cards, director plans voxel sets from SCRIPT.md (`World: minecraft`), phase status | `bible/modes/minecraft.md` |
| Start a film from the goddard template: setup commands, what to keep and replace, how Three.js props are wired, beats and numbers | `templates/goddard/README.md` |
| Three.js prop library, usage and animation | `templates/props/README.md`, `templates/props/props.ts` |
| Turkish voice paths, script rules, embedded single-line subtitles | `templates/tr/README.md`, `templates/tr-subtitle/README.md` |


## Linux + Turkish pipeline (validated 2026-12-04, Ubuntu + RTX 4050)

1. **GL:** AUTOMATIC now — all render scripts default by platform (linux → `vulkan`, win/mac → `angle`);
   `REMOTION_GL` remains as an override. (Headless linux `angle`/`swiftshader` cannot create a WebGL context.)
2. **Browser:** AUTOMATIC now — on linux the scripts force Remotion's own chrome-headless-shell (system Chrome
   headless + vulkan fails); `CHROME_PATH=none` forces it manually, any other value picks that browser.
   Windows/macOS keep the system-Chrome candidates.
3. **Version pins (do not drift):** `three@0.170.0`, `postprocessing@6.36.6`,
   `@react-three/postprocessing@3.0.4`. Unpinned newer @react-three/postprocessing renders BLANK frames
   under headless Remotion. Verify: `npm ls postprocessing three @react-three/postprocessing` — one copy each.
4. **Validated:** stills of the rail look render clean on this combo (1080x1920, ~1.5 s/frame).
5. **Turkish voice + embedded subtitles.** Three voice paths; every path writes the story's
   `words.json` in the rail shape `{w, s, e, beat}` into `<script folder>/voice/`:
   - `templates/scripts/eleven_voice.py` (upstream's, the rail pipeline's own path) — ElevenLabs
     request -> approve -> generate gate, one request per beat with the neighbouring lines as
     context. Key: `ELEVENLABS_API_KEY`. NOT yet run here on Turkish.
   - `templates/scripts/gen_voice.py` — ONE take for the whole script, engine-independent:
     `--engine elevenlabs` (character alignment), `--engine openai` (an OpenAI-compatible local
     server such as Kokoro-FastAPI, Speaches, LocalAI or Chatterbox-TTS-Server) or
     `--engine command` (Piper and other CLIs). It resolves `{{spoken|shown}}` numbers and writes
     `voice.wav`, `words.json` and `voice_meta.json`. Local word times come from the server's
     timestamps when it has them (`--captions-url`, `--timestamps-json`), else faster-whisper or
     whisper.cpp (`--align auto|backend|faster-whisper|whisper.cpp`). `--dry-run` prints the
     spoken text and warns about digits without spending quota. `beat` is the line number from 0,
     as the goddard template numbers it (`--beat-from 1` for rail). Examples:
     `templates/tr/README.md`. Turkish models tested through the real pipeline (Ahenk, Ahenk Cep,
     Trendyol-TTS, Qwen3 Turkish, Pocket TTS Turkish, FreyaTTS-small; full-length takes with
     Chatterbox Multilingual V3, XTTS-v2 and S2-Pro), their licences and the wrapper contract:
     `references/TTS_MODELS.md`.
   - `templates/scripts/chatterbox_tts.py` and `templates/scripts/ahenk_cep_tts.py` are ready
     `--engine command` wrappers (stdin -> 48 kHz WAV). Chatterbox splits long text at sentences;
     pass a native Turkish `--ref` because its built-in voice is English-accented. Ahenk Cep
     downloads its HF snapshot and needs no local path.
   - `templates/scripts/assemble_take.py` joins per-line WAVs with pauses, can atempo to a target
     duration, peak-normalises and writes a report; `templates/scripts/asr_wer.py` transcribes a take
     and prints a WER against the script (numbers inflate it; read the transcript).
   - `templates/scripts/make_words_ts.py` writes the template's `words.ts` from a take's
     `words.json`; `templates/scripts/with_take.sh` swaps a take into `<voice>/`, regenerates
     `words.ts`, runs a command and restores the canonical files byte-for-byte (`--keep` leaves it).
   - `templates/scripts/words_from_voice.py` — word timings for an existing `voice.wav`
     (faster-whisper by default, or whisper.cpp), aligned to the script; accepts the table, the
     `%%%` line script and the number tokens.
   - **Numbers are spoken in words.** Text-to-speech misreads digits in Turkish (years, decimals, model
     names). Write each one as a token, spoken form first and shown form second: `{{bin dokuz yirmide|1920'de}}`.
     The voice says the first form; `words.json`, the subtitles and the `B()` anchors carry the second. Keep a
     suffix inside the token on both sides. Rules and examples: `templates/tr/README.md`.
   Python packages for local alignment are optional (`templates/scripts/requirements-voice.txt`); the scripts
   need numpy and ffmpeg, and faster-whisper can be replaced by whisper.cpp.
   Details and script rules: `templates/tr/README.md`. Embedded single-line subtitles:
   `templates/tr-subtitle/Subtitle.tsx` (default on; `{ subs: false }` hides them).


> **SKELETON vs FILM SOURCE — do not confuse them (new-topic trips).** When a project is bootstrapped by
> cloning an existing Remotion project, its `src/videos/*` still contains THAT film's story (script, anchors,
> casts, world). For a new topic: copy THIS skill's proven template (`templates/goddard/` by default, see "Templates") into
> `src/videos/<name>/`, DELETE the old film folders, and wire the new script in. The templates anchor
> beats with `B(beat, "word", k)` calls that THROW if `stories/<slug>/voice/words.json` lacks the word —
> harvest every `B(...)/L(...)/BE(...)/`at(beat, "word")`` call from ALL template .ts files (story.ts AND
> cast.ts/layout.ts — casting code also queries word times), fabricate timings, then re-time with real TTS/whisper.
> Turkish voice and the embedded subtitles: see "Linux + Turkish pipeline", item 5.

## Three.js props

Build new props directly in Three.js. For Goddard, Catdrop and Emu copy `templates/props/props.ts` into
`src/videos/<name>/` alongside the template code. See `templates/props/README.md` for available builders.
Use simple shapes inline for background dressing. Reuse an existing builder when it fits. For a new detailed
object, write a typed function returning a fresh THREE.Group. Use metres, Y up, +Z front and a floor origin.
Name moving groups, place their pivots at joints, and pose from the current frame. Construct once per world.
Match the film's shading. Spend detail where the camera sees it and check the hero object in the actual shot.

For substantial independent modelling work you may delegate to a prop-builder using this skill's
`agents/prop-builder.md`. Include the output folder, size, visible features and motion in the message.
Simple props need no agent or separate brief. No external modelling CLI, mesh export or preview sheet required.

## Templates
- **Goddard** (`templates/goddard/`) — the default for a new film. The first complete v3 film ("Ay Profesörü",
  Turkish and English), made with this skill's way of working: Three.js groups built in `world.ts`
  and placed from `layout.ts`, `solids.ts` feeding `frame_check`, embedded subtitles wired in `Bridge.tsx`,
  numbers spoken in words and shown as digits. Start from its README: it lists what is machinery (keep) and
  what is story (replace: `story.ts`, `cast.ts`, `sets.ts`, `layout.ts`, `filmfx.ts`, `words.ts`, the props,
  the scripts).
- **Catdrop** (`templates/catdrop/`) — "Gökten Kedi Yağdı", made with Codex on the goddard machinery. Take it
  when the film needs what goddard does not show: an outdoor world built in code (sky, clouds, a field),
  characters drawn at runtime (cat, rat, farmer), or a plan-driven story. `story/shots.json` holds the cuts in
  ticks (60 per second, two per frame at 30 fps); `story.ts` reads it and runs one camera function for every
  shot. Its five machinery files are copied from goddard, not kept here. Start from its README.
- **Vasa** (`templates/vasa/`) — "Vasa · Yarım Kalan Deney", made with Codex on the catdrop bridge, Turkish
  and English (`video_en/` keeps the second language: the same cut, other words). Take it
  for a large articulated hero prop: `props/ship.js` is a three.js function
  (`buildShip()`: a 48 m hull, four sails as separate groups) implemented as a Three.js function with separate sail groups. One world is staged from the narration beat (`times.json`), the
  crowd is drawn with `toon.ts`, and `flood.ts` builds an interior set. Its five machinery files are
  copied from goddard. Start from its README.
- **Emu** (`templates/emu/`) — "Avustralya Kuşlara Nasıl Yenildi" (the Emu War), made with Codex on the
  rail machinery, Turkish and English. Take it for characters that act with the rail rig (soldiers, a
  farmer), a flock of cloned cards, a shot plan in a JSON file (`story/plan.json`: frame range, anchor
  word, camera move, action) or a procedural model from `props.ts`. Its `toon.ts` is
  rail's with three lines changed (a straw hat takes the `cap` colour). Start from its README.
- **Rail** (`templates/rail/`) — upstream's base. The goddard template was built from it and carries the same
  machinery; rail keeps upstream's own film and numbers beats from 1 (0 in goddard). Port upstream's upgrades
  from here into bridge and palace after each short.
- **Bridge** (`templates/bridge/`) — river bridge, 1831 Broughton setting.
- **Palace** (`templates/palace/`) — indoor/outdoor intrigue, night scenes, Javanese setting.
- **Court** (`templates/court/`) — the PBR look: no world ink, HDRI light + shadowing sun, instanced bevelled
  masonry, dense grass, AO + thin-lens DOF + bloom, lit cards with costume overlays. Castle/gate courtyard set.
  Read `bible/modes/pbr.md` first. Its toon.ts has hats mop/dome, crest, bigBeard, hbelt, skirt, drill, crouch:
  port them to rail when a rail short needs them.
- **Diorama** (`templates/diorama/`) — OUR OWN house style (approved 2026-11-11), built on court:
  - paper-cutout cards (white margin, cut edge, cast shadow) in a warm toy model;
  - macro DOF, cameras above looking down, dirt spots under the cast.
  - Read its README and the diorama section of `bible/modes/pbr.md`.
  - Use it when the user wants "our style" or the diorama look.

## Pipeline (stages, details and numbers are in the modular files)
1. Topic and facts (one surprising true story with a physical cause and effect). Every claim gets a row in `sources.md`
   (link the user can open); the user checks sources before the voice (`references/STORYTELLING.md`).
2. Read first (above).
3. Script: `SCRIPT.md` + `words.json`, then the director plan, then straight to the build (no thumbnail storyboard:
   user rule 2026-11-16; the director plan's `review.md` is the per-word picture plan).
   For Turkish, every number in the narration goes in as a `{{spoken|shown}}` token (item 5 of "Linux + Turkish
   pipeline"): the voice says it in words, the subtitle shows the digits.
   Director plan: `npm run director -- plan stories/<slug>/SCRIPT.md --lean`; this session writes the draft it asks
   for, reruns until exit 0, and reads `out/director/<slug>/review.md`. The loop is in `references/DIRECTOR.md`.
4. Shot plan in `story.ts` (copy the right template to `src/videos/<name>/` — for goddard follow its README —
   and register the composition in `src/Root.tsx`).
5. Build the hero shot first (target ≥ 6/10). Set lighting and density early. Use the Three.js props
   workflow above and check silhouette, contact and motion at phone size (`bible/environment.md`).
6. Characters — grow the pose library; key every body change through `hit()`, never `smooth()`.
   Acting line per shot (thought → eyes first → action on the stressed word → hold) and physics timing for falls
   (`bible/characters.md`).
   The director's `gap-report.json` lists the actions this short needs that have no clip yet.
7. Post — composer order, effects, grade.
8. Sound — lock picture time constants BEFORE making sound. Cues in frames, SFX peak on the contact frame,
   music resolves on the final frame (`references/AUDIO.md`).
9. Look checks — contact sheet, phone test (360 px sheet), side-by-sides, sound-off test, Opus inspection.
   Every fix = WHERE / PROBLEM / CHANGE / KEEP in frames; fix the 3 worst, re-render only that range.
   **MANDATORY agent review — self-review does NOT count:** read `references/QUALITY_ASSURANCE.md` and spawn
   a FRESH reviewer agent (model: `haiku` or `sonnet`; `fable` is rejected by the API proxy this fork was
   validated on) with the
   beat sheet + SCRIPT.md for the sound-off review, plus an Opus agent for the art review. Reviewing your own
   renders by reading frames yourself has already let a desk-buried character slip through — the builder is
   biased toward its own work. Report the agent's scores and findings to the user, not your own verdict.
10. Final render — **Pre-render QA gate first**, then `render_final.mjs` only. Never plain `npx remotion render`.
    The gate is satisfied ONLY if a fresh reviewer agent has scored the current draft (8.5+ per category, zero
    critical issues incl. covered faces). No agent review yet -> go back to step 9, do not render.
    On Linux `render_final.mjs` tries 4 tabs first, then automatically retries with one tab if the render
    throws or the FX/blank-canvas check fails — a multi-tab pass can lose the WebGL context and encode a blank
    canvas, so the retry protects the master. Pass `--concurrency N` to change the first attempt. Without a GPU,
    `REMOTION_GL=swangle` renders on the CPU (much slower; previews only). `fx_diff.py` needs Pillow; the scripts
    default `PYTHON` to `.venv/bin/python` when it exists, otherwise set `PYTHON`.
11. Mux the actual final mix into the validated render if necessary. Keep the silent render separate. Check that the deliverable has both audible audio and video. Deliver — `ffprobe` check (1440x2560, 30/1, planned duration), then the final mp4 is named with the upload title (`<Video Title>.mp4`, Windows-safe), then `dump_shots.mjs` + `export_extras.py` (captions.srt, shots.edl, stems/).
    Green-screen captions clip (skill `yuxor-3d-v3-captions`) is OPT-IN: produce only when the user explicitly asks for a
    separate captions clip (10 s test first, full length after OK). Default delivery is the embedded-subtitle mp4 only.

12. Use references/YOUTUBE.md to write the YouTube package in the film output directory, run the local media and metadata check, and report the proposed title and files. Only follow the upload branch if authorized. Distinguish a local package from a YouTube video ID and confirmed visibility.

Mode branch: `World: minecraft` in the script preamble -> voxel pipeline (`src/minecraft`, `mc-*` commands,
safe-zone check; `frame_check` does not see mobs; keying uses `scripts/mccheck` (mcq + gate), see "Keying toolkit"): `bible/modes/minecraft.md`. Otherwise pick a template above.

## Learn from the best videos
- **After SHIP:** save to `gold/videos/<slug>/` (beat sheet, agent scores, key params).
- **When the user says it is uploaded:** `python scripts/gold/gold_check.py register <slug> <video url> <date> cartoon-3d-short`.
- **7 days after upload** (`gold_check.py due` at the start of every new video lists what is due): pull the channel's
  Shorts table (vidIQ channel_analytics, 5 credits, or a free Studio CSV export) and run `gold_check.py ingest <file>`
  (writes `gold/videos/<slug>/perf.json`). A video is **gold** if it is in the channel's top 20 %
  OR its average art score is ≥ 9. Write at most 3 new lines to `gold/LESSONS.md` in the form
  `- [aspect] rule -> proof (slug, frame, metric)`. Keep it ≤ 60 lines. A poor performer gets one line in `gold/ANTI.md`.

## Report to the user at the end of each video
Final scores, number of review rounds, agents used (with model), estimated token count, new lessons if any.