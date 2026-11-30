# Daily run: Chat Chooses (read fully before doing anything)

Goal: every morning (05:31 Europe/Madrid) produce the next episode of the series, upload it here,
and SCHEDULE it in Buffer (TikTok, Instagram, YouTube) for 19:00 Europe/Madrid the same day.
Arnau chose "approved by default": he gets the video + summary in the morning; if he does nothing it
publishes at 19:00; if he dislikes it he deletes it in Buffer > Queue (or tells Claude) before 19:00.
Never use shareNow / publish immediately. Everything must stay free (no paid AI generation).

## 0. Setup
- Repo is cloned at /home/claude/cc-media (add_repo arnauett/cc-media with push access, then clone).
- Read story/bible.md and story/state.json. Next episode number N = last_episode + 1, folder
  episodes/epNNN (3 digits).
- If episodes/epNNN.mp4 already exists for today, do not build again: go to step 5.

## 1. Count votes for the previous episode
- FIRST use state.json vote_counts["<previous episode>"] written at 05:10 by the vote-count task (typed A/B
  comments on YouTube and Instagram, plus top_comments to feature). Add TikTok counts if you can read them.
- Buffer MCP: list_posts (organizationId in state.json, status ["sent"], newest first) to find the
  previous episode's 3 posts and their public links / post ids.
- Read comments where possible (vidIQ: vidiq_video_comments for YouTube, vidiq_tiktok_comment_list,
  vidiq_instagram_comment_list; or the built-in browser if the desktop app is online).
