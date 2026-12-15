# >>> HOLD (15 Dec 2026, 19:45): Arnau rejected "Rules of the Town" (r001 deleted from Buffer before publishing).
# A new concept is being prototyped with him live. UNTIL THIS BLOCK IS REMOVED: build nothing, schedule nothing.
# Just check Buffer for today's scheduled posts and send Arnau one short Spanish message:
# "Hoy no hay vídeo programado: estamos cerrando el formato nuevo." Then stop.

# Daily run: Chat Chooses — CONCEPT v6 "RULES OF THE TOWN" (from 16 Dec 2026; read fully before doing anything)

Arnau (15 Dec): "no me gusta el formato, quiero nuestro propio formato original". Series D and S (v5) are STOPPED:
never continue Lily (d02) or Your Double (s03). Chad is archived. Reference episode: episodes/r001.
Every morning (05:31 Europe/Madrid) produce TWO new standalone "Rules of the Town" episodes and SCHEDULE them in Buffer:
episode 1 at 19:00 (TikTok + Instagram + YouTube), episode 2 at 23:00 (TikTok + Instagram only: Buffer allows ONE
YouTube post per day). "Approved by default": Arnau gets both videos + a short summary in the morning; if he does
nothing they publish; if he dislikes one he deletes it in Buffer > Cola. Never shareNow. Everything free (no paid AI).
Read story/bible.md "Concept v6" first.

## 0. Setup
- Repo at /home/claude/cc-media (add_repo arnauett/cc-media if the tool exists; usually it is already cloned). git pull.
- Read story/bible.md (Concept v6) and story/state.json "series.R" (last_rule, rules_used, rule_ideas, history).
- Next rule numbers: N1 = last_rule + 1, N2 = last_rule + 2. Folders episodes/rNNN (r002, r003...).
- Gate: Buffer list_posts (organizationId in state.json, status scheduled+sent, dueAt today). If today's 19:00/23:00
  posts already exist, do not rebuild them; just include them in the message. If yesterday's posts were deleted before
  publishing, Arnau vetoed that rule: note it in state.json (rules_vetoed) and never reuse that idea or its style of joke.

## 1. Pick the two rules (10 min, quality first)
- Sources, in order: (a) real rule suggestions from comments (state.json rule_ideas, written by the 05:10 task or found via
  Buffer/vidIQ; credit "@user" on screen ONLY if the comment and username are real), (b) your own ideas, (c) this week's
  US trends (WebSearch, non-political, non-tragic: holidays, school, weather, viral apps) -> log in trends_used.
- A good rule: one sentence a 12-year-old gets instantly, makes something INVISIBLE VISIBLE (confidence -> height, lies ->
  lights, mood -> weather over your head, crush -> your phone %, compliments -> money, sarcasm -> subtitles...), is easy to
  draw with the flat engine, and can backfire on the narrator. Never repeat a rule in state.json rules_used.
- Write each as ONE "because/so" sentence first; if it doesn't make you smile, pick another.

## 2. Script + build each episode (bible "Episode rules v6")
- 18-25 s, 55-75 words, narrator am_michael speed 1.15, first person, deadpan.
- Lines: hook (the rule, without "In this town" — that goes on screen) / 3 gags (escalating, 2-3 s each, a different
  place and character each) / turn (the narrator tries it) / twist (it backfires) / button (short visual punchline) /
  end line that finishes with "...because in this town..." so the video loops into the hook.
- No A/B choice, no "follow for part 2", no voting. CTA lives in the caption.
- Visual kit (lib/stories.js): E.blocky characters (o.long hair, faces smile/happy/smug/sad/shock), E.tape, E.heightTag,
  E.pointer, E.sneaker, extraBG gym/coffeeShop/cafeteria/schoolHall/streetNight/livingXmas/bedroomDay..., BG street/kitchen/office.
  Add new reusable assets for each new rule (meters, props, places) to lib/stories.js. Keep the flat cartoon style.
- Overlay: dayBadge label 'RULE #N'; first frame = cover: big title ['IN THIS TOWN', '<RULE IN 2-4 WORDS>'];
  every number/word the narrator says that matters is on screen at that moment; last shot mirrors the first (loop).
- captions { y: 1700, maxWords: 2 }; keep characters' feet at y <= 1500 so captions never cover them.
- Preview with `python3 pipeline/build.py episodes/rNNN --test t1,t2,...` (8-12 timestamps), LOOK at every frame
  (contact sheet), fix overlaps/cut text/empty frames. Full build `--reuse-voice` (takes ~3-4 min; run it in the background).

## 3. Upload
- git add mp4 + folder (script.json, scene.html, timeline.json) + `git add -f <folder>/voice.wav` + lib/ + story/state.json;
  commit as "Chat Chooses Bot <thecommentsdecide@gmail.com>"; `git -c push.negotiate=true push origin HEAD`.
- URL: use the commit-pinned form https://raw.githubusercontent.com/arnauett/cc-media/<full commit sha>/episodes/<folder>.mp4
  (the /main/ URL can stay cached as 404 for minutes after a push). curl -sI must give 200 before scheduling.

## 4. Buffer (create_post, schedulingType automatic, mode customScheduled, dueAt today 19:00 / 23:00 +01:00)
- Attach video by URL: assets [{video:{url, metadata:{thumbnailOffset}}}]. thumbnailOffset = ms of the cover frame (~1200).
- Episode 1 (19:00): YouTube + Instagram + TikTok. Episode 2 (23:00): Instagram + TikTok. Max 10 scheduled posts in Buffer.
- YouTube: metadata.youtube {type "short", title "In this town, <rule> (Rule #N) #shorts" (<100 chars), categoryId "1", madeForKids false}.
- Instagram: metadata.instagram {type "reel", shouldShareToFeed true}. TikTok: short text.
- Caption (all): the rule as a line + one tag-a-friend line ("Send this to the friend who'd be 2 inches tall") +
  "What rule should this town get next? 👇" + hashtags #inthistown #animation #storytime #funny (+#shorts on YT).

## 5. State + message
- state.json series.R: last_rule, rules_used (+ the two new rules), history [{rule, folder, date, summary, buffer_posts}],
  run_notes. Push.
- Metrics (every run, 2 min): Buffer list_posts includeMetrics for the last 3 days of R posts: views, avg watch time vs
  length, shares, comments. Log in state.json metrics_notes. Success check on 30 Dec 2026: average watch >= 60 % of
  length and at least one video > 5,000 views; if not, tell Arnau plainly and propose the next change.
- Send Arnau ONE short message in Spanish (PushNotification if available + SendUserMessage) and both mp4s (SendUserFile):
  "Hoy: Regla #N1 (19:00): <regla en español> · Regla #N2 (23:00): <regla>. Ayer: <vistas / visionado medio del mejor>.
  Si no te gusta alguno, bórralo en Buffer > Cola antes de su hora." At most one "Idea:" and one "Tarea para ti:" line.

## Never
- shareNow, spending money, paid AI generation, copyrighted characters/brands/music, real private people, politics, gore,
  mean jokes about real groups, invented comments/usernames/numbers, touching anything outside this repo and the 3 Buffer channels.
