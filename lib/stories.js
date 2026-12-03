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
})();
