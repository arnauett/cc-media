# Daily run: Chat Chooses — CONCEPT v7 "DIALOGUE DRAMA" (from 16 Dec 2026; read fully before doing anything)

Arnau (15 Dec, live): rejected "Rules of the Town" (r001, never published) and the ball-battle prototype (b001):
"quiero que siga siendo una historia que deje enganchada a la gente". What he disliked in the v5 stories: THE NARRATOR
TELLING EVERYTHING. He chose drama/betrayal and wants the chat to keep voting A/B. He also hates the same background
music in every video. Series D, S, R are STOPPED (never continue Lily d02, Your Double s03 or Rules r001). Chad archived.
ONE story, ONE part per day at 19:00 Europe/Madrid on TikTok + Instagram + YouTube (Buffer allows 1 YouTube post/day).
Reference episode: episodes/w01p01 (story "The Toast", part 1). "Approved by default": Arnau gets the video + a short
summary in the morning; if he does nothing it publishes; if he dislikes it he deletes it in Buffer > Cola.
Never shareNow. Everything free (no paid AI). Read story/bible.md "Concept v7" first.

## 0. Setup
- Repo at /home/claude/cc-media (add_repo arnauett/cc-media if the tool exists; usually already cloned). git pull.
- Read story/bible.md (Concept v7) and story/state.json "series.W" (prefix, part_total, last_part, last_choice, bible, history).
- Next part P = last_part + 1, folder episodes/<prefix>p<PP> (w01p02...). If last_part == part_total the story is over:
  start the next story (prefix w02, part 1) chosen by the final vote, following the bible rules for new stories.
- Gate: Buffer list_posts (organizationId in state.json, status scheduled+sent, dueAt today). If today's 19:00 post
  already exists, do not build; just send it to Arnau. If yesterday's post was deleted before publishing, Arnau vetoed
  it: rebuild THAT part as <folder>_v2 with a different take.

## 1. Votes for the previous part
- state.json vote_counts["<previous folder>"] (05:10 task: typed A/B comments on YouTube + Instagram), plus Buffer
  comment counts (list_posts includeMetrics) and vidIQ if it has credits. One vote per user per platform. Never invent.
- Majority wins; tie -> more dramatic option; zero readable votes -> more dramatic option.
- On screen in the first 1.5 s, over the action (NO voice): real votes -> card "CHAT CHOSE: A · 3-0";
  zero votes -> card "NO VOTES · JESS DECIDED". The characters then just DO it.

