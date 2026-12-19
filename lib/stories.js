/* Chat Chooses — stories kit (concept v5: two interactive series).
 * Load AFTER engine.js (and game.js if used). Adds night/day bedroom + night street backgrounds, POV window,
 * big phone UIs (emergency alert, group chat), silhouettes (neighbor, dog), avatars, globe hook visual.
 */
(function () {
  const E = window.ENGINE, { cl, lerp, easeOut, back, esc, rnd } = E;
  const T = (x, y, s, size, fill, fam = 'Archivo Black', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${fam}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
  E.extraBG = E.extraBG || {};

  /* ---------- backgrounds ---------- */
  const bedroom = (night) => {
    const wall = night ? '#1b2340' : '#e9d7c0', floor = night ? '#141a30' : '#b98b62', sky = night ? '#0a0f24' : '#9fd3ff';
    return `<rect x="-400" y="-400" width="1880" height="1700" fill="${wall}"/><rect x="-400" y="1300" width="1880" height="1100" fill="${floor}"/>
      <rect x="600" y="330" width="380" height="460" fill="${sky}" stroke="${night ? '#3a456e' : '#fff'}" stroke-width="22"/><line x1="790" y1="330" x2="790" y2="790" stroke="${night ? '#3a456e' : '#fff'}" stroke-width="14"/>
      ${night ? '<circle cx="900" cy="420" r="38" fill="#e8ecff" opacity="0.85"/>' : '<circle cx="680" cy="400" r="40" fill="#fff6b0"/>'}
      <rect x="560" y="300" width="460" height="30" fill="${night ? '#2c3558' : '#8a5a3c'}"/>
      <rect x="-200" y="1060" width="640" height="300" rx="30" fill="${night ? '#2a3a6e' : '#5b8bd6'}"/><rect x="-200" y="1000" width="640" height="90" rx="30" fill="${night ? '#dfe4f5' : '#fff'}" opacity="${night ? 0.6 : 1}"/><rect x="-230" y="880" width="60" height="480" rx="14" fill="${night ? '#3b2c22' : '#7a5230'}"/>
      <rect x="120" y="300" width="200" height="260" fill="${night ? '#2b2440' : '#ff7aa8'}" opacity="0.8"/><rect x="140" y="320" width="160" height="220" fill="${night ? '#3a2f55' : '#ffd1e0'}"/>
      ${night ? '<rect x="-400" y="-400" width="1880" height="2720" fill="#000" opacity="0.25"/>' : ''}`;
  };
  E.extraBG.bedroomNight = () => bedroom(true);
  E.extraBG.bedroomDay = () => bedroom(false);
  E.extraBG.streetNight = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1500" fill="#070b1c"/><circle cx="820" cy="180" r="70" fill="#e8ecff" opacity="0.9"/>`;
    for (let i = 0; i < 50; i++) g += `<circle cx="${rnd(i) * 1480 - 200}" cy="${rnd(i + 7) * 700 - 300}" r="${1.5 + rnd(i + 3) * 2.5}" fill="#fff" opacity="${0.3 + rnd(i + 5) * 0.6}"/>`;
    [[-300, 520], [60, 460], [440, 540], [820, 480], [1180, 520]].forEach(([x, w], i) => {
      const y = 620 + (i % 2) * 30;
      g += `<polygon points="${x},${y} ${x + w / 2 - 10},${y - 180} ${x + w - 20},${y}" fill="#141a33"/><rect x="${x}" y="${y}" width="${w - 20}" height="520" fill="#1a2140"/>`;
      g += `<rect x="${x + 60}" y="${y + 90}" width="110" height="120" fill="${i === 2 ? '#0d1226' : '#262e52'}"/><rect x="${x + w - 190}" y="${y + 90}" width="110" height="120" fill="#262e52"/><rect x="${x + w / 2 - 60}" y="${y + 300}" width="100" height="220" fill="#10152b"/>`;
    });
    g += `<rect x="-400" y="1130" width="1880" height="80" fill="#2a2f45"/><rect x="-400" y="1210" width="1880" height="900" fill="#151827"/>`;
    for (let i = 0; i < 9; i++) g += `<rect x="${-380 + i * 230}" y="1440" width="120" height="16" fill="#c9b458" opacity="0.5"/>`;
    return g;
  };

  /* ---------- props / characters ---------- */
  // streetlights: positions xs, offAt: array of times (one per light, null = always on)
  E.streetlights = (t, xs = [-120, 300, 720, 1140], offAt = []) => xs.map((x, i) => {
    const off = offAt[i] != null && t >= offAt[i], flick = offAt[i] != null && t >= offAt[i] - 0.25 && t < offAt[i] && Math.floor(t * 30) % 2;
    const on = !off && !flick;
    return `<g><rect x="${x - 10}" y="760" width="20" height="440" fill="#3a3f55"/><path d="M${x} 770 q0 -40 60 -40 h40" stroke="#3a3f55" stroke-width="16" fill="none"/><rect x="${x + 80}" y="722" width="70" height="24" rx="8" fill="${on ? '#ffe7a0' : '#2a2f45'}"/>
      ${on ? `<polygon points="${x + 85},746 ${x + 145},746 ${x + 260},1210 ${x - 30},1210" fill="#ffe7a0" opacity="0.18"/><ellipse cx="${x + 115}" cy="1230" rx="170" ry="30" fill="#ffe7a0" opacity="0.18"/>` : ''}</g>`;
  }).join('');
  // creepy neighbor silhouette in a lit doorway. turn 0..1 (0 = facing up/away, 1 = facing viewer), smile 0..1
  E.neighbor = (x, y, s, t, o = {}) => {
    const turn = o.turn || 0, sm = o.smile || 0, look = o.lookUp ? -30 : 0;
    const eyes = turn > 0.5 ? `<ellipse cx="-24" cy="-378" rx="7" ry="5" fill="#e8f0ff"/><ellipse cx="24" cy="-376" rx="7" ry="4" fill="#e8f0ff"/><circle cx="-24" cy="-378" r="2.5" fill="#ff2d55"/><circle cx="24" cy="-376" r="2.5" fill="#ff2d55"/>` : '';
    const w = 58 * sm, smile = turn > 0.5 && sm > 0 ? `<path d="M${-w} -345 Q0 ${-345 + 48 * sm} ${w} -345 Q0 ${-345 + 26 * sm} ${-w} -345Z" fill="#e8f0ff"/>${[...Array(9)].map((_, i) => { const xx = -w + (i + 1) * (2 * w / 10); return `<line x1="${xx}" y1="-346" x2="${xx}" y2="${-345 + 30 * sm * (1 - Math.abs(xx) / (w + 1))}" stroke="#05060c" stroke-width="2.5"/>`; }).join('')}` : '';
    let arm = '';
    if (o.wave != null) { const a = Math.sin(t * (o.waveSpeed || 2.2)) * 28 * o.wave; arm = `<g transform="rotate(${a} 70 -230)"><path d="M70 -230 q60 -60 70 -190" stroke="#05060c" stroke-width="44" stroke-linecap="round" fill="none"/><circle cx="140" cy="-430" r="34" fill="#05060c"/>${[0, 1, 2, 3].map(i => `<rect x="${112 + i * 15}" y="${-490 + Math.abs(i - 1.5) * 6}" width="12" height="52" rx="6" fill="#05060c"/>`).join('')}</g>`; }
    if (o.point) arm = `<path d="M70 -230 q120 -30 230 -60" stroke="#05060c" stroke-width="44" stroke-linecap="round" fill="none"/><path d="M300 -290 l90 -20" stroke="#05060c" stroke-width="18" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${o.door ? `<rect x="-110" y="-560" width="220" height="560" fill="#c98a3a" opacity="0.85"/><rect x="-110" y="-560" width="220" height="560" fill="#ffb347" opacity="${0.25 + 0.15 * Math.sin(t * 9)}"/>` : ''}
      <g transform="translate(0 0)"><path d="M-90 0 q-10 -230 90 -260 q100 30 90 260z" fill="#05060c"/><circle cx="0" cy="${-360 + look}" r="70" fill="#05060c"/>
      <g transform="translate(0 ${look}) rotate(${turn > 0.5 ? 10 : 0} 0 -360)">${eyes}${smile}</g>${arm}</g></g>`;
  };
  E.dog = (x, y, s, t, o = {}) => {
    const growl = o.growl ? Math.sin(t * 40) * 3 : 0;
    return `<g transform="translate(${x + growl} ${y}) scale(${(o.flip ? -1 : 1) * s} ${s})"><ellipse cx="0" cy="-90" rx="130" ry="70" fill="${o.c || '#8a5a3c'}"/><rect x="-100" y="-50" width="30" height="60" rx="12" fill="${o.c || '#8a5a3c'}"/><rect x="70" y="-50" width="30" height="60" rx="12" fill="${o.c || '#8a5a3c'}"/>
      <circle cx="120" cy="-160" r="60" fill="${o.c || '#8a5a3c'}"/><ellipse cx="170" cy="-140" rx="40" ry="26" fill="#6b4329"/><circle cx="198" cy="-148" r="10" fill="#111"/><path d="M90 -210 q-30 -40 -10 -70 q30 20 30 60z" fill="#5a3a24"/>
      <circle cx="130" cy="-175" r="8" fill="#111"/>${o.growl ? `<path d="M150 -120 l10 10 l10 -10 l10 10 l10 -10" stroke="#fff" stroke-width="5" fill="none"/>` : ''}<path d="M-120 -110 q-50 -40 -30 -90" stroke="${o.c || '#8a5a3c'}" stroke-width="20" fill="none" stroke-linecap="round"/></g>`;
  };
  // POV window frame drawn on top of the street (screen-space-ish). curtains 0 (open) .. 1 (closed)
  E.windowPOV = (t, curt = 0) => {
    const w = 540 * curt;
    return `<path d="M-400 -400 H1480 V2320 H-400Z M120 330 H960 V1500 H120Z" fill="#1b2340" fill-rule="evenodd"/>
      <rect x="120" y="330" width="840" height="1170" fill="none" stroke="#3a456e" stroke-width="34"/><line x1="540" y1="330" x2="540" y2="1500" stroke="#3a456e" stroke-width="22"/><line x1="120" y1="900" x2="960" y2="900" stroke="#3a456e" stroke-width="18"/>
      <rect x="80" y="1490" width="920" height="60" fill="#2c3558"/>
      <path d="M60 280 h${60 + w} v1250 h-${60 + w} z" fill="#4a3566"/><path d="M1020 280 h-${60 + w} v1250 h${60 + w} z" fill="#4a3566"/><rect x="40" y="260" width="1000" height="30" fill="#2a2140"/>`;
  };
  E.globe = (t, t0) => {
    const k = cl((t - t0) / 1.2);
    let g = `<circle cx="540" cy="900" r="420" fill="#0c2a52" stroke="#3be7ff" stroke-width="6"/><path d="M300 700 q80 -80 160 -20 q60 60 -20 120 q-80 40 -140 -100z M600 620 q120 -40 180 60 q40 120 -60 140 q-120 -20 -120 -200z M380 1050 q100 -40 160 40 q20 100 -80 110 q-90 -20 -80 -150z M690 1000 q90 0 110 80 q-30 90 -110 60 q-40 -70 0 -140z" fill="#1d5a3a"/>`;
    for (let i = 0; i < 70; i++) { const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 11)) * 390, x = 540 + Math.cos(a) * r, y = 900 + Math.sin(a) * r; const on = rnd(i + 30) < k; g += `<circle cx="${x}" cy="${y}" r="${on ? 9 : 4}" fill="${on ? '#ff2d55' : '#335'}" opacity="${on ? 0.6 + 0.4 * Math.sin(t * 12 + i) : 0.6}"/>`; }
    return g;
  };
  E.avatar = (x, y, r, o = {}) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${o.bg || '#ffd1e0'}"/><circle cx="0" cy="${-r * 0.05}" r="${r * 0.45}" fill="${o.skin || '#f0c19a'}"/>
    <path d="M${-r * 0.55} ${r * 0.1} q0 ${-r * 0.85} ${r * 0.55} ${-r * 0.85} q${r * 0.55} 0 ${r * 0.55} ${r * 0.85} q-${r * 0.12} ${-r * 0.5} ${-r * 0.55} ${-r * 0.55} q${-r * 0.43} 0 ${-r * 0.55} ${r * 0.55}z" fill="${o.hair || '#3b2416'}"/>
    ${o.long ? `<path d="M${-r * 0.55} ${r * 0.05} v${r * 0.6} h${r * 0.22} v-${r * 0.6}z M${r * 0.55} ${r * 0.05} v${r * 0.6} h-${r * 0.22} v-${r * 0.6}z" fill="${o.hair || '#3b2416'}"/>` : ''}
    <path d="M${-r * 0.6} ${r} q0 ${-r * 0.45} ${r * 0.6} ${-r * 0.45} q${r * 0.6} 0 ${r * 0.6} ${r * 0.45}z" fill="${o.shirt || '#ff7aa8'}"/></g>`;

  // dark hallway seen from the top of the stairs: front door at the end, thin light under the door
  E.extraBG.hallNight = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="#0d1124"/><polygon points="-400,-400 300,500 300,1400 -400,2320" fill="#151a33"/><polygon points="1480,-400 780,500 780,1400 1480,2320" fill="#131830"/>`;
    g += `<rect x="300" y="500" width="480" height="900" fill="#1a2040"/>`;
    for (let i = 0; i < 9; i++) { const y = 1400 + i * 100, w = 480 + i * 160; g += `<rect x="${540 - w / 2}" y="${y}" width="${w}" height="${100}" fill="${i % 2 ? '#1b1f36' : '#22284a'}"/><rect x="${540 - w / 2}" y="${y}" width="${w}" height="12" fill="#2e3560"/>`; }
    g += `<rect x="400" y="640" width="280" height="760" fill="#2b2016" stroke="#3d2f22" stroke-width="14"/><circle cx="640" cy="1040" r="14" fill="#c9a24a"/><rect x="510" y="740" width="60" height="16" rx="6" fill="#0a0a0a"/>`;
    g += `<rect x="400" y="1392" width="280" height="10" fill="#ffd27a" opacity="0.8"/><polygon points="400,1402 680,1402 820,1560 260,1560" fill="#ffd27a" opacity="0.12"/>`;
    g += `<rect x="-400" y="-400" width="1880" height="2720" fill="url(#gVig)"/>`;
    return g;
  };
  // knock lines on the hallway door at time t0 (one shake + rings)
  E.knock = (t, t0, x = 540, y = 950) => { const d = t - t0; if (d < 0 || d > 0.6) return ''; const k = d / 0.6; return [0, 1, 2].map(i => `<circle cx="${x}" cy="${y}" r="${60 + i * 50 + k * 120}" fill="none" stroke="#fff" stroke-width="${10 * (1 - k)}" opacity="${0.8 * (1 - k)}"/>`).join(''); };
  // your own hand (POV) waving at the bottom of the window frame
  E.povHand = (t, x = 760, y = 1560, s = 1, wave = 1) => { const a = Math.sin(t * 7) * 18 * wave; return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${a} 0 200)"><rect x="-60" y="0" width="120" height="320" rx="50" fill="#e6b08c"/><rect x="-70" y="-120" width="140" height="160" rx="50" fill="#f0c19a"/>${[0, 1, 2, 3].map(i => `<rect x="${-66 + i * 34}" y="${-230 + Math.abs(i - 1.5) * 18}" width="28" height="130" rx="14" fill="#f0c19a"/>`).join('')}<rect x="-130" y="-60" width="80" height="34" rx="17" fill="#f0c19a" transform="rotate(-40 -60 -40)"/><rect x="-75" y="200" width="150" height="160" fill="#2f3a6a"/></g>`; };
  // social "story" screen: avatar + name, progress bar, two prom tickets, caption
  E.storyScreen = (t, t0, o = {}) => {
    const k = back(cl((t - t0) / 0.3)), pr = cl((t - t0) / (o.dur || 4));
    let g = `<g transform="translate(540 1000) scale(${0.95 * k}) translate(-540 -1000)" filter="url(#sh)"><rect x="160" y="280" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="190" y="320" width="700" height="1360" rx="52" fill="#3a1f4d"/>`;
    g += `<rect x="190" y="320" width="700" height="1360" rx="52" fill="#ff7aa8" opacity="0.25"/><rect x="230" y="360" width="620" height="10" rx="5" fill="#fff" opacity="0.4"/><rect x="230" y="360" width="${620 * pr}" height="10" rx="5" fill="#fff"/>`;
    g += E.avatar(290, 440, 44, { long: true, hair: '#5a3a24', shirt: '#ff7aa8', bg: '#ffe3ec' }) + T(355, 455, o.name || 'maya', 40, '#fff', 'Archivo Black', 'start') + T(500, 455, '2m', 32, '#ddd', 'Archivo Black', 'start');
    [[-1, -5], [1, 5]].forEach(([d, r], i) => { const x = 540 + d * 30, y = 820 + i * 250; g += `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-200" y="-110" width="400" height="220" rx="18" fill="${i ? '#ffe14a' : '#fff'}" stroke="#111" stroke-width="6"/><line x1="110" y1="-110" x2="110" y2="110" stroke="#111" stroke-width="5" stroke-dasharray="14 10"/>${T(-45, -20, 'PROM', 64, '#ff2d55', 'Anton')}${T(-45, 50, 'ADMIT ONE', 34, '#111', 'Archivo Black')}${T(155, 15, '#' + (i + 1), 40, '#111', 'Anton')}</g>`; });
    if (t > (o.capAt || t0 + 0.6)) g += `<rect x="300" y="1220" width="480" height="110" rx="22" fill="#fff"/>` + T(540, 1295, o.caption || 'guess who...', 60, '#111', 'Archivo Black');
    return g + '</g>';
  };

  /* ---------- big phone overlay ---------- */
  // o: {x,y,s, kind:'alert'|'chat', title, members, msgs:[{from,text,at,me,color}], typingAt, typingEnd, seen:{at,text}, alert:{at,head,text,cps}}
  E.bigPhone = (t, o) => {
    const x = o.x || 540, y = o.y || 1000, s = o.s || 1;
    let g = `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="${o.kind === 'alert' ? '#14060a' : '#f2f3f7'}"/>`;
    if (o.kind === 'alert') {
      const a = o.alert, k = cl((t - a.at) / 0.25), n = Math.floor(Math.max(0, t - a.at - 0.3) * (a.cps || 22));
      const blink = Math.floor(t * 4) % 2;
      g += T(0, -560, o.clock || '12:00', 110, '#fff', 'Anton');
      g += `<g opacity="${k}" transform="translate(0 ${(1 - k) * -80})"><rect x="-320" y="-400" width="640" height="520" rx="30" fill="#2a0b12" stroke="${blink ? '#ff2d55' : '#7a1426'}" stroke-width="10"/>
        <rect x="-320" y="-400" width="640" height="100" rx="30" fill="#ff2d55"/>${T(0, -334, a.head || 'EMERGENCY ALERT', 46, '#fff', 'Anton')}`;
      E.wrapText(a.text.slice(0, n), 16).slice(0, 5).forEach((l, i) => g += T(0, -220 + i * 78, l, 64, '#fff', 'Anton'));
      g += `</g>`;
    } else {
      g += `<rect x="-350" y="-680" width="700" height="170" rx="52" fill="#fff"/><rect x="-350" y="-560" width="700" height="50" fill="#fff"/>${T(0, -600, o.title || 'GROUP CHAT', 40, '#111')}${T(0, -545, (o.members || '') , 26, '#888', 'Archivo Black')}`;
      let yy = -440;
      (o.msgs || []).forEach(m => {
        if (t < m.at) return;
        const k = back(cl((t - m.at) / 0.22)), lines = E.wrapText(m.text, 15), h = 64 + lines.length * 58;
        const bx = m.me ? 330 - 520 : -330, fill = m.me ? '#1c6fe0' : '#fff', col = m.me ? '#fff' : '#111';
        g += `<g transform="translate(${m.me ? 330 : -330} ${yy}) scale(${k}) translate(${m.me ? -330 : 330} ${-yy})">`;
        if (!m.me) g += T(-310, yy + 6, m.from, 26, m.color || '#e0457b', 'Archivo Black', 'start');
        const top = m.me ? yy - 10 : yy + 18;
        g += `<rect x="${bx}" y="${top}" width="520" height="${h}" rx="30" fill="${fill}" stroke="${m.me ? 'none' : '#ddd'}" stroke-width="3"/>`;
        lines.forEach((l, i) => g += T(bx + 30, top + 68 + i * 58, l, 48, col, 'Archivo Black', 'start'));
        g += `</g>`;
        yy = top + h + 30;
      });
      if (o.seen && t > o.seen.at) g += T(320, yy - 4, o.seen.text, 34, '#666', 'Archivo Black', 'end');
      if (o.typingAt != null && t > o.typingAt && (o.typingEnd == null || t < o.typingEnd)) {
        const ty = Math.min(yy + 40, 560);
        g += `${E.avatar(-290, ty + 10, 36, { long: true, hair: '#5a3a24', shirt: '#ff7aa8' })}<rect x="-240" y="${ty - 30}" width="170" height="80" rx="40" fill="#e3e5ec"/>`;
        for (let i = 0; i < 3; i++) g += `<circle cx="${-200 + i * 45}" cy="${ty + 10 + Math.sin(t * 10 - i) * 6}" r="11" fill="#888"/>`;
        g += T(-50, ty + 22, o.typingName ? `${o.typingName} is typing...` : '', 40, '#666', 'Archivo Black', 'start');
      }
    }
    return g + '</g>';
  };
  E.flash = (t, t0, col = '#fff') => { const k = cl((t - t0) / 0.25); return k > 0 && k < 1 ? `<rect width="1080" height="1920" fill="${col}" opacity="${1 - k}"/>` : ''; };

  /* ---------- added 2026-12-04 (d01p03 / s01p03) ---------- */
  // school hallway with lockers (morning). Locker #`hi` (index 0..5) can be highlighted (Maya's).
  E.extraBG.schoolHall = (o = {}) => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#e8e1cf"/><rect x="-400" y="-400" width="1880" height="260" fill="#d7cfba"/>`;
    for (let i = 0; i < 6; i++) g += `<rect x="${-300 + i * 340}" y="-330" width="220" height="90" rx="10" fill="#fffbe8" opacity="0.9"/>`;
    g += `<rect x="-400" y="1290" width="1880" height="1100" fill="#b9c3c9"/>`;
    for (let i = 0; i < 12; i++) g += `<line x1="${-400 + i * 180}" y1="1290" x2="${-700 + i * 260}" y2="2320" stroke="#a3adb4" stroke-width="5"/>`;
    for (let i = 0; i < 8; i++) {
      const x = -340 + i * 190, col = i === 4 ? '#3f7fd6' : '#2f6aa8';
      g += `<rect x="${x}" y="420" width="180" height="870" fill="${col}" stroke="#1f4a78" stroke-width="6"/>`;
      for (let v = 0; v < 4; v++) g += `<rect x="${x + 50}" y="${470 + v * 22}" width="80" height="8" rx="4" fill="#1f4a78"/>`;
      g += `<rect x="${x + 135}" y="800" width="14" height="70" rx="6" fill="#c9d2da"/><rect x="${x + 70}" y="580" width="40" height="22" rx="4" fill="#dfe6ee"/>`;
    }
    g += `<rect x="-400" y="1270" width="1880" height="24" fill="#8b969e"/><rect x="-400" y="400" width="1880" height="22" fill="#1f4a78"/>`;
    g += `<g transform="translate(160 160)"><rect x="-150" y="-70" width="300" height="140" fill="#ff7aa8" stroke="#fff" stroke-width="8"/><text x="0" y="22" text-anchor="middle" font-family="Anton" font-size="64" fill="#fff">PROM!</text></g>`;
    g += `<rect x="-400" y="-400" width="1880" height="2720" fill="url(#gKey)"/>`;
    return g;
  };
  // full-body flat girl (Maya): long hair, pink top. look: 'smile'|'awkward'|'neutral'
  E.girl = (x, y, s, t, o = {}) => {
    const hair = o.hair || '#5a3a24', top = o.top || '#ff7aa8', skin = o.skin || '#f0c19a', bob = Math.sin(t * 2.4) * 4;
    const mouth = (o.mouth || 0) > 0.08 ? `<ellipse cx="0" cy="${54 + 6 * o.mouth}" rx="${22 + 6 * o.mouth}" ry="${6 + 26 * o.mouth}" fill="#5a1d17"/>` : o.look === 'shock' ? `<ellipse cx="0" cy="56" rx="26" ry="32" fill="#5a1d17"/>` : o.look === 'awkward' ? `<path d="M-30 52 h60" stroke="#7a3b2e" stroke-width="8" stroke-linecap="round"/><path d="M-50 44 q-6 10 4 16" stroke="#7a3b2e" stroke-width="5" fill="none"/>` : o.look === 'neutral' ? `<path d="M-24 54 q24 6 48 0" stroke="#7a3b2e" stroke-width="8" fill="none" stroke-linecap="round"/>` : `<path d="M-34 44 q34 36 68 0z" fill="#5a1d17"/>`;
    const arm = o.hold ? `<path d="M120 -330 q90 40 120 -60" stroke="${top}" stroke-width="56" stroke-linecap="round" fill="none"/><circle cx="244" cy="-400" r="30" fill="${skin}"/>` : `<path d="M120 -330 q40 120 20 230" stroke="${top}" stroke-width="56" stroke-linecap="round" fill="none"/><circle cx="140" cy="-90" r="30" fill="${skin}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})"><ellipse cx="0" cy="0" rx="190" ry="30" fill="#000" opacity="0.25"/>
      ${o.dress ? `<path d="M-120 -300 h240 l90 300 h-420z" fill="${o.dress}"/><path d="M-120 -300 h240 l90 300 h-420z" fill="#000" opacity="0.08"/>` : `<rect x="-80" y="-300" width="70" height="300" rx="30" fill="#2b3550"/><rect x="10" y="-300" width="70" height="300" rx="30" fill="#2b3550"/>`}
      <path d="M-130 -280 q-10 -160 40 -230 h180 q50 70 40 230z" fill="${top}"/>
      <path d="M-120 -330 q-40 120 -20 230" stroke="${top}" stroke-width="56" stroke-linecap="round" fill="none"/><circle cx="-140" cy="-90" r="30" fill="${skin}"/>${arm}
      <g transform="translate(0 ${-640 + bob})">${o.veil ? `<path d="M-120 -90 q-120 260 -70 560 h380 q50 -300 -70 -560z" fill="#ffffff" opacity="0.55"/>` : ''}${o.short ? '' : `<path d="M-150 -40 q-20 230 30 300 h240 q50 -70 30 -300z" fill="${hair}"/>`}<rect x="-30" y="80" width="60" height="70" fill="#d9a07a"/>
      <circle cx="0" cy="0" r="125" fill="${skin}"/><path d="M-135 -10 q0 -150 135 -150 q135 0 135 150 q-60 -90 -150 -80 q-60 10 -120 80z" fill="${hair}"/>
      <ellipse cx="-44" cy="-6" rx="13" ry="18" fill="#2a2a2a"/><ellipse cx="44" cy="-6" rx="13" ry="18" fill="#2a2a2a"/><ellipse cx="-74" cy="34" rx="22" ry="11" fill="#ff7b8a" opacity="0.5"/><ellipse cx="74" cy="34" rx="22" ry="11" fill="#ff7b8a" opacity="0.5"/>${mouth}${o.veil ? `<path d="M-90 -120 q90 -60 180 0" stroke="#f4f4f4" stroke-width="16" fill="none"/><circle cx="0" cy="-140" r="14" fill="#cfe8ff"/>` : ''}${o.tears ? `<path d="M-50 10 q-6 40 -2 70" stroke="#8fd3ff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M50 10 q6 40 2 70" stroke="#8fd3ff" stroke-width="9" fill="none" stroke-linecap="round"/>` : ''}${o.sweat ? `<path d="M118 -60 q14 24 0 36 q-14 -12 0 -36z" fill="#8fd3ff" stroke="#3a8fd6" stroke-width="4"/>` : ''}${o.head || ''}</g></g>`;
  };
  // prom ticket with a name written on it
  E.ticket = (x, y, s, name = '', o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s})" filter="url(#sh)"><rect x="-220" y="-120" width="440" height="240" rx="20" fill="${o.fill || '#ffe14a'}" stroke="#111" stroke-width="7"/>
    <line x1="120" y1="-120" x2="120" y2="120" stroke="#111" stroke-width="5" stroke-dasharray="14 10"/>${T(-50, -30, 'PROM', 70, '#ff2d55', 'Anton')}${T(-50, 20, 'ADMIT ONE', 26, '#111')}
    ${name ? `<rect x="-190" y="40" width="290" height="62" rx="10" fill="#fff"/>${T(-45, 88, name, 46, '#1c6fe0', 'Comic Relief', 'middle', 'font-weight="bold"')}` : ''}${T(170, 15, '★', 60, '#111')}</g>`;
  // bouquet of flowers (rot in degrees). wilt 0..1 droops it
  E.flowers = (x, y, s, o = {}) => {
    const w = (o.wilt || 0) * 50;
    let g = `<g transform="translate(${x} ${y}) rotate(${(o.rot || 0) + w}) scale(${s})">`;
    [[-50, -170, '#ff4f7b'], [0, -200, '#ffe14a'], [50, -170, '#ff7aa8'], [-25, -230, '#ff2d55'], [28, -235, '#ffffff']].forEach(([fx, fy, c], i) => {
      g += `<path d="M0 0 Q${fx * 0.5} ${fy * 0.5} ${fx} ${fy}" stroke="#2f9e44" stroke-width="9" fill="none"/>`;
      for (let p = 0; p < 5; p++) { const a = p * 72 + i * 15, r = 22; g += `<circle cx="${fx + Math.cos(a * Math.PI / 180) * r}" cy="${fy + Math.sin(a * Math.PI / 180) * r}" r="18" fill="${c}" stroke="#0002" stroke-width="2"/>`; }
      g += `<circle cx="${fx}" cy="${fy}" r="12" fill="#ffb000"/>`;
    });
    return g + `<polygon points="-70,-90 70,-90 25,40 -25,40" fill="#fff2f6" stroke="#ff7aa8" stroke-width="6"/></g>`;
  };
  // POV from inside a dark closet: slatted door with thin light lines. o.glow (0..1) = phone light inside the closet
  E.closetPOV = (t, o = {}) => {
    const glow = o.glow || 0, lit = o.lit == null ? 0.25 : o.lit;
    let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="#05060b"/>`;
    for (let i = 0; i < 22; i++) { const y = 260 + i * 62; g += `<rect x="190" y="${y}" width="700" height="10" fill="#9aa6d6" opacity="${lit * (0.6 + 0.4 * rnd(i))}"/>`; }
    g += `<rect x="170" y="230" width="740" height="1420" fill="none" stroke="#141826" stroke-width="30"/><line x1="540" y1="230" x2="540" y2="1650" stroke="#141826" stroke-width="22"/>`;
    g += `<path d="M-400 -400 h400 v2720 h-400z" fill="#0b0d16"/><path d="M1080 -400 h400 v2720 h-400z" fill="#0b0d16"/>`;
    for (let i = 0; i < 4; i++) g += `<path d="M${-60 + i * 50} 120 q20 600 -10 1400" stroke="#151a2a" stroke-width="40" fill="none"/><path d="M${940 + i * 50} 120 q-20 600 10 1400" stroke="#151a2a" stroke-width="40" fill="none"/>`;
    if (glow > 0) g += `<radialGradient id="gPh" cx="0.5" cy="0.8" r="0.6"><stop offset="0" stop-color="#cfe3ff" stop-opacity="${0.55 * glow}"/><stop offset="1" stop-color="#cfe3ff" stop-opacity="0"/></radialGradient><rect x="-400" y="-400" width="1880" height="2720" fill="url(#gPh)"/>`;
    if (o.shadow) { const k = cl(o.shadow); g += `<g opacity="${0.88 * k}" transform="translate(${540 + (1 - k) * 260} 0)"><circle cx="0" cy="620" r="120" fill="#000"/>${k > 0.95 ? '<ellipse cx="-36" cy="610" rx="9" ry="6" fill="#e8f0ff"/><ellipse cx="36" cy="612" rx="9" ry="5" fill="#e8f0ff"/>' : ''}<rect x="-45" y="720" width="90" height="80" fill="#000"/><path d="M-250 1650 q-20 -700 90 -850 q160 -60 320 0 q110 150 90 850z" fill="#000"/></g>`; }
    if (o.dogEyes) g += `<g opacity="${0.6 + 0.4 * Math.sin(t * 3)}"><ellipse cx="${o.dogEyes[0]}" cy="${o.dogEyes[1]}" rx="14" ry="10" fill="#ffe7a0"/><ellipse cx="${o.dogEyes[0] + 70}" cy="${o.dogEyes[1]}" rx="14" ry="10" fill="#ffe7a0"/></g>`;
    return g;
  };
  // footprints appearing one by one (stairs / hallway). steps: [{x,y,at}]
  E.footsteps = (t, steps) => steps.map((p, i) => { if (t < p.at) return ''; const k = cl((t - p.at) / 0.2); return `<g transform="translate(${p.x} ${p.y}) rotate(${i % 2 ? 8 : -8}) scale(${0.6 + 0.4 * k})" opacity="${0.9 * k}"><ellipse cx="0" cy="0" rx="34" ry="56" fill="#000"/><circle cx="-18" cy="-70" r="11" fill="#000"/><circle cx="2" cy="-78" r="11" fill="#000"/><circle cx="22" cy="-70" r="10" fill="#000"/></g>`; }).join('');

  /* ---------- added 2026-12-07 (d01p04 / s01p04) ---------- */
  // Jake (Noah's best friend): same body as Noah, green hoodie + backwards red cap. k = kevin props (x,y,s,expr,...)
  E.jake = (k, t) => {
    const s = k.s || 1, x = k.x == null ? 540 : k.x, y = k.y == null ? 1655 : k.y, flip = k.flip ? -1 : 1;
    const body = E.kevin(Object.assign({ outfit: { greasy: 0, headset: false, hoodie: '#17a84d' } }, k), t);
    const bob = Math.sin(t * 2.2) * 6;
    const cap = `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) translate(-540 -1655) translate(0 ${bob})"><path d="M392 690 q6 -150 148 -158 q142 8 148 158 q-148 -40 -296 0z" fill="#d8323c" stroke="#8e1b22" stroke-width="6"/><rect x="505" y="668" width="70" height="26" rx="8" fill="#f2f3f7"/></g>`;
    return body + cap;
  };
  // school cafeteria (lunch): long tables, trays, windows
  E.extraBG.cafeteria = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#cfe6d8"/><rect x="-400" y="-400" width="1880" height="200" fill="#b7d4c3"/>`;
    for (let i = 0; i < 5; i++) g += `<rect x="${-300 + i * 400}" y="180" width="300" height="420" fill="#bfe6ff" stroke="#fff" stroke-width="16"/><line x1="${-150 + i * 400}" y1="180" x2="${-150 + i * 400}" y2="600" stroke="#fff" stroke-width="10"/>`;
    g += `<rect x="-400" y="1290" width="1880" height="1100" fill="#d9c7a6"/>`;
    for (let i = 0; i < 14; i++) g += `<rect x="${-400 + i * 140}" y="1290" width="70" height="1100" fill="#cbb994" opacity="0.6"/>`;
    // back tables with students (heads)
    const cols = ['#3fa2ff', '#ffb000', '#9b5de5', '#ff4f7b', '#17a84d', '#ff7a1a'];
    for (let r = 0; r < 2; r++) {
      const ty = 900 + r * 230;
      g += `<rect x="-380" y="${ty}" width="1840" height="46" rx="10" fill="#8b6b4a"/>`;
      for (let i = 0; i < 9; i++) { const hx = -320 + i * 200 + r * 90; g += `<path d="M${hx - 60} ${ty} q0 -90 60 -100 q60 10 60 100z" fill="${cols[(i + r * 2) % 6]}"/><circle cx="${hx}" cy="${ty - 140}" r="48" fill="${['#f0c19a', '#c98a66', '#8d5a3b', '#f6d2b0'][(i + r) % 4]}"/><path d="M${hx - 50} ${ty - 150} q50 -70 100 0" fill="${['#3a2a1e', '#111', '#7a4b22', '#d9a441'][(i * 3 + r) % 4]}"/>`; }
    }
    g += `<rect x="-400" y="-400" width="1880" height="2720" fill="url(#gKey)"/>`;
    return g;
  };
  // rows of students all staring at the camera (eyes slide toward the viewer at t0)
  E.crowdStare = (t, t0, o = {}) => {
    const k = cl((t - t0) / 0.35); let g = '';
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const x = 90 + i * 180 + (r % 2) * 90, y = 520 + r * 330, sz = 70 + r * 14, sk = ['#f0c19a', '#c98a66', '#8d5a3b', '#f6d2b0'][(i + r) % 4];
      const px = lerp(i < 3 ? -14 : 14, 0, k);
      g += `<g transform="translate(${x} ${y})"><path d="M-${sz * 1.2} ${sz * 2.6} q0 -${sz * 1.4} ${sz * 1.2} -${sz * 1.5} q${sz * 1.2} ${sz * 0.1} ${sz * 1.2} ${sz * 1.5}z" fill="${['#3fa2ff', '#ffb000', '#9b5de5', '#ff4f7b', '#17a84d', '#ff7a1a'][(i + r) % 6]}"/><circle r="${sz}" fill="${sk}"/><path d="M-${sz} -${sz * 0.15} q${sz} -${sz * 1.3} ${sz * 2} 0" fill="${['#3a2a1e', '#111', '#7a4b22', '#d9a441'][(i * 2 + r) % 4]}"/>
        <ellipse cx="-${sz * 0.35}" cy="${sz * 0.1}" rx="${sz * 0.22}" ry="${sz * 0.26}" fill="#fff"/><ellipse cx="${sz * 0.35}" cy="${sz * 0.1}" rx="${sz * 0.22}" ry="${sz * 0.26}" fill="#fff"/><circle cx="${-sz * 0.35 + px * sz / 70}" cy="${sz * 0.12}" r="${sz * 0.1}" fill="#111"/><circle cx="${sz * 0.35 + px * sz / 70}" cy="${sz * 0.12}" r="${sz * 0.1}" fill="#111"/>${o.cheer ? `<path d="M-${sz * 0.35} ${sz * 0.45} q${sz * 0.35} ${sz * 0.5} ${sz * 0.7} 0z" fill="#5a1d17"/>${[-1, 1].map(d => { const up = Math.abs(Math.sin(t * 9 + i + r)) * sz * 0.4; return `<circle cx="${d * sz * 1.25}" cy="${sz * 0.6 - up}" r="${sz * 0.3}" fill="${sk}"/>`; }).join('')}` : `<path d="M-${sz * 0.25} ${sz * 0.55} h${sz * 0.5}" stroke="#7a3b2e" stroke-width="6" stroke-linecap="round"/>`}</g>`;
    }
    return g;
  };
  // car headlights hitting the front door of hallNight (k 0..1), sweeping beam
  E.headlights = (t, k = 1) => `<rect x="400" y="1388" width="280" height="16" fill="#fff6c8" opacity="${k}"/><polygon points="400,1402 680,1402 900,1700 180,1700" fill="#fff6c8" opacity="${0.25 * k}"/>
    <rect x="510" y="740" width="60" height="16" rx="6" fill="#fff6c8" opacity="${k}"/><polygon points="${300 + Math.sin(t * 1.3) * 120},500 ${780 + Math.sin(t * 1.3) * 120},500 780,640 300,640" fill="#fff6c8" opacity="${0.08 * k}"/>`;
  /* ---------- added 2026-12-08 (d01p05 / s01p05) ---------- */
  // Tyler (class clown who films everything): Noah's body, orange hoodie + yellow beanie. k = kevin props
  E.tyler = (k, t) => {
    const s = k.s || 1, x = k.x == null ? 540 : k.x, y = k.y == null ? 1655 : k.y, flip = k.flip ? -1 : 1;
    const body = E.kevin(Object.assign({ outfit: { greasy: 0, headset: false, hoodie: '#ff7a1a' } }, k), t);
    const bob = Math.sin(t * 2.2) * 6;
    const hat = `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) translate(-540 -1655) translate(0 ${bob})"><path d="M388 700 q4 -175 152 -180 q148 5 152 180z" fill="#ffd23f" stroke="#c99a12" stroke-width="6"/><rect x="380" y="680" width="320" height="44" rx="18" fill="#f2b705"/><circle cx="540" cy="512" r="26" fill="#fff3b0"/></g>`;
    return body + hat;
  };
  // warm sunrise wash over any night background (k 0..1)
  E.sunrise = (t, k = 1) => `<linearGradient id="gDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a" stop-opacity="${0.55 * k}"/><stop offset="0.6" stop-color="#ffd27a" stop-opacity="${0.35 * k}"/><stop offset="1" stop-color="#fff2c8" stop-opacity="${0.15 * k}"/></linearGradient><rect x="-400" y="-400" width="1880" height="2720" fill="url(#gDawn)"/><circle cx="540" cy="${1300 - 500 * k}" r="${160}" fill="#ffe7a0" opacity="${0.9 * k}"/>`;

  /* ---------- added 2026-12-09 (s02 "Total Blackout") ---------- */
  // Earth at night with yellow city lights; all of them die at tOff (short flicker before)
  E.globeLights = (t, tOff) => {
    let g = `<circle cx="540" cy="900" r="420" fill="#081a36" stroke="#3be7ff" stroke-width="6"/><path d="M300 700 q80 -80 160 -20 q60 60 -20 120 q-80 40 -140 -100z M600 620 q120 -40 180 60 q40 120 -60 140 q-120 -20 -120 -200z M380 1050 q100 -40 160 40 q20 100 -80 110 q-90 -20 -80 -150z M690 1000 q90 0 110 80 q-30 90 -110 60 q-40 -70 0 -140z" fill="#123a28"/>`;
    const flick = t >= tOff - 0.3 && t < tOff && Math.floor(t * 30) % 2, off = t >= tOff;
    for (let i = 0; i < 90; i++) { const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 11)) * 390, x = 540 + Math.cos(a) * r, y = 900 + Math.sin(a) * r;
      g += off || flick ? `<circle cx="${x}" cy="${y}" r="4" fill="#223" opacity="0.7"/>` : `<circle cx="${x}" cy="${y}" r="${7 + rnd(i + 4) * 5}" fill="#ffd96a" opacity="${0.7 + 0.3 * Math.sin(t * 9 + i)}"/>`; }
    return g;
  };
  // falling snow (screen space). n flakes, wind drift
  E.snow = (t, n = 70, o = {}) => { let g = ''; for (let i = 0; i < n; i++) { const sp = 90 + rnd(i + 2) * 140, x = (rnd(i) * 1300 - 110 + Math.sin(t * 1.3 + i) * 30 + t * (o.wind || 40)) % 1300 - 110, y = (rnd(i + 9) * 2100 + t * sp) % 2100 - 90; g += `<circle cx="${x}" cy="${y}" r="${3 + rnd(i + 5) * 6}" fill="#fff" opacity="${0.5 + rnd(i + 3) * 0.45}"/>`; } return g; };
  // snow lying on the street of streetNight
  E.snowGround = () => `<rect x="-400" y="1125" width="1880" height="40" rx="18" fill="#dfe6f5" opacity="0.85"/><rect x="-400" y="1210" width="1880" height="900" fill="#c9d3ea" opacity="0.55"/>`;
  // the ONE lit house on streetNight (house index 2): glowing windows + open glowing door. k 0..1 brightness
  E.litHouse = (t, k = 1) => { const p = 0.85 + 0.15 * Math.sin(t * 5);
    return `<g opacity="${k}"><rect x="500" y="710" width="110" height="120" fill="#ffe7a0" opacity="${p}"/><rect x="790" y="710" width="110" height="120" fill="#ffe7a0" opacity="${p}"/><rect x="650" y="920" width="100" height="220" fill="#fff3c4" opacity="${p}"/>
      <ellipse cx="700" cy="860" rx="420" ry="330" fill="#ffe7a0" opacity="${0.12 * p}"/><polygon points="650,1140 750,1140 880,1300 520,1300" fill="#fff3c4" opacity="${0.25 * p}"/></g>`; };
  // sleepwalker in pajamas. back:true = seen from behind; eyes always closed; arms forward when o.arms
  E.sleepwalker = (x, y, s, t, o = {}) => {
    const pj = o.pj || '#7aa6ff', skin = o.skin || '#f0c19a', hair = o.hair || '#3b2416', sway = Math.sin(t * 2 + (o.ph || 0)) * 4, step = Math.sin(t * 3 + (o.ph || 0)) * 10;
    const stripes = [0, 1, 2, 3].map(i => `<rect x="-95" y="${-500 + i * 60}" width="190" height="16" fill="#fff" opacity="0.35"/>`).join('');
    // o.open: eyes open (awake, scared); o.stare: wide white eyes with tiny pupils (creepy); o.tears: tear streaks
    const eyesSvg = o.stare ? `<circle cx="-32" cy="-630" r="44" fill="#e8f0ff" opacity="${0.22 + 0.1 * Math.sin(t * 8)}"/><circle cx="32" cy="-630" r="44" fill="#e8f0ff" opacity="${0.22 + 0.1 * Math.sin(t * 8)}"/><ellipse cx="-32" cy="-630" rx="26" ry="22" fill="#f4f7ff"/><ellipse cx="32" cy="-630" rx="26" ry="22" fill="#f4f7ff"/><circle cx="-32" cy="-630" r="7" fill="#ff2d55"/><circle cx="32" cy="-630" r="7" fill="#ff2d55"/><path d="M-62 -664 l50 14 M62 -664 l-50 14" stroke="${hair}" stroke-width="9" stroke-linecap="round"/>`
      : o.open ? `<ellipse cx="-30" cy="-630" rx="17" ry="20" fill="#fff"/><ellipse cx="30" cy="-630" rx="17" ry="20" fill="#fff"/><circle cx="-28" cy="-626" r="9" fill="#2a2a2a"/><circle cx="32" cy="-626" r="9" fill="#2a2a2a"/><path d="M-52 -662 l40 -8 M52 -662 l-40 -8" stroke="${hair}" stroke-width="7" stroke-linecap="round"/>`
      : `<path d="M-45 -628 q15 10 30 0" stroke="#333" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M15 -628 q15 10 30 0" stroke="#333" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const tears = o.tears ? `<path d="M-34 -608 q-6 30 -2 50" stroke="#8fd3ff" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.9"/><path d="M34 -608 q6 30 2 50" stroke="#8fd3ff" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.9"/>` : '';
    const mouthSvg = o.grin ? `<path d="M-52 -598 Q0 -548 52 -598 Q0 -568 -52 -598Z" fill="#f4f7ff" stroke="#5a1d17" stroke-width="5"/>` : o.stare ? `<path d="M-30 -588 q30 16 60 0" stroke="#5a1d17" stroke-width="6" fill="none" stroke-linecap="round"/>` : o.open && !o.talk ? `<ellipse cx="0" cy="-582" rx="14" ry="12" fill="#5a1d17"/>` : `<ellipse cx="0" cy="-585" rx="${o.talk ? 12 : 16}" ry="${o.talk ? 10 + 6 * Math.abs(Math.sin(t * 14)) : 4}" fill="#5a1d17"/>`;
    const face = o.back ? `<path d="M-95 -640 q0 -110 95 -110 q95 0 95 110 q0 60 -20 90 h-150 q-20 -30 -20 -90z" fill="${hair}"/>`
      : `<path d="M-95 -660 q0 -100 95 -100 q95 0 95 100 q-50 -50 -95 -45 q-50 5 -95 45z" fill="${hair}"/>${eyesSvg}${tears}${mouthSvg}`;
    const arms = o.arms ? `<path d="M-80 -470 q-20 60 -40 120" stroke="${pj}" stroke-width="44" stroke-linecap="round" fill="none"/><path d="M80 -470 q20 60 40 120" stroke="${pj}" stroke-width="44" stroke-linecap="round" fill="none"/>`
      : `<path d="M-80 -480 q-30 120 -20 210" stroke="${pj}" stroke-width="44" stroke-linecap="round" fill="none"/><path d="M80 -480 q30 120 20 210" stroke="${pj}" stroke-width="44" stroke-linecap="round" fill="none"/><circle cx="-100" cy="-262" r="22" fill="${skin}"/><circle cx="100" cy="-262" r="22" fill="${skin}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${sway * 0.3})"><ellipse cx="0" cy="0" rx="120" ry="20" fill="#000" opacity="0.25"/>
      <rect x="-70" y="${-260 + Math.max(0, step)}" width="58" height="${260 - Math.max(0, step)}" rx="24" fill="${pj}"/><rect x="12" y="${-260 + Math.max(0, -step)}" width="58" height="${260 - Math.max(0, -step)}" rx="24" fill="${pj}"/>
      <path d="M-100 -240 q-10 -200 30 -280 h140 q40 80 30 280z" fill="${pj}"/>${stripes}${arms}
      <rect x="-24" y="-560" width="48" height="50" fill="#d9a07a"/><circle cx="0" cy="-640" r="95" fill="${skin}"/>${face}</g>`;
  };
  // lock-screen phone: big clock, "No service", battery %. o: {clock, pct, x, y, s}
  E.phoneStatus = (t, o = {}) => { const x = o.x || 540, y = o.y || 1000, s = o.s || 1, pct = o.pct == null ? 9 : o.pct, low = pct <= 15, blink = Math.floor(t * 3) % 2;
    return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="#0d1226"/>
      ${T(-300, -610, 'No service', 34, '#ff5a6e', 'Archivo Black', 'start')}<rect x="200" y="-640" width="90" height="42" rx="10" fill="none" stroke="#fff" stroke-width="5"/><rect x="292" y="-628" width="8" height="18" fill="#fff"/><rect x="206" y="-634" width="${78 * pct / 100}" height="30" rx="5" fill="${low ? '#ff2d55' : '#3ee07a'}"/>
      ${T(0, -380, o.clock || '11:59', 190, '#fff', 'Anton')}${T(0, -300, o.date || 'Wednesday, December 9', 38, '#aab4d8', 'Archivo Black')}
      <g opacity="${low && blink ? 1 : 0.75}"><rect x="-260" y="40" width="520" height="160" rx="36" fill="#2a0b12" stroke="#ff2d55" stroke-width="6"/>${T(0, 145, `${pct}% BATTERY`, 70, '#ff2d55', 'Anton')}</g>
      <rect x="-260" y="260" width="520" height="130" rx="36" fill="#161b33"/>${T(0, 345, 'NO SIGNAL', 60, '#fff', 'Anton')}</g>`; };
  /* ---------- added 2026-12-10 (d01p07 / s02p02) ---------- */
  // front edge of a cafeteria table (draw with shot.under so the character stands on it). top = y of the table top
  E.cafTable = (x, top, w = 900) => `<g filter="url(#sh)"><rect x="${x - w / 2}" y="${top}" width="${w}" height="44" rx="10" fill="#a07850" stroke="#6b4a2e" stroke-width="6"/><rect x="${x - w / 2 + 20}" y="${top + 44}" width="${w - 40}" height="40" fill="#7a5a3a"/>
    <rect x="${x - w / 2 + 60}" y="${top + 84}" width="30" height="400" fill="#5b5f6b"/><rect x="${x + w / 2 - 90}" y="${top + 84}" width="30" height="400" fill="#5b5f6b"/>
    <rect x="${x - w / 2 + 140}" y="${top - 36}" width="150" height="40" rx="8" fill="#e9eef2" stroke="#9aa6ae" stroke-width="4"/><circle cx="${x - w / 2 + 190}" cy="${top - 40}" r="20" fill="#e3a14a"/><rect x="${x + w / 2 - 260}" y="${top - 60}" width="44" height="64" rx="6" fill="#ff7aa8"/></g>`;
  // hand-written cardboard sign held up. lines: array of strings, hl: index of the line drawn in red
  E.sign = (x, y, s, lines, o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s})" filter="url(#sh)"><rect x="-300" y="-${60 + lines.length * 45}" width="600" height="${120 + lines.length * 90}" rx="12" fill="#e7c48f" stroke="#a37a45" stroke-width="8"/>
    ${lines.map((l, i) => T(0, -lines.length * 45 + 40 + i * 90, l, o.size || 66, i === o.hl ? '#e0245e' : '#1b1b1b', 'Comic Relief', 'middle', 'font-weight="bold"')).join('')}</g>`;
  // prom night in the school gym: dark purple, string lights, disco ball, PROM banner
  E.extraBG.promNight = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#2a1840"/><rect x="-400" y="1290" width="1880" height="1100" fill="#3a2350"/>`;
    for (let i = 0; i < 14; i++) g += `<rect x="${-400 + i * 140}" y="1290" width="70" height="1100" fill="#432a5c" opacity="0.7"/>`;
    for (let r = 0; r < 3; r++) { let d = `M-400 ${120 + r * 170}`; for (let i = 0; i < 10; i++) d += ` q94 70 188 0`; g += `<path d="${d}" stroke="#4a3a5a" stroke-width="4" fill="none"/>`; for (let i = 0; i < 20; i++) { const xx = -400 + i * 94 + 47, yy = 120 + r * 170 + (i % 2 ? 0 : 35); g += `<circle cx="${xx}" cy="${yy}" r="11" fill="${['#ffe7a0', '#ff7aa8', '#9fd3ff'][(i + r) % 3]}" opacity="0.9"/>`; } }
    g += `<rect x="190" y="560" width="700" height="150" rx="16" fill="#ff4f9a" stroke="#fff" stroke-width="8"/><text x="540" y="665" text-anchor="middle" font-family="Anton" font-size="96" fill="#fff">PROM NIGHT</text>`;
    g += `<line x1="540" y1="-400" x2="540" y2="-60" stroke="#999" stroke-width="6"/><circle cx="540" cy="10" r="70" fill="#cfd6e6"/>`;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) g += `<rect x="${482 + i * 20}" y="${-48 + j * 20}" width="16" height="16" fill="${(i + j) % 2 ? '#fff' : '#8a93a8'}" opacity="0.8"/>`;
    g += `<rect x="-400" y="-400" width="1880" height="2720" fill="url(#gVig)"/>`;
    return g;
  };
  // moving disco light spots (screen space)
  E.discoSpots = (t, n = 12) => { let g = ''; for (let i = 0; i < n; i++) { const x = 540 + Math.cos(t * (0.7 + rnd(i) * 0.6) + i * 2) * 520, y = 900 + Math.sin(t * (0.5 + rnd(i + 3) * 0.6) + i) * 700; g += `<circle cx="${x}" cy="${y}" r="${30 + rnd(i + 5) * 40}" fill="${['#ffe7a0', '#ff7aa8', '#9fd3ff', '#b8ffb0'][i % 4]}" opacity="0.22"/>`; } return g; };
  // phone showing a posted video with a live view counter. o: {x,y,s,title,views(number),label}
  E.videoPost = (t, o = {}) => { const x = o.x || 540, y = o.y || 1000, s = o.s || 1;
    return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="#161622"/>
      <rect x="-350" y="-560" width="700" height="760" fill="#2a1840"/>${o.inner || ''}<polygon points="-50,-260 -50,-120 70,-190" fill="#fff" opacity="0.85"/>
      ${T(-310, 290, o.title || '', 50, '#fff', 'Anton', 'start')}${T(-310, 370, '@tyler_films', 34, '#aab', 'Archivo Black', 'start')}
      <rect x="-310" y="430" width="620" height="130" rx="30" fill="#ff2d55"/>${T(0, 517, `${Math.round(o.views || 0).toLocaleString('en-US')} VIEWS`, 66, '#fff', 'Anton')}
      ${T(-300, 640, '♥ ' + (o.likes || '0'), 44, '#ff7aa8', 'Archivo Black', 'start')}${T(300, 640, o.label || '', 36, '#ccc', 'Archivo Black', 'end')}</g>`; };
  // POV: your two arms reaching up from the bottom and gripping at (gx, gy). k 0..1 = reach
  E.povGrab = (t, gx, gy, k = 1, o = {}) => { const sl = o.sleeve || '#c0394f', sp = o.spread == null ? 130 : o.spread, sk = '#e6b08c', jit = Math.sin(t * 30) * 4 * (o.shake || 0);
    const arm = (sx) => { const ex = lerp(sx, gx + (sx < gx ? -sp : sp), k) + jit, ey = lerp(2100, gy + 20, k); return `<path d="M${sx} 2150 Q${(sx + ex) / 2} ${ey + 300} ${ex} ${ey}" stroke="#7a1f30" stroke-width="142" stroke-linecap="round" fill="none"/><path d="M${sx} 2150 Q${(sx + ex) / 2} ${ey + 300} ${ex} ${ey}" stroke="${sl}" stroke-width="122" stroke-linecap="round" fill="none"/><circle cx="${ex}" cy="${ey}" r="62" fill="${sk}"/>${[0, 1, 2, 3].map(i => `<rect x="${ex - 50 + i * 26}" y="${ey - 80}" width="24" height="70" rx="12" fill="${sk}"/>`).join('')}`; };
    return arm(180) + arm(900); };
  // shadows of two feet breaking the light under the hallNight front door. k 0..1
  E.feetUnderDoor = (t, k = 1) => `<g opacity="${k}"><rect x="455" y="1392" width="60" height="12" fill="#05060b"/><rect x="565" y="1392" width="60" height="12" fill="#05060b"/><polygon points="455,1404 515,1404 540,1560 420,1560" fill="#05060b" opacity="0.35"/><polygon points="565,1404 625,1404 660,1560 540,1560" fill="#05060b" opacity="0.35"/></g>`;

  /* ---------- added 2026-12-11 (d02p01 'Fake boyfriend for Christmas' / s02p03) ---------- */
  // cozy living room at Christmas: fireplace (left) with a row of stockings, tree (right), window with snow
  // stockings: array of names drawn on the mantel (index `hi` pops in at time o.hiAt)
  E.extraBG.livingXmas = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#7a2f35"/><g opacity="0.12" fill="#ffd7a0">${[...Array(28)].map((_, i) => `<rect x="${(i % 7) * 260 - 380}" y="${Math.floor(i / 7) * 400 - 300}" width="12" height="1700"/>`).join('')}</g>`;
    g += `<rect x="-400" y="1300" width="1880" height="1100" fill="#5a3a26"/><rect x="-400" y="1290" width="1880" height="24" fill="#3d2618"/>`;
    g += `<rect x="560" y="280" width="360" height="420" fill="#0f1838" stroke="#f4ecdc" stroke-width="20"/><line x1="740" y1="280" x2="740" y2="700" stroke="#f4ecdc" stroke-width="12"/>`;
    for (let i = 0; i < 18; i++) g += `<circle cx="${575 + rnd(i) * 330}" cy="${295 + rnd(i + 4) * 390}" r="${3 + rnd(i + 2) * 5}" fill="#fff" opacity="0.8"/>`;
    g += `<rect x="-60" y="760" width="520" height="40" rx="8" fill="#e9dcc4"/><rect x="-40" y="800" width="480" height="500" fill="#b3543e"/><rect x="60" y="900" width="280" height="400" rx="140" fill="#1b0f0a"/>`;
    g += `<path d="M110 1300 q40 -150 90 -60 q40 -120 80 0 q30 -80 50 60z" fill="#ff8a1a"/><path d="M150 1300 q30 -90 60 -20 q30 -70 50 20z" fill="#ffd23f"/>`;
    // tree
    g += `<rect x="880" y="1170" width="70" height="140" fill="#5a3a24"/>`;
    [[915, 560, 160], [915, 760, 230], [915, 980, 300]].forEach(([x, y, w]) => g += `<polygon points="${x},${y} ${x - w},${y + 280} ${x + w},${y + 280}" fill="#1f7a46"/>`);
    g += `<polygon points="915,500 935,545 985,548 945,578 958,625 915,598 872,625 885,578 845,548 895,545" fill="#ffd23f"/>`;
    for (let i = 0; i < 14; i++) g += `<circle cx="${915 + (rnd(i + 11) - 0.5) * (220 + i * 22)}" cy="${640 + i * 45}" r="16" fill="${['#ff2d55', '#ffd23f', '#3fa2ff', '#fff'][i % 4]}"/>`;
    g += `<path d="M-400 120 q180 60 360 0 q180 60 360 0 q180 60 360 0 q180 60 360 0 q180 60 360 0" stroke="#1f7a46" stroke-width="26" fill="none"/>`;
    for (let i = 0; i < 12; i++) g += `<circle cx="${-380 + i * 160}" cy="${135 + (i % 2) * 18}" r="12" fill="${['#ffd23f', '#ff2d55', '#3fa2ff'][i % 3]}"/>`;
    return g;
  };
  // a Christmas stocking with a name on its white cuff
  E.stocking = (x, y, s, name = '', o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s})" filter="url(#sh)"><path d="M-60 0 v200 q0 80 -70 110 q-60 30 -30 90 q30 40 120 0 q110 -50 110 -160 v-240z" fill="${o.fill || '#d6283c'}" stroke="#111" stroke-width="6"/>
    <rect x="-80" y="-20" width="190" height="90" rx="18" fill="#f8f8f8" stroke="#111" stroke-width="6"/>${name ? T(15, 42, name, o.size || 46, o.ink || '#d6283c', 'Anton') : ''}</g>`;
  // mantel row of stockings over livingXmas; names = [..], newIdx pops in at newAt
  E.stockings = (t, names, newIdx = -1, newAt = 0) => names.map((n, i) => { const x = -10 + i * 110 + 20, k = i === newIdx ? back(cl((t - newAt) / 0.35)) : 1; if (k <= 0) return ''; return `<g transform="translate(${x} 800) scale(${k}) translate(${-x} -800)">${E.stocking(x, 800, 0.42, n, { fill: i === newIdx ? '#1f7a46' : '#d6283c', size: 40 })}</g>`; }).join('');
  // grandma: girl body with short gray hair, bun, glasses, purple cardigan
  E.grandma = (x, y, s, t, o = {}) => E.girl(x, y, s, t, Object.assign({ hair: '#d4d4dc', top: '#7c4fb0', short: true, look: o.look || 'smile',
    head: `<circle cx="0" cy="-150" r="52" fill="#d4d4dc"/><g fill="none" stroke="#333" stroke-width="7"><circle cx="-44" cy="-4" r="34"/><circle cx="44" cy="-4" r="34"/><path d="M-10 -6 h20"/></g>` }, o));
  // "who?" silhouette: gray person with a big question mark (the boyfriend who does not exist)
  E.nobody = (x, y, s, t, k = 1) => `<g transform="translate(${x} ${y + Math.sin(t * 3) * 8}) scale(${s})" opacity="${k}"><circle cx="0" cy="-520" r="120" fill="#8a8fa3" stroke="#fff" stroke-width="10" stroke-dasharray="26 18"/><path d="M-170 0 q0 -300 170 -300 q170 0 170 300z" fill="#8a8fa3" stroke="#fff" stroke-width="10" stroke-dasharray="26 18"/>${T(0, -470, '?', 170, '#fff', 'Anton')}</g>`;
  // floating hearts (reactions) rising from y0 between t0 and t1, n hearts
  E.heartRain = (t, t0, n = 31, o = {}) => { let g = ''; for (let i = 0; i < n; i++) { const at = t0 + i * (o.step || 0.06), d = t - at; if (d < 0 || d > 1.6) continue; const x = 140 + rnd(i + 3) * 800, y = (o.y || 1500) - d * 700, sc = back(cl(d / 0.25)) * (0.6 + rnd(i) * 0.6) * (d > 1.3 ? 1 - (d - 1.3) / 0.3 : 1); g += `<g transform="translate(${x} ${y}) rotate(${(rnd(i + 8) - 0.5) * 40}) scale(${sc})"><path d="M0 40 l-48 -48 a28 28 0 0 1 48 -34 a28 28 0 0 1 48 34z" fill="#ff2d55" stroke="#111" stroke-width="5"/></g>`; } return g; };
  // couch seen from the front (feet line y). o.tilt rotates slightly while being pushed
  E.couch = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.tilt || 0}) scale(${s})" filter="url(#sh)"><rect x="-330" y="-330" width="660" height="200" rx="40" fill="${o.c || '#5b4a7a'}" stroke="#2a2140" stroke-width="8"/><rect x="-380" y="-200" width="120" height="200" rx="40" fill="${o.c || '#5b4a7a'}" stroke="#2a2140" stroke-width="8"/><rect x="260" y="-200" width="120" height="200" rx="40" fill="${o.c || '#5b4a7a'}" stroke="#2a2140" stroke-width="8"/><rect x="-270" y="-170" width="540" height="120" rx="24" fill="#6e5b90" stroke="#2a2140" stroke-width="8"/><rect x="-330" y="-60" width="660" height="60" rx="16" fill="#463860"/><rect x="-310" y="0" width="30" height="30" fill="#2a2140"/><rect x="280" y="0" width="30" height="30" fill="#2a2140"/></g>`;
  // pale hand prints pressed on window glass (x,y center), appear at t0
  E.palms = (t, list) => list.map(([x, y, s, at, r]) => { if (t < at) return ''; const k = cl((t - at) / 0.15); return `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${s * (0.9 + 0.1 * k)})" opacity="${0.85 * k}"><ellipse cx="0" cy="0" rx="60" ry="70" fill="#e8f0ff"/>${[0, 1, 2, 3].map(i => `<rect x="${-56 + i * 30}" y="${-150 + Math.abs(i - 1.5) * 16}" width="24" height="90" rx="12" fill="#e8f0ff"/>`).join('')}<rect x="-110" y="-30" width="70" height="26" rx="13" fill="#e8f0ff" transform="rotate(-35 -60 -20)"/></g>`; }).join('');

  /* ---------- added 2026-12-12 (d02p02 coffee shop / s02p04 inside the lit house) ---------- */
  // cozy coffee shop: chalk menu board, counter, espresso machine, pendant lamps, Christmas string lights
  E.extraBG.coffeeShop = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#e9d2b0"/><g opacity="0.18" fill="#a0784e">${[...Array(16)].map((_, i) => `<rect x="${-400 + i * 120}" y="-400" width="8" height="1700"/>`).join('')}</g>`;
    g += `<rect x="90" y="260" width="900" height="420" rx="18" fill="#26302b" stroke="#7a5a3a" stroke-width="18"/>`;
    g += T(540, 345, 'MENU', 60, '#f4ecdc', 'Comic Relief', 'middle', 'font-weight="bold"');
    [['LATTE', '4.50'], ['MOCHA', '5.00'], ['HOT COCOA', '3.75'], ['GINGER TEA', '3.50']].forEach(([a, b], i) => { g += T(170, 430 + i * 62, a, 44, '#f4ecdc', 'Comic Relief', 'start') + T(910, 430 + i * 62, b, 44, '#ffd23f', 'Comic Relief', 'end'); });
    g += `<path d="M-400 150 q120 50 240 0 q120 50 240 0 q120 50 240 0 q120 50 240 0 q120 50 240 0 q120 50 240 0 q120 50 240 0 q120 50 240 0" stroke="#3a2a1e" stroke-width="5" fill="none"/>`;
    for (let i = 0; i < 16; i++) g += `<circle cx="${-380 + i * 120}" cy="${165 + (i % 2) * 14}" r="13" fill="${['#ffd23f', '#ff2d55', '#3ee07a', '#3fa2ff'][i % 4]}"/>`;
    [180, 900].forEach(x => g += `<line x1="${x}" y1="-400" x2="${x}" y2="40" stroke="#3a2a1e" stroke-width="6"/><path d="M${x - 70} 110 q70 -110 140 0z" fill="#2b4a3a"/><ellipse cx="${x}" cy="112" rx="40" ry="14" fill="#fff3c4"/><ellipse cx="${x}" cy="200" rx="160" ry="90" fill="#fff3c4" opacity="0.18"/>`);
    g += `<rect x="-400" y="1300" width="1880" height="1100" fill="#6b4a2e"/>`;
    g += `<rect x="-400" y="1180" width="1880" height="40" rx="8" fill="#3a2a1e"/><rect x="-400" y="1220" width="1880" height="420" fill="#8a5a3a"/>${[...Array(10)].map((_, i) => `<rect x="${-380 + i * 190}" y="1240" width="150" height="380" rx="10" fill="#7a4e30"/>`).join('')}`;
    g += `<g transform="translate(860 1180)"><rect x="-120" y="-260" width="240" height="260" rx="20" fill="#b9c2c8" stroke="#6d777e" stroke-width="8"/><rect x="-90" y="-230" width="180" height="70" rx="10" fill="#2b2f45"/><circle cx="-40" cy="-195" r="14" fill="#3ee07a"/><circle cx="20" cy="-195" r="14" fill="#ffd23f"/><rect x="-60" y="-140" width="30" height="50" fill="#555"/><rect x="30" y="-140" width="30" height="50" fill="#555"/></g>`;
    [[120, 1180], [210, 1180]].forEach(([x, y]) => g += E.cup(x, y, 0.55, ''));
    return g;
  };
  // paper coffee cup with a name scribbled on it
  E.cup = (x, y, s, name = '', o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s})" filter="url(#sh)"><path d="M-110 -330 h220 l-30 330 h-160z" fill="#f8f4ec" stroke="#111" stroke-width="7"/><rect x="-125" y="-370" width="250" height="50" rx="14" fill="#3a2a1e"/><rect x="-104" y="-220" width="208" height="90" fill="#a0784e"/>
    ${name ? T(0, -90, name, 64, '#1c3fa0', 'Comic Relief', 'middle', 'font-weight="bold" transform="rotate(-6 0 -90)"') : ''}</g>`;
  // Sam the barista: Noah's body (kevin), dark tee + brown apron with a SAM name tag. k = kevin props; k.tag:false hides the tag
  E.sam = (k, t) => {
    const s = k.s || 1, x = k.x == null ? 540 : k.x, y = k.y == null ? 1655 : k.y, flip = k.flip ? -1 : 1;
    const body = E.kevin(Object.assign({ outfit: { greasy: 0, headset: false, clean: 1, hoodie: '#2b2f3a' } }, k), t);
    const tag = k.tag === false ? '' : `<rect x="560" y="1090" width="130" height="62" rx="10" fill="#fff" stroke="#111" stroke-width="5"/><text x="625" y="1136" text-anchor="middle" font-family="Anton" font-size="44" fill="#111" ${flip < 0 ? 'transform="translate(1250 0) scale(-1 1)"' : ''}>SAM</text>`;
    const apron = `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) translate(-540 -1655)"><path d="M440 1010 l-20 -20 M640 1010 l20 -20" stroke="#6b4426" stroke-width="16"/><path d="M430 1030 h220 l30 330 h-280z" fill="#8a5a3a" stroke="#5e3c26" stroke-width="6"/><rect x="470" y="1220" width="140" height="70" rx="10" fill="#7a4e30"/>${tag}</g>`;
    return body + apron;
  };
  // phone contacts list. o.list = [{name, sub, xAt}] (red X stamped at xAt), o.y, o.s
  E.contacts = (t, o = {}) => {
    const y = o.y || 1000, s = o.s || 1;
    let g = `<g transform="translate(540 ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="#f2f3f7"/>`;
    g += T(-300, -560, o.title || 'Contacts', 64, '#111', 'Archivo Black', 'start') + `<rect x="-300" y="-520" width="600" height="64" rx="32" fill="#e3e5ec"/>` + T(-260, -476, 'Search: boys', 34, '#888', 'Archivo Black', 'start');
    (o.list || []).forEach((c, i) => {
      const yy = -360 + i * 190;
      g += `<line x1="-320" y1="${yy + 80}" x2="320" y2="${yy + 80}" stroke="#d7d9e0" stroke-width="3"/>` + E.avatar(-250, yy, 60, { bg: c.bg || '#cfe0ff', shirt: c.shirt || '#3fa2ff' }) + T(-160, yy - 6, c.name, 50, '#111', 'Archivo Black', 'start') + T(-160, yy + 46, c.sub || '', 32, '#888', 'Archivo Black', 'start');
      if (c.xAt != null && t > c.xAt) { const k = back(cl((t - c.xAt) / 0.2)); g += `<g transform="translate(230 ${yy}) scale(${k}) rotate(-8)"><path d="M-60 -60 L60 60 M60 -60 L-60 60" stroke="#ff2d55" stroke-width="26" stroke-linecap="round"/></g>`; }
    });
    return g + '</g>';
  };
  // instant photo (polaroid) with any inner drawing clipped to the photo area. inner(t) draws in 1080x1920 space and is scaled into the frame
  E.polaroid = (x, y, s, t, inner, o = {}) => {
    const id = o.id || 'pol' + Math.round(x + y);
    return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s})" filter="url(#sh)"><rect x="-300" y="-330" width="600" height="700" rx="10" fill="#fbfbf6" stroke="#ddd" stroke-width="4"/>
      <clipPath id="${id}"><rect x="-260" y="-290" width="520" height="520"/></clipPath><g clip-path="url(#${id})"><rect x="-260" y="-290" width="520" height="520" fill="${o.bg || '#e9d2b0'}"/><g transform="translate(-260 -290) scale(${520 / 1080}) translate(0 ${o.dy || -700})">${inner(t)}</g></g>
      ${o.caption ? T(0, 320, o.caption, 44, '#333', 'Comic Relief', 'middle', 'font-weight="bold"') : ''}</g>`;
  };
  // warm room inside the lit house: every lamp on, stopped wall clock (11:59), old armchair, dark window
  E.extraBG.litRoom = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#e8c77a"/><g opacity="0.15" fill="#8a5a1a">${[...Array(20)].map((_, i) => `<rect x="${-400 + i * 100}" y="-400" width="40" height="1700"/>`).join('')}</g>`;
    g += `<rect x="-400" y="1300" width="1880" height="1100" fill="#7a4e30"/><rect x="-400" y="1290" width="1880" height="20" fill="#4e3020"/>`;
    g += `<rect x="640" y="320" width="300" height="400" fill="#05060b" stroke="#f4ecdc" stroke-width="18"/><line x1="790" y1="320" x2="790" y2="720" stroke="#f4ecdc" stroke-width="10"/>`;
    g += E.stoppedClock(330, 420, 1);
    [[-20, 1300, 1], [1100, 1300, 1], [250, 1300, 0.8], [880, 1300, 0.8]].forEach(([x, y, s]) => g += E.lamp(x, y, s));
    g += `<ellipse cx="540" cy="900" rx="900" ry="700" fill="#fff3c4" opacity="0.25"/>`;
    return g;
  };
  // wall clock frozen at 11:59
  E.stoppedClock = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><circle r="130" fill="#fbf6ea" stroke="#5e3c26" stroke-width="16"/>${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<rect x="-5" y="-118" width="10" height="${i % 3 ? 16 : 28}" fill="#333" transform="rotate(${i * 30})"/>`; }).join('')}<rect x="-7" y="-80" width="14" height="86" rx="7" fill="#111" transform="rotate(-0.5)"/><rect x="-5" y="-108" width="10" height="114" rx="5" fill="#111" transform="rotate(-6)"/><circle r="12" fill="#c0392b"/></g>`;
  // floor lamp (foot at x,y), lit
  E.lamp = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-640" rx="260" ry="200" fill="#fff3c4" opacity="0.35"/><rect x="-10" y="-600" width="20" height="600" fill="#3a2a1e"/><ellipse cx="0" cy="0" rx="80" ry="18" fill="#3a2a1e"/><path d="M-110 -560 l40 -150 h140 l40 150z" fill="#fff0b0" stroke="#c9a14a" stroke-width="6"/></g>`;
  // sleeping girl in a white nightgown with long hair, floating and glowing (the one "calling" everyone)
  E.glowGirl = (x, y, s, t, o = {}) => {
    const fl = Math.sin(t * 1.6) * 14, p = 0.75 + 0.25 * Math.sin(t * 4);
    const halo = `<ellipse cx="${x}" cy="${y - 420 * s + fl}" rx="${380 * s}" ry="${520 * s}" fill="#fff6c8" opacity="${0.35 * p}"/><ellipse cx="${x}" cy="${y - 420 * s + fl}" rx="${230 * s}" ry="${380 * s}" fill="#fffbe6" opacity="${0.35 * p}"/>`;
    const hair = `<g transform="translate(${x} ${y + fl}) scale(${s})"><path d="M-110 -700 q-30 200 -10 330 h240 q20 -130 -10 -330z" fill="${o.hair || '#6b4426'}"/></g>`;
    const body = E.sleepwalker(x, y + fl, s, t, Object.assign({ pj: '#f7f4ff', hair: o.hair || '#6b4426', open: o.open, stare: o.stare }, o.sw || {}));
    return halo + hair + body + `<ellipse cx="${x}" cy="${y + 30 * s}" rx="${110 * s}" ry="${18 * s}" fill="#000" opacity="0.2"/>`;
  };

  /* ---------- added 2026-12-13 (d02p03 Sam's family party / s02p05 smashing the lights) ---------- */
  // litRoom without the lamps and glow (draw lamps yourself with E.lampX so they can break)
  E.extraBG.litRoomBare = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#e8c77a"/><g opacity="0.15" fill="#8a5a1a">${[...Array(20)].map((_, i) => `<rect x="${-400 + i * 100}" y="-400" width="40" height="1700"/>`).join('')}</g>`;
    g += `<rect x="-400" y="1300" width="1880" height="1100" fill="#7a4e30"/><rect x="-400" y="1290" width="1880" height="20" fill="#4e3020"/>`;
    g += `<rect x="640" y="320" width="300" height="400" fill="#05060b" stroke="#f4ecdc" stroke-width="18"/><line x1="790" y1="320" x2="790" y2="720" stroke="#f4ecdc" stroke-width="10"/>`;
    return g;
  };
  // floor lamp that can be smashed at brokenAt (lit before, dark tilted shade + flying shards after)
  E.lampX = (x, y, s, t, brokenAt = 1e9) => {
    if (t < brokenAt) return E.lamp(x, y, s);
    const d = t - brokenAt; let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-600" width="20" height="600" fill="#3a2a1e" transform="rotate(${Math.min(1, d / 0.3) * 8} 0 0)"/><ellipse cx="0" cy="0" rx="80" ry="18" fill="#3a2a1e"/><path d="M-110 -560 l40 -150 h140 l40 150z" fill="#4a4a3a" stroke="#222" stroke-width="6" transform="rotate(${Math.min(1, d / 0.3) * 25} 0 -600)"/>`;
    if (d < 0.9) for (let i = 0; i < 10; i++) { const a = rnd(i + 31) * Math.PI * 2, r = d * (300 + rnd(i) * 300); g += `<polygon points="0,-24 14,10 -12,14" fill="#fff6c8" opacity="${1 - d / 0.9}" transform="translate(${Math.cos(a) * r} ${-620 + Math.sin(a) * r + d * d * 600}) rotate(${i * 50 + d * 400})"/>`; }
    return g + '</g>';
  };
  // wall clock showing h:m (12h)
  E.wallClock = (x, y, s, h, m) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><circle r="130" fill="#fbf6ea" stroke="#5e3c26" stroke-width="16"/>${[...Array(12)].map((_, i) => `<rect x="-5" y="-118" width="10" height="${i % 3 ? 16 : 28}" fill="#333" transform="rotate(${i * 30})"/>`).join('')}<rect x="-7" y="-80" width="14" height="86" rx="7" fill="#111" transform="rotate(${(h % 12) * 30 + m * 0.5})"/><rect x="-5" y="-108" width="10" height="114" rx="5" fill="#111" transform="rotate(${m * 6})"/><circle r="12" fill="#c0392b"/></g>`;
  // lit windows + door on house i (0..4) of streetNight, k 0..1
  E.houseLights = (t, i, k = 1) => { const L = [[-300, 520], [60, 460], [440, 540], [820, 480], [1180, 520]][i], x = L[0], w = L[1], y = 620 + (i % 2) * 30, p = (0.85 + 0.15 * Math.sin(t * 5 + i)) * k;
    return `<g opacity="${p}"><rect x="${x + 60}" y="${y + 90}" width="110" height="120" fill="#ffe7a0"/><rect x="${x + w - 190}" y="${y + 90}" width="110" height="120" fill="#ffe7a0"/><rect x="${x + w / 2 - 60}" y="${y + 300}" width="100" height="220" fill="#fff3c4"/><ellipse cx="${x + w / 2 - 10}" cy="${y + 240}" rx="${w * 0.75}" ry="330" fill="#ffe7a0" opacity="0.12"/></g>`; };
  // globe whose city lights come back ON at tOn (flicker just before)
  E.globeOn = (t, tOn) => t < tOn - 0.3 ? E.globeLights(t, -1) : t < tOn ? E.globeLights(t, Math.floor(t * 20) % 2 ? -1 : 1e9) : E.globeLights(t, 1e9);
  // mistletoe hanging from the ceiling (top of string at x,y)
  E.mistletoe = (x, y, s, t) => { const sw = Math.sin(t * 2) * 5;
    return `<g transform="translate(${x} ${y}) rotate(${sw}) scale(${s})" filter="url(#sh)"><line x1="0" y1="-400" x2="0" y2="0" stroke="#d6283c" stroke-width="8"/><path d="M-30 -10 q30 30 60 0" stroke="#d6283c" stroke-width="18" fill="none"/>
      <ellipse cx="-60" cy="40" rx="70" ry="28" fill="#2f8f4e" transform="rotate(-30 -60 40)"/><ellipse cx="60" cy="40" rx="70" ry="28" fill="#2f8f4e" transform="rotate(30 60 40)"/><ellipse cx="-30" cy="80" rx="60" ry="24" fill="#1f7a46" transform="rotate(-60 -30 80)"/><ellipse cx="30" cy="80" rx="60" ry="24" fill="#1f7a46" transform="rotate(60 30 80)"/>
      <circle cx="-14" cy="40" r="15" fill="#fff" stroke="#bbb" stroke-width="3"/><circle cx="14" cy="44" r="15" fill="#fff" stroke="#bbb" stroke-width="3"/><circle cx="0" cy="62" r="15" fill="#fff" stroke="#bbb" stroke-width="3"/></g>`; };
  // incoming video call screen. o: {title, sub, y, s, at}
  E.callScreen = (t, o = {}) => { const x = o.x || 540, y = o.y || 1000, s = o.s || 1, ring = (t * 1.5) % 1;
    let g = `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="#1b2a1f"/>`;
    g += T(0, -560, 'Incoming video call...', 40, '#b9e4c4', 'Archivo Black');
    g += `<circle cx="0" cy="-260" r="${170 + ring * 90}" fill="none" stroke="#3ee07a" stroke-width="${8 * (1 - ring)}" opacity="${1 - ring}"/><circle cx="0" cy="-260" r="170" fill="#7c4fb0"/>` + T(0, -220, (o.emoji || '32'), 120, '#fff', 'Anton');
    g += T(0, 30, o.title || 'THE FAMILY', 84, '#fff', 'Anton') + T(0, 100, o.sub || '', 38, '#b9e4c4', 'Archivo Black');
    g += `<g transform="translate(-170 450)"><circle r="90" fill="#ff2d55"/><path d="M-50 10 q50 -40 100 0" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round"/></g>`;
    g += `<g transform="translate(170 ${450 + Math.sin(t * 12) * 8})"><circle r="90" fill="#3ee07a"/><rect x="-46" y="-30" width="62" height="60" rx="12" fill="#fff"/><polygon points="20,-14 50,-32 50,32 20,14" fill="#fff"/></g>`;
    return g + '</g>'; };
  // grandpa: girl body, short white hair, glasses, big mustache. o.top sweater color
  E.grandpa = (x, y, s, t, o = {}) => E.girl(x, y, s, t, Object.assign({ hair: '#eeeeee', top: '#2f5fa0', short: true, look: o.look || 'neutral',
    head: `<g fill="none" stroke="#333" stroke-width="7"><rect x="-80" y="-30" width="64" height="48" rx="12"/><rect x="16" y="-30" width="64" height="48" rx="12"/><path d="M-16 -8 h32"/></g><path d="M-60 40 q30 -26 60 -6 q30 -20 60 6 q-30 22 -60 6 q-30 16 -60 -6z" fill="#eeeeee" stroke="#bbb" stroke-width="4"/>` }, o));
  // matching ugly Christmas sweater stripe band to put over a character's chest (x center, y top), w width
  E.sweaterBand = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="40" fill="#fff" opacity="0.9"/>${[...Array(Math.floor(w / 50))].map((_, i) => `<polygon points="${x - w / 2 + 25 + i * 50},${y + 6} ${x - w / 2 + 40 + i * 50},${y + 34} ${x - w / 2 + 10 + i * 50},${y + 34}" fill="#1f7a46"/>`).join('')}`;

  /* ---------- added 2026-12-13 (series T "In This Town": blocky characters, town houses with switchable lights) ---------- */
  // blocky toy-style person (generic, no brand). feet at (x,y). o: {skin, shirt, pants, hair, face:'smile'|'shock'|'sad'|'smug'|'happy', flip, wave, hat}
  E.blocky = (x, y, s, t, o = {}) => {
    const sk = o.skin || '#f2c9a0', sh = o.shirt || '#3fa2ff', pa = o.pants || '#2b3550', hair = o.hair || '#3a2a1e', bob = Math.sin(t * 2.6 + (o.ph || 0)) * 5, f = o.face || 'smile';
    const eyes = f === 'shock' ? `<circle cx="-34" cy="-10" r="16" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="34" cy="-10" r="16" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="-34" cy="-10" r="6" fill="#111"/><circle cx="34" cy="-10" r="6" fill="#111"/>`
      : f === 'happy' ? `<path d="M-50 -8 q16 -18 32 0 M18 -8 q16 -18 32 0" stroke="#111" stroke-width="8" fill="none" stroke-linecap="round"/>`
      : f === 'smug' ? `<rect x="-50" y="-16" width="30" height="10" rx="5" fill="#111"/><rect x="20" y="-16" width="30" height="10" rx="5" fill="#111"/>`
      : `<ellipse cx="-34" cy="-10" rx="10" ry="14" fill="#111"/><ellipse cx="34" cy="-10" rx="10" ry="14" fill="#111"/>`;
    const mouth = f === 'shock' ? `<ellipse cx="0" cy="42" rx="18" ry="22" fill="#5a1d17"/>` : f === 'sad' ? `<path d="M-26 50 q26 -22 52 0" stroke="#5a1d17" stroke-width="8" fill="none" stroke-linecap="round"/>`
      : f === 'smug' ? `<path d="M-22 40 q30 10 50 -10" stroke="#5a1d17" stroke-width="8" fill="none" stroke-linecap="round"/>` : `<path d="M-34 30 q34 34 68 0z" fill="#5a1d17"/>`;
    const wave = o.wave ? Math.sin(t * 10) * 25 : 0;
    return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})"><ellipse cx="0" cy="0" rx="150" ry="24" fill="#000" opacity="0.25"/>
      <rect x="-80" y="-250" width="74" height="250" rx="10" fill="${pa}"/><rect x="6" y="-250" width="74" height="250" rx="10" fill="${pa}"/><rect x="-84" y="-30" width="82" height="34" rx="10" fill="#222"/><rect x="2" y="-30" width="82" height="34" rx="10" fill="#222"/>
      <rect x="-100" y="-520" width="200" height="290" rx="18" fill="${sh}"/>${o.stripe ? `<rect x="-100" y="-420" width="200" height="40" fill="${o.stripe}"/>` : ''}
      <rect x="-170" y="-510" width="66" height="230" rx="18" fill="${sh}"/><rect x="-166" y="-300" width="58" height="56" rx="12" fill="${sk}"/>
      <g transform="rotate(${-wave} 137 -500)"><rect x="104" y="-510" width="66" height="230" rx="18" fill="${sh}"/><rect x="108" y="-300" width="58" height="56" rx="12" fill="${sk}"/></g>
      <g transform="translate(0 ${-640 + bob})">${o.long ? `<rect x="-128" y="-104" width="52" height="290" rx="24" fill="${hair}"/><rect x="76" y="-104" width="52" height="290" rx="24" fill="${hair}"/>` : ''}<rect x="-100" y="-100" width="200" height="190" rx="34" fill="${sk}"/>${o.bald ? '' : `<rect x="-106" y="-112" width="212" height="70" rx="28" fill="${hair}"/>`}${eyes}${mouth}
        ${o.beard ? `<path d="M-104 0 q0 150 104 170 q104 -20 104 -170 q-30 40 -104 40 q-74 0 -104 -40z" fill="#fff" stroke="#ddd" stroke-width="5"/><path d="M-50 30 q50 -20 100 0" stroke="#fff" stroke-width="22" stroke-linecap="round"/>` : ''}
        ${o.hat ? `<path d="M-110 -80 q20 -120 140 -110 q60 10 90 90z" fill="#d6283c"/><rect x="-118" y="-96" width="236" height="40" rx="20" fill="#fff"/><circle cx="130" cy="-100" r="26" fill="#fff"/>` : ''}${o.sweat ? `<path d="M104 -40 q14 24 0 36 q-14 -12 0 -36z" fill="#8fd3ff" stroke="#3a8fd6" stroke-width="4"/>` : ''}</g></g>`;
  };
  // Santa (generic folk figure, blocky): red suit, white beard, hat
  E.santa = (x, y, s, t, o = {}) => E.blocky(x, y, s, t, Object.assign({ shirt: '#d6283c', pants: '#d6283c', stripe: '#111', skin: '#f2c9a0', hair: '#eee', beard: true, hat: true, face: o.face || 'smile' }, o));
  // snowy town at night: sky, moon, stars, snow ground. houses are drawn with E.townHouse on top
  E.extraBG.townNight = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="1700" fill="#0a1030"/><circle cx="830" cy="230" r="80" fill="#eef2ff" opacity="0.95"/>`;
    for (let i = 0; i < 60; i++) g += `<circle cx="${rnd(i) * 1480 - 200}" cy="${rnd(i + 7) * 900 - 300}" r="${1.5 + rnd(i + 3) * 2.5}" fill="#fff" opacity="${0.3 + rnd(i + 5) * 0.6}"/>`;
    g += `<path d="M-400 900 q300 -120 600 -40 q300 -100 600 -20 q300 -80 700 20 v1500 h-1900z" fill="#141c40"/>`;
    g += `<rect x="-400" y="1330" width="1880" height="1100" fill="#dfe6f5"/><rect x="-400" y="1330" width="1880" height="30" fill="#fff"/>`;
    return g;
  };
  // town house: ground line y, width 400*s. o.lights = [upL, upR, downL, downR, door] each 0..1 (1 = lit); o.wall, o.roof, o.xmas (string lights on roof edge when lit), o.glow
  E.townHouse = (x, y, s, t, o = {}) => {
    const L = o.lights || [1, 1, 1, 1, 1], wall = o.wall || '#b5654a', roof = o.roof || '#5a2f2a';
    const win = (wx, wy, k) => `<rect x="${wx}" y="${wy}" width="90" height="90" rx="6" fill="#141a33" stroke="#f4ecdc" stroke-width="8"/>${k > 0 ? `<rect x="${wx}" y="${wy}" width="90" height="90" rx="6" fill="#ffe27a" opacity="${k}"/><ellipse cx="${wx + 45}" cy="${wy + 45}" rx="110" ry="100" fill="#ffe7a0" opacity="${0.18 * k}"/>` : ''}<line x1="${wx + 45}" y1="${wy}" x2="${wx + 45}" y2="${wy + 90}" stroke="#f4ecdc" stroke-width="5"/>`;
    const lit = L.reduce((a, b) => a + b, 0) / L.length;
    let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
    if (lit > 0 && o.glow !== false) g += `<ellipse cx="0" cy="-260" rx="${330 + 60 * lit}" ry="300" fill="#ffe7a0" opacity="${0.16 * lit}"/>`;
    g += `<rect x="-200" y="-420" width="400" height="420" fill="${wall}" stroke="#2a1a16" stroke-width="8"/><polygon points="-240,-420 0,-620 240,-420" fill="${roof}" stroke="#2a1a16" stroke-width="8"/><path d="M-240 -420 L0 -620 L240 -420" stroke="#fff" stroke-width="18" fill="none" opacity="0.85"/>`;
    g += win(-150, -370, L[0]) + win(60, -370, L[1]) + win(-150, -210, L[2]) + win(60, -210, L[3]);
    g += `<rect x="-35" y="-150" width="80" height="150" fill="#3a2418" stroke="#2a1a16" stroke-width="6"/>${L[4] > 0 ? `<rect x="-35" y="-150" width="80" height="150" fill="#fff3c4" opacity="${L[4] * 0.9}"/>` : ''}`;
    if (o.xmas && lit > 0) for (let i = 0; i < 9; i++) { const k = i / 8, px = -240 + 480 * k, py = -420 - 200 * (1 - Math.abs(k - 0.5) * 2); g += `<circle cx="${px}" cy="${py}" r="11" fill="${['#ff2d55', '#ffd23f', '#3ee07a', '#3fa2ff'][i % 4]}" opacity="${(0.6 + 0.4 * Math.sin(t * 6 + i)) * Math.min(1, lit * 1.5)}"/>`; }
    if (o.label) g += `<g transform="translate(0 -700)"><rect x="-150" y="-40" width="300" height="70" rx="20" fill="#111" opacity="0.8"/><text x="0" y="12" text-anchor="middle" font-family="Anton" font-size="44" fill="#fff">${esc(o.label)}</text></g>`;
    return g + '</g>';
  };
  // light switch "click": light window k going 1 -> 0 at t0 (with a brief flicker)
  E.offAt = (t, t0) => t < t0 ? 1 : t < t0 + 0.15 ? (Math.floor(t * 40) % 2 ? 1 : 0) : 0;
  // sleigh + reindeer silhouette crossing the sky (k 0..1 progress)
  E.sleigh = (k, y = 260) => { const x = -300 + 1700 * k; return `<g transform="translate(${x} ${y + Math.sin(k * 9) * 20})" fill="#05060b" opacity="0.92">${[0, 1, 2].map(i => `<g transform="translate(${-140 * (i + 1)} -10)"><ellipse cx="0" cy="0" rx="50" ry="20"/><rect x="-40" y="10" width="8" height="40"/><rect x="30" y="10" width="8" height="40"/><path d="M40 -10 l20 -30 l10 6 l-10 0 l14 -16"  stroke="#05060b" stroke-width="6" fill="none"/></g>`).join('')}<path d="M-20 -30 h160 q20 60 -30 70 h-140 q-30 0 -20 -20z"/><path d="M-60 50 h220 q30 0 40 -20" stroke="#05060b" stroke-width="8" fill="none"/></g>`; };

  /* ---------- d02p04 / s03p01 ---------- */
  // connected video call on a phone: big tile (main) + small tiles. o: {title, main:(svg drawn around 0,0 in a 640x700 tile), tiles:[{bg,hair,shirt,long}], sub, x,y,s, live}
  E.videoCall = (t, o = {}) => { const x = o.x || 540, y = o.y || 1000, s = o.s || 1, id = o.id || 'vc';
    let g = `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="#101418"/>`;
    g += `<clipPath id="${id}c"><rect x="-320" y="-560" width="640" height="760" rx="30"/></clipPath><rect x="-320" y="-560" width="640" height="760" rx="30" fill="${o.mainBg || '#cfa9e8'}"/><g clip-path="url(#${id}c)">${o.main || ''}</g>`;
    g += T(0, -600, o.title || 'THE FAMILY', 40, '#fff', 'Anton') + `<circle cx="-280" cy="-612" r="10" fill="#ff2d55" opacity="${Math.floor(t * 2) % 2 ? 1 : 0.4}"/>`;
    (o.tiles || []).slice(0, 6).forEach((tl, i) => { const cx = -265 + (i % 3) * 265 + (i % 3 === 1 ? 0 : 0), cy = 300 + Math.floor(i / 3) * 0; const tx = -320 + i * 108;
      g += `<rect x="${tx}" y="240" width="100" height="120" rx="14" fill="${tl.bg || '#2a3550'}"/>` + E.avatar(tx + 50, 305, 42, tl); });
    g += T(0, 430, o.sub || '32 people watching', 36, '#b9e4c4', 'Archivo Black');
    g += `<g transform="translate(0 560)"><circle r="80" fill="#ff2d55"/><path d="M-44 8 q44 -36 88 0" stroke="#fff" stroke-width="20" fill="none" stroke-linecap="round"/></g>`;
    return g + '</g>'; };
  // doorbell camera live view on a phone. o: {inner (svg in a 640x900 tile centered at 0,0), clock, x,y,s, label}
  E.doorCam = (t, o = {}) => { const x = o.x || 540, y = o.y || 1000, s = o.s || 1, id = o.id || 'dc', rec = Math.floor(t * 2) % 2;
    let g = `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-380" y="-720" width="760" height="1440" rx="80" fill="#0c0c10" stroke="#2b2b33" stroke-width="10"/><rect x="-350" y="-680" width="700" height="1360" rx="52" fill="#0b0f14"/>`;
    g += T(-300, -600, o.label || 'FRONT DOOR', 40, '#fff', 'Anton', 'start') + `<circle cx="210" cy="-614" r="12" fill="#ff2d55" opacity="${rec ? 1 : 0.3}"/>` + T(235, -600, 'LIVE', 36, '#ff2d55', 'Anton', 'start');
    g += `<clipPath id="${id}c"><rect x="-320" y="-540" width="640" height="900" rx="26"/></clipPath><g clip-path="url(#${id}c)"><rect x="-320" y="-540" width="640" height="900" fill="#2a3340"/>`;
    // porch: wall, door frame edge, porch light glow, floor
    g += `<rect x="-320" y="-540" width="640" height="900" fill="#3a4658"/><rect x="-320" y="160" width="640" height="200" fill="#20262f"/><ellipse cx="-200" cy="-420" rx="260" ry="220" fill="#ffe7a0" opacity="0.18"/><rect x="-230" y="-470" width="50" height="70" rx="10" fill="#ffe7a0" opacity="0.8"/>`;
    g += (o.inner || '') + `<rect x="-320" y="-540" width="640" height="900" fill="#9fe0b0" opacity="0.08"/>`;
    // fisheye vignette + scanline
    g += `<rect x="-320" y="-540" width="640" height="900" fill="url(#gVig)" opacity="0.9"/><rect x="-320" y="${-540 + ((t * 260) % 900)}" width="640" height="6" fill="#fff" opacity="0.07"/></g>`;
    g += T(-300, 420, o.clock || '03:12:07 AM', 46, '#fff', 'Anton', 'start') + T(300, 420, 'Motion detected', 30, '#ffe14a', 'Archivo Black', 'end');
    g += `<rect x="-300" y="470" width="600" height="110" rx="55" fill="#1c6fe0"/>` + T(0, 543, o.btn || 'Talk', 46, '#fff', 'Anton');
    return g + '</g>'; };
  // a body-shaped lump under the blanket of bedroomNight's bed (breathing), hair on the pillow
  E.bedLump = (t, o = {}) => { const b = Math.sin(t * 2.2) * 10, dx = o.dx || 0;
    return `<g transform="translate(${dx} 0)">${dx ? `<rect x="-220" y="1060" width="720" height="300" rx="30" fill="#2a3a6e"/><rect x="-250" y="880" width="60" height="480" rx="14" fill="#3b2c22"/><rect x="-200" y="960" width="220" height="90" rx="30" fill="#dfe4f5" opacity="0.6"/>` : ''}<path d="M-160 1110 q40 ${-200 - b} 220 ${-190 - b} q170 0 300 ${70 - b * 0.5} q50 30 60 120 h-580z" fill="${o.c || '#3a4c8a'}" stroke="#1b2340" stroke-width="8"/><path d="M-60 1000 q120 -40 260 0" stroke="#5a6caa" stroke-width="10" fill="none" opacity="0.6"/><ellipse cx="-120" cy="1010" rx="95" ry="60" fill="${o.hair || '#3b2416'}"/>${o.eye ? `<ellipse cx="-80" cy="1030" rx="22" ry="16" fill="#f4f7ff"/><circle cx="-80" cy="1030" r="7" fill="#ff2d55"/><ellipse cx="-80" cy="1030" rx="40" ry="30" fill="#ff2d55" opacity="${0.15 + 0.1 * Math.sin(t * 8)}"/>` : ''}</g>`; };
  /* ---------- added 2026-12-15 (d02p05 broken heart / s03p02 bed seen from above) ---------- */
  // heart that cracks in two: k 0 = whole, 1 = halves apart and tilted
  E.brokenHeart = (x, y, s, t, k = 0) => { const d = 60 * k, r = 14 * k, pulse = 1 + 0.05 * Math.sin(t * 9) * (1 - k);
    const half = (sx) => `<g transform="translate(${sx * d} ${10 * k}) rotate(${sx * r})"><clipPath id="bh${sx > 0 ? 'r' : 'l'}${Math.round(x)}"><path d="${sx < 0 ? 'M-260 -260 H0 L-30 -110 L25 -30 L-20 40 L0 140 H-260z' : 'M260 -260 H0 L-30 -110 L25 -30 L-20 40 L0 140 H260z'}"/></clipPath><g clip-path="url(#bh${sx > 0 ? 'r' : 'l'}${Math.round(x)})"><path d="M0 120 C-220 -20 -140 -200 0 -90 C140 -200 220 -20 0 120Z" fill="#ff2d55" stroke="#fff" stroke-width="12"/></g></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s * pulse})" filter="url(#sh)">${half(-1)}${half(1)}${k > 0.05 ? '' : ''}</g>`; };
  // bed seen from above, filling the frame; a person (E.sleepwalker opts in o.who, null = empty bed) lies under the blanket.
  // o.pull 0 = blanket over the head, 1 = pulled down to the chest. o.c blanket color
  E.bedTop = (t, o = {}) => { const pull = o.pull == null ? 1 : o.pull, top = 470 + 400 * pull, c = o.c || '#3a4c8a';
    let g = `<rect x="-400" y="-400" width="1880" height="2720" fill="#141a30"/><rect x="150" y="330" width="780" height="1520" rx="34" fill="#3b2c22"/><rect x="170" y="420" width="740" height="1400" rx="26" fill="#dfe4f5" opacity="0.75"/><rect x="150" y="300" width="780" height="110" rx="30" fill="#4a3829"/>`;
    g += `<rect x="290" y="460" width="500" height="200" rx="70" fill="#eef1fa"/><path d="M320 560 q220 40 440 0" stroke="#c9cfe3" stroke-width="8" fill="none"/>`;
    if (o.who) g += E.sleepwalker(540, 1380, 1.12, t, Object.assign({ ph: 2 }, o.who));
    g += `<path d="M170 ${top + 30} q0 -40 40 -40 h660 q40 0 40 40 V1820 H170z" fill="${c}" stroke="#1b2340" stroke-width="8"/><rect x="170" y="${top - 10}" width="740" height="70" rx="30" fill="#5a6caa"/><path d="M260 ${top + 200} q280 -60 560 0 M240 ${top + 420} q300 -50 600 0" stroke="#2c3b70" stroke-width="10" fill="none" opacity="0.6"/>`;
    return g + `<rect x="-400" y="-400" width="1880" height="2720" fill="#000" opacity="${o.dark == null ? 0.25 : o.dark}"/>`; };
  /* ---------- added 2026-12-15: format v6 "Rules of the Town" kit ---------- */
  // gym: concrete wall, mirror, rubber floor, dumbbell rack
  E.extraBG.gym = () => {
    let g = `<rect x="-400" y="-400" width="1880" height="2100" fill="#4a4f5c"/><rect x="-400" y="-400" width="1880" height="2100" fill="url(#gVig)" opacity="0.3"/>`;
    g += `<rect x="60" y="260" width="960" height="900" fill="#9fb3c8" stroke="#2b2f3a" stroke-width="18"/><path d="M160 300 l200 820 M420 300 l120 500" stroke="#fff" stroke-width="14" opacity="0.25"/>`;
    g += T(540, 210, 'NO PAIN NO GAIN', 70, '#ffd23f', 'Anton');
    g += `<rect x="-400" y="1500" width="1880" height="900" fill="#1e2128"/>${[...Array(12)].map((_, i) => `<rect x="${-400 + i * 160}" y="1500" width="6" height="900" fill="#2b2f3a"/>`).join('')}`;
    g += `<rect x="-60" y="1250" width="1200" height="26" rx="8" fill="#222"/><rect x="-60" y="1276" width="30" height="230" fill="#222"/><rect x="1110" y="1276" width="30" height="230" fill="#222"/>`;
    for (let i = 0; i < 9; i++) { const x = 0 + i * 130; g += `<rect x="${x}" y="1210" width="90" height="22" rx="8" fill="#555"/><rect x="${x - 14}" y="1190" width="34" height="62" rx="10" fill="#111"/><rect x="${x + 70}" y="1190" width="34" height="62" rx="10" fill="#111"/>`; }
    return g;
  };
  // vertical measuring tape down the left edge (the series' signature). o.k opacity
  // o.g ground y (0 mark), o.ft pixels per foot
  E.tape = (t, o = {}) => { const g0 = o.g || 1480, st = (o.ft || 100) / 4; let g = `<g opacity="${o.k == null ? 1 : o.k}" filter="url(#sh)"><rect x="0" y="${g0 - 52 * st - 20}" width="74" height="${52 * st + 40}" fill="#ffd23f" stroke="#111" stroke-width="5"/>`;
    for (let i = 0; i <= 52; i++) { const y = g0 - i * st; g += `<rect x="0" y="${y}" width="${i % 4 === 0 ? 44 : 22}" height="5" fill="#111"/>`; if (i % 4 === 0 && i) g += T(56, y + 12, String(i / 4 * 1.0 | 0), 26, '#111', 'Anton'); }
    return g + '</g>'; };
  // height tag: "11 FT" style counter in a tilted pill
  E.heightTag = (x, y, label, o = {}) => { const w = Math.max(300, String(label).length * 40 + 60); return `<g transform="translate(${x} ${y}) rotate(${o.rot || -4})" filter="url(#sh)"><rect x="${-w / 2}" y="-62" width="${w}" height="104" rx="22" fill="${o.bg || '#111'}" stroke="${o.stroke || '#ffd23f'}" stroke-width="7"/>${T(0, 22, label, 72, o.color || '#ffd23f', 'Anton')}</g>`; };
  // arrow pointing down at something tiny, with a label above
  E.pointer = (x, y, label, t) => { const b = Math.sin(t * 8) * 10; return `<g transform="translate(${x} ${y - 60 + b})" filter="url(#sh)"><path d="M-26 -120 h52 v70 h34 l-60 60 l-60 -60 h34z" fill="#ff2d55" stroke="#fff" stroke-width="6"/>${T(0, -140, label, 60, '#fff', 'Anton')}</g>`; };
  // big sneaker (home of a tiny person)
  E.sneaker = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><path d="M-260 0 v-120 q0 -60 60 -70 l120 -20 q40 60 120 70 q160 20 210 80 q20 30 10 60z" fill="#f4f4f4" stroke="#111" stroke-width="10"/><rect x="-270" y="-30" width="540" height="40" rx="18" fill="#3fa2ff" stroke="#111" stroke-width="8"/><path d="M-120 -170 l60 70 M-80 -180 l60 70 M-40 -180 l60 70" stroke="#111" stroke-width="8"/><ellipse cx="-170" cy="-185" rx="70" ry="26" fill="#2b2b33"/></g>`;
  /* ---------- added 2026-12-15: drama kit (series W "The Toast") ---------- */
  // wedding reception hall: warm string lights, drapes, big projector screen (screen area x 140..940, y 170..690)
  E.extraBG.weddingHall = (o = {}) => {
    let g = `<rect x="-400" y="-400" width="1880" height="2800" fill="#3a2430"/>`;
    for (let i = 0; i < 9; i++) g += `<path d="M${-400 + i * 230} -400 q60 900 0 1900" stroke="#4d2f3d" stroke-width="90" fill="none" opacity="0.7"/>`;
    g += `<rect x="-400" y="1260" width="1880" height="1300" fill="#2a1a22"/><rect x="-400" y="1260" width="1880" height="16" fill="#5a3a48"/>`;
    for (let r = 0; r < 3; r++) { const y = 40 + r * 70; g += `<path d="M-400 ${y} q370 90 740 0 q370 90 740 0 q370 90 740 0" stroke="#22141a" stroke-width="3" fill="none"/>`; for (let i = 0; i < 24; i++) { const x = -390 + i * 80, yy = y + 30 * Math.sin((i % 9) / 9 * Math.PI) ; g += `<circle cx="${x}" cy="${yy + 12}" r="9" fill="#ffd98a"/><circle cx="${x}" cy="${yy + 12}" r="22" fill="#ffd98a" opacity="0.18"/>`; } }
    // projector screen
    g += `<rect x="120" y="150" width="840" height="560" rx="10" fill="#0d0d12"/><rect x="140" y="170" width="800" height="520" fill="${o.screen || '#e9eef7'}"/><rect x="520" y="110" width="40" height="40" fill="#0d0d12"/>`;
    // round tables with white cloths and candles
    [[-60, 1380], [320, 1430], [760, 1380], [1140, 1430]].forEach(([x, y]) => { g += `<ellipse cx="${x}" cy="${y}" rx="210" ry="60" fill="#f4eee6"/><path d="M${x - 210} ${y} v120 q210 60 420 0 v-120" fill="#e8dfd3"/><rect x="${x - 8}" y="${y - 70}" width="16" height="50" fill="#fff8e0"/><circle cx="${x}" cy="${y - 80}" r="10" fill="#ffcf5a"/><circle cx="${x}" cy="${y - 80}" r="34" fill="#ffcf5a" opacity="0.2"/>`; });
    return g;
  };
  // laptop slideshow mirrored on the screen: a message notification banner on top of a photo. msgs [{from, text, at}]
  E.screenMsgs = (t, msgs, o = {}) => { let g = `<g>`;
    if (o.photo !== false) g += `<rect x="140" y="170" width="800" height="520" fill="#f6d9e3"/><circle cx="430" cy="430" r="110" fill="#f0c19a"/><circle cx="650" cy="430" r="110" fill="#efbd97"/><path d="M300 690 q130 -200 260 0z M520 690 q130 -200 260 0z" fill="#fff"/>` + T(540, 650, 'EMILY + RYAN', 44, '#b03a5b', 'Comic Relief', 'middle', 'font-weight="bold"');
    let y = 190;
    msgs.forEach(m => { if (t < m.at) return; const k = back(cl((t - m.at) / 0.25)), lines = E.wrapText(m.text, 30), h = 70 + lines.length * 48;
      g += `<g transform="translate(540 ${y}) scale(${k}) translate(-540 ${-y})" filter="url(#sh)"><rect x="160" y="${y}" width="760" height="${h}" rx="26" fill="#f8f8fb" stroke="#c9cdd8" stroke-width="3"/><rect x="185" y="${y + 20}" width="56" height="56" rx="14" fill="#3ee07a"/>` + T(270, y + 56, m.from, 36, '#111', 'Archivo Black', 'start') + T(895, y + 56, 'now', 28, '#888', 'Archivo Black', 'end');
      lines.forEach((l, i) => g += T(190, y + 112 + i * 48, l, 40, '#222', 'Archivo Black', 'start')); g += `</g>`; y += h + 16; });
    return g + `</g>`; };
  // groom/men in suits: E.kevin with a white shirt + tie and a dark jacket on top
  E.suit = (k, t) => { const s = k.s || 1, x = k.x == null ? 540 : k.x, y = k.y == null ? 1655 : k.y, flip = k.flip ? -1 : 1, col = k.jacket || '#23263a';
    const body = E.kevin(Object.assign({ outfit: { greasy: 0, headset: false, clean: 1, shirt: true, tie: true } }, k), t);
    const jacket = `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) translate(-540 -1655)"><path d="M330 1360 q-20 -330 210 -370 l-50 60 l50 300 z" fill="${col}"/><path d="M750 1360 q20 -330 -210 -370 l50 60 l-50 300 z" fill="${col}"/>${k.flower ? '<circle cx="640" cy="1080" r="20" fill="#fff"/><circle cx="640" cy="1080" r="9" fill="#ffd23f"/>' : ''}</g>`;
    return body + jacket; };
  // marriage license (paper + 2 empty signature lines). o: rot, signed:{bride,groom}, torn (0..1 split), pen
  E.license = (x, y, s, t, o = {}) => { const tk = o.torn || 0, half = (side) => `<g transform="translate(${side * 60 * tk} ${18 * tk * side}) rotate(${side * 9 * tk})"><g clip-path="url(#licClip${side > 0 ? 'R' : 'L'})">
      <rect x="-190" y="-250" width="380" height="500" rx="8" fill="#fbf6e9" stroke="#b9a77a" stroke-width="6"/><rect x="-170" y="-230" width="340" height="460" fill="none" stroke="#d8c79a" stroke-width="3"/>
      ${T(0, -170, 'MARRIAGE', 46, '#7a5a2a', 'Anton')}${T(0, -120, 'LICENSE', 46, '#7a5a2a', 'Anton')}
      ${[-60, -25, 10].map(yy => `<rect x="-140" y="${yy}" width="280" height="8" rx="4" fill="#ddd0ae"/>`).join('')}
      <path d="M-150 120 h120 M30 120 h120" stroke="#555" stroke-width="4"/>${T(-90, 152, 'BRIDE', 22, '#777')}${T(90, 152, 'GROOM', 22, '#777')}
      <circle cx="0" cy="200" r="30" fill="#c0392b" opacity="0.85"/></g></g>`;
    return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${s})" filter="url(#sh)"><defs><clipPath id="licClipL"><polygon points="-200,-260 10,-260 -15,-60 20,60 -10,260 -200,260"/></clipPath><clipPath id="licClipR"><polygon points="10,-260 200,-260 200,260 -10,260 20,60 -15,-60"/></clipPath></defs>${half(-1)}${half(1)}
      ${o.pen ? `<g transform="translate(150 80) rotate(${-35 + 4 * Math.sin(t * 3)})"><rect x="-10" y="-120" width="20" height="200" rx="8" fill="#1a1a2a"/><polygon points="-10,80 10,80 0,110" fill="#c9a24a"/></g>` : ''}</g>`; };
  // name chip for who is speaking (drawn above the captions)
  E.speaker = (t, names, y = 1560) => { const w = ((window.TL && TL.words) || []).find(w => t >= w.t0 - 0.05 && t < w.t1 + 0.15); if (!w || !names[w.speaker]) return ''; const [n, c] = names[w.speaker];
    const wd = n.length * 26 + 60; return `<g filter="url(#sh)"><rect x="${540 - wd / 2}" y="${y - 44}" width="${wd}" height="60" rx="30" fill="${c}" stroke="#fff" stroke-width="4"/>${T(540, y - 2, n, 36, '#fff', 'Archivo Black')}</g>`; };
  // hall exit: big double doors with a green EXIT sign. open 0..1 (doors swing in), light spills out when open
  E.exitDoors = (x, y, s, t, o = {}) => { const op = Math.max(0, Math.min(1, o.open || 0)), w = 170 * (1 - 0.75 * op);
    return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><rect x="-210" y="-640" width="420" height="640" fill="#3a2418"/><rect x="-180" y="-610" width="360" height="610" fill="#fff6d8" opacity="${0.15 + 0.75 * op}"/>
      <rect x="-180" y="-610" width="${w}" height="610" fill="#7a4a2e" stroke="#2a1a10" stroke-width="6"/><rect x="${180 - w}" y="-610" width="${w}" height="610" fill="#7a4a2e" stroke="#2a1a10" stroke-width="6"/>
      ${op < 0.5 ? `<rect x="-40" y="-330" width="20" height="90" rx="8" fill="#d9b24a"/><rect x="20" y="-330" width="20" height="90" rx="8" fill="#d9b24a"/>` : ''}
      <rect x="-90" y="-730" width="180" height="70" rx="8" fill="#0f6b3a" stroke="#111" stroke-width="5"/>${T(0, -680, 'EXIT', 46, '#cfffdf', 'Anton')}</g>`; };
  // bank check. o: to, amount, from, memo, rot, k (0..1 unfold)
  E.check = (x, y, s, t, o = {}) => { const k = o.k == null ? 1 : Math.max(0, Math.min(1, o.k));
    return `<g transform="translate(${x} ${y}) rotate(${o.rot || -4}) scale(${s} ${s * (0.15 + 0.85 * k)})" filter="url(#sh)"><rect x="-330" y="-150" width="660" height="300" rx="14" fill="#e8f3ea" stroke="#5f8a6a" stroke-width="7"/>
      ${T(-300, -95, 'PAY TO THE ORDER OF', 24, '#4b6b54', 'Archivo Black', 'start')}${T(-300, -40, o.to || '', 44, '#1a2a6a', 'Comic Relief', 'start', 'font-weight="bold"')}<path d="M-300 -25 h420" stroke="#5f8a6a" stroke-width="3"/>
      <rect x="150" y="-85" width="160" height="62" rx="6" fill="#fff" stroke="#5f8a6a" stroke-width="4"/>${T(230, -40, o.amount || '', 36, '#c0392b', 'Anton')}
      ${T(-300, 40, 'MEMO:', 24, '#4b6b54', 'Archivo Black', 'start')}${T(-200, 40, o.memo || '', 32, '#1a2a6a', 'Comic Relief', 'start', 'font-weight="bold"')}
      ${T(300, 110, o.from || '', 40, '#1a2a6a', 'Comic Relief', 'end', 'font-style="italic" font-weight="bold"')}<path d="M40 120 h270" stroke="#5f8a6a" stroke-width="3"/></g>`; };
})();
