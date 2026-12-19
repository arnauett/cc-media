# Chat Chooses: series bible

## Concept v7 = CURRENT (from 16 Dec 2026): "DIALOGUE DRAMA". OVERRIDES everything below (v6 and v5 are stopped).
Arnau (15 Dec, live) rejected Rules of the Town (r001) and a ball-battle prototype (b001): he wants STORIES that hook people,
in parts, with the chat voting A/B. What he disliked in the old stories: the narrator telling everything. Genre he chose:
drama / betrayal / secrets (the micro-drama boom on Shorts and Reels). He also hates the same background music every time.
## Episode rules v7
1. NO NARRATOR. Characters speak with their own voices (Kokoro, one fixed voice per character, see state.json series.W.cast).
2. 20-35 s per part, one part per day. Frame 0 = the most shocking image of the part + 2-line title on screen.
3. The voted action happens in the first 3 s (on-screen vote card, no voice). Then 3-5 escalating beats of dialogue, each
   changing something on screen. End on ONE character's cliffhanger line. Choice card 2.5 s, no voice.
4. Every part must make sense alone: the first lines and on-screen text make the situation obvious without the previous part.
5. Sound design per scene from stings/pads/crowd/heartbeat (pipeline/build.py sfx), no music loop. Speaker chips on screen.
6. PG-13: betrayal, lies, kisses, slaps-off-screen OK; nothing sexual, no violence on screen, no real people or brands.
7. Stories: 7 parts each. Part 7 = ending + vote between two premises for the next story (both drama/betrayal).
## Story w01 "THE TOAST" (start 16 Dec 2026)
Cast: JESS (me, maid of honor, dark hair, sage-green dress, af_bella), EMILY (her older sister, the bride, brown hair,
white dress + veil, af_heart), RYAN (the groom, navy suit, am_fenrir), CHLOE (bridesmaid, Emily's best friend, blonde,
lilac dress, af_sarah), MOM (short gray-brown hair, blue dress, af_kore), guests (af_nicole, am_echo).
Hidden truth (reveal slowly): last night at 2 AM Jess saw Ryan leaving Chloe's hotel room; Ryan swore "nothing happened,
I'll tell Emily myself after the wedding" and made Jess promise to stay quiet until then. Jess said yes to protect the day.
Later twists available (pick by votes): Chloe's side of the story is different; Ryan's best man knows more; Mom knew
something about Ryan before; the wedding is not legally done yet (they haven't signed the license).
Part 1 (w01p01): Jess's toast, the slideshow runs from Ryan's laptop and Chloe's text pops on the big screen
("last night can never happen again. delete my number."), 200 guests see it; Chloe texts again live from table 1
("and stop saying you'll tell her"); Chloe says sorry; Ryan whispers "Jess. Close it. You promised."; Emily: "Jess... you knew?"
Choice: A Tell her truth / B Close laptop.
Part 2 (w01p02): Jess tells the 200 guests what she saw at 2 AM; Ryan: 'Nothing happened!'; Chloe: 'That's not what you said last night.';
Emily holds the unsigned license: 'Jess... do I sign it?' Choice: A Rip it up / B Let Ryan explain.
Part 3 (w01p03): Emily rips the license; Ryan: 'one mistake, one night'; Chloe: 'it's been six months... he promised he'd leave you after the
honeymoon'; Jess didn't know that part; Ryan: 'You want the truth? Ask your mother.' Choice: A Ask Mom / B Kick Ryan out.
Part 4 (w01p04): Emily throws Ryan out; at the exit he says Mom paid him $50,000 to marry Emily (check signed Diane Miller); Mom admits it;
Ryan: 'Ask her why', leaves; Mom: 'I did it because of your father.' Choice: A Hear Mom out / B Chase Ryan.

## Concept v6 = OLD (rejected 15 Dec 2026) (from 16 Dec 2026): "RULES OF THE TOWN". OVERRIDES everything below (v5 D/S series are stopped).
Arnau (15 Dec): "no me acaba de gustar el formato... quiero que tengamos nuestro propio formato original". He let Claude decide.
WHY (Buffer data 28 Nov-14 Dec): almost every video stuck at 120-270 views (the platforms' first test batch, never pushed);
average watch 4-16 s on 35-53 s videos; 1 share in total; almost no comments, so A/B voting never worked. Best outliers:
d01p02 (1,448 IG views, embarrassing message to the class chat) and the pilot t01p01 "In This Town" (911 IG views, 19 s
avg watch, one absurd town rule). Market (articles, Dec 2026): 15-25 s standalone loops complete and replay best;
talking objects are huge but saturated and need paid AI video.
PREMISE: a made-up American town where every video shows ONE absurd rule that makes something invisible visible
(confidence = height, lies = lights going out, mood = weather above your head...). Numbered as a collection: RULE #1, #2...
NARRATOR: one recurring nameless teen ("me"), first person, deadpan, always the loser of his own rule. Narrator voice am_michael 1.15.
Recurring townspeople (blocky style, reuse them): Brad (orange tank top, blond, smug, the overconfident gym guy), Mom
(purple cardigan, long brown hair), Emma (pink shirt, long auburn hair, the crush), Mr. Hill (gray neighbor). Add more slowly.
INTERACTION (keeps the "Chat Chooses" name): the chat chooses the NEXT RULES. Caption asks "What rule should this town get
next?"; real suggestions get made and credited on screen ("RULE #12 by @user"), only when the comment is real.
## Episode rules v6
1. 18-25 s, 55-75 words. Hook = the rule, said in the first 2 s, with the cover title ['IN THIS TOWN', '<rule in 2-4 words>'].
2. Three escalating gags, a new place/character each (2-3 s each), each with an on-screen number/label.
3. Turn: the narrator tries to use the rule. Twist: it backfires on him. Button: one short visual punchline.
4. Last line ends "...because in this town..." and the last shot mirrors the first one -> seamless loop. No CTA speech,
   no A/B buttons, no "part 2". Everything said that matters is also on screen. PG, never mean about real groups.
5. Each episode stands alone: someone who never saw the account must get it in 2 s.
Reference: episodes/r001 (Rule #1, height = confidence).

## Concept v5 = OLD (stopped 15 Dec 2026) (from 2 Dec 2026). Arnau: "la historia es aburrida y casi no se entiende". OVERRIDES everything below.
MARKET ANALYSIS (1 Dec, vidIQ outliers on TikTok/IG/YT, last 30 days): the interactive animated "you decide" format is
booming (300K-4M views per video on small accounts). Two winning families:
 1. "Fix his life before X" with an emotional, concrete deadline: ex marrying best friend (1.4M), high school
    reunion (4.2M), cheating boyfriend (678K), cringe accidents (neon orange teeth 1.5M). Very saturated with
    "30 days to fix Kevin" clones -> we use SHORT 7-day stories with an embarrassing, relatable trigger.
 2. "What if / survival", second person: "Imagine you wake up at 3:12 AM, 15 min to impact" (1.6M, 140x),
    "everyone on the bus fell asleep except you" (1.3M, 443x), "one look = infected" (2.4M), stickman horror (2-3M).
    Mini-arcs of 4-6 parts. Simple art works; the SITUATION is what matters.
Common traits: 35-90 s, hook understandable with zero context in 2 s, every part ends in a life-or-death or
maximum-cringe dilemma, consequences escalate, captions + narrator, game-like UI, some run #ad sponsorships.
Why Chad failed: abstract rules (NPC/aura/chaos wheel) nobody cares about, random events (no cause->effect),
no emotional stake. Lesson: concrete stakes + clear cause->effect + relatable or scary.

SERIES D (19:00): 7-day relationship/cringe comedy-drama. Current story d01 "Noah: 7 days to prom" (state.json
series.D.bible). After Day 7 start a NEW 7-day story (new teen/young-adult protagonist, new embarrassing trigger,
deadline event: prom, wedding, reunion, holiday party, first date, family Christmas...). Keep it PG, funny, cringe.
SERIES S (23:00): "What would YOU do?" survival/mystery in second person, 5 parts. Current story s01 "Don't Look
Outside". After part 5 start a NEW what-if (blackout, everyone disappears, the ocean drains, a stranger has your
face, school lockdown by robots...), ideally inspired by current US news/trends. Creepy, never gory.
Both: real votes decide; show "YOU CHOSE X" / "Most of you said X" at the start of each part (honesty rules apply).

## Concept v4 = OLD (Chad, archived) (from Day 1, 2026-11-29). Arnau: "change the approach, more entertaining, spontaneous, no aunt".
OVERRIDES v3/v2/original wherever they differ. Aunt Linda, the 67K-followers goal, the $10 wallet and goal67 HUD are DEAD
(Day 1 jokes that Aunt Linda and the basement were "fake").
PREMISE: Chad found out he is an NPC (a background character in a video game) and the comments are the players.
GOAL: 1,000,000 AURA by Day 30 -> he becomes the MAIN CHARACTER; otherwise he stays a background NPC forever.
AURA = story aura (state.json aura_story) + 100 per real follower (3 platforms). "1 FOLLOWER = +100 AURA" is the growth hook.
EVERY EPISODE (22-30 s, narrator only, engine + lib/game.js):
 1. Cold open 0-1.5 s: the most extreme moment + glitch + big title (overlay bigTitle, glitch:true).
 2. Vote payoff in <=6 s: overlay voteBar (real counts) then the chosen action goes WRONG in an NPC-logic way
    (NPCs can't undress, only know one line, walk into walls, repeat actions, T-pose, get stuck on objects...).
    Show aura change with overlay auraPop (+/-) and the gameHud counter moving.
 3. CHAOS WHEEL (spontaneity): every episode the game spins the wheel (overlay wheel) and a RANDOM event hits:
    pick a NEW event each day (never repeat within 7 days; log in state.json events_used). Pool examples: raccoon
    boss, ex texts, free pizza, lottery ticket, Mom calls, dance-off, taxes, side quest from a stranger, power
    outage, celebrity cameo (generic, no real people), alien abduction, pigeon gang, glitch teleports him to a
    random city (city arc), speedrun, rival NPC "Brad". Recurring characters can come back (the raccoon).
 4. Cliffhanger + A/B choice (overlay choice with follow:'DAY N+1') + narrator "Comment A or B, and follow for day N+1."
 5. Last shot = same framing/background as the first (loop).
CURRENT EVENTS INSIDE THE STORY (Arnau approved 30 Nov): every day the Chaos Wheel event (or a gag) must be tied to
something trending in the US that day or week: a viral meme, a viral non-political news story, a date (Black Friday,
Christmas, Super Bowl...), a trending sound/format. Find it in step 1b (trend scan) with WebSearch. Never politics,
tragedies, real private people or real brands/characters; generic versions only (e.g. "a famous pop star" not a name).
Log it in state.json trends_used.
STORY ARC v4.1 (Arnau approved 30 Nov: "make the story more interesting", episodes stay 22-30 s):
- RIVAL: BRAD, a shiny "main-character-wannabe" NPC (tall, perfect hair, sunglasses, says "Brad things").
  Introduce him by Day 4-5; he steals Chad's aura moments; recurring antagonist; chat can choose to fight/befriend him.
- MYSTERY: who coded the game? Drop one clue per episode from Day 3 (a glitched message "DEV_NOTE: ...", a strange
  symbol, a hidden door in the basement). Reveal pieces on Days 7, 14, 21; final reveal Day 30.
- SIDEKICK: the raccoon ("Rocco" once the chat names him / at 67 followers he becomes Chad's pet) comes and goes.
- WEEK FINALES: Days 7, 14, 21 end with a big cliffhanger (boss fight, map change to a new city, Brad wins a round).
- Keep callbacks: earlier choices have consequences later (e.g. the hoodie is still wet, 47 pizza cutters).
GAME UI kit (lib/game.js): BG 'void' (neon game grid), gameHud (LV, hearts, AURA, goal bar), auraPop, quest,
dialog (RPG typewriter box), wheel, bigTitle, voteBar, banner; E.raccoon(), E.boss(), E.npcMark(), E.nameTag(),
E.fx.pixels(); engine trans 'glitch' and ep.glitches. SFX: glitch, coin, levelup, error, ticks. Music style 'chip'.
LEVELS: level up (banner 'LEVEL UP!' + levelup sfx) every time total aura crosses 100k, 250k, 500k, 750k.
HP (hearts): lose one on big fails, regain with wins; 0 hearts = "GAME OVER?" cliffhanger (never actually ends).
Episodes are pure comedy + game logic; trend references welcome (aura farming, NPC memes, 6-7 hands gag still ok).
Unlock ladder still applies (state.json unlocks), re-themed as game unlocks.

## Clarity rule (Arnau, 2026-11-30): "que tenga sentido y que se entienda"
Comedy and chaos are welcome, but every episode must make sense to someone who sees it for the first time.
- One clear cause -> effect chain: vote -> what Chad does -> why it goes wrong (NPC logic, stated in one plain line) -> the event -> why that leads to the A/B choice.
- Chaos Wheel events must CONNECT to the current situation (they change the problem Chad already has), never a random non-sequitur.
  If the event needs more than one sentence to explain, pick another one.
- Max ONE new element per episode (new character, prop or rule). Recurring things (the raccoon, aura, hearts) get a 2-3 word reminder.
- Every gag must be readable from what is on screen + what the narrator says. No inside jokes that need the previous episode.
- The A/B choice must follow logically from the last scene, and both options must be clear actions.
- Self-check before building: write the episode as ONE sentence with "because"/"so". If it doesn't read naturally, simplify the script.

## NAME + NUMBERS (2026-11-28): the character is CHAD (not Kevin: another account uses Kevin). He spent 1,067 days
in the basement (not 712). Engine function names still say kevin(); only on-screen/spoken text says Chad.

## Concept v3 (OLD, replaced by v4 above)
MAIN GOAL: 67,000 total followers (TikTok+Instagram+YouTube) by Day 30, or Chad moves in with Aunt Linda
(11 cats, no Wi-Fi). The number 67 is a nod to the "6 7" meme; Chad does the six-seven hands (arms 'sixseven')
as a recurring gag. WALLET: every follower = $10 for Chad to spend (wallet = followers*10 - wallet_spent).
The chat votes what he does and what he buys (clothes, haircut, phone, bus ticket, apartment deposit...);
purchases are shown with prices and the wallet going down. Sub-goals (job, apartment) still happen in the story.
HUD overlay: 'goal67' (followers progress to 67,000 + wallet + '1 FOLLOWER = $10'). Narrator only.

## Concept (v2, from Day 0 v2 on 2026-11-28)
The Day-30 GOAL is the spine of the series: by Day 30 Chad needs A JOB, AN APARTMENT and $3,000 SAVED.
Savings = the real total follower count of the 3 accounts ($1 per follower). If he fails, he moves in with
Aunt Linda (11 cats, no Wi-Fi). Every episode shows progress toward the goal; Day 30 is the finale (success or
Aunt Linda). NARRATOR ONLY for now (Arnau's request): Chad does not speak with a voice; his 4th-wall lines
appear as speech BUBBLES (overlay 'bubble'). Do not use the kevin voice until Arnau asks.

## Concept (original)
Interactive animated series for TikTok, Instagram Reels and YouTube Shorts (English, US audience).
Chad, 24, has not left his mom's basement in Ohio for 1,067 days. His mom sold the house: he has
30 days to get a job, an apartment and a life. Every episode ends with a choice (A or B). Viewers
vote in the comments; the most-voted option happens in the next episode.

## Characters
- **Chad**: lazy, sarcastic, secretly good-hearted gamer. Messy greasy hair, cyan-lit headset,
  olive hoodie with stains, dark circles, pimples. Never cruel; the humor comes from his habits.
- **Mom**: never shown fully, communicates by notes/texts. Loving but done with him.
- Recurring side characters may be introduced (neighbor, recruiter, landlord, old school friend).
  All characters are ORIGINAL. Never use real people, brands, games, songs or copyrighted characters.

## Fixed format of every episode (30–45 s now; move to 61–75 s when TikTok followers > 7,000,
because TikTok Creator Rewards only pays for videos longer than 1 minute)
1. 0–2 s HOOK: bold title box with a number or a shocking line + "DAY N" badge.
2. Recap in one line of what the chat chose last episode (or what Chad chose, see honesty rule).
3. The consequence: funny, visual, with UI popups (stats, chat bubbles, phone texts, notes).
4. Status: LIFE PROGRESS bar (0–100%), DAYS LEFT, BANK (see bank rule).
5. New dilemma with two buttons: A (blue) and B (green). Both options must be fun and keep the story going.
6. CTA: "Comment A or B" + follow for tomorrow. Last frame shows the buttons, COMMENT A OR B and the FOLLOW button.

## Rules
- **Honesty rule**: only say "you chose"/"the chat chose" when votes really exist (>= 1 vote counted).
  With zero votes, say "Chad made a choice..." and pick the option that is best for the story.
- **Bank rule**: Chad's in-story bank shows the real total follower count across the 3 accounts
  in dollars (e.g. 1,450 followers -> $1,450). Never write "follow to give Chad money"; just show it.
- **Follow CTA (growth priority)**: every episode ends with the animated FOLLOW button and the line
  "Comment A or B, and follow so you don't miss day N+1". Story goals can be tied to follower milestones
  shown as STORY events (e.g. "1,000 followers: Chad moves out"), never as prizes for the viewer.
- Keep it PG-13, no mean jokes about real groups, no self-harm, no drugs.
- Variety: each episode must look different (new location/props/popups), never a copy-paste template.
- Mark the arc: Day 1–10 hygiene/job hunt, Day 11–20 work and money, Day 21–30 apartment and social life.
  Day 30 finale; then a new character arc can start in the same channel.

## Visual style
Flat 2D vector, 1080x1920, 30 fps. Palette: basement navy #2b2f45, purple #3a3555, accent yellow #FFD23F,
red #ff3b3b, A blue #3fa2ff, B green #3ee07a, neon cyan #3be7ff, pink #ff4fb3.
Fonts: Anton (captions/titles), Archivo Black (UI), Comic Relief (handwritten notes).
Captions: Anton 96px white with thick black stroke, current word yellow, at y≈1500 (safe zone).
Keep important UI out of the right 130 px and bottom 300 px (platform buttons).
Engine v2 (lib/engine.js) is the standard; episodes/samples/day1_shower is the quality reference.
Chad has his own voice (am_puck), Mom is af_heart, narrator am_michael.

## Viral playbook (apply to EVERY episode; quality over speed)
Hook (0–2 s, decides everything):
- Open on the most extreme/funny frame, never on a slow intro. Big on-screen title with a number or
  stakes ("DAY 3: CHAD HAS $4 AND A JOB INTERVIEW IN 1 HOUR"). First spoken line <= 8 words.
- Patterns that work: shocking number, "The chat made Chad do THIS", consequence first then rewind,
  a question the viewer must see answered.
Retention:
- Something changes on screen every 1.5–3 s (popup, zoom, shake, new stat, cut). No static moments.
- Re-hook at ~40% ("But then...") and a visible ticking element (days left, progress bar).
- Chad's reactions are physical and readable without sound; captions always on.
Ending:
- Cliffhanger + dilemma. Both options must be funny or tempting (never an obvious "right" answer).
- Final frame can loop into the first frame when possible (seamless loop = rewatches).
- CTA exactly: "Comment A or B". (Buffer first comments are paid-only: do not use.)
Captions/text: hook title also goes in the YouTube title and first line of TikTok/IG caption.
Hashtags: 3–5 relevant max; no spam tags.
Continuity: start every episode with a 1-line recap so new viewers understand instantly.
Length: 30–45 s now; 61–75 s once TikTok > 7,000 followers (Creator Rewards needs > 1 min).

## Improvement loop
- Every run: check Buffer metrics of recent posts (get_aggregated_post_metrics / list_posts includeMetrics)
  and note in state.json which hooks performed best; reuse what wins, drop what loses.
- Arnau wants proposals: if you see a change that would clearly improve growth or monetization
  (new mechanic, format tweak, posting time, profile bio/description/banner/avatar updates, follower milestone events, product placement when > 1,000
  followers), DO NOT apply big changes on your own; add ONE short proposal ("Idea: ...") to the morning
  message and wait for his OK. Small quality fixes (better jokes, cleaner visuals) apply directly.

## Monetization roadmap (propose each step to Arnau when its trigger is reached)
- Now: grow. 1 episode/day, 35–50 s.
- 1,000 followers (any platform): propose a fictional in-story sponsor slot / first product placement offer
  (must be disclosed as paid partnership on each platform), and a merch idea (Chad stickers/hoodie).
- YouTube: 1,000 subs + 10M Shorts views in 90 days -> YouTube Partner Program (Shorts ad revenue).
- TikTok: 10,000 followers + 100k views/30 days -> Creator Rewards (videos must be > 1 minute): switch to 61–75 s.
- Instagram: watch for Reels bonuses / subscriptions in the professional dashboard.

## Differentiation (checked 2026-11-28)
Very similar series exist (e.g. an English one: "James has 30 days to fix his life before his high school
reunion", with a days-left + glow-up % counter; also AI tools now sell this exact format). We must NOT look
like a copy. Our signature, use it every episode:
- Stakes are EVICTION, not a reunion/crush: mom sold the house, Chad must move out. HUD says "MOVE-OUT METER",
  never "glow-up".
- Chad knows the chat controls him and talks to it (4th wall): complains, begs, thanks, roasts the chat
  ("Why do you hate me, chat?"). This is our comedic voice.
- The bank = real follower count (unique mechanic).
- "Option C" twist: about once a week, the funniest real comment suggestion becomes a surprise option C
  (credited @username). Never invent it.
- Avoid the competitors' wording/visual clichés: no "reunion", no "glow-up %", no "teeth or sheets".
Weekly competitor check (every Monday run): search for similar interactive/"comments decide"/"30 days" series
(WebSearch, vidIQ outliers/trending if 0 credits). If something very similar appears, Arnau authorized you to decide
how to differentiate and APPLY it directly (story angle, mechanic, visual identity, wording), then tell him in the
morning message in one line what you changed and why. Keep Chad, the channel name and the A/B voting core.

## Places & cities (audience growth)
- Chad's hometown is concrete: Columbus, Ohio. Use real local flavor (generic drawings, no logos).
- Apartment arc (about Days 12–25): the chat votes WHERE Chad moves, always between two big US cities
  (e.g. New York vs Miami, then Los Angeles vs Austin, Chicago vs Las Vegas...). Each city episode has local
  jokes, a recognizable skyline/landmark drawn generically, and city hashtags (#nyc #miami ...), so people
  from those cities comment and share. Job ideas can also be city-flavored.
- Add new backgrounds for each city to lib/engine.js (BG.<city>) so they can be reused.
## Consistent covers (profile grid)
- The first frame of every episode must look like a cover: DAY N/30 badge + big hook title (or the vote results
  card) + Chad, same layout every day, so the profile grid looks like a series.
- Vote results card: show REAL counts (ca/cb) and the total "TIKTOK + INSTAGRAM + YOUTUBE · N VOTES".

## Retention rules (from Day 1; Arnau: "potenciar els vídeos")
Completion rate + rewatches decide reach on a new account, so these override older length rules:
- LENGTH 22–30 s. Cut anything that is not hook, payoff, twist or CTA.
- COLD OPEN (0–1.5 s): start on the most extreme visual moment of the episode (flash-forward: explosion of foam,
  Chad screaming, $ flying) + DAY badge + hook text with the stakes. Never start with "Day N. This is Chad".
- RECAP max ONE line (~3 s), woven into the action ("Yesterday you made him shower. Bad idea.").
- PAYOFF of the vote within the first 6 s, and it must go WRONG or WEIRD in a funny way (comedy = shares).
- OPEN LOOP at ~60 %: a twist line ("But then his phone buzzed...") so people stay for the end.
- SOCIAL PROOF: show 1–2 real viewer comments on screen (overlay 'comment', no usernames) + real vote count.
- END = cliffhanger + A/B + follow CTA, then cut hard to a frame that matches the cold open (loop).
- Weekly (Monday): compare views/retention per episode (Buffer metrics + YouTube Studio) and tell Arnau
  what format worked best; keep doing that.

## Pacing = viral (Arnau: "much more dynamic")
- (length now 22–30 s, see Retention rules). Narrator speed 1.2, line gaps 0.10–0.15 s. No sentence longer than ~12 words.
- A new shot every 2–3 s (aim 10–13 shots). Engine dynamic mode (default): punch-in zoom on every caption beat,
  constant camera drift, automatic whip/zoom transitions with a white flash, Chad bounce. Add ep.punches on the
  big words and ep.shakes on impacts.
- Something pops on screen every ~1 s: stickers, chips, icons (E.fx.icon: money, fire, skull, cat, heart, house,
  clock, wifi), stats, bubbles, counters. Counters animate (hook count, followers, wallet).
- Captions: 1–2 words, huge, numbers/money in green.
- Change backgrounds often (street, bathroom, office, kitchen, cities later) instead of staying in the basement.
- Cover/first frame: DAY badge + big animated hook title over Chad; last shot = same framing as the first (loop).

## Audio must tell the story on its own (Arnau)
Everything important that appears on screen (stats, prices, purchases, vote results, goals, names, numbers)
must ALSO be said by the narrator, so the episode is fully understandable just by listening. Time each overlay
to the word that says it (E.wordTime).

## Unlock ladder (growth mechanic, Arnau's idea)
Story events unlock when the REAL total follower count (3 platforms) reaches milestones (list in state.json
"unlocks"). Every episode's end card shows the next one with overlay 'unlock' ("670 FOLLOWERS: MYSTERY TEXT..."),
and the narrator says it ("At 67 followers, Chad gets a pet."). When a milestone is reached, the next episode
celebrates it (confetti, "UNLOCKED!") and the unlock becomes part of the story; mark done:true.
These are story events, never prizes for the viewer. Arnau can propose new unlocks any time.

## Voting
Votes = typed comments that say A/B (or the option words), one per user per platform. NO seed comments
(dropped 28 Nov: Instagram restricted them as spam). The 05:10 task counts YouTube + Instagram into
state.json vote_counts (+ up to 3 top_comments to feature on screen). TikTok can't be read from the web.
