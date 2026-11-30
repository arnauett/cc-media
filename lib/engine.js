/* Chat Chooses animation engine v2 (deterministic, frame-by-frame SVG).
 * An episode's scene.html defines `EP` and includes this file. window.render(t) draws frame t.
 *
 * EP = {
 *   day: 1, totalDays: 30,
 *   shots: [ {from, to, bg:'basement'|'bathroom'|'office'|'street'|'kitchen'|'black',
 *             kevin:{x,y,s,expr,pose,outfit:{greasy,clean,towel,shirt,tie}, flip, look},
 *             kevin2?: second kevin-like char not supported -> use `extra(t)`,
 *             cam:{zoom:[z0,z1], cx, cy, shake}, trans:'whip'|'flash'|'zoom'|null, extra:(t,lt)=>svg } ],
 *   overlays: [ {type, from, to, ...props} ]   // see OVERLAYS below
 *   status: {life:[from,to,t0,t1], daysLeft, bank}  // optional persistent HUD values
 * }
 * TL (timeline injected by build.py): {lines, words:[{w,t0,t1,line,speaker}], env:{kevin:[...per frame]}, fps, total}
 */
(function () {
  const W = 1080, H = 1920;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = x => 1 - Math.pow(1 - cl(x), 3);
  const easeInOut = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = x => { x = cl(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // deterministic pseudo-random
  const rnd = n => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const E = window.ENGINE = { cl, lerp, easeOut, easeInOut, back, esc, rnd, W, H };

  /* ---------- fonts (repo /fonts) ---------- */
  (function () { const st = document.createElement('style'); st.textContent = "@font-face{font-family:'Press Start 2P';src:url('../../fonts/PressStart2P-Regular.ttf')}@font-face{font-family:'Luckiest Guy';src:url('../../fonts/LuckiestGuy-Regular.ttf')}"; document.head.appendChild(st);
    const pre = document.createElement('div'); pre.style.cssText = 'position:absolute;left:-999px;top:0;opacity:0'; pre.innerHTML = "<span style=\"font-family:'Press Start 2P'\">A</span><span style=\"font-family:'Luckiest Guy'\">A</span>"; document.body ? document.body.appendChild(pre) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(pre)); })();

  /* ---------- defs ---------- */
  const DEFS = `<defs>
  <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f45"/><stop offset="1" stop-color="#3a3555"/></linearGradient>
  <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3b36"/><stop offset="1" stop-color="#2e2422"/></linearGradient>
  <radialGradient id="gGlow" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#46e0ff" stop-opacity="0.32"/><stop offset="1" stop-color="#46e0ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity="0.35"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>
  <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4b3e"/><stop offset="1" stop-color="#d81f26"/></linearGradient>
  <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa2ff"/><stop offset="1" stop-color="#1c6fe0"/></linearGradient>
  <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ee07a"/><stop offset="1" stop-color="#17a84d"/></linearGradient>
  <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc3ff"/><stop offset="1" stop-color="#cfefff"/></linearGradient>
  <linearGradient id="gTile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ea"/><stop offset="1" stop-color="#8fc9d1"/></linearGradient>
  <linearGradient id="gOffice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3efe6"/><stop offset="1" stop-color="#dcd4c4"/></linearGradient>
  <radialGradient id="gSun" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#FFE65C"/><stop offset="0.6" stop-color="#FFC42E"/><stop offset="1" stop-color="#FF9F1C"/></radialGradient>
  <radialGradient id="gVig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#000" flood-opacity="0.55"/></filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="dof" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.2"/></filter>
  <filter id="softsh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <mask id="mHeadShade"><circle cx="540" cy="820" r="175" fill="#fff"/><circle cx="505" cy="785" r="178" fill="#000"/></mask>
  <mask id="mHeadRim"><circle cx="540" cy="820" r="175" fill="#fff"/><circle cx="552" cy="832" r="175" fill="#000"/></mask>
  <linearGradient id="gShadeR" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.32"/></linearGradient>
  <linearGradient id="gGrade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b" stop-opacity="0.22"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#3a4bff" stop-opacity="0.22"/></linearGradient>
  <radialGradient id="gKey" cx="0.35" cy="0.3" r="0.7"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.16"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
  </defs>`;

  /* ---------- backgrounds (static, in world coords 1080x1920) ---------- */
  const BG = {};
  BG.black = () => `<rect x="-400" y="-400" width="1880" height="2720" fill="#0b0b12"/>`;
  BG.basement = () => `
  <rect x="-400" y="-400" width="1880" height="1660" fill="url(#gWall)"/>
  <rect x="-400" y="1250" width="1880" height="1100" fill="url(#gFloor)"/>
  <g opacity="0.25" stroke="#1a1626" stroke-width="4"><line x1="-400" y1="1330" x2="1480" y2="1330"/><line x1="-400" y1="1450" x2="1480" y2="1450"/><line x1="-400" y1="1600" x2="1480" y2="1600"/><line x1="-400" y1="1790" x2="1480" y2="1790"/></g>
  <rect x="-400" y="1236" width="1880" height="22" fill="#1d1a2a"/>
  <rect x="760" y="300" width="230" height="140" rx="8" fill="#0f1730" stroke="#14111d" stroke-width="12"/><rect x="770" y="310" width="210" height="120" fill="#6d8fd6" opacity="0.55"/>
  <line x1="875" y1="300" x2="875" y2="440" stroke="#14111d" stroke-width="10"/>
  <polygon points="770,440 980,440 1120,1250 640,1250" fill="url(#gBeam)" opacity="0.5"/>
  <g transform="rotate(-5 170 420)"><rect x="80" y="300" width="190" height="260" fill="#ff3d7f"/><rect x="95" y="315" width="160" height="150" fill="#2a0b33"/><circle cx="175" cy="390" r="45" fill="#ffd23f"/></g>
  <g transform="rotate(3 330 300)"><rect x="285" y="230" width="120" height="150" fill="#45e0c8"/><polygon points="345,255 385,350 305,350" fill="#123"/></g>
  <rect x="40" y="760" width="230" height="16" fill="#1a1426"/>
  <rect x="60" y="705" width="34" height="55" rx="5" fill="#9cff3b"/><rect x="104" y="705" width="34" height="55" rx="5" fill="#ff4fb3"/><rect x="148" y="705" width="34" height="55" rx="5" fill="#9cff3b"/><rect x="192" y="705" width="34" height="55" rx="5" fill="#3be7ff"/>
  <ellipse cx="540" cy="900" rx="560" ry="560" fill="url(#gGlow)"/>
  <g filter="url(#sh)"><rect x="30" y="1440" width="300" height="60" rx="6" fill="#d9a066" stroke="#7a5230" stroke-width="5"/><rect x="45" y="1385" width="290" height="58" rx="6" fill="#e6b47a" stroke="#7a5230" stroke-width="5" transform="rotate(-3 190 1415)"/><rect x="25" y="1330" width="300" height="58" rx="6" fill="#d9a066" stroke="#7a5230" stroke-width="5" transform="rotate(4 175 1360)"/>
  <text x="175" y="1372" text-anchor="middle" font-family="Archivo Black" font-size="26" fill="#a8322a" transform="rotate(4 175 1360)">PIZZA</text></g>
  <g filter="url(#sh)"><rect x="860" y="1560" width="50" height="80" rx="8" fill="#9cff3b" transform="rotate(80 885 1600)"/><rect x="940" y="1500" width="50" height="80" rx="8" fill="#ff4fb3"/><rect x="800" y="1480" width="50" height="80" rx="8" fill="#9cff3b"/>
  <path d="M730 1780 q60 -90 160 -60 q90 -40 140 40 q20 60 -60 70 l-220 0 q-50 -10 -20 -50z" fill="#5b6b8c"/></g>`;
  BG.bathroom = () => {
    let tiles = '';
    for (let y = -400; y < 1300; y += 90) for (let x = -400; x < 1480; x += 90) tiles += `<rect x="${x + 2}" y="${y + 2}" width="86" height="86" fill="${(x / 90 + y / 90) % 2 ? '#c9eef1' : '#b6e2e7'}"/>`;
    return `<rect x="-400" y="-400" width="1880" height="1700" fill="#8fc9d1"/>${tiles}
  <rect x="-400" y="1280" width="1880" height="1100" fill="#e9e3d3"/><g opacity="0.35" stroke="#c9bfa8" stroke-width="4">${[...Array(12)].map((_, i) => `<line x1="${-400 + i * 160}" y1="1280" x2="${-400 + i * 160 - 120}" y2="2300"/>`).join('')}</g>
  <rect x="610" y="160" width="300" height="380" rx="20" fill="#dff6ff" stroke="#9aa9b3" stroke-width="14"/><path d="M640 200 l80 -10 M650 260 l140 -20" stroke="#fff" stroke-width="10" opacity="0.8"/>
  <rect x="-40" y="120" width="520" height="22" rx="11" fill="#9aa9b3"/>
  <path d="M-30 140 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 q60 30 0 60 L140 1150 L140 140z" fill="#ffd23f" opacity="0.95"/>
  <g fill="#ff9f1c" opacity="0.6"><circle cx="60" cy="300" r="22"/><circle cx="80" cy="560" r="22"/><circle cx="50" cy="820" r="22"/><circle cx="90" cy="1040" r="22"/></g>
  <rect x="700" y="1080" width="260" height="40" rx="12" fill="#f4f4f4" stroke="#9aa9b3" stroke-width="8"/><rect x="790" y="1120" width="80" height="200" fill="#f4f4f4" stroke="#9aa9b3" stroke-width="8"/>
  <rect x="760" y="1030" width="60" height="50" rx="10" fill="#ff8fb3"/><rect x="840" y="1010" width="40" height="70" rx="8" fill="#7fd3ff"/>`;
  };
  BG.office = () => `<rect x="-400" y="-400" width="1880" height="1700" fill="url(#gOffice)"/>
  <rect x="-400" y="1280" width="1880" height="1100" fill="#7a6a5a"/><rect x="-400" y="1270" width="1880" height="20" fill="#5a4c40"/>
  <rect x="640" y="200" width="360" height="460" fill="#a8dcff" stroke="#fff" stroke-width="18"/><line x1="820" y1="200" x2="820" y2="660" stroke="#fff" stroke-width="12"/><line x1="640" y1="430" x2="1000" y2="430" stroke="#fff" stroke-width="12"/>
  <g fill="#7fb6d9" opacity="0.7"><rect x="660" y="520" width="60" height="140"/><rect x="740" y="470" width="50" height="190"/><rect x="860" y="500" width="70" height="160"/></g>
  <rect x="80" y="260" width="240" height="170" fill="#fff" stroke="#c9bfa8" stroke-width="10"/><text x="200" y="335" text-anchor="middle" font-family="Archivo Black" font-size="28" fill="#2b2f45">EMPLOYEE</text><text x="200" y="375" text-anchor="middle" font-family="Archivo Black" font-size="28" fill="#2b2f45">OF THE MONTH</text><circle cx="200" cy="300" r="0" fill="#000"/>
  <path d="M60 1270 q-10 -120 30 -200 q30 50 10 200z M90 1270 q30 -160 90 -220 q0 120 -60 220z" fill="#3e9b4f"/><rect x="50" y="1180" width="90" height="100" rx="10" fill="#c76b3a"/>
  <rect x="-100" y="1150" width="1280" height="60" fill="#8a5a3a"/><rect x="-100" y="1200" width="1280" height="20" fill="#5e3c26"/>`;
  BG.street = () => `<rect x="-400" y="-400" width="1880" height="1700" fill="url(#gSky)"/>
  <circle cx="860" cy="260" r="90" fill="#fff2a8"/>
  <g fill="#fff" opacity="0.9"><ellipse cx="200" cy="230" rx="120" ry="40"/><ellipse cx="270" cy="200" rx="80" ry="50"/><ellipse cx="620" cy="380" rx="100" ry="34"/></g>
  <g><rect x="-100" y="700" width="420" height="560" fill="#e8c9a0"/><polygon points="-130,700 110,520 350,700" fill="#b2493a"/><rect x="60" y="1000" width="110" height="260" fill="#6b3f2a"/><rect x="200" y="820" width="90" height="90" fill="#bfe8ff" stroke="#fff" stroke-width="8"/>
  <rect x="700" y="760" width="460" height="500" fill="#a7c4d9"/><polygon points="670,760 930,590 1190,760" fill="#3b4f6b"/><rect x="760" y="860" width="100" height="100" fill="#fff6c8" stroke="#fff" stroke-width="8"/><rect x="900" y="1040" width="110" height="220" fill="#2b2f45"/>
  <rect x="380" y="980" width="16" height="280" fill="#6b6b6b"/><rect x="330" y="960" width="120" height="60" rx="8" fill="#2f8f4e"/><text x="390" y="1000" text-anchor="middle" font-family="Archivo Black" font-size="24" fill="#fff">MAPLE ST</text></g>
  <rect x="-400" y="1260" width="1880" height="160" fill="#cfcfcf"/><rect x="-400" y="1420" width="1880" height="900" fill="#555b66"/>
  <g fill="#f4e04d">${[...Array(8)].map((_, i) => `<rect x="${-380 + i * 260}" y="1650" width="140" height="16"/>`).join('')}</g>
  <path d="M-400 1260 h1880" stroke="#9a9a9a" stroke-width="10"/>`;
  BG.kitchen = () => `<rect x="-400" y="-400" width="1880" height="1700" fill="#f6e3b4"/>
  <g opacity="0.25" fill="#d9b56a">${[...Array(30)].map((_, i) => `<circle cx="${(i * 137) % 1480 - 200}" cy="${(i * 263) % 1300}" r="14"/>`).join('')}</g>
  <rect x="-400" y="1280" width="1880" height="1100" fill="#9b6b48"/><rect x="-400" y="900" width="1880" height="380" fill="#c98b5a"/><rect x="-400" y="880" width="1880" height="40" fill="#efe7d8"/>
  <rect x="700" y="300" width="300" height="580" rx="20" fill="#f4f4f4" stroke="#bbb" stroke-width="8"/><line x1="700" y1="560" x2="1000" y2="560" stroke="#bbb" stroke-width="8"/><rect x="960" y="380" width="16" height="120" rx="8" fill="#999"/><rect x="960" y="620" width="16" height="160" rx="8" fill="#999"/>
  <rect x="80" y="300" width="380" height="240" fill="#bfe8ff" stroke="#fff" stroke-width="16"/>`;

  /* ---------- Kevin ---------- */
  // Kevin is drawn in local coords with feet at y≈1655, head center (540,820). Pose 'sit' adds the gaming chair.
  function eyes(expr, blink, look) {
    const lx = look || 0;
    const pupils = (dy = 6, r = 16) => `<circle cx="${478 + lx}" cy="${806 + dy}" r="${r}" fill="#2a2a2a"/><circle cx="${602 + lx}" cy="${806 + dy}" r="${r}" fill="#2a2a2a"/><circle cx="${483 + lx}" cy="${800 + dy}" r="5" fill="#fff"/><circle cx="${607 + lx}" cy="${800 + dy}" r="5" fill="#fff"/>`;
    const whites = (ry = 34) => `<ellipse cx="475" cy="805" rx="42" ry="${ry}" fill="#fff"/><ellipse cx="605" cy="805" rx="42" ry="${ry}" fill="#fff"/>`;
    const lids = h => `<rect x="430" y="768" width="90" height="${h}" fill="#efbd97"/><rect x="560" y="768" width="90" height="${h}" fill="#efbd97"/><path d="M432 ${768 + h} h86 M562 ${768 + h} h86" stroke="#9a6a4c" stroke-width="6" stroke-linecap="round"/>`;
    if (blink) return `<path d="M434 808 q41 14 82 0 M564 808 q41 14 82 0" stroke="#2a2a2a" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    switch (expr) {
      case 'shock': return `<ellipse cx="475" cy="800" rx="48" ry="48" fill="#fff"/><ellipse cx="605" cy="800" rx="48" ry="48" fill="#fff"/><circle cx="${475 + lx}" cy="800" r="11" fill="#2a2a2a"/><circle cx="${605 + lx}" cy="800" r="11" fill="#2a2a2a"/>`;
      case 'happy': return `<path d="M436 815 q39 -40 78 0 M566 815 q39 -40 78 0" stroke="#2a2a2a" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      case 'angry': return whites(30) + pupils(8, 15) + `<polygon points="430,768 520,768 520,800" fill="#efbd97"/><polygon points="560,768 650,768 560,800" fill="#efbd97"/>`;
      case 'determined': return whites(32) + pupils(4, 16) + lids(14);
      case 'gross': return whites(34) + pupils(6, 16) + lids(30) + `<rect x="560" y="768" width="90" height="44" fill="#efbd97"/>`;
      case 'smug': return whites(32) + pupils(8, 15) + lids(26);
      case 'sad': return whites(34) + pupils(12, 16) + `<polygon points="430,768 520,768 430,796" fill="#efbd97"/><polygon points="560,768 650,768 650,796" fill="#efbd97"/>`;
      default: return whites(34) + pupils(6, 16) + lids(34); // tired
    }
  }
  function brows(expr) {
    const b = {
      shock: 'M436 712 q35 -22 72 -2 M572 710 q35 -20 72 2', happy: 'M440 735 q35 -14 70 0 M570 735 q35 -14 70 0',
      angry: 'M440 742 l72 26 M640 742 l-72 26', determined: 'M440 748 l70 10 M640 748 l-70 10',
      sad: 'M440 760 l70 -22 M640 760 l-70 -22', smug: 'M440 748 q35 -8 70 4 M570 738 q35 -20 70 -6',
      gross: 'M440 748 q35 -8 70 4 M570 760 l70 -10'
    }[expr] || 'M440 750 q35 -12 70 4 M570 754 q35 -16 70 -4';
    return `<path d="${b}" stroke="#3a2a1e" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  }
  function mouth(expr, open) {
    const o = cl(open || 0);
    if (o > 0.08) { // talking / shouting
      const h = 10 + 70 * o, w = expr === 'shock' ? 38 : 52;
      return `<ellipse cx="540" cy="${918 + h * 0.25}" rx="${w}" ry="${h / 2}" fill="#5a1d17"/><ellipse cx="540" cy="${918 + h * 0.55}" rx="${w * 0.55}" ry="${h * 0.18}" fill="#e0524d"/>`;
    }
    switch (expr) {
      case 'shock': return `<ellipse cx="540" cy="925" rx="30" ry="38" fill="#5a1d17"/>`;
      case 'happy': return `<path d="M480 900 q60 70 120 0 z" fill="#5a1d17"/><path d="M490 906 q50 12 100 0" stroke="#fff" stroke-width="10"/>`;
      case 'angry': return `<rect x="490" y="900" width="100" height="40" rx="10" fill="#fff" stroke="#5a1d17" stroke-width="8"/><path d="M515 900 v40 M540 900 v40 M565 900 v40" stroke="#5a1d17" stroke-width="5"/>`;
      case 'determined': case 'smug': return `<path d="M500 922 q45 10 85 -14" stroke="#7a3b2e" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      case 'gross': return `<path d="M495 915 q45 -12 90 4" stroke="#7a3b2e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M545 920 q15 50 35 10z" fill="#ff7b8a" stroke="#c44" stroke-width="4"/>`;
      case 'sad': return `<path d="M500 935 q40 -26 80 0" stroke="#7a3b2e" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      default: return `<path d="M500 918 q40 -8 80 0" stroke="#7a3b2e" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    }
  }
  function hair(o) {
    if (o.towel) return `<path d="M350 760 q-20 -230 190 -250 q210 20 190 250 q-40 -50 -190 -60 q-150 10 -190 60z" fill="#fff" stroke="#dcdcdc" stroke-width="6"/><path d="M470 520 q70 -80 150 -20 q-40 40 -150 20z" fill="#fff" stroke="#dcdcdc" stroke-width="6"/><path d="M380 700 q160 -40 320 0" stroke="#e8e8e8" stroke-width="10" fill="none"/>`;
    const clean = o.clean ? 1 : 0;
    const col = clean ? '#6b4a2e' : '#3a2a1e';
    let s = `<path d="M365 800 q-10 -190 175 -200 q190 0 180 200 q-30 -60 -60 -70 q-10 50 -40 30 q-20 -60 -60 -50 q-20 50 -60 20 q-30 -50 -70 -20 q-20 50 -65 90z" fill="${col}"/>`;
    if (clean) s += `<path d="M420 640 q60 -60 140 -50 M560 600 q60 0 100 50" stroke="#9a7148" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    else s += `<path d="M430 650 q20 -40 70 -40" stroke="#6b5640" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M470 600 q-10 -40 10 -60 M545 595 q5 -50 30 -60 M610 605 q20 -30 45 -30" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    return s;
  }
  function kevinSVG(k, t) {
    const o = Object.assign({ greasy: 1 }, k.outfit || {});
    const skin = '#efbd97';
    const hood = o.shirt ? '#f4f4f4' : (o.hoodie || '#6e7d4f');
    const blink = !k.noBlink && ((t + (k.blinkSeed || 0)) % 3.7) < 0.12;
    const bob = Math.sin(t * 2.2) * 6 * (k.idle === false ? 0 : 1);
    const tilt = (k.tilt || 0) + Math.sin(t * 1.3) * 2;
    const headset = o.headset !== false && !o.towel && !o.shirt;
    let body = '';
    if (k.pose === 'sit') body += `<g><rect x="320" y="560" width="440" height="760" rx="90" fill="#1b1b22"/><rect x="380" y="600" width="320" height="640" rx="60" fill="#c8202c"/><rect x="490" y="600" width="100" height="640" fill="#1b1b22"/><rect x="510" y="1320" width="60" height="230" fill="#111"/><path d="M380 1560 h320" stroke="#111" stroke-width="26" stroke-linecap="round"/></g>`;
    // legs
    const legs = o.towelBody ? `<rect x="400" y="1330" width="280" height="150" rx="30" fill="#fff" stroke="#ddd" stroke-width="6"/>` : `<rect x="380" y="1330" width="320" height="140" rx="50" fill="${o.shirt ? '#2b2f45' : '#33406b'}"/>`;
    body += `<rect x="395" y="1360" width="120" height="250" rx="40" fill="${o.shirt ? '#2b2f45' : skin}"/><rect x="565" y="1360" width="120" height="250" rx="40" fill="${o.shirt ? '#2b2f45' : skin}"/>${legs}
      <rect x="385" y="1585" width="140" height="70" rx="30" fill="${o.shirt ? '#111' : '#f4f4f4'}"/><rect x="555" y="1585" width="140" height="70" rx="30" fill="${o.shirt ? '#111' : '#f4f4f4'}"/>`;
    // torso
    if (o.towelBody) body += `<path d="M350 1360 q-20 -330 190 -370 q210 40 190 370 q-190 70 -380 0z" fill="${skin}"/><ellipse cx="490" cy="1140" rx="14" ry="10" fill="#d99a7a"/><ellipse cx="590" cy="1140" rx="14" ry="10" fill="#d99a7a"/>`;
    else {
      body += `<path d="M330 1360 q-20 -330 210 -370 q230 40 210 370 q-210 70 -420 0z" fill="${hood}"/>`;
      if (o.shirt) body += `<path d="M540 1000 v340" stroke="#ccc" stroke-width="4"/><circle cx="540" cy="1080" r="7" fill="#bbb"/><circle cx="540" cy="1160" r="7" fill="#bbb"/>${o.tie ? `<path d="M520 1000 h40 l-10 30 l25 170 l-35 40 l-35 -40 l25 -170z" fill="${o.tie}"/>` : ''}`;
      else body += `<path d="M540 1000 v120" stroke="#55623c" stroke-width="8"/><circle cx="510" cy="1040" r="9" fill="#ddd"/><circle cx="570" cy="1040" r="9" fill="#ddd"/>${o.greasy ? '<ellipse cx="610" cy="1180" rx="22" ry="14" fill="#8a3b22" opacity="0.6"/><ellipse cx="455" cy="1260" rx="28" ry="16" fill="#c99a3a" opacity="0.55"/>' : ''}`;
    }
    body += o.towelBody ? '' : `<path d="M330 1360 q-20 -330 210 -370 q230 40 210 370 q-210 70 -420 0z" fill="url(#gShadeR)"/>`;
    if (o.wet) body += `<path d="M330 1360 q-20 -330 210 -370 q230 40 210 370 q-210 70 -420 0z" fill="#1d3b5a" opacity="0.35"/>` + [...Array(9)].map((_, i) => { const yy = 1000 + ((t * 300 + i * 113) % 380); return `<path d="M${380 + i * 38} ${yy} q8 16 0 24 q-8 -8 0 -24z" fill="#9fe3ff" opacity="0.9"/>`; }).join('');
    // arms
    const arm = k.arms || 'down';
    const sleeve = o.towelBody ? skin : hood;
    if (arm === 'up') body += `<path d="M380 1080 q-120 -120 -80 -300" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M700 1080 q120 -120 80 -300" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><circle cx="300" cy="770" r="40" fill="${skin}"/><circle cx="780" cy="770" r="40" fill="${skin}"/>`;
    else if (arm === 'phone') body += `<path d="M360 1100 q-40 140 80 190" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M720 1100 q60 40 -40 -120" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><circle cx="455" cy="1290" r="34" fill="${skin}"/><rect x="640" y="900" width="70" height="130" rx="12" fill="#111"/><rect x="648" y="910" width="54" height="100" rx="6" fill="#3be7ff"/><circle cx="680" cy="1010" r="34" fill="${skin}"/>`;
    else if (arm === 'controller') body += `<path d="M360 1100 q-40 140 80 190" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M720 1100 q40 140 -80 190" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M440 1250 q100 -40 200 0 q40 20 30 60 q-10 40 -50 30 l-40 -30 h-80 l-40 30 q-40 10 -50 -30 q-10 -40 30 -60z" fill="#222"/><circle cx="455" cy="1290" r="34" fill="${skin}"/><circle cx="625" cy="1290" r="34" fill="${skin}"/>`;
    else if (arm === 'sixseven') { const a = Math.sin(t * 9) * 70; body += `<path d="M360 1100 q-110 ${-40 - a} -150 ${-140 - a}" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M720 1100 q110 ${-40 + a} 150 ${-140 + a}" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><rect x="${170}" y="${900 - a}" width="80" height="70" rx="18" fill="${skin}"/><rect x="${830}" y="${900 + a}" width="80" height="70" rx="18" fill="${skin}"/>`; }
    else if (arm === 'hips') body += `<path d="M360 1100 q-90 90 -20 190" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M720 1100 q90 90 20 190" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/>`;
    else body += `<path d="M360 1100 q-60 140 -30 260" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><path d="M720 1100 q60 140 30 260" stroke="${sleeve}" stroke-width="80" stroke-linecap="round" fill="none"/><circle cx="330" cy="1370" r="36" fill="${skin}"/><circle cx="750" cy="1370" r="36" fill="${skin}"/>`;
    // head
    let head = `<rect x="495" y="940" width="90" height="70" fill="#d9a07a"/><circle cx="540" cy="820" r="175" fill="${skin}"/>`;
    head += `<circle cx="540" cy="820" r="175" fill="#9c5b40" opacity="0.32" mask="url(#mHeadShade)"/><circle cx="540" cy="820" r="175" fill="#fff6e0" opacity="0.35" mask="url(#mHeadRim)"/>`;
    head += hair(o);
    if (headset) head += `<path d="M360 800 q0 -260 180 -260 q180 0 180 260" stroke="#111" stroke-width="26" fill="none"/><rect x="335" y="770" width="60" height="120" rx="25" fill="#1b1b22"/><rect x="685" y="770" width="60" height="120" rx="25" fill="#1b1b22"/><rect x="345" y="800" width="12" height="60" rx="5" fill="#3be7ff"/><rect x="723" y="800" width="12" height="60" rx="5" fill="#3be7ff"/>`;
    if (o.greasy && !o.clean) head += `<ellipse cx="475" cy="830" rx="58" ry="22" fill="#7d4f8f" opacity="0.55"/><ellipse cx="605" cy="830" rx="58" ry="22" fill="#7d4f8f" opacity="0.55"/>`;
    head += eyes(k.expr || 'tired', blink, k.look) + brows(k.expr || 'tired');
    head += `<path d="M540 830 q-14 40 6 52" stroke="#c98a66" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    head += mouth(k.expr || 'tired', k.mouth);
    if (o.greasy && !o.clean) head += `<g fill="#e0524d"><circle cx="420" cy="880" r="8"/><circle cx="440" cy="905" r="6"/><circle cx="650" cy="880" r="8"/><circle cx="630" cy="725" r="7"/><circle cx="560" cy="700" r="6"/></g>`;
    if (o.blush) head += `<ellipse cx="440" cy="880" rx="30" ry="16" fill="#ff7b8a" opacity="0.5"/><ellipse cx="640" cy="880" rx="30" ry="16" fill="#ff7b8a" opacity="0.5"/>`;
    if (k.sweat) head += `<path d="M705 720 q12 22 0 34 q-12 -12 0 -34z" fill="#7fd3ff"/>`;
    let fx = '';
    if (o.greasy && !o.clean && !o.towel) fx += `<g stroke="#9cbf3b" stroke-width="7" fill="none" stroke-linecap="round" opacity="${0.35 + 0.35 * Math.sin(t * 3)}" transform="translate(0 ${-((t * 40) % 60)})"><path d="M300 1000 q-20 -30 0 -60 q20 -30 0 -60"/><path d="M780 1000 q20 -30 0 -60 q-20 -30 0 -60"/></g>`;
    if (o.clean || o.sparkle) fx += sparkles(540, 820, 260, t);
    const s = k.s || 1, x = k.x == null ? 540 : k.x, y = k.y == null ? 1655 : k.y;
    const flip = k.flip ? -1 : 1;
    const squash = k.squash || 0;
    const shadow = `<ellipse cx="540" cy="1655" rx="${240 + (k.jump || 0) * 0.6}" ry="38" fill="#000" opacity="${0.38 + (k.jump || 0) * 0.002}" filter="url(#softsh)"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s * flip * (1 + squash)} ${s * (1 - squash)}) translate(-540 -1655)">${shadow}<g transform="translate(0 ${k.jump || 0})">${body}<g transform="translate(0 ${bob}) rotate(${tilt} 540 900)">${head}</g>${fx}</g></g>`;
  }
  function sparkles(cx, cy, r, t) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + t * 0.6, rr = r * (0.8 + 0.25 * Math.sin(t * 3 + i));
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.8, sc = 0.6 + 0.5 * Math.abs(Math.sin(t * 4 + i * 2));
      s += `<path transform="translate(${x} ${y}) scale(${sc})" d="M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8Z" fill="#fff8c8"/>`;
    }
    return s;
  }
  E.kevin = kevinSVG; E.sparkles = sparkles;

  /* ---------- props ---------- */
  E.prop = {
    showerHead: (x, y, on, t) => `<g transform="translate(${x} ${y})"><rect x="-10" y="-200" width="20" height="200" fill="#9aa9b3"/><path d="M-70 0 h140 l-30 40 h-80z" fill="#c4d0d8" stroke="#9aa9b3" stroke-width="6"/>${on ? [...Array(14)].map((_, i) => { const px = -60 + i * 9 + 4 * Math.sin(i); const off = ((t * 900 + i * 97) % 520); return `<line x1="${px * 1.6}" y1="${50 + off}" x2="${px * 1.7}" y2="${90 + off}" stroke="#7fd3ff" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`; }).join('') : ''}</g>`,
    steam: (x, y, t, a = 1) => [...Array(5)].map((_, i) => { const k = ((t * 0.35 + i * 0.2) % 1); return `<circle cx="${x + Math.sin(t + i * 2) * 120 + (i - 2) * 80}" cy="${y - k * 500}" r="${60 + k * 90}" fill="#fff" opacity="${(1 - k) * 0.35 * a}" filter="url(#blur6)"/>`; }).join(''),
    phone: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-80" y="-150" width="160" height="300" rx="24" fill="#111"/><rect x="-68" y="-130" width="136" height="250" rx="12" fill="#3be7ff"/></g>`,
    money: (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-70" y="-36" width="140" height="72" rx="8" fill="#5fbf6a" stroke="#2f7a3a" stroke-width="6"/><circle cx="0" cy="0" r="20" fill="#2f7a3a"/><text x="0" y="10" text-anchor="middle" font-family="Anton" font-size="30" fill="#bff0c4">$</text></g>`,
    pc: (x, y, s = 1, glow = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-120" y="-200" width="240" height="400" rx="20" fill="#1b1b22" stroke="#3be7ff" stroke-width="6"/><rect x="-90" y="-160" width="180" height="40" rx="8" fill="#ff4fb3" opacity="${glow}"/><circle cx="0" cy="40" r="60" fill="none" stroke="#3be7ff" stroke-width="12" opacity="${glow}"/><circle cx="0" cy="40" r="20" fill="#3be7ff" opacity="${glow}"/></g>`,
    burger: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 -10 q90 -110 180 0z" fill="#e3a14a"/><rect x="-95" y="-10" width="190" height="18" rx="9" fill="#5fbf6a"/><rect x="-92" y="8" width="184" height="26" rx="10" fill="#7a3b22"/><rect x="-95" y="34" width="190" height="14" rx="7" fill="#ffd23f"/><path d="M-90 48 h180 q0 40 -90 40 q-90 0 -90 -40z" fill="#e3a14a"/></g>`,
    pizza: (x, y, s = 1, r = 0, slices = 8) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" filter="url(#sh)"><circle r="140" fill="#d98a3a" stroke="#8a4f1c" stroke-width="8"/><circle r="112" fill="#ffd45a"/>${[[-50,-40],[40,-60],[60,30],[-20,50],[-70,20],[10,-5]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="20" fill="#c0392b" stroke="#8e2418" stroke-width="4"/>`).join('')}${[...Array(slices)].map((_, i) => { const a = i * Math.PI * 2 / slices; return `<line x1="0" y1="0" x2="${Math.cos(a) * 140}" y2="${Math.sin(a) * 140}" stroke="#c9902f" stroke-width="5"/>`; }).join('')}</g>`,
    door: (x, y, open = 0) => `<g transform="translate(${x} ${y})"><rect x="-120" y="-520" width="240" height="520" fill="#2b2420"/><rect x="-120" y="-520" width="${240 * (1 - open)}" height="520" fill="#8a5a3a" stroke="#5e3c26" stroke-width="10"/><circle cx="${-120 + 240 * (1 - open) - 30}" cy="-260" r="14" fill="#ffd23f"/></g>`,
  };

  /* ---------- FX ---------- */
  E.fx = {
    burst: (x, y, t, t0, color = '#ffd23f', n = 10) => { const k = cl((t - t0) / 0.5); if (k <= 0 || k >= 1) return ''; return [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; const r = 40 + 220 * easeOut(k); return `<line x1="${x + Math.cos(a) * r * 0.6}" y1="${y + Math.sin(a) * r * 0.6}" x2="${x + Math.cos(a) * r}" y2="${y + Math.sin(a) * r}" stroke="${color}" stroke-width="${14 * (1 - k)}" stroke-linecap="round"/>`; }).join(''); },
    speedLines: (t, a = 1) => [...Array(18)].map((_, i) => { const y = (rnd(i) * 1920 + t * 2600 * (0.6 + rnd(i + 9))) % 1920; return `<rect x="0" y="${y}" width="1080" height="${4 + rnd(i + 3) * 8}" fill="#fff" opacity="${0.12 * a}"/>`; }).join(''),
    confetti: (t, t0, n = 40) => { const k = t - t0; if (k < 0 || k > 3) return ''; return [...Array(n)].map((_, i) => { const x = rnd(i) * 1080 + Math.sin(k * 3 + i) * 40; const y = -50 + k * (500 + rnd(i + 5) * 500); const c = ['#ffd23f', '#ff3b3b', '#3fa2ff', '#3ee07a', '#ff4fb3'][i % 5]; return `<rect x="${x}" y="${y}" width="18" height="30" fill="${c}" transform="rotate(${k * 300 + i * 40} ${x} ${y})"/>`; }).join(''); },
    flash: (t, t0, d = 0.25) => { const k = (t - t0) / d; return k >= 0 && k < 1 ? `<rect width="1080" height="1920" fill="#fff" opacity="${1 - k}"/>` : ''; },
    icon: (type, x, y, t, t0, s = 1) => { // flying icon that pops and floats up
      const d = t - t0; if (d < 0 || d > 1.3) return '';
      const sc = back(d / 0.25) * s * (d > 1 ? 1 - (d - 1) / 0.3 : 1), yy = y - d * 120, r = Math.sin(d * 6) * 10;
      const I = {
        money: `<rect x="-60" y="-32" width="120" height="64" rx="8" fill="#5fbf6a" stroke="#2f7a3a" stroke-width="6"/><text y="14" text-anchor="middle" font-family="Anton" font-size="44" fill="#1f5a28">$</text>`,
        fire: `<path d="M0 -60 q40 40 30 80 q-10 30 -30 30 q-20 0 -30 -30 q-8 -30 14 -50 q0 25 14 30 q8 -30 2 -60z" fill="#ff7a1a" stroke="#c43" stroke-width="5"/><path d="M0 0 q18 18 10 38 q-10 12 -20 0 q-8 -18 10 -38z" fill="#ffd23f"/>`,
        skull: `<circle cy="-10" r="48" fill="#f4f4f4" stroke="#111" stroke-width="5"/><rect x="-26" y="26" width="52" height="30" rx="6" fill="#f4f4f4" stroke="#111" stroke-width="5"/><circle cx="-17" cy="-10" r="13" fill="#111"/><circle cx="17" cy="-10" r="13" fill="#111"/>`,
        cat: `<circle r="44" fill="#f2a65a" stroke="#111" stroke-width="5"/><polygon points="-40,-14 -30,-62 -6,-36" fill="#f2a65a" stroke="#111" stroke-width="5"/><polygon points="40,-14 30,-62 6,-36" fill="#f2a65a" stroke="#111" stroke-width="5"/><circle cx="-15" cy="-4" r="6" fill="#111"/><circle cx="15" cy="-4" r="6" fill="#111"/>`,
        heart: `<path d="M0 40 l-48 -48 a28 28 0 0 1 48 -34 a28 28 0 0 1 48 34z" fill="#ff2d55" stroke="#111" stroke-width="5"/>`,
        house: `<polygon points="-60,0 0,-55 60,0" fill="#b2493a" stroke="#111" stroke-width="5"/><rect x="-45" y="0" width="90" height="60" fill="#e8c9a0" stroke="#111" stroke-width="5"/><rect x="-12" y="22" width="24" height="38" fill="#6b3f2a"/>`,
        clock: `<circle r="50" fill="#fff" stroke="#111" stroke-width="6"/><path d="M0 0 v-32 M0 0 l22 14" stroke="#111" stroke-width="7" stroke-linecap="round"/>`,
        wifi: `<path d="M-50 -10 q50 -45 100 0 M-32 8 q32 -28 64 0 M-14 26 q14 -12 28 0" stroke="#111" stroke-width="9" fill="none" stroke-linecap="round"/><line x1="-55" y1="45" x2="55" y2="-55" stroke="#e02424" stroke-width="10"/>`,
      };
      return `<g transform="translate(${x} ${yy}) rotate(${r}) scale(${sc})" filter="url(#sh)">${I[type] || ''}</g>`;
    },
    glitch: (t, a = 1) => { const f = Math.round(t * 30); let s = ''; for (let i = 0; i < 9; i++) { const y = rnd(f * 13 + i) * 1920, h = 10 + rnd(f * 7 + i) * 90, x = (rnd(f * 3 + i) - 0.5) * 200 * a; s += `<rect x="${x}" y="${y}" width="1080" height="${h}" fill="${i % 3 === 0 ? '#ff00d4' : i % 3 === 1 ? '#00f0ff' : '#ffffff'}" opacity="${0.35 * a}" style="mix-blend-mode:screen"/>`; } return s + `<g opacity="${0.25 * a}">${[...Array(48)].map((_, i) => `<rect y="${i * 40}" width="1080" height="4" fill="#000"/>`).join('')}</g>`; },
    stink: (x, y, t) => `<g stroke="#9cbf3b" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.7" transform="translate(${x} ${y - ((t * 50) % 60)})"><path d="M0 0 q-20 -30 0 -60 q20 -30 0 -60"/><path d="M50 10 q-20 -30 0 -60 q20 -30 0 -60"/></g>`,
  };

  /* ---------- UI overlays ---------- */
  function popScale(t, t0, t1) { if (t < t0 || t > t1 + 0.2) return 0; let s = back((t - t0) / 0.28); if (t > t1) s *= 1 - cl((t - t1) / 0.2); return s; }
  function popOp(t, t0, t1) { if (t < t0 || t > t1 + 0.2) return 0; let o = cl((t - t0) / 0.1); if (t > t1) o *= 1 - cl((t - t1) / 0.2); return o; }
  const wrapPop = (svg, t, o, cx, cy) => { const s = popScale(t, o.from, o.to), op = popOp(t, o.from, o.to); if (op <= 0) return ''; return `<g opacity="${op}" transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">${svg}</g>`; };
  function txt(x, y, s, size, fill, family = 'Archivo Black', anchor = 'middle', extra = '') { return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${family}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`; }
  function fitSize(s, maxW, size, k = 0.56) { const w = String(s).length * size * k; return w > maxW ? Math.floor(size * maxW / w) : size; }

  const OV = {};
  OV.hook = (o, t) => { // big title box at top. props: title, sub, count:{to,from}
    let title = o.title;
    if (o.count) { const n = Math.round(lerp(o.count.from || 0, o.count.to, easeOut(cl((t - o.from) / (o.count.dur || 1.4))))); title = title.replace('{n}', n.toLocaleString('en-US')); }
    const ts = fitSize(title, 820, o.size || 118, 0.5);
    const svg = `<g filter="url(#sh)"><rect x="90" y="160" width="900" height="${o.sub ? 230 : 180}" rx="30" fill="url(#gRed)" stroke="#fff" stroke-width="8"/>${txt(540, 160 + (o.sub ? 135 : 125), title, ts, '#fff', 'Anton')}${o.sub ? txt(540, 360, o.sub, fitSize(o.sub, 820, 40), '#ffe14a') : ''}</g>`;
    return wrapPop(svg, t, o, 540, 270);
  };
  OV.dayBadge = (o, t) => `<g filter="url(#sh)" opacity="${popOp(t, o.from, o.to)}"><rect x="40" y="60" width="${o.label ? 300 : 240}" height="74" rx="37" fill="#111" stroke="#ff3b3b" stroke-width="5"/><circle cx="82" cy="97" r="13" fill="#ff3b3b" opacity="${0.5 + 0.5 * Math.sin(t * 6)}"/>${txt(o.label ? 200 : 170, 114, o.label || `DAY ${o.day}/${o.of || 30}`, 38, '#fff')}</g>`;
  OV.chip = (o, t) => { const w = o.w || Math.max(220, String(o.text).length * 26 + 70); return wrapPop(`<g filter="url(#sh)"><rect x="${o.x - w / 2}" y="${o.y - 45}" width="${w}" height="90" rx="22" fill="${o.bg || '#fff'}"/>${txt(o.x, o.y + 16, o.text, o.size || 42, o.color || '#111')}</g>`, t, o, o.x, o.y); };
  OV.stat = (o, t) => { // label: before -> after with strike-through animation
    const w = o.w || 520, k = o.change ? cl((t - o.change) / 0.4) : 0;
    let val = o.value;
    let svg = `<g filter="url(#sh)"><rect x="${o.x - w / 2}" y="${o.y - 50}" width="${w}" height="100" rx="20" fill="${o.bg || '#ff3b3b'}"/>${txt(o.x - w / 2 + 28, o.y + 15, o.label, 36, '#fff', 'Archivo Black', 'start')}`;
    if (o.after && k > 0) {
      svg += `<g opacity="${1 - k}">${txt(o.x + w / 2 - 28, o.y + 15, val, 36, '#fff', 'Archivo Black', 'end')}</g><g opacity="${k}" transform="translate(${o.x + w / 2 - 28} ${o.y + 15}) scale(${back(k)}) translate(${-(o.x + w / 2 - 28)} ${-(o.y + 15)})">${txt(o.x + w / 2 - 28, o.y + 15, o.after, 36, '#ffe14a', 'Archivo Black', 'end')}</g>`;
    } else svg += txt(o.x + w / 2 - 28, o.y + 15, val, 36, '#fff', 'Archivo Black', 'end');
    svg += '</g>';
    return wrapPop(svg, t, o, o.x, o.y);
  };
  OV.vote = (o, t) => { // results of last vote. props: a, b, pa, pb (numbers or null), winner 'A'|'B', title
    const k = easeOut(cl((t - o.from - 0.3) / 1.0));
    const has = o.pa != null && o.pb != null;
    const pa = has ? o.pa : 50, pb = has ? o.pb : 50;
    const wa = 760 * pa / 100 * k, wb = 760 * pb / 100 * k;
    const win = o.winner;
    let svg = `<g filter="url(#sh)"><rect x="90" y="520" width="900" height="470" rx="34" fill="#111" stroke="#fff" stroke-width="6"/>${txt(540, 610, o.title || (has ? 'THE CHAT CHOSE…' : 'KEVIN CHOSE…'), 54, '#ffe14a', 'Anton')}
      <rect x="160" y="660" width="760" height="110" rx="24" fill="#222"/><rect x="160" y="660" width="${Math.max(0, wa)}" height="110" rx="24" fill="url(#gA)"/>${txt(190, 735, 'A: ' + o.a, fitSize('A: ' + o.a, 520, 42), '#fff', 'Archivo Black', 'start')}${has ? txt(890, 735, Math.round(pa * k) + '%', 44, '#fff', 'Anton', 'end') : ''}
      <rect x="160" y="800" width="760" height="110" rx="24" fill="#222"/><rect x="160" y="800" width="${Math.max(0, wb)}" height="110" rx="24" fill="url(#gB)"/>${txt(190, 875, 'B: ' + o.b, fitSize('B: ' + o.b, 520, 42), '#fff', 'Archivo Black', 'start')}${has ? txt(890, 875, Math.round(pb * k) + '%', 44, '#fff', 'Anton', 'end') : ''}`;
    if (has && o.ca != null && o.cb != null) {
      const fmt = n => Math.round(n * k).toLocaleString('en-US');
      svg += txt(190, 795, fmt(o.ca) + ' votes', 26, '#aaa', 'Archivo Black', 'start') + txt(190, 935, fmt(o.cb) + ' votes', 26, '#aaa', 'Archivo Black', 'start');
      svg += `<rect x="200" y="950" width="680" height="34" rx="17" fill="#2b2f45"/>` + txt(540, 976, `TIKTOK + INSTAGRAM + YOUTUBE · ${(o.ca + o.cb).toLocaleString('en-US')} VOTES`, 22, '#fff');
    }
    const wk = cl((t - o.from - 1.4) / 0.3);
    if (win && wk > 0) { const y = win === 'A' ? 660 : 800; svg += `<rect x="150" y="${y - 10}" width="780" height="130" rx="30" fill="none" stroke="#ffe14a" stroke-width="${10 * wk}"/><g transform="translate(940 ${y + 55}) scale(${back(wk)})"><circle r="44" fill="#ffe14a"/><path d="M-18 0 l12 14 l26 -30" stroke="#111" stroke-width="10" fill="none" stroke-linecap="round"/></g>`; }
    svg += '</g>';
    return wrapPop(svg, t, o, 540, 750);
  };
  OV.comment = (o, t) => { // featured comment card. props: user, text, likes, x?, y?
    const y = o.y || 560;
    const lines = wrapText(o.text, 30);
    const h = 150 + lines.length * 56;
    let svg = `<g filter="url(#sh)"><rect x="90" y="${y}" width="900" height="${h}" rx="30" fill="#fff"/><circle cx="160" cy="${y + 75}" r="40" fill="${o.avatar || '#ff4fb3'}"/>${txt(160, y + 90, (o.user || '?')[0].toUpperCase(), 40, '#fff', 'Anton')}
      ${txt(220, y + 70, '@' + o.user, 36, '#111', 'Archivo Black', 'start')}${txt(220, y + 110, o.tag || 'TOP COMMENT', 26, '#ff3b3b', 'Archivo Black', 'start')}`;
    lines.forEach((l, i) => svg += txt(130, y + 175 + i * 56, l, 44, '#222', 'Archivo Black', 'start'));
    if (o.likes) svg += `<g transform="translate(860 ${y + 70})"><path d="M0 18 l-30 -30 a18 18 0 0 1 30 -22 a18 18 0 0 1 30 22z" fill="#ff3b3b"/>${txt(0, 60, o.likes, 28, '#111')}</g>`;
    svg += '</g>';
    return wrapPop(svg, t, o, 540, y + h / 2);
  };
  OV.phone = (o, t) => { // text message popup. props: from, text, y
    const y = o.y || 480; const lines = wrapText(o.text, 24); const h = 170 + lines.length * 58;
    let svg = `<g filter="url(#sh)"><rect x="150" y="${y}" width="780" height="${h}" rx="40" fill="#1c1c22" stroke="#444" stroke-width="6"/>${txt(540, y + 60, o.sender || 'MOM', 34, '#9aa', 'Archivo Black')}
      <rect x="190" y="${y + 90}" width="700" height="${lines.length * 58 + 40}" rx="30" fill="#2b8cff"/>`;
    lines.forEach((l, i) => svg += txt(230, y + 145 + i * 58, l, 44, '#fff', 'Archivo Black', 'start'));
    svg += '</g>';
    return wrapPop(svg, t, o, 540, y + h / 2);
  };
  OV.note = (o, t) => { // handwritten note. props: lines[], y
    const y = o.y || 760; const k = easeOut(cl((t - o.from) / 0.5));
    if (t < o.from || t > o.to + 0.3) return '';
    const yy = lerp(2300, y, k) - (t > o.to ? (t - o.to) / 0.3 * 2000 : 0);
    let s = `<g transform="translate(540 ${yy}) rotate(${-6 + 3 * k})" filter="url(#sh)"><rect x="-330" y="-260" width="660" height="520" fill="#fffbe6"/><line x1="-260" y1="-260" x2="-260" y2="260" stroke="#f2a1a1" stroke-width="4"/>`;
    o.lines.forEach((l, i) => s += txt(-230, -170 + i * 85, l, 56, '#1f3a8a', 'Comic Relief', 'start', 'font-weight="700"'));
    return s + '</g>';
  };
  OV.hud = (o, t) => { // LIFE progress + days left + bank. props: life[from,to,t0], daysLeft, bank
    const lk = o.life ? lerp(o.life[0], o.life[1], easeInOut(cl((t - (o.life[2] || o.from)) / 1.0))) : 0;
    const svg = `<g filter="url(#sh)"><rect x="90" y="170" width="900" height="200" rx="30" fill="#111" stroke="#fff" stroke-width="6"/>${txt(140, 245, o.label || 'MOVE-OUT METER', 40, '#fff', 'Archivo Black', 'start')}${txt(940, 245, `${o.daysLeft} DAYS LEFT`, 40, '#ffe14a', 'Archivo Black', 'end')}
      <rect x="140" y="275" width="800" height="54" rx="27" fill="#333"/><rect x="140" y="275" width="${Math.max(34, 800 * lk / 100)}" height="54" rx="27" fill="${lk < 30 ? '#ff3b3b' : lk < 70 ? '#ffd23f' : '#3ee07a'}"/>${txt(540, 316, Math.round(lk) + '%', 36, '#fff')}
      ${o.bank != null ? `<g transform="translate(0 0)"><rect x="680" y="385" width="310" height="70" rx="35" fill="#111" stroke="#3ee07a" stroke-width="5"/>${txt(835, 432, 'BANK $' + o.bank, 32, '#3ee07a')}</g>` : ''}</g>`;
    return wrapPop(svg, t, o, 540, 270);
  };
  OV.choice = (o, t) => { // A/B buttons + CTA. props: a, b, hiA (time), hiB (time), cta time
    let s = '';
    const btn = (x, label, letter, grad, tt) => {
      const sc = popScale(t, tt, o.to); if (sc <= 0) return '';
      let pulse = 1; if (o['hi' + letter] && t > o['hi' + letter] && t < o['hi' + letter] + 0.9) pulse = 1 + 0.12 * Math.sin(cl((t - o['hi' + letter]) / 0.9) * Math.PI);
      const fs = fitSize(label, 360, 44);
      return `<g transform="translate(${x} 1180) scale(${sc * pulse})" filter="url(#sh)"><rect x="-210" y="-100" width="420" height="200" rx="36" fill="url(#${grad})" stroke="#fff" stroke-width="8"/>${txt(0, -22, letter, 62, '#fff', 'Anton')}${wrapText(label, 15).slice(0, 2).map((l, i, arr) => txt(0, 40 + i * 46 - (arr.length - 1) * 20, l, Math.min(fs, 44), '#fff')).join('')}</g>`;
    };
    s += btn(300, o.a, 'A', 'gA', o.from + 0.2) + btn(780, o.b, 'B', 'gB', o.from + 0.35);
    if (o.cta && t > o.cta) { const k = cl((t - o.cta) / 0.15); s += `<g opacity="${k}" transform="translate(540 1420) scale(${1 + 0.06 * Math.sin(t * 8)})">${txt(0, 0, 'COMMENT A OR B', 82, '#ffe14a', 'Anton', 'middle', 'stroke="#000" stroke-width="12" paint-order="stroke"')}</g>`; }
    if (o.feature && t > o.cta) s += `<g opacity="${cl((t - o.cta - 0.4) / 0.2)}">${txt(540, 1335, 'BEST COMMENT GETS FEATURED', 40, '#fff', 'Archivo Black', 'middle', 'stroke="#000" stroke-width="8" paint-order="stroke"')}</g>`;
    if (o.follow && t > (o.followAt || o.cta)) s += OV.follow({ from: o.followAt || o.cta, to: o.to, next: o.follow }, t);
    return s;
  };
  OV.goals = (o, t) => { // Day-30 goal board. props: title, items:[{label, done, at}], bank, goal, bankAt, y
    const y = o.y || 430;
    let s = `<g filter="url(#sh)"><rect x="90" y="${y}" width="900" height="${190 + o.items.length * 92 + (o.goal ? 150 : 0)}" rx="34" fill="#111" stroke="#ffe14a" stroke-width="6"/>${txt(540, y + 80, o.title || 'BY DAY 30 KEVIN NEEDS:', 48, '#ffe14a', 'Anton')}`;
    o.items.forEach((it, i) => {
      const yy = y + 150 + i * 92, show = t > (it.at || o.from) ? cl((t - (it.at || o.from)) / 0.2) : 0;
      const done = it.done === true || (typeof it.done === 'number' && t > it.done);
      s += `<g opacity="${show}" transform="translate(${(1 - show) * -60} 0)"><rect x="150" y="${yy - 46}" width="62" height="62" rx="12" fill="${done ? '#3ee07a' : 'none'}" stroke="#fff" stroke-width="7"/>${done ? `<path d="M162 ${yy - 16} l14 16 l26 -32" stroke="#111" stroke-width="10" fill="none" stroke-linecap="round"/>` : ''}${txt(240, yy, it.label, fitSize(it.label, 700, 52), '#fff', 'Archivo Black', 'start')}</g>`;
    });
    if (o.goal) {
      const yy = y + 160 + o.items.length * 92, k = cl((t - (o.bankAt || o.from)) / 1.0);
      const v = Math.round((o.bank || 0) * easeOut(k)), pct = Math.min(1, (o.bank || 0) / o.goal) * easeOut(k);
      s += `<g opacity="${cl((t - (o.bankAt || o.from)) / 0.2)}">${txt(150, yy + 20, 'SAVINGS', 40, '#3ee07a', 'Archivo Black', 'start')}${txt(930, yy + 20, `$${v.toLocaleString('en-US')} / $${o.goal.toLocaleString('en-US')}`, 40, '#fff', 'Archivo Black', 'end')}<rect x="150" y="${yy + 45}" width="780" height="40" rx="20" fill="#333"/><rect x="150" y="${yy + 45}" width="${Math.max(30, 780 * pct)}" height="40" rx="20" fill="#3ee07a"/>${o.bankNote ? txt(540, yy + 128, o.bankNote, 34, '#ffe14a', 'Archivo Black') : ''}</g>`;
    }
    return wrapPop(s + '</g>', t, o, 540, y + 250);
  };
  OV.goal67 = (o, t) => { // main goal HUD. props: followers, goal (67000), rate (10), spent (0), y, compact
    const y = o.y || 360, goal = o.goal || 67000, rate = o.rate || 10;
    const k = easeOut(cl((t - o.from - 0.2) / 1.0));
    const f = Math.round((o.followers || 0) * k), wallet = Math.max(0, (o.followers || 0) * rate - (o.spent || 0));
    const pct = Math.min(1, (o.followers || 0) / goal) * k;
    let s = `<g filter="url(#sh)"><rect x="70" y="${y}" width="940" height="${o.compact ? 170 : 300}" rx="34" fill="#111" stroke="#ffe14a" stroke-width="6"/>
      ${txt(120, y + 70, 'GOAL BY DAY 30', 40, '#ffe14a', 'Anton', 'start')}${txt(960, y + 70, `${f.toLocaleString('en-US')} / ${goal.toLocaleString('en-US')} FOLLOWERS`, 34, '#fff', 'Archivo Black', 'end')}
      <rect x="120" y="${y + 95}" width="840" height="46" rx="23" fill="#333"/><rect x="120" y="${y + 95}" width="${Math.max(36, 840 * pct)}" height="46" rx="23" fill="#ff2d55"/>`;
    if (!o.compact) s += `<rect x="120" y="${y + 170}" width="400" height="96" rx="24" fill="#1f3d2a"/>${txt(145, y + 205, (o.name || 'CHAD').toUpperCase() + '\'S WALLET', 28, '#3ee07a', 'Archivo Black', 'start')}${txt(145, y + 252, '$' + Math.round(wallet * k).toLocaleString('en-US'), 46, '#fff', 'Anton', 'start')}
      <rect x="560" y="${y + 170}" width="400" height="96" rx="24" fill="#3a2b12"/>${txt(760, y + 230, `1 FOLLOWER = $${rate}`, 38, '#ffe14a', 'Anton')}`;
    return wrapPop(s + '</g>', t, o, 540, y + 150);
  };
  OV.unlock = (o, t) => { // next follower unlock teaser. props: at (followers), text, y
    const y = o.y || 330;
    const s = `<g filter="url(#sh)"><rect x="110" y="${y - 48}" width="860" height="96" rx="48" fill="#2b2f45" stroke="#ffe14a" stroke-width="5"/><g transform="translate(170 ${y})"><rect x="-22" y="-8" width="44" height="34" rx="6" fill="#ffe14a"/><path d="M-14 -8 v-12 a14 14 0 0 1 28 0 v12" stroke="#ffe14a" stroke-width="7" fill="none"/></g>${txt(570, y + 14, `${Number(o.at).toLocaleString('en-US')} FOLLOWERS: ${o.text}`, fitSize(`${o.at} FOLLOWERS: ${o.text}`, 740, 36), '#fff', 'Archivo Black')}</g>`;
    return wrapPop(s, t, o, 540, y);
  };
  OV.follow = (o, t) => { // animated follow button: "+ FOLLOW  for DAY N" with tap animation. props: next ('DAY 2'), y
    const y = o.y || 1545, k = t - o.from;
    const tap = k > 0.7 && k < 1.1; const done = k >= 0.95;
    const sc = popScale(t, o.from, o.to) * (tap ? 0.92 : 1) * (1 + 0.04 * Math.sin(t * 6));
    if (sc <= 0) return '';
    let s = `<g transform="translate(540 ${y}) scale(${sc})" filter="url(#sh)"><rect x="-330" y="-62" width="660" height="124" rx="62" fill="${done ? '#2b2f45' : '#ff2d55'}" stroke="#fff" stroke-width="7"/>`;
    s += done ? `<path d="M-250 0 l22 24 l44 -50" stroke="#3ee07a" stroke-width="14" fill="none" stroke-linecap="round"/>${txt(30, 18, 'FOLLOWING', 52, '#fff', 'Anton')}` : `${txt(-235, 22, '+', 76, '#fff', 'Anton')}${txt(40, 20, 'FOLLOW FOR ' + (o.next || 'TOMORROW'), fitSize('FOLLOW FOR ' + (o.next || ''), 470, 50, 0.5), '#fff', 'Anton')}`;
    if (k > 0.55 && k < 1.4) { const hk = cl((k - 0.55) / 0.3); s += `<g transform="translate(${lerp(260, 120, hk)} ${lerp(160, 30, hk)})"><circle r="${tap ? 34 : 26}" fill="#fff" opacity="${tap ? 0.5 : 0}"/><path d="M0 0 l0 70 l18 -16 l14 32 l16 -7 l-14 -31 l24 -2z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/></g>`; }
    return s + '</g>';
  };
  OV.sticker = (o, t) => wrapPop(`<g transform="rotate(${o.rot || -8} ${o.x} ${o.y})" filter="url(#sh)">${txt(o.x, o.y, o.text, o.size || 90, o.color || '#ffe14a', 'Anton', 'middle', 'stroke="#111" stroke-width="14" paint-order="stroke"')}</g>`, t, o, o.x, o.y);
  OV.bubble = (o, t) => { // speech bubble from Kevin. props: text, x, y, tail:'left'|'right'
    const lines = wrapText(o.text, 18); const w = 560, h = 70 + lines.length * 60; const x = o.x || 540, y = o.y || 420;
    let s = `<g filter="url(#sh)"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="40" fill="#fff" stroke="#111" stroke-width="6"/><path d="M${x + (o.tail === 'left' ? -80 : 60)} ${y + h / 2 - 3} l${o.tail === 'left' ? -30 : 30} 70 l40 -70z" fill="#fff" stroke="#111" stroke-width="6"/><rect x="${x + (o.tail === 'left' ? -84 : 56)}" y="${y + h / 2 - 10}" width="48" height="12" fill="#fff"/>`;
    lines.forEach((l, i) => s += txt(x, y - h / 2 + 75 + i * 60, l, 48, '#111', 'Anton'));
    return wrapPop(s + '</g>', t, o, x, y);
  };
  OV.custom = (o, t) => (t >= o.from && t <= o.to + 0.3) ? o.draw(t, t - o.from) : '';
  E.OV = OV;

  function wrapText(s, n) { const words = String(s).split(' '); const out = []; let cur = ''; words.forEach(w => { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
  E.wrapText = wrapText;

  /* ---------- captions (punchy: 1-2 words, big pop) ---------- */
  let _groups = null;
  function capGroups(maxW) {
    if (_groups) return _groups;
    const words = (window.TL && TL.words) || []; const groups = []; let cur = [];
    words.forEach((w, i) => { cur.push(w); const nx = words[i + 1]; if (cur.length >= maxW || /[.?!,]$/.test(w.w) || !nx || nx.line !== w.line) { groups.push(cur); cur = []; } });
    return (_groups = groups);
  }
  E.capGroups = () => capGroups(((window.EP || {}).captions || {}).maxWords || 2);
  function captions(t, opt) {
    const groups = capGroups(opt.maxWords || 2);
    let g = null, gi = -1; groups.forEach((gr, i) => { if (t >= gr[0].t0 - 0.04 && t < gr[gr.length - 1].t1 + 0.12) { g = gr; gi = i; } });
    if (!g || (opt.hideAfter && t > opt.hideAfter)) return '';
    const y = opt.y || 1560;
    const k = back((t - g[0].t0 + 0.04) / 0.16);
    const rot = ((gi % 3) - 1) * 3 * (1 - cl((t - g[0].t0) / 0.2));
    const kev = g[0].speaker && g[0].speaker !== 'narrator';
    const hot = /\d|\$|!/.test(g.map(w => w.w).join(''));
    const spans = g.map((w, i) => { const act = t >= w.t0 && t < w.t1 + 0.05; const c = act ? (kev ? '#3be7ff' : (hot ? '#3ee07a' : '#ffe14a')) : '#fff'; return `<tspan fill="${c}">${(i ? ' ' : '') + esc(w.w.toUpperCase())}</tspan>`; }).join('');
    const size = opt.size || 112;
    return `<g transform="translate(540 ${y}) rotate(${rot}) scale(${0.5 + 0.5 * k}) translate(-540 ${-y})"><text x="540" y="${y}" text-anchor="middle" font-family="Anton" font-size="${size}" fill="#fff" stroke="#000" stroke-width="18" stroke-linejoin="round" paint-order="stroke">${spans}</text></g>`;
  }

  /* ---------- helpers for episode authors ---------- */
  E.wordTime = (prefix, nth = 0) => { const m = ((window.TL && TL.words) || []).filter(w => w.w.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(prefix.toLowerCase())); return m[nth] ? m[nth].t0 : 0; };
  E.lineStart = key => { const l = (TL.lines || []).find(l => l.key === key); return l ? l.start : 0; };
  E.lineEnd = key => { const l = (TL.lines || []).find(l => l.key === key); return l ? l.start + l.dur : 0; };
  E.mouth = (speaker, t) => { const env = TL.env && TL.env[speaker]; if (!env) return 0; const i = Math.floor(t * (TL.fps || 30)); return env[i] || 0; };

  /* ---------- main render ---------- */
  window.render = function (t) {
    const ep = window.EP;
    let shot = ep.shots.find(s => t >= s.from && t < s.to) || ep.shots[ep.shots.length - 1];
    const lt = t - shot.from, dur = shot.to - shot.from;
    // camera
    const cam = shot.cam || {};
    const z0 = (cam.zoom || [1.04, 1.08])[0], z1 = (cam.zoom || [1.04, 1.08])[1];
    let z = lerp(z0, z1, easeInOut(lt / dur));
    let cx = cam.cx || 540, cy = cam.cy || 960;
    let sx = 0, sy = 0;
    // constant drift so the frame never feels static
    if (ep.dynamic !== false) { cx += Math.sin(t * 0.9) * 18; cy += Math.cos(t * 0.7) * 12; }
    // punch-ins on caption beats (every word group) + manual ep.punches
    let punch = 0, pside = 0;
    if (ep.dynamic !== false) {
      const gs = E.capGroups();
      gs.forEach((g, i) => { const d = t - g[0].t0; if (d >= 0 && d < 0.35 && i % (ep.punchEvery || 2) === 0) { const e = d < 0.08 ? d / 0.08 : 1 - (d - 0.08) / 0.27; if (e > punch) { punch = e; pside = (i % 4 < 2 ? 1 : -1); } } });
    }
    (ep.punches || []).forEach(p => { const d = t - p; if (d >= 0 && d < 0.4) { const e = d < 0.08 ? d / 0.08 : 1 - (d - 0.08) / 0.32; punch = Math.max(punch, e * 1.6); } });
    z *= 1 + 0.07 * punch; sx += pside * 14 * punch; sy += -10 * punch;
    (ep.shakes || []).forEach(s => { if (t > s.t && t < s.t + (s.d || 0.5)) { const a = (1 - (t - s.t) / (s.d || 0.5)) * (s.a || 14); sx += Math.sin(t * 90) * a; sy += Math.cos(t * 77) * a; } });
    // transitions in
    let tx = 0, trans = '';
    const si = ep.shots.indexOf(shot);
    if (shot.trans === undefined && ep.dynamic !== false && si > 0) shot.trans = ['whip', 'zoom', 'whipL', 'zoom'][si % 4];
    if (shot.trans === 'whipL' && lt < 0.25) { tx = -(1 - easeOut(lt / 0.25)) * 1100; trans = E.fx.speedLines(t, 1 - lt / 0.25); }
    if (si > 0 && lt < 0.07 && ep.dynamic !== false) trans += `<rect width="1080" height="1920" fill="#fff" opacity="${0.55 * (1 - lt / 0.07)}"/>`;
    if (shot.trans === 'whip' && lt < 0.25) { tx = (1 - easeOut(lt / 0.25)) * 1100; trans = E.fx.speedLines(t, 1 - lt / 0.25); }
    if (shot.trans === 'zoom' && lt < 0.3) z *= 1 + (1 - easeOut(lt / 0.3)) * 0.6;
    const frame = Math.round(t * 30);
    let gl = 0;
    if (shot.trans === 'glitch' && lt < 0.32) gl = 1 - lt / 0.32;
    (ep.glitches || []).forEach(g => { const d = t - g; if (d >= 0 && d < 0.3) gl = Math.max(gl, 1 - d / 0.3); });
    if (gl > 0) { sx += (rnd(frame) - 0.5) * 140 * gl; sy += (rnd(frame + 7) - 0.5) * 40 * gl; trans += E.fx.glitch(t, gl); }
    const k = shot.kevin ? Object.assign({}, shot.kevin) : null;
    if (k) {
      if (k.talk) k.mouth = E.mouth(k.talk, t);
      if (typeof k.expr === 'function') k.expr = k.expr(t, lt);
      if (typeof k.arms === 'function') k.arms = k.arms(t, lt);
      if (typeof k.x === 'function') k.x = k.x(t, lt);
      if (typeof k.jump === 'function') k.jump = k.jump(t, lt);
      if (ep.dynamic !== false) { k.squash = (k.squash || 0) + 0.05 * punch * Math.sin(lt * 40); if (!k.jump) k.jump = -Math.abs(Math.sin(t * 4.2)) * 10; }
    }
    const dof = shot.dof === undefined ? (ep.dynamic !== false && !!shot.kevin) : shot.dof;
    let world = (dof ? `<g filter="url(#dof)">${(E.extraBG && E.extraBG[shot.bg] || BG[shot.bg] || BG.black)()}</g>` : (E.extraBG && E.extraBG[shot.bg] || BG[shot.bg] || BG.black)()) + (shot.under ? shot.under(t, lt) : '') + (k ? kevinSVG(k, t) : '') + (shot.extra ? shot.extra(t, lt) : '');
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${DEFS}
      <g transform="translate(${540 + sx + tx} ${cy + sy}) scale(${z}) translate(${-cx} ${-cy})">${world}</g>
      <rect width="1080" height="1920" fill="url(#gKey)"/><rect width="1080" height="1920" fill="url(#gGrade)" style="mix-blend-mode:soft-light"/>
      <rect width="1080" height="1920" fill="url(#gVig)"/>${shot.dim ? `<rect width="1080" height="1920" fill="#000" opacity="${shot.dim}"/>` : ''}${trans}`;
    (ep.overlays || []).forEach(o => { if (t >= o.from - 0.01 && t <= (o.to == null ? 1e9 : o.to) + 0.3) svg += OV[o.type](o.to == null ? Object.assign({}, o, { to: 1e9 }) : o, t); });
    (ep.fx || []).forEach(f => svg += f(t));
    svg += captions(t, ep.captions || {});
    if (ep.grain !== false) svg += `<filter id="grain${frame}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="${frame % 97}"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1920" filter="url(#grain${frame})" opacity="0.07" style="mix-blend-mode:overlay"/>`;
    svg += '</svg>';
    document.getElementById('stage').innerHTML = svg;
  };
})();
