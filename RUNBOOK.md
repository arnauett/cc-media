# Daily run: Chat Chooses — CONCEPT v5 (two interactive series, read fully before doing anything)

Since 2 Dec 2026 the channel runs TWO interactive animated series (Chad the NPC is archived; never continue it).
Every morning (05:31 Europe/Madrid) produce today's part of EACH series and SCHEDULE it in Buffer
(TikTok, Instagram, YouTube): series D at 19:00 and series S at 23:00 Europe/Madrid (swap the two times on
5, 6 and 7 Dec for the A/B test, then go back). "Approved by default": Arnau gets both videos + a short summary
in the morning; if he does nothing they publish; if he dislikes one he deletes it in Buffer > Cola.
Never use shareNow. Everything must stay free (no paid AI generation). Read story/bible.md "Concept v5".

## 0. Setup
- Repo cloned at /home/claude/cc-media (add_repo arnauett/cc-media with push access, then clone).
- Read story/bible.md (Concept v5 + Market analysis) and story/state.json ("series" D and S).
- For each series: next part P = last_part + 1, folder episodes/<prefix>p<PP> (e.g. d01p02, s01p02).
  If last_part == part_total, the story is finished: start the NEXT story of that series (prefix d02 / s02, part 1)
  following the bible rules for new stories.
- Gate per series: Buffer list_posts (organizationId in state.json, status scheduled+sent). If posts for today's
  slot of that series already exist (scheduled or sent today), do not build it again (just include it in the message).
  If the previous part's posts were deleted before publishing, Arnau vetoed it: rebuild THAT part as <folder>_v2.

## 1. Votes for the previous part
- Use state.json vote_counts["<previous folder name>"] (written 05:10 by the vote-count task: typed A/B comments on
  YouTube + Instagram, plus top_comments). Add TikTok if readable. One vote per user per platform.
- Majority wins. Tie -> the more dramatic option. Zero votes -> pick the more dramatic option and phrase it as
  "Most of you said..." ONLY if there were votes; with zero votes say "You didn't vote... so he/you chose X" (never
  invent numbers).

## 1b. Trend / news scan (5 min)
- WebSearch what is viral / in the news in the US this week (non-political, non-tragic). S-stories should borrow
  real-feeling hooks from it (storms, blackouts, viral apps, space news, holidays); D-stories borrow social trends
  (texting habits, school/holiday moments, viral memes). Log in state.json trends_used.

## 2. Write and build each part (quality first; see bible "Episode rules v5")
- Engine: lib/engine.js + lib/game.js + lib/stories.js (bigPhone chat/alert, bedroomNight/Day, streetNight,
  windowPOV, neighbor, dog, avatar, streetlights, flash, globe). Add new reusable assets to lib/stories.js when a
  story needs them (new places, creatures, characters). Keep the flat cartoon style consistent.
- References: episodes/d01p01 (series D) and episodes/s01p01 (series S). Copy their structure.
- Length 35-60 s. Narrator only (am_michael; S speed ~1.12, tense; D speed ~1.18, comedic).
- Structure: (1) first 2 s = hook that works with zero context: S "Imagine..." / "You chose X..." with the
  scariest image; D "<Name> just..." with the most embarrassing image; (2) payoff of the vote in <= 5 s, with a
  consequence that escalates; (3) 3-5 beats that raise stakes; (4) cliffhanger; (5) A/B choice + "Comment A or B,
  and follow for part/day N+1". Badge: S 'PART N', D 'DAY N/7' + pink 'PROM IN X DAYS' style countdown pill.
- Say it AND show it: every key text (alert, message, number) is on screen while the narrator says it.
- Choice labels <= 16 characters (they must fit the buttons).
- Preview with --test at 8-12 timestamps, LOOK at every frame (Read), fix overlaps/cut text/empty frames.
  Full build `python3 pipeline/build.py episodes/<folder> --reuse-voice`; loudness ~ -16 LUFS is fine.

## 3. Upload
- git add the mp4 + folder (script.json, scene.html, timeline.json) + `git add -f <folder>/voice.wav` + lib/ +
  story/state.json; commit as "Chat Chooses Bot <thecommentsdecide@gmail.com>"; `git -c push.negotiate=true push origin HEAD`.
- URL https://raw.githubusercontent.com/arnauett/cc-media/main/episodes/<folder>.mp4 (curl -sI must give 200).

## 4. Buffer (create_post, schedulingType automatic, mode customScheduled, dueAt today 19:00 or 23:00 +01:00)
- Buffer free plan allows max 10 scheduled posts: 6 per day is fine; never schedule days ahead.
- YouTube: metadata.youtube {type "short", title (<100 chars, curiosity, ends with "(Part N) #shorts" or
  "(Day N/7) #shorts"), categoryId "1", madeForKids false}; text = 2-3 lines + A/B question + 4-5 hashtags.
- Instagram: metadata.instagram {type "reel", shouldShareToFeed true}; TikTok: short text + hashtags.
- S hashtags: #whatif #scarystory #animation #youdecide (+#shorts on YT). D: #storytime #animation #youdecide + topic.
- thumbnailOffset = ms of the most striking frame.

## 5. Sunday compilation (YouTube long-form)
On Sundays, `python3 pipeline/compile.py` can only take epNNN files: for v5 build the compilation of the latest
finished story instead (concat its parts in order with the same script logic; adapt if needed) and schedule one
YouTube regularVideo at 21:00. Skip if no story finished that week.

## 6. State + message
- Update state.json series.<X> (last_part, last_choice, history with summary/choice/votes), push.
- Send Arnau ONE short message in Spanish (PushNotification if available + SendUserMessage) and both mp4s
  (SendUserFile): "Hoy: D día N (19:00): <resumen> · S parte N (23:00): <resumen>. Votos: ... Si no te gusta alguno,
  bórralo en Buffer > Cola." At most one "Idea:" line and one "Tarea para ti:" line, only when useful.
- 9 Dec (end of the A/B test): compare average views per post of D vs S on YouTube (Studio via browser or Buffer
  metrics) and Instagram; tell Arnau which one wins and propose keeping the winner (or both if both work).

## Never
- shareNow, spending money, copyrighted characters/brands/music, real private people, politics, gore,
  invented vote numbers, touching anything outside this repo and the 3 Buffer channels.