- Count comments that clearly vote A or B (e.g. "A", "a!!", "option B", "shower" = the option's text).
  One vote per user per platform. Write the totals into state.json history.
- Zero votes or no access -> apply the honesty rule in the bible (do NOT claim the chat chose).
- Tie -> pick the option that is better for the story; you may say "it was a tie, Chad flipped a coin".

## 1b. Trend scan (every day, 5 minutes max)
- WebSearch for what is viral THIS week on TikTok/Reels/Shorts (memes, phrases, gestures, challenges, formats),
  e.g. queries "viral tiktok meme this week", "trending tiktok trend <month year>". Optionally vidIQ trend tools
  only if they cost 0 credits.
- If one fits Chad naturally, add ONE short reference (a line, a gesture, a sticker, a background gag) and its
  hashtag. Rules: family-friendly, still current (last ~2 weeks), no copyrighted music/characters/brands, no real
  people's likeness, never mock real tragedies. If nothing fits, skip it: a forced meme is worse than none.
- Log it in state.json "trends_used" (date, trend, how it was used) and never repeat the same one within 10 days.

- Mondays: also do the weekly competitor check described in story/bible.md (Differentiation).

## 2. Follower count (bank rule)
- Try Buffer get_channel / vidIQ profile tools for follower counts of the 3 accounts. Sum them.
  If unavailable, keep the last known value from state.json (field bank_followers, default 0 -> $4.12 story value).

## 2b. PREBUILT EPISODE? (check state.json "prebuilt")
If state.json has "prebuilt" for the episode you are about to make: do NOT write a new one. Use the folder of the
winning option (honesty rule if no votes: say "Chad chose" and pick the funnier one), edit ONLY the constants at the
top of its scene.html (VOTES {ca, cb} = totals of all platforms, FOLLOWERS = real total, TOP_COMMENT = one short clean
real comment or null), preview 2 frames, rebuild with `python3 pipeline/build.py episodes/ep001_X --reuse-voice`,
copy the result to episodes/ep001.mp4, then continue with step 4. Delete "prebuilt" from state.json when done.

## 3. Write and build the episode (apply the Viral playbook in story/bible.md; quality first)
ENGINE v2 IS MANDATORY.
CONCEPT v4 (NPC + aura + chaos wheel) in story/bible.md is mandatory. Include lib/game.js after lib/engine.js. References: episodes/ep001_A and ep001_B (CURRENT format, copy their structure), episodes/ep000_v4 (old concept), episodes/ep000_v3 ( story/format/pacing, narrator only; copy its structure), episodes/ep000_v2 and episodes/samples/day1_shower (visual
quality reference; it uses the old premise and Chad's voice: do NOT reuse its Chad voice lines, turn them into
bubbles, and replace LIFE/bank HUD with the Day-30 goals board: overlay 'goals' with items and savings).
- script.json: NARRATOR ONLY for now (speaker "narrator"; "mom" allowed for a text read aloud). Chad's lines go in
  'bubble' overlays, at least one talking to the chat (4th wall).
  22–30 s total (see 'Retention rules' in story/bible.md). Music style "bounce" (comedy) / "tension" (cliffhangers) / "triumph" (wins).
  Put sfx on every big moment (riser at 0, thud on hook, splash/boing/scratch/cash/ding/pop...).
- scene.html: window.EP with 7–10 shots (a new shot every 3–5 s, use trans 'whip' / 'zoom'), Chad
  expressions that change with the story (tired, shock, happy, angry, determined, gross, smug, sad), talk:'kevin'
  on his lines (lip-sync), outfits/props that show progress, overlays: dayBadge, hook (with count when there is
  a number), choice with follow:'DAY N+1' and followAt on the word 'follow' (FOLLOW CTA is mandatory: the last narration
  line must say "Comment A or B, and follow so you don't miss day N+1."), vote (REAL percentages, or omit pa/pb and title 'CHAD CHOSE…' if there were no votes), stats with
  before->after, phone/note/bubble/comment cards, gameHud (level, hp, aura = aura_story + 100*followers, animate the change with auraFrom/auraTo/auraAt), choice with cta + feature:true.
  Add new backgrounds/props/expressions to lib/engine.js when the story needs them (keep them generic and reusable).
- End card: overlay 'unlock' with the next milestone from state.json unlocks, and the narrator says it.
- Say it AND show it: every stat/number/price/result on screen is also spoken by the narrator at that moment.
- Seamless loop (whenever possible): design the LAST shot to match the FIRST frame (same background, Chad pose,
  framing and colors) so the video loops without a visible cut and viewers rewatch. Check it by comparing
  test frames at 0.2 s and at the end.
- Featured comment: if a real comment is funny, show it with the 'comment' overlay (real @username, real text,
  only if appropriate). Never invent comments or usernames.
- Preview: `python3 pipeline/build.py episodes/epNNN --test 0.6,3,6,9,12,15,18,21,24,27,30,33,36`; LOOK at every
  test_*.jpg (Read tool). Fix: text overlapping text, UI covering Chad's face, anything cut at the edges,
  empty/boring frames. Repeat until clean.
- Full build: `python3 pipeline/build.py episodes/epNNN --reuse-voice` -> episodes/epNNN.mp4; check duration and
  3 frames from the final mp4.

## 4. Upload
- git add episodes/epNNN.mp4 episodes/epNNN/{script.json,scene.html,timeline.json} story/state.json lib/
- commit as "Chat Chooses Bot <thecommentsdecide@gmail.com>" and `git -c push.negotiate=true push origin HEAD`.
- Public URL: https://raw.githubusercontent.com/arnauett/cc-media/main/episodes/epNNN.mp4
  (verify with curl -sI that it returns 200 before using it).

## 5. Buffer scheduled posts (create_post, schedulingType automatic, mode customScheduled, dueAt today 19:00 +01:00 / +02:00 in summer; NOT saveToDraft)
- Every caption starts with "Day N/30:" and the video always shows the DAY N badge (series numbering).
- TikTok channel: text = hook sentence + "A) ... or B) ...? Comment 👇" + #animation #story #youdecide #interactive #fyp
- Instagram channel: same text with #animation #reels #interactivestory #youdecide #cartoon,
  metadata.instagram {type: "reel", shouldShareToFeed: true}  (firstComment needs a paid Buffer plan: do not use)
- YouTube channel: metadata.youtube {type: "short", title: "<hook> (Day N) #shorts" (<100 chars),
  categoryId "1", madeForKids false, privacy "public"}; text = 2–3 line description + hashtags.
- Video asset url = the raw GitHub URL, thumbnailOffset ~1800 ms.

## 5b. VOTE BOOSTER (every day, approved by Arnau 30 Nov)
After the episode, build a 10-14 s booster in episodes/vbNNN (copy episodes/vb002): "This is Chad. He's an N-P-C, and
the internet controls him." + today's dilemma in one line + "A: ... B: ..." + "Comment A or B. Tomorrow, Chad does what
you say." Must be understandable with zero context; badge 'VOTE NOW'; no follow-for-day text. Schedule it on the 3
channels at 23:00 Europe/Madrid the same day (YouTube type short). Send it to Arnau together with the episode.

## 5c. SUNDAY LONG-FORM COMPILATION (YouTube only, approved 30 Nov)
On Sundays (Europe/Madrid), after the episode + booster: `python3 pipeline/compile.py <first> <last>` with the last
7 published episodes (first one: Sunday 6 Dec = days 1-7; then 8-14, 15-21, 22-28). Check 3 frames, push
episodes/comp_XX-YY.mp4, and schedule ONE YouTube post (metadata.youtube.type "regularVideo", categoryId "1",
madeForKids false) at 21:00 Europe/Madrid with title "Chad the NPC: The Full Story (Days X-Y) | The Internet Controls
Him" and a description with the story so far + "New episode every day as a Short. Comment A or B". Send it to Arnau
with the daily message ("Recopilatorio semanal en YouTube a las 21:00").

## 6. Update state and notify
- Update story/state.json (last_episode, day, days_left, last_choice, aura_story, level, hp, events_used, history with
  summary, choice, votes, result) and push.
- Send Arnau ONE short message in Spanish (NO seed-comment task any more; optional tip: reply to a few comments in the
  first hour after 19:00) (PushNotification if available, and SendUserMessage) and
  send the mp4 with SendUserFile so he can watch it on his phone. Text: "Episodio N programado para
  las 19:00: <one-line summary>. Votos: A x / B y. Si no te gusta, bórralo en Buffer > Cola antes de las 19:00."
- If anything failed, say exactly what and what he must do.

## Never
- Never publish immediately (shareNow), never spend money, never use copyrighted material,
  never invent vote results, never touch anything outside this repo and the 3 Buffer channels.

## Vetoed episodes
If the previous episode's posts were deleted before publishing (no sent posts for last_episode),
Arnau vetoed it: build a NEW version of that same episode number (different scenes/jokes, same story
point), save it as episodes/epNNN_v2.mp4, and schedule it for today 19:00.

## Optional manual help from Arnau
Arnau offered to do small manual actions from his phone. When one clearly helps (e.g. after 19:00 post
and pin a comment "Vote here 👇 A or B?" on Instagram/TikTok, reply to top comments), add ONE line
"Tarea para ti: ..." to the morning message. Never more than one small task per day.

## Posting time experiment
Default 19:00 Europe/Madrid (= 13:00 New York). From Day 7 to Day 13, schedule every other episode at 01:00
Europe/Madrid (= 19:00 New York) instead, keep everything else equal, then compare views/likes/comments per post
with Buffer metrics. Keep the better slot and tell Arnau the result in one line. (If 01:00 wins, the morning
run schedules for 01:00 of the NEXT night and counts votes at 05:31 the following morning.)
