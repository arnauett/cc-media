/* Chat Chooses — game layer (concept v4: Chad is an NPC controlled by the comments).
 * Load AFTER engine.js. Adds: BG.void, game HUD, aura pops, quest popup, RPG dialog box,
 * chaos wheel, glitch title, raccoon + boss characters, NPC marker.
 */
(function () {
  const E = window.ENGINE, { cl, lerp, easeOut, easeInOut, back, esc, rnd } = E, OV = E.OV;
  const PX = "'Press Start 2P'", LG = "Luckiest Guy";
  const T = (x, y, s, size, fill, fam = 'Anton', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${fam}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
  const pop = (t, a, b) => { if (t < a || t > b + 0.2) return 0; let s = back((t - a) / 0.28); if (t > b) s *= 1 - cl((t - b) / 0.2); return s; };
  const op = (t, a, b) => { if (t < a || t > b + 0.2) return 0; let o = cl((t - a) / 0.1); if (t > b) o *= 1 - cl((t - b) / 0.2); return o; };
  const wrap = (svg, t, o, cx, cy) => { const s = pop(t, o.from, o.to), p = op(t, o.from, o.to); if (p <= 0) return ''; return `<g opacity="${p}" transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">${svg}</g>`; };
  const fmt = n => (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('en-US');

  /* ---------- background: the game void (neon grid) ---------- */
  E.BG = E.BG || {};
  const voidBG = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="#0a0620"/><radialGradient id="gVoid" cx="0.5" cy="0.42" r="0.6"><stop offset="0" stop-color="#5b2bd6" stop-opacity="0.75"/><stop offset="1" stop-color="#0a0620" stop-opacity="0"/></radialGradient><rect x="-400" y="-400" width="1880" height="2720" fill="url(#gVoid)"/>`;
    g += `<g stroke="#ff3df2" stroke-width="4" opacity="0.55">`;
    for (let i = -12; i <= 12; i++) g += `<line x1="540" y1="1150" x2="${540 + i * 260}" y2="2300"/>`;
    for (let k = 0; k < 9; k++) { const y = 1150 + Math.pow(k / 8, 2) * 1150; g += `<line x1="-400" y1="${y}" x2="1480" y2="${y}"/>`; }
    g += `</g><rect x="-400" y="1146" width="1880" height="6" fill="#3be7ff"/>`;
    for (let i = 0; i < 40; i++) g += `<rect x="${rnd(i) * 1480 - 200}" y="${rnd(i + 50) * 1100 - 300}" width="${6 + rnd(i + 9) * 8}" height="${6 + rnd(i + 9) * 8}" fill="#fff" opacity="${0.25 + rnd(i + 3) * 0.6}"/>`;
    return g;
  };
  // register into engine's BG table (engine looks up BG[shot.bg]); engine exposes no BG handle, so patch render lookup:
  E.extraBG = Object.assign(E.extraBG || {}, { void: voidBG });

  /* ---------- characters ---------- */
  // Raccoon: local coords, feet at (0,0), ~420 tall at s=1.
  E.raccoon = (x, y, s, t, o = {}) => {
    if (o.loaf) return E.raccoonLoaf(x, y, s, t, o);
    const bob = Math.sin(t * 5) * 8, expr = o.expr || 'evil';
    const eye = expr === 'evil' ? `<path d="M-62 -318 l40 12 M62 -318 l-40 12" stroke="#111" stroke-width="10" stroke-linecap="round"/><circle cx="-42" cy="-292" r="13" fill="#ffe14a"/><circle cx="42" cy="-292" r="13" fill="#ffe14a"/><circle cx="-42" cy="-292" r="6" fill="#111"/><circle cx="42" cy="-292" r="6" fill="#111"/>`
      : `<circle cx="-42" cy="-292" r="16" fill="#fff"/><circle cx="42" cy="-292" r="16" fill="#fff"/><circle cx="-40" cy="-290" r="8" fill="#111"/><circle cx="44" cy="-290" r="8" fill="#111"/>`;
    const mouth = expr === 'evil' ? `<path d="M-30 -228 q30 22 60 0" stroke="#111" stroke-width="8" fill="#fff"/><path d="M-18 -226 v10 M18 -226 v10" stroke="#111" stroke-width="5"/>` : `<ellipse cx="0" cy="-226" rx="18" ry="12" fill="#5a1d17"/>`;
    const tail = [0, 1, 2, 3, 4].map(i => `<ellipse cx="${150 + i * 6}" cy="${-60 - i * 48}" rx="46" ry="30" fill="${i % 2 ? '#2b2b33' : '#8d8d98'}" transform="rotate(${-30 + Math.sin(t * 6) * 10} 150 -40)"/>`).join('');
    const phone = o.phone ? `<g transform="translate(-100 -150) rotate(${-20 + Math.sin(t * 8) * 8})"><rect x="-36" y="-66" width="72" height="132" rx="12" fill="#111"/><rect x="-28" y="-56" width="56" height="104" rx="6" fill="#3be7ff"/></g>` : '';
    const dance = o.dance ? Math.sin(t * 9) * 12 : 0, hop = o.dance ? -Math.abs(Math.sin(t * 9)) * 30 : 0;
    const shy = o.shy ? `<ellipse cx="-48" cy="-292" rx="44" ry="36" fill="#2b2b33"/><ellipse cx="48" cy="-292" rx="44" ry="36" fill="#2b2b33"/><ellipse cx="-95" cy="-240" rx="26" ry="14" fill="#ff7aa8" opacity="0.8"/><ellipse cx="95" cy="-240" rx="26" ry="14" fill="#ff7aa8" opacity="0.8"/>` : '';
    return `<g transform="translate(${x} ${y + hop}) rotate(${dance}) scale(${(o.flip ? -1 : 1) * s} ${s})"><ellipse cx="0" cy="0" rx="150" ry="24" fill="#000" opacity="0.35" filter="url(#softsh)"/><g transform="translate(0 ${bob})">${tail}
      <ellipse cx="0" cy="-110" rx="120" ry="130" fill="#8d8d98"/><ellipse cx="0" cy="-90" rx="70" ry="90" fill="#c9c9d1"/>
      <rect x="-90" y="-30" width="50" height="40" rx="20" fill="#2b2b33"/><rect x="40" y="-30" width="50" height="40" rx="20" fill="#2b2b33"/>
      <polygon points="-110,-330 -90,-420 -40,-350" fill="#8d8d98"/><polygon points="110,-330 90,-420 40,-350" fill="#8d8d98"/><polygon points="-100,-345 -90,-395 -60,-355" fill="#2b2b33"/><polygon points="100,-345 90,-395 60,-355" fill="#2b2b33"/>
      <ellipse cx="0" cy="-280" rx="130" ry="100" fill="#8d8d98"/><path d="M-130 -300 q65 -40 130 0 q65 -40 130 0 q-10 50 -60 50 q-40 0 -70 -20 q-30 20 -70 20 q-50 0 -60 -50z" fill="#2b2b33"/>
      ${eye}<ellipse cx="0" cy="-250" rx="40" ry="28" fill="#e6e6ec"/><ellipse cx="0" cy="-262" rx="16" ry="11" fill="#111"/>${mouth}
      <path d="M-90 -140 q-60 20 -40 ${o.phone ? -10 : 60}" stroke="#2b2b33" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M90 -140 q60 20 40 60" stroke="#2b2b33" stroke-width="34" stroke-linecap="round" fill="none"/>${phone}
      ${shy}${o.hold || ''}${o.hat ? `<g transform="translate(0 -372) rotate(-12)"><rect x="-46" y="-8" width="92" height="16" rx="6" fill="#111"/><rect x="-28" y="-70" width="56" height="66" rx="6" fill="#111"/><rect x="-28" y="-26" width="56" height="12" fill="#c8202c"/></g>` : ''}${o.crown ? `<polygon points="-60,-370 -40,-420 -15,-385 0,-430 15,-385 40,-420 60,-370" fill="#ffd23f" stroke="#b8860b" stroke-width="5"/>` : ''}</g></g>`;
  };
  // Raccoon in "loaf" pose (food coma: paws tucked, eyes closed, Zzz). Feet line at (0,0), ~300 tall at s=1.
  E.raccoonLoaf = (x, y, s, t, o = {}) => {
    const br = 1 + Math.sin(t * 2.4) * 0.03; // slow breathing
    const z = [0, 1, 2].map(i => { const k = ((t * 0.5 + i / 3) % 1); return T(150 + k * 120, -330 - k * 220, 'Z', 40 + k * 40, '#fff', LG, 'middle', `opacity="${1 - k}" stroke="#000" stroke-width="8" paint-order="stroke"`); }).join('');
    return `<g transform="translate(${x} ${y}) scale(${(o.flip ? -1 : 1) * s} ${s})"><ellipse cx="0" cy="0" rx="230" ry="26" fill="#000" opacity="0.35" filter="url(#softsh)"/>
      <g transform="scale(${br} ${1 / br})"><path d="M220 -40 q90 -10 70 -90 q-20 -60 -80 -40" stroke="#2b2b33" stroke-width="56" fill="none" stroke-linecap="round"/><path d="M230 -60 q50 -10 45 -60" stroke="#8d8d98" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M-220 0 q-20 -230 220 -240 q240 10 220 240z" fill="#8d8d98"/><path d="M-160 0 q0 -120 160 -130 q160 10 160 130z" fill="#c9c9d1" opacity="0.5"/>
      <ellipse cx="-110" cy="-6" rx="56" ry="22" fill="#2b2b33"/><ellipse cx="0" cy="-4" rx="56" ry="22" fill="#2b2b33"/></g>
      <g transform="translate(-170 -150)"><polygon points="-90,-60 -70,-140 -20,-80" fill="#8d8d98"/><polygon points="90,-60 70,-140 20,-80" fill="#8d8d98"/><ellipse cx="0" cy="0" rx="120" ry="92" fill="#8d8d98"/>
      <path d="M-120 -20 q60 -38 120 0 q60 -38 120 0 q-10 46 -56 46 q-36 0 -64 -18 q-28 18 -64 18 q-46 0 -56 -46z" fill="#2b2b33"/>
      <path d="M-62 -6 q22 16 44 0 M18 -6 q22 16 44 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="34" rx="36" ry="24" fill="#e6e6ec"/><ellipse cx="0" cy="24" rx="14" ry="10" fill="#111"/><path d="M-14 50 q14 10 28 0" stroke="#111" stroke-width="6" fill="none"/>
      <ellipse cx="-80" cy="40" rx="22" ry="12" fill="#ff7aa8" opacity="0.7"/><ellipse cx="80" cy="40" rx="22" ry="12" fill="#ff7aa8" opacity="0.7"/></g>
      ${o.zzz === false ? '' : z}</g>`;
  };
  // Interviewer / boss behind a desk. Local coords: desk top at y=0.
  E.boss = (x, y, s, t, o = {}) => {
    const talk = o.mouth || 0, e = o.expr || 'bored';
    const brow = e === 'angry' ? 'M-80 -395 l55 18 M80 -395 l-55 18' : e === 'shock' ? 'M-80 -410 q30 -14 55 0 M25 -410 q30 -14 55 0' : 'M-80 -398 h55 M25 -398 h55';
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-210 0 q0 -230 210 -250 q210 20 210 250z" fill="#2b2f45"/><path d="M-40 -250 l40 90 l40 -90z" fill="#fff"/><path d="M-12 -230 h24 l-6 20 l14 120 l-20 24 l-20 -24 l14 -120z" fill="#c8202c"/>
      <rect x="-30" y="-300" width="60" height="60" fill="#c98a66"/><ellipse cx="0" cy="-380" rx="125" ry="135" fill="#e0a57f"/>
      <path d="M-128 -400 q0 -130 128 -130 q128 0 128 130 q-30 -70 -128 -76 q-98 6 -128 76z" fill="#9aa1ad"/>
      <circle cx="-52" cy="-372" r="34" fill="#fff" stroke="#111" stroke-width="7"/><circle cx="52" cy="-372" r="34" fill="#fff" stroke="#111" stroke-width="7"/><path d="M-18 -372 h36" stroke="#111" stroke-width="7"/>
      <circle cx="-52" cy="-368" r="10" fill="#111"/><circle cx="52" cy="-368" r="10" fill="#111"/><path d="${brow}" stroke="#555" stroke-width="10" stroke-linecap="round"/>
      ${talk > 0.08 ? `<ellipse cx="0" cy="-300" rx="30" ry="${6 + talk * 26}" fill="#5a1d17"/>` : e === 'shock' ? `<ellipse cx="0" cy="-298" rx="20" ry="26" fill="#5a1d17"/>` : `<path d="M-30 -300 h60" stroke="#7a3b2e" stroke-width="9" stroke-linecap="round"/>`}
      <rect x="-420" y="0" width="840" height="60" fill="#7a4e30"/><rect x="-400" y="60" width="800" height="420" fill="#5e3c26"/>
      <rect x="-300" y="-40" width="170" height="40" fill="#fff" transform="rotate(-4 -215 -20)"/><rect x="160" y="-110" width="40" height="110" rx="6" fill="#3a7bd5"/><text x="180" y="-48" text-anchor="middle" font-family="Anton" font-size="22" fill="#fff" transform="rotate(-90 180 -55)">HR</text></g>`;
  };
  E.npcMark = (x, y, t, ch = '!', col = '#ffe14a') => { const b = Math.sin(t * 6) * 12; return `<g transform="translate(${x} ${y + b})" filter="url(#sh)"><polygon points="0,-90 60,0 0,90 -60,0" fill="${col}" stroke="#111" stroke-width="8"/>${T(0, 26, ch, 74, '#111', PX)}</g>`; };
  E.nameTag = (x, y, name, sub = 'NPC', sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#sh)"><rect x="-150" y="-40" width="300" height="80" rx="8" fill="#111" stroke="#fff" stroke-width="5"/>${T(-70, 14, name, 28, '#fff', PX, 'middle')}<rect x="20" y="-24" width="112" height="48" rx="6" fill="#9aa1ad"/>${T(76, 12, sub, 22, '#111', PX)}</g>`;
  E.fx.pixels = (x, y, t, t0, n = 26, cols = ['#ff3df2', '#3be7ff', '#ffe14a', '#fff']) => { const k = cl((t - t0) / 0.7); if (k <= 0 || k >= 1) return ''; return [...Array(n)].map((_, i) => { const a = rnd(i) * Math.PI * 2, r = 60 + 420 * easeOut(k) * (0.4 + rnd(i + 4)); const sz = 26 * (1 - k) + 6; return `<rect x="${x + Math.cos(a) * r}" y="${y + Math.sin(a) * r + k * k * 200}" width="${sz}" height="${sz}" fill="${cols[i % cols.length]}"/>`; }).join(''); };

  /* ---------- overlays ---------- */
  // Game HUD. props: level, hp (0..3), aura (number) or auraFrom/auraTo/auraAt, goal (1e6), name, y
  OV.gameHud = (o, t) => {
    const y = o.y || 160;
    let a = o.aura || 0, changing = false;
    if (o.auraTo != null) { a = lerp(o.auraFrom || 0, o.auraTo, easeOut(cl((t - (o.auraAt || o.from)) / 0.8))); changing = t > (o.auraAt || 0) && t < (o.auraAt || 0) + 0.8; }
    if (o.auraSteps) { let prev = o.aura || 0; o.auraSteps.forEach(st => { if (t >= st.t) { a = lerp(prev, st.to, easeOut(cl((t - st.t) / 0.8))); if (t < st.t + 0.8) changing = true; } prev = st.to; }); }
    // hp can change over time: hpSteps [{t, hp}]
    let hpNow = o.hp == null ? 3 : o.hp, hpLostAt = -9;
    (o.hpSteps || []).forEach(st => { if (t >= st.t) { if (st.hp < hpNow) hpLostAt = st.t; hpNow = st.hp; } });
    const goal = o.goal || 1000000, pct = cl(a / goal);
    const hearts = [0, 1, 2].map(i => { const full = i < hpNow, lost = i === hpNow && t - hpLostAt < 0.9, hs = lost ? 0.62 * (1 + 0.6 * Math.sin((t - hpLostAt) * 18) * (1 - (t - hpLostAt) / 0.9)) : 0.62; return `<path transform="translate(${555 + i * 62} ${y + 52}) scale(${hs})" d="M0 40 l-48 -48 a28 28 0 0 1 48 -34 a28 28 0 0 1 48 34z" fill="${full ? '#ff2d55' : (lost ? '#fff' : '#333')}" stroke="#000" stroke-width="8"/>`; }).join('');
    const shake = changing ? Math.sin(t * 80) * 6 : 0;
    const col = a < 0 ? '#ff3b3b' : '#3ee07a';
    const svg = `<g filter="url(#sh)"><rect x="40" y="${y}" width="1000" height="200" rx="18" fill="#0d0a1f" fill-opacity="0.92" stroke="#fff" stroke-width="6"/>
      <rect x="64" y="${y + 22}" width="150" height="80" rx="8" fill="#ffe14a" stroke="#000" stroke-width="5"/>${T(139, y + 78, 'LV.' + (o.level || 1), 30, '#111', PX)}
      ${T(236, y + 60, o.name || 'CHAD', 34, '#fff', PX, 'start')}${T(236, y + 98, o.role || 'NPC', 22, '#9aa1ad', PX, 'start')}${hearts}
      <g transform="translate(${shake} 0)">${T(1010, y + 56, 'AURA', 26, '#ff3df2', PX, 'end')}${T(1010, y + 106, fmt(a), 42, changing ? '#fff' : col, PX, 'end')}</g>
      <rect x="64" y="${y + 128}" width="952" height="44" rx="8" fill="#222" stroke="#000" stroke-width="4"/><rect x="64" y="${y + 128}" width="${Math.max(16, 952 * pct)}" height="44" rx="8" fill="#ff3df2"/>
      ${T(540, y + 160, (o.goalLabel || 'GOAL: 1,000,000 AURA'), 22, '#fff', PX)}</g>`;
    return wrap(svg, t, o, 540, y + 100);
  };
  // Floating aura change. props: amount, x, y, label
  OV.auraPop = (o, t) => {
    if (t < o.from || t > o.to + 0.3) return '';
    const d = t - o.from, s = back(d / 0.3) * (1 + 0.05 * Math.sin(t * 20)), up = d * 40, f = t > o.to ? 1 - (t - o.to) / 0.3 : 1;
    const neg = o.amount < 0, col = neg ? '#ff3b3b' : '#3ee07a', txt = (neg ? '' : '+') + fmt(o.amount) + ' AURA';
    const x = o.x || 540, y = (o.y || 760) - up, sh = d < 0.4 ? Math.sin(t * 90) * 10 * (1 - d / 0.4) : 0;
    return `<g opacity="${f}" transform="translate(${x + sh} ${y}) rotate(${o.rot || -5}) scale(${s})" filter="url(#sh)">${T(0, 0, txt, o.size || 130, col, LG, 'middle', 'stroke="#000" stroke-width="18" paint-order="stroke"')}${o.label ? T(0, 70, o.label, 40, '#fff', PX, 'middle', 'stroke="#000" stroke-width="8" paint-order="stroke"') : ''}</g>`;
  };
  // Quest popup. props: title ('NEW QUEST'), text, y, color
  OV.quest = (o, t) => {
    const y = o.y || 420, lines = E.wrapText(o.text, 22), h = 120 + lines.length * 58, k = easeOut(cl((t - o.from) / 0.3));
    if (t < o.from || t > o.to + 0.25) return '';
    const out = t > o.to ? easeOut((t - o.to) / 0.25) : 0;
    let s = `<g transform="translate(${(1 - k) * -1100 + out * 1100} 0)" filter="url(#sh)"><rect x="90" y="${y}" width="900" height="${h}" rx="14" fill="#0d0a1f" stroke="${o.color || '#ffe14a'}" stroke-width="8"/>
      <rect x="90" y="${y}" width="900" height="70" rx="14" fill="${o.color || '#ffe14a'}"/>${T(540, y + 50, o.title || '! NEW QUEST !', 30, '#111', PX)}`;
    lines.forEach((l, i) => s += T(540, y + 130 + i * 58, l, 48, '#fff', 'Anton'));
    return s + '</g>';
  };
  // RPG dialog box with typewriter. props: name, text, y, cps (chars/sec)
  OV.dialog = (o, t) => {
    if (t < o.from || t > o.to + 0.2) return '';
    const y = o.y || 1180, n = Math.floor((t - o.from) * (o.cps || 40)), full = o.text, shown = full.slice(0, n);
    const lines = E.wrapText(shown, 26), h = 230;
    let s = `<g opacity="${t > o.to ? 1 - (t - o.to) / 0.2 : 1}" filter="url(#sh)"><rect x="60" y="${y}" width="960" height="${h}" rx="10" fill="#0d0a1f" fill-opacity="0.95" stroke="#fff" stroke-width="8"/><rect x="74" y="${y + 14}" width="932" height="${h - 28}" rx="6" fill="none" stroke="#5b2bd6" stroke-width="4"/>
      <rect x="90" y="${y - 40}" width="${Math.max(220, o.name.length * 30 + 60)}" height="64" rx="8" fill="#ffe14a" stroke="#000" stroke-width="5"/>${T(120, y + 4, o.name, 26, '#111', PX, 'start')}`;
    lines.slice(0, 3).forEach((l, i) => s += T(110, y + 90 + i * 54, l, 44, '#fff', 'Archivo Black', 'start'));
    if (n >= full.length && Math.floor(t * 3) % 2) s += `<polygon points="960,${y + 190} 990,${y + 190} 975,${y + 210}" fill="#ffe14a"/>`;
    return s + '</g>';
  };
  // Chaos wheel. props: items [labels], land (index), spinAt, spinDur, cx, cy, r, title
  OV.wheel = (o, t) => {
    if (t < o.from || t > o.to + 0.25) return '';
    const n = o.items.length, cx = o.cx || 540, cy = o.cy || 930, r = o.r || 390, seg = 360 / n;
    const sd = o.spinDur || 2.2, k = easeOut(cl((t - (o.spinAt || o.from)) / sd));
    const target = 360 * 5 + (360 - (o.land * seg + seg / 2)); // pointer at top (-90deg)
    const ang = k * target;
    const sc = pop(t, o.from, o.to), cols = ['#ff3df2', '#3be7ff', '#ffe14a', '#3ee07a', '#ff7a1a', '#7d5cff', '#ff2d55', '#2bd6c3'];
    let s = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i * seg - 90) * Math.PI / 180, a1 = ((i + 1) * seg - 90) * Math.PI / 180;
      s += `<path d="M0 0 L${Math.cos(a0) * r} ${Math.sin(a0) * r} A${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}Z" fill="${cols[i % cols.length]}" stroke="#111" stroke-width="8"/>`;
      const am = i * seg + seg / 2 - 90;
      s += `<g transform="rotate(${am}) translate(${r * 0.6} 0) rotate(90)">${T(0, 14, o.items[i], o.fs || 42, '#111', 'Anton')}</g>`;
    }
    const landed = k >= 1, lk = cl((t - (o.spinAt || o.from) - sd) / 0.3);
    let svg = `<g filter="url(#sh)">${T(cx, cy - r - 90, o.title || 'CHAOS WHEEL', 64, '#ffe14a', LG, 'middle', 'stroke="#000" stroke-width="14" paint-order="stroke"')}
      <circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="#111" stroke="#fff" stroke-width="10"/>
      ${[...Array(24)].map((_, i) => { const a = i * 15 * Math.PI / 180; return `<circle cx="${cx + Math.cos(a) * (r + 13)}" cy="${cy + Math.sin(a) * (r + 13)}" r="7" fill="${(Math.floor(t * 8) + i) % 2 ? '#ffe14a' : '#fff'}"/>`; }).join('')}
      <g transform="translate(${cx} ${cy}) rotate(${ang})">${s}</g><circle cx="${cx}" cy="${cy}" r="60" fill="#111" stroke="#fff" stroke-width="8"/>${T(cx, cy + 18, '?', 56, '#ffe14a', PX)}
      <polygon points="${cx - 44},${cy - r - 50} ${cx + 44},${cy - r - 50} ${cx},${cy - r + 34}" fill="#fff" stroke="#111" stroke-width="8"/></g>`;
    if (landed) svg += `<g transform="translate(${cx} ${cy + r + 120}) scale(${back(lk)})" filter="url(#sh)"><rect x="-470" y="-75" width="940" height="150" rx="20" fill="#ff2d55" stroke="#fff" stroke-width="8"/>${T(0, 32, o.result || o.items[o.land], 84, '#fff', LG)}</g>`;
    return `<g transform="translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})">${svg}</g>`;
  };
  // Big glitchy title. props: lines [..], y, size, colors, glitch (bool)
  OV.bigTitle = (o, t) => {
    if (t < o.from || t > o.to + 0.2) return '';
    const y = o.y || 420, size = o.size || 140, f = Math.round(t * 30);
    let s = '';
    o.lines.forEach((l, i) => {
      const t0 = o.from + i * (o.stagger == null ? 0.18 : o.stagger), sc = pop(t, t0, o.to), yy = y + i * size * 1.02;
      if (sc <= 0) return;
      const fs = Math.min(size, Math.floor(980 / (String(l).length * 0.52)));
      const col = (o.colors || ['#fff', '#ffe14a'])[i % (o.colors || ['#fff', '#ffe14a']).length];
      const gj = o.glitch && (f % 9 < 2) ? (rnd(f + i) - 0.5) * 30 : 0;
      const ghost = o.glitch ? T(540 - 8 + gj, yy, l, fs, '#00f0ff', LG, 'middle', 'opacity="0.8"') + T(540 + 8 - gj, yy, l, fs, '#ff00d4', LG, 'middle', 'opacity="0.8"') : '';
      s += `<g transform="translate(540 ${yy}) scale(${sc}) rotate(${o.rot == null ? -3 : o.rot}) translate(-540 ${-yy})">${T(540, yy, l, fs, '#000', LG, 'middle', `stroke="#000" stroke-width="26" stroke-linejoin="round"`)}${ghost}${T(540 + gj * 0.3, yy, l, fs, col, LG)}</g>`;
    });
    return `<g filter="url(#sh)">${s}</g>`;
  };
  // Vote result, compact game style. props: a, b, ca, cb, winner, y
  OV.voteBar = (o, t) => {
    const y = o.y || 1120, has = o.ca != null && o.cb != null && (o.ca + o.cb) > 0, tot = has ? o.ca + o.cb : 0;
    const pa = has ? o.ca / tot : (o.winner === 'A' ? 1 : 0), k = easeOut(cl((t - o.from - 0.15) / 0.7));
    const win = o.winner;
    let svg = `<g filter="url(#sh)"><rect x="70" y="${y}" width="940" height="250" rx="16" fill="#0d0a1f" stroke="#fff" stroke-width="6"/>${T(540, y + 62, has ? `THE CHAT VOTED · ${tot.toLocaleString('en-US')} VOTES` : 'THE CHAT VOTED', 24, '#ffe14a', PX)}
      <rect x="110" y="${y + 92}" width="860" height="120" rx="12" fill="#2a2a3a"/>
      <rect x="110" y="${y + 92}" width="${860 * pa * k}" height="120" rx="12" fill="url(#gA)"/><rect x="${110 + 860 * pa * k}" y="${y + 92}" width="${860 * (1 - pa) * k}" height="120" rx="12" fill="url(#gB)"/>
      ${T(140, y + 168, `A ${has ? Math.round(pa * 100 * k) + '%' : ''}`, 50, '#fff', 'Anton', 'start')}${T(940, y + 168, `${has ? Math.round((1 - pa) * 100 * k) + '% ' : ''}B`, 50, '#fff', 'Anton', 'end')}</g>`;
    if (win && t > o.from + 0.9) { const wk = back((t - o.from - 0.9) / 0.3); svg += `<g transform="translate(540 ${y + 310}) scale(${wk})" filter="url(#sh)"><rect x="-400" y="-50" width="800" height="100" rx="14" fill="${win === 'A' ? '#1c6fe0' : '#17a84d'}" stroke="#fff" stroke-width="6"/>${T(0, 22, `${win}: ${o[win.toLowerCase()].toUpperCase()}`, fitS(`${win}: ${o[win.toLowerCase()]}`), '#fff', 'Anton')}</g>`; }
    return wrap(svg, t, o, 540, y + 125);
  };

  // RPG battle menu. props: items ['FIGHT','ITEMS','RUN','???'], sel (index), selAt (time cursor jumps), title, y, note
  OV.battleMenu = (o, t) => {
    const y = o.y || 1180, items = o.items || ['FIGHT', 'ITEMS', 'RUN', 'TALK'], sel = (o.selAt == null || t >= o.selAt) ? (o.sel || 0) : -1;
    let s = `<g filter="url(#sh)"><rect x="60" y="${y}" width="960" height="300" rx="10" fill="#0d0a1f" fill-opacity="0.95" stroke="#fff" stroke-width="8"/><rect x="74" y="${y + 14}" width="932" height="272" rx="6" fill="none" stroke="#5b2bd6" stroke-width="4"/>`;
    if (o.title) s += `<rect x="90" y="${y - 40}" width="${Math.max(220, o.title.length * 30 + 60)}" height="64" rx="8" fill="#ffe14a" stroke="#000" stroke-width="5"/>${T(120, y + 4, o.title, 26, '#111', PX, 'start')}`;
    items.forEach((it, i) => { const cx = 150 + (i % 2) * 460, cy = y + 120 + Math.floor(i / 2) * 110, on = i === sel;
      s += `${on ? `<rect x="${cx - 40}" y="${cy - 62}" width="420" height="88" rx="8" fill="#ff3df2" opacity="${0.55 + 0.45 * (Math.floor(t * 6) % 2)}"/>` : ''}${T(cx + 20, cy, it, 40, on ? '#fff' : '#9aa1ad', PX, 'start')}${on ? `<polygon points="${cx - 22},${cy - 34} ${cx + 4},${cy - 18} ${cx - 22},${cy - 2}" fill="#ffe14a"/>` : ''}`; });
    if (o.note) s += T(540, y + 345, o.note, 30, '#ffe14a', PX, 'middle', 'stroke="#000" stroke-width="8" paint-order="stroke"');
    return wrap(s + '</g>', t, o, 540, y + 150);
  };
  const fitS = s => Math.min(58, Math.floor(740 / (String(s).length * 0.5)));
  // Pixel banner (LEVEL UP / GAME OVER / ERROR). props: text, color, y
  OV.banner = (o, t) => {
    const y = o.y || 700, sc = pop(t, o.from, o.to), w = 980;
    if (sc <= 0) return '';
    return `<g transform="translate(540 ${y}) scale(${sc}) rotate(${o.rot || 0})" filter="url(#sh)"><rect x="${-w / 2}" y="-90" width="${w}" height="180" fill="${o.bg || '#111'}" stroke="${o.color || '#ffe14a'}" stroke-width="10"/>${T(0, 26, o.text, o.size || 58, o.color || '#ffe14a', PX)}</g>`;
  };
})();