## 2. Write and build the part (bible "Episode rules v7")
- 20-35 s. NO NARRATOR, EVER. Every line is spoken by a character ("speaker" per line in script.json, voices in
  "voices": keep each character's voice for the whole story, see state.json series.W.cast). Short lines (<= 12 words).
- Structure: (1) frame 0 = the most shocking moment of the part + 2-line title (on screen, no voice); (2) the voted
  action happens in <= 3 s; (3) 3-5 escalating beats, each a line of dialogue + something changing on screen;
  (4) cliffhanger = one character's line; (5) choice card 2.5 s, no voice: overlay 'choice' (labels <= 16 chars),
  follow 'PART N+1'. Badge 'PART N'. Speaker chips: E.speaker(t, names). captions {y:1700, maxWords:3}.
- Sound: music {"style":"none"}. Build the soundtrack from sfx only: sting (dramatic hit), pad (low strings),
  murmur (crowd), gasp, clink, heartbeat, notify, hush, whoosh. Vary them per scene; never a loop.
- Visual kit (lib/stories.js): E.girl (mouth: E.mouth(spk,t), dress, veil, tears, hold, look), E.suit (men in suits,
  mouth), E.kevin, E.extraBG.weddingHall, E.screenMsgs, E.crowdStare, E.bigPhone, livingXmas, coffeeShop, bedroomNight...
  Add new reusable places/props to lib/stories.js when the story moves.
- Preview `python3 pipeline/build.py episodes/<folder> --test t1,...` (10-14 timestamps), LOOK at every frame
  (contact sheet), fix empty/blank areas, cut text, overlaps. Full build `--reuse-voice` in the background (~4 min).

## 3. Upload
- git add mp4 + folder (script.json, scene.html, timeline.json) + `git add -f <folder>/voice.wav` + lib/ + story/state.json;
  commit as "Chat Chooses Bot <thecommentsdecide@gmail.com>"; `git -c push.negotiate=true push origin HEAD`.
- Video URL: commit-pinned https://raw.githubusercontent.com/arnauett/cc-media/<full sha>/episodes/<folder>.mp4
  (the /main/ URL can stay cached as 404). curl -sI must give 200.

## 4. Buffer (create_post, schedulingType automatic, mode customScheduled, dueAt today 19:00 +01:00)
- assets [{video:{url, metadata:{thumbnailOffset: ms of the frame-0 shock (~800)}}}]. 3 posts: YouTube, Instagram, TikTok.
- YouTube 24 h gap (18 Dec): w01p02's YouTube post failed with "daily posting limit" although it was the only YouTube post that day; the
  previous one had been sent 16 Dec 18:04Z and w01p02 was due 17 Dec 18:00Z (<24 h). Probable rolling 24 h window. Before scheduling, read the
  last YouTube post's sentAt: if 19:00 today is less than 24 h 10 min after it, set the YouTube dueAt to sentAt + 24 h 10 min (rounded up
  to 5 min) and keep IG/TikTok at 19:00. Check the previous day's YouTube post status every run and tell Arnau if it is 'error'.
- Media: upload_asset may be refused (connector permissions); attaching assets [{video:{url, metadata}}] with the raw URL works.
- YouTube: metadata.youtube {type "short", title (<100 chars, the shock + "(Part N) #shorts"), categoryId "1", madeForKids false}.
- Instagram: metadata.instagram {type "reel", shouldShareToFeed true}. TikTok: short text.
- Caption: 1-2 lines of the shock + "A) ... or B) ...? Comment A or B 👇" + #storytime #drama #animation #youdecide (+#shorts on YT).

## 5. State + message
- COMPAT: after updating series.W, copy prefix/last_part/last_choice into series.S (the 05:10 vote task still reads S).
- state.json series.W: last_part, last_choice, bible (append what happened + what's next), history {part, folder, date,
  summary, choice, votes, result, buffer_posts}, run_notes. Push.
- Metrics (2 min): Buffer list_posts includeMetrics for the last 3 W posts: views, avg watch vs length, comments.
- Message to Arnau in Spanish (PushNotification if available + SendUserMessage) + the mp4 (SendUserFile):
  "Hoy (19:00): <story> parte N: <resumen>. Votos: <real counts or 'sin votos'>. Ayer: <views / avg watch>.
  Si no te gusta, bórralo en Buffer > Cola antes de las 19:00." At most one "Idea:" and one "Tarea para ti:" line.

## 6. Autonomy (Arnau, 15 Dec: "hazlo todo tú automáticamente... si no funciona lo cambias")
- Every Monday (and whenever 3 parts in a row stay under ~300 views or under 35 % average watch): look at Buffer metrics of the
  last 7 parts, decide ONE concrete change (hook style, length, pacing, sound, story type, posting time, captions) and apply it
  directly from the next part. Log it in state.json format_changes [{date, change, why, metric_before}] and tell Arnau in one line
  ("Cambio: ... porque ..."). Never break the hard limits below; bigger pivots (dropping the story format) still need his OK.

## Never
- A narrator voice, shareNow, spending money, paid AI generation, copyrighted characters/brands/music, real private
  people, politics, gore, explicit content (PG-13 max: betrayal/kisses are fine, nothing sexual on screen), invented
  votes/comments/numbers, touching anything outside this repo and the 3 Buffer channels.
