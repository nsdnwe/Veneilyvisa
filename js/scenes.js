/* Veneilyvisa – SVG scene renderer.
 *
 * Every scene is built as an SVG markup string. Boats are drawn pointing +x and
 * moved along SMIL motion paths with rotate="auto", so a heading of 0 means
 * east (right on screen), 90 means south (down), 180 west, 270 north (up).
 * Starboard (right side of the boat) is therefore heading + 90 degrees.
 *
 * Scene types:
 *   topdown  – chart-like view from above (day or night), boats, marks, land
 *   view     – night view from the helm: light patterns against a dark horizon
 *   mark     – profile view of a buoy / spar mark, optional flashing light
 *   range    – leading marks (linjataulut) as seen from the boat
 *   sectors  – own boat with navigation-light sectors
 */
(function (global) {
  'use strict';

  const W = 800, H = 500;

  const C = {
    red: '#ff2e3f', green: '#2bd45c', white: '#fff6cc', yellow: '#ffd23f',
    black: '#1b1b1f', markRed: '#e63946', markGreen: '#2a9d4a', markYellow: '#f6c90e',
    land: '#cfd9a8', landStroke: '#95a865', shoal: '#efe3b8',
    hullYou: '#ffffff', hullOther: '#ffd166', hullShip: '#9aa5b5', hullFish: '#f4a261', hullTug: '#e76f51',
    outline: '#1d3557'
  };

  const rad = d => d * Math.PI / 180;
  const f1 = n => Math.round(n * 10) / 10;
  const P = p => f1(p[0]) + ',' + f1(p[1]);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* Point offset from (x,y): fwd along heading h, right (starboard) perpendicular. */
  function off(x, y, h, fwd, right) {
    const a = rad(h);
    return [x + Math.cos(a) * fwd - Math.sin(a) * right, y + Math.sin(a) * fwd + Math.cos(a) * right];
  }

  /* Motion path for a boat. mode: drift | straight | slow | hold | starboard | port | swerveR | swerveL */
  function motionPath(b, mode, dist) {
    const o = (fw, rt) => P(off(b.x, b.y, b.heading, fw, rt));
    switch (mode) {
      case 'hold': return `M${o(0, 0)} L${o(2, 0)}`;
      case 'slow': return `M${o(0, 0)} L${o(dist * 0.3, 0)}`;
      case 'starboard':
      case 'port': {
        const s = mode === 'port' ? -1 : 1;
        return `M${o(0, 0)} C${o(dist * 0.35, 0)} ${o(dist * 0.6, s * dist * 0.12)} ${o(dist * 0.75, s * dist * 0.4)} L${o(dist * 0.95, s * dist * 0.8)}`;
      }
      case 'swerveR':
      case 'swerveL': {
        const k = mode === 'swerveR' ? 1 : -1;
        const w = b.swerve || 55;
        return `M${o(0, 0)} C${o(dist * 0.3, 0)} ${o(dist * 0.3, k * w)} ${o(dist * 0.55, k * w)} L${o(dist, k * w)}`;
      }
      default: return `M${o(0, 0)} L${o(dist, 0)}`;
    }
  }

  /* ---------- boats (drawn pointing +x, unscaled length ~70) ---------- */

  function boatBody(b, night) {
    const kind = b.kind || 'power';
    const stroke = night ? '#2e3a55' : C.outline;
    const fill = night ? '#1c2436' : (b.you ? C.hullYou : (b.color || defaultColor(kind)));
    const deck = night ? '#2a3550' : '#8ecae6';
    let s = '';
    if (kind === 'power') {
      s += `<path d="M34,0 L14,-11 Q-28,-13 -34,-9 L-34,9 Q-28,13 14,11 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
      s += `<path d="M12,-7 L-10,-8 L-10,8 L12,7 Z" fill="${deck}" stroke="${stroke}" stroke-width="1.2"/>`;
      s += `<path d="M12,-7 L17,0 L12,7" fill="none" stroke="${stroke}" stroke-width="1.2"/>`;
    } else if (kind === 'sail') {
      s += `<path d="M38,0 L18,-8 Q-18,-10 -34,-6 L-34,6 Q-18,10 18,8 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
      if (b.sail) {
        const side = b.sail === 'port' ? -1 : 1; /* starboard = +y when heading +x */
        s += `<path d="M8,0 Q-18,${30 * side} -36,${20 * side} Q-16,${7 * side} 8,0 Z" fill="${night ? '#3a4660' : '#f1f3f5'}" stroke="${night ? '#55648a' : '#343a40'}" stroke-width="1.6"/>`;
        s += `<line x1="8" y1="0" x2="-36" y2="${20 * side}" stroke="${night ? '#55648a' : '#495057'}" stroke-width="1.5"/>`;
      }
      s += `<circle cx="4" cy="0" r="3" fill="${night ? '#55648a' : '#343a40'}"/>`;
    } else if (kind === 'ship') {
      s += `<path d="M95,0 L70,-19 L-92,-19 L-92,19 L70,19 Z" fill="${night ? '#1c2436' : C.hullShip}" stroke="${stroke}" stroke-width="2"/>`;
      s += `<rect x="-86" y="-13" width="36" height="26" fill="${night ? '#2a3550' : '#edf2f4'}" stroke="${stroke}" stroke-width="1.2"/>`;
      s += `<rect x="-42" y="-11" width="100" height="22" fill="none" stroke="${stroke}" stroke-width="1"/>`;
      s += `<line x1="-8" y1="-11" x2="-8" y2="11" stroke="${stroke}" stroke-width="1"/><line x1="26" y1="-11" x2="26" y2="11" stroke="${stroke}" stroke-width="1"/>`;
    } else if (kind === 'fish') {
      s += `<path d="M40,0 L18,-13 Q-30,-15 -40,-10 L-40,10 Q-30,15 18,13 Z" fill="${night ? '#1c2436' : C.hullFish}" stroke="${stroke}" stroke-width="2"/>`;
      s += `<rect x="-30" y="-8" width="22" height="16" fill="${deck}" stroke="${stroke}" stroke-width="1.2"/>`;
      s += `<circle cx="10" cy="0" r="3" fill="${night ? '#55648a' : '#343a40'}"/>`;
      /* nets / trawl astern */
      s += `<path d="M-40,0 L-140,0" stroke="${night ? '#55648a' : '#1d3557'}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
      s += `<path d="M-140,0 Q-170,-18 -200,-10 Q-180,0 -200,10 Q-170,18 -140,0 Z" fill="none" stroke="${night ? '#55648a' : '#1d3557'}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    } else if (kind === 'ferry') {
      /* cable ferry (lossi): flat double-ended hull with ramps, wheelhouse across the middle */
      s += `<path d="M-62,-14 L-50,-22 L50,-22 L62,-14 L62,14 L50,22 L-50,22 L-62,14 Z" fill="${night ? '#1c2436' : '#9aa5b5'}" stroke="${stroke}" stroke-width="2"/>`;
      s += `<rect x="-44" y="-16" width="88" height="32" fill="${night ? '#2a3550' : '#c9d2dc'}" stroke="${stroke}" stroke-width="1"/>`;
      s += `<rect x="-6" y="-26" width="12" height="52" fill="${night ? '#2e3a55' : '#6c757d'}"/>`;
    } else if (kind === 'tug') {
      s += `<path d="M32,0 L16,-11 Q-24,-13 -30,-9 L-30,9 Q-24,13 16,11 Z" fill="${night ? '#1c2436' : C.hullTug}" stroke="${stroke}" stroke-width="2"/>`;
      s += `<rect x="-14" y="-8" width="18" height="16" fill="${deck}" stroke="${stroke}" stroke-width="1.2"/>`;
      s += `<path d="M-30,0 L-120,0" stroke="${night ? '#55648a' : '#1d3557'}" stroke-width="2"/>`;
      s += `<path d="M-120,-14 L-200,-14 L-200,14 L-120,14 Z" fill="${night ? '#1c2436' : '#adb5bd'}" stroke="${stroke}" stroke-width="2"/>`;
    }
    return s;
  }

  function defaultColor(kind) {
    return { power: C.hullOther, sail: C.hullOther, ship: C.hullShip, fish: C.hullFish, tug: C.hullTug, ferry: C.hullShip }[kind] || C.hullOther;
  }

  /* Navigation lights for the top-down night view (unscaled boat coordinates). */
  function boatLights(b) {
    const kind = b.kind || 'power';
    let L = b.lights;
    if (!L) {
      if (kind === 'sail' && b.sail) L = [['r', 0, -9], ['g', 0, 9], ['w', -34, 0]];
      else if (kind === 'ship') L = [['r', 30, -19], ['g', 30, 19], ['w', 60, 0], ['w', -70, 0], ['w', -92, 0]];
      else if (kind === 'ferry') L = [['r', 0, -14], ['r', -11, 8], ['r', 11, 8]]; /* three reds in a triangle, apex up */
      else L = [['r', 0, -11], ['g', 0, 11], ['w', 12, 0], ['w', -34, 0]];
    }
    return L.map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${lightColor(c)}" filter="url(#glowS)"/>`).join('');
  }

  function lightColor(c) {
    return { r: C.red, g: C.green, w: C.white, y: C.yellow }[c] || C.white;
  }

  function boatMarkup(b, night, after) {
    const sc = b.scale || (b.kind === 'ship' ? 1 : 1.2);
    const dist = b.dist || 130;
    const mode = after ? (b.after || 'straight') : (b.still ? 'hold' : 'drift');
    /* mode 'route' follows an explicit path (chart questions) */
    const path = (mode === 'route' && b.path) ? b.path : motionPath(b, mode, after ? dist : 40);
    const dur = b.still && !after ? 1 : (after ? (b.dur || 4.5) : 9);
    const label = b.label || (b.you ? 'Sinä' : '');
    const labelDy = (b.kind === 'ship' ? 100 : (b.kind === 'ferry' ? 40 : 34)) * sc + 18;
    const wake = (!night && mode !== 'hold' && b.kind !== 'ship' && b.kind !== 'ferry') ? `<path d="M-34,-6 L-78,-13 M-34,6 L-78,13" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>` : '';
    const body = boatBody(b, night);
    const lights = night ? boatLights(b) : '';
    const you = b.you ? ' you' : '';
    return `<g class="boat">
      <g><g transform="scale(${sc})">${wake}${body}${lights}</g>
        <animateMotion dur="${dur}s" fill="freeze" rotate="auto" path="${path}"/></g>
      ${label ? `<g><text y="${labelDy}" text-anchor="middle" class="boat-label${you}">${esc(label)}</text><animateMotion dur="${dur}s" fill="freeze" path="${path}"/></g>` : ''}
    </g>`;
  }

  /* ---------- decorations ---------- */

  function defs(night) {
    return `<defs>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${night ? '#0d1f3c' : '#6cbbe0'}"/><stop offset="1" stop-color="${night ? '#040b18' : '#2f7fb0'}"/>
      </linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${night ? '#03060f' : '#9fd0f5'}"/><stop offset="1" stop-color="${night ? '#0e1f3d' : '#e8f4ff'}"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${night ? '#0b1a33' : '#3f8fcc'}"/><stop offset="1" stop-color="${night ? '#030710' : '#1d5f93'}"/>
      </linearGradient>
      <filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="glowS" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>`;
  }

  function waterTexture(night) {
    let s = '';
    const col = night ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 14; i++) {
      const x = (i * 173) % 760 + 20, y = (i * 97) % 460 + 20;
      s += `<path d="M${x},${y} q10,-5 20,0 t20,0" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
    }
    return s;
  }

  function landMarkup(polys, chart) {
    const fill = chart ? '#f1e3ad' : C.land, stroke = chart ? '#b6975a' : C.landStroke;
    return (polys || []).map(p => `<polygon points="${p}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`).join('');
  }

  function shoalMarkup(list, chart) {
    const fill = chart ? '#a9d3ea' : C.shoal, stroke = chart ? '#4f94c4' : '#b8a86a', ink = chart ? '#1d3557' : '#7a6b3a';
    return (list || []).map(s => `<g><ellipse cx="${s.x}" cy="${s.y}" rx="${s.rx || 40}" ry="${s.ry || 28}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-dasharray="5 4"/>
      <path d="M${s.x - 6},${s.y} h12 M${s.x},${s.y - 6} v12" stroke="${ink}" stroke-width="2"/>${s.label ? `<text x="${s.x}" y="${s.y + (s.ry || 28) + 16}" text-anchor="middle" class="small">${esc(s.label)}</text>` : ''}</g>`).join('');
  }

  /* Candidate routes on a chart: dashed coloured lines with a lettered badge. */
  function routesMarkup(routes) {
    const cols = ['#1d3557', '#c1121f', '#6a4c93', '#2a9d8f'];
    return (routes || []).map((r, i) => {
      const col = r.color || cols[i % cols.length];
      let s = `<path d="${r.path}" fill="none" stroke="#ffffff" stroke-width="7" opacity="0.75"/><path d="${r.path}" fill="none" stroke="${col}" stroke-width="3.5" stroke-dasharray="12 8"/>`;
      if (r.lx != null) s += `<circle cx="${r.lx}" cy="${r.ly}" r="15" fill="${col}" stroke="#ffffff" stroke-width="2"/><text x="${r.lx}" y="${r.ly + 5.5}" text-anchor="middle" fill="#ffffff" style="font-size:16px;font-weight:700">${esc(r.label)}</text>`;
      return s;
    }).join('');
  }

  function chartGrid() {
    let s = '';
    for (let x = 100; x < W; x += 100) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="rgba(29,53,87,0.08)" stroke-width="1"/>`;
    for (let y = 100; y < H; y += 100) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(29,53,87,0.08)" stroke-width="1"/>`;
    return s;
  }

  function fairwayMarkup(fw) {
    if (!fw) return '';
    const dx = fw.x2 - fw.x1, dy = fw.y2 - fw.y1, len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const ex = fw.x2 - ux * 14, ey = fw.y2 - uy * 14;
    const head = `M${f1(fw.x2)},${f1(fw.y2)} L${f1(ex - uy * 9)},${f1(ey + ux * 9)} L${f1(ex + uy * 9)},${f1(ey - ux * 9)} Z`;
    const lx = fw.lx != null ? fw.lx : fw.x1 + 70, ly = fw.ly != null ? fw.ly : fw.y1 - 10;
    const col = fw.color || 'rgba(255,255,255,0.85)';
    return `<line x1="${fw.x1}" y1="${fw.y1}" x2="${f1(ex)}" y2="${f1(ey)}" stroke="${col}" stroke-width="3" stroke-dasharray="14 10"/>
      <path d="${head}" fill="${col}"/>
      <text x="${lx}" y="${ly}" class="small">${esc(fw.label || 'Väylän suunta')}</text>`;
  }

  function windMarkup(wind) {
    if (!wind) return '';
    const x = wind.x || 720, y = wind.y || 70;
    return `<g transform="translate(${x},${y})">
      <circle r="34" fill="rgba(255,255,255,0.85)" stroke="${C.outline}" stroke-width="2"/>
      <g transform="rotate(${wind.dir})">
        <line x1="-22" y1="0" x2="14" y2="0" stroke="${C.outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M24,0 L10,-9 L10,9 Z" fill="${C.outline}"/>
        <line x1="-22" y1="0" x2="14" y2="0" stroke="${C.outline}" stroke-width="4" stroke-linecap="round" opacity="0.5">
          <animate attributeName="x1" values="-22;-16;-22" dur="1.6s" repeatCount="indefinite"/></line>
      </g>
      <text y="52" text-anchor="middle" class="small">${esc(wind.label || 'Tuuli')}</text>
    </g>`;
  }

  function compassMarkup(on, night) {
    if (!on) return '';
    const fill = night ? 'rgba(20,32,60,0.9)' : 'rgba(255,255,255,0.85)';
    const ink = night ? '#e8eefc' : C.outline;
    return `<g transform="translate(745,58)">
      <circle r="30" fill="${fill}" stroke="${ink}" stroke-width="2"/>
      <path d="M0,-24 L7,4 L0,0 L-7,4 Z" fill="${C.markRed}"/>
      <path d="M0,24 L7,0 L0,4 L-7,0 Z" fill="${ink}"/>
      <text y="-30" text-anchor="middle" style="font-size:14px;font-weight:700" fill="${ink}">N</text>
      <text x="38" y="5" text-anchor="middle" style="font-size:12px;font-weight:700" fill="${ink}">E</text>
      <text y="44" text-anchor="middle" style="font-size:12px;font-weight:700" fill="${ink}">S</text>
      <text x="-38" y="5" text-anchor="middle" style="font-size:12px;font-weight:700" fill="${ink}">W</text>
    </g>`;
  }

  /* Day signal card: a side profile of the vessel with its day shapes hoisted on the mast, as in the
     rule-book pictures – nuc (2 balls), ram (ball-diamond-ball), fishing (2 cones apexes together),
     cone (apex down), anchor (1 ball). Deliberately unlabelled: the learner has to recall the meaning. */
  function badgeMarkup(bd, boat) {
    if (!bd) return '';
    const x = bd.x, y = bd.y;
    const kind = (boat && boat.kind) || 'power';
    const hull = '#6c757d', dark = '#495057', ink = C.black;
    /* shapes are drawn from their top edge downwards: [markup, height] */
    const ball = t => [`<circle cx="0" cy="${t + 7}" r="7"/>`, 14];
    const coneDown = t => [`<path d="M-8,${t} L8,${t} L0,${t + 14} Z"/>`, 14];
    const coneUp = t => [`<path d="M0,${t} L8,${t + 14} L-8,${t + 14} Z"/>`, 14];
    const diamond = t => [`<path d="M0,${t} L8,${t + 9} L0,${t + 18} L-8,${t + 9} Z"/>`, 18];
    const seq = { nuc: [ball, ball], ferry: [ball, ball], ram: [ball, diamond, ball], fishing: [coneDown, coneUp], cone: [coneDown], anchor: [ball] }[bd.kind] || [];
    const gap = bd.kind === 'fishing' ? 0 : 3; /* fishing cones touch apex to apex */
    let shapes = '', t = -46;
    seq.forEach(f => { const [m, h] = f(t); shapes += m; t += h + gap; });
    /* side profile: hull, superstructure and the mast carrying the shapes */
    let profile = '', mastX = 0, mastBase = 12;
    if (kind === 'ship' || kind === 'tug') {
      mastX = -38; mastBase = 6;
      profile = `<path d="M-64,20 L-58,40 L58,40 L68,20 Z" fill="${hull}"/><rect x="-52" y="6" width="26" height="14" fill="${dark}"/><rect x="-46" y="-4" width="14" height="10" fill="${dark}"/>`;
    } else if (kind === 'fish') {
      mastX = 10; mastBase = 10;
      profile = `<path d="M-52,22 L-44,40 L46,40 L56,22 Z" fill="${hull}"/><rect x="-34" y="8" width="24" height="14" fill="${dark}"/><line x1="10" y1="2" x2="40" y2="14" stroke="${dark}" stroke-width="2"/>`;
    } else if (kind === 'ferry') {
      /* cable ferry: flat double-ended hull with ramps, wheelhouse amidships */
      mastX = 0; mastBase = 8;
      profile = `<path d="M-70,28 L-56,40 L56,40 L70,28 L60,22 L-60,22 Z" fill="${hull}"/><rect x="-14" y="8" width="28" height="14" fill="${dark}"/>`;
    } else if (kind === 'sail') {
      mastX = 0; mastBase = 28;
      profile = `<path d="M-48,28 L-40,40 L40,40 L54,28 Z" fill="${hull}"/><path d="M-2,-24 L-2,26 L-40,26 Z" fill="#e9ecef" stroke="${dark}" stroke-width="1.2"/><path d="M4,-18 L4,26 L30,26 Z" fill="#e9ecef" stroke="${dark}" stroke-width="1.2"/>`;
    } else {
      mastX = 0; mastBase = 12;
      profile = `<path d="M-48,26 L-40,40 L40,40 L52,26 Z" fill="${hull}"/><path d="M-24,26 L-18,12 L16,12 L24,26 Z" fill="${dark}"/>`;
    }
    const leader = boat ? `<line x1="${x}" y1="${y}" x2="${boat.x}" y2="${boat.y}" stroke="rgba(255,255,255,0.8)" stroke-width="2" stroke-dasharray="4 4"/>` : '';
    return `${leader}<g transform="translate(${x},${y})">
      <rect x="-76" y="-56" width="152" height="108" rx="10" fill="#ffffff" stroke="${C.outline}" stroke-width="2"/>
      <line x1="-70" y1="40" x2="70" y2="40" stroke="#8ecae6" stroke-width="2"/>${profile}
      <line x1="${mastX}" y1="${mastBase}" x2="${mastX}" y2="-48" stroke="${dark}" stroke-width="2"/>
      <g transform="translate(${mastX},0)" fill="${ink}">${shapes}</g></g>`;
  }

  /* Official nautical-chart spar symbol (viitan karttamerkki): a vertical stick on a small position
   * circle, with the topmark that identifies the mark type –
   * N: two cones up, S: two cones down, E: cones base to base, W: cones point to point,
   * red lateral: can (open rectangle), green lateral: one cone up,
   * isolated danger: two balls, safe water: one open circle, special: X.
   * Drawn in black on charts and on day scenes (with a light halo), in light ink on night scenes.
   * Used for every top-down view, so the learner reads the chart symbol, not a coloured blob. */
  function chartMark(m, night) {
    const x = m.x, y = m.y, top = y - 28;
    const ink = night ? '#e8eefc' : '#111111';
    const halo = night ? '#0a1a33' : '#ffffff';
    const up = cy => `<path d="M${x - 6},${cy + 5} L${x + 6},${cy + 5} L${x},${cy - 6} Z"/>`;
    const down = cy => `<path d="M${x - 6},${cy - 5} L${x + 6},${cy - 5} L${x},${cy + 6} Z"/>`;
    let topmark = '';
    /* two-part topmarks keep a small gap so the white halo shows as a line between them, as on the chart */
    switch (m.kind) {
      case 'N': topmark = up(top - 4) + up(top - 20); break;
      case 'S': topmark = down(top - 4) + down(top - 20); break;
      case 'E': topmark = down(top - 4) + up(top - 20); break;
      case 'W': topmark = up(top - 4) + down(top - 20); break;
      case 'red': topmark = `<rect x="${x - 4.5}" y="${top - 14}" width="9" height="13" fill="none"/>`; break;
      case 'green': topmark = up(top - 6); break;
      case 'danger': topmark = `<circle cx="${x}" cy="${top - 4}" r="4.5"/><circle cx="${x}" cy="${top - 17}" r="4.5"/>`; break;
      case 'safe': topmark = `<circle cx="${x}" cy="${top - 6}" r="4.5" fill="none"/>`; break;
      case 'special': topmark = `<path d="M${x - 5},${top - 11} L${x + 5},${top - 1} M${x + 5},${top - 11} L${x - 5},${top - 1}" fill="none"/>`; break;
    }
    const stick = `<line x1="${x}" y1="${y}" x2="${x}" y2="${top}"/><line x1="${x - 7}" y1="${y}" x2="${x + 7}" y2="${y}"/><circle cx="${x}" cy="${y}" r="3" fill="${night ? '#0d1f3c' : '#ffffff'}"/>`;
    const body = stick + topmark;
    let s = `<g fill="${halo}" stroke="${halo}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity="0.85">${body}</g>`;
    s += `<g fill="${ink}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
    return s;
  }

  /* Top-down mark symbol: always the official chart symbol. kind: red | green | N | E | S | W | danger | safe | special */
  function markSymbol(m, night) {
    return chartMark(m, night);
  }

  /* ---------- flashing light characters ---------- */

  /* Returns an <animate> element for opacity following a light character.
   * Q = continuous quick flashing, Q3 / Q6L / Q9 = cardinal groups, Fl = single flash, LFl = long flash. */
  function flashAnim(pattern) {
    const flashes = []; let period = 1;
    const quick = (n, start) => { for (let i = 0; i < n; i++) flashes.push([start + i, start + i + 0.45]); };
    switch (pattern) {
      case 'Q': period = 1; flashes.push([0, 0.45]); break;
      case 'Q3': period = 10; quick(3, 0); break;
      case 'Q6L': period = 15; quick(6, 0); flashes.push([6.8, 8.8]); break;
      case 'Q9': period = 15; quick(9, 0); break;
      case 'LFl': period = 10; flashes.push([0, 2]); break;
      case 'Fl': default: period = 3; flashes.push([0, 0.7]); break;
    }
    const times = [0], vals = [0];
    for (const [on, offAt] of flashes) {
      times.push(on / period, offAt / period); vals.push(1, 0);
    }
    const kt = times.map(t => Math.min(Math.round(t * 1000) / 1000, 1)).join(';');
    return `<animate attributeName="opacity" values="${vals.join(';')}" keyTimes="${kt}" calcMode="discrete" dur="${period}s" repeatCount="indefinite"/>`;
  }

  /* ---------- scene builders ---------- */

  function svgOpen(cls) {
    return `<svg viewBox="0 0 ${W} ${H}" class="scene ${cls}" xmlns="http://www.w3.org/2000/svg" role="img">`;
  }

  function caption(text) {
    if (!text) return '';
    return `<rect x="0" y="${H - 34}" width="${W}" height="34" fill="rgba(5,13,28,0.55)"/><text x="${W / 2}" y="${H - 12}" text-anchor="middle" class="caption">${esc(text)}</text>`;
  }

  function notesMarkup(notes) {
    return (notes || []).map(n => `<text x="${n.x}" y="${n.y}" class="small" text-anchor="${n.anchor || 'start'}">${esc(n.text)}</text>`).join('');
  }

  function topdown(sc, after) {
    const night = !!sc.night, chart = !!sc.chart;
    let s = svgOpen(night ? 'night' : (chart ? 'day chart' : 'day')) + defs(night);
    if (chart) s += `<rect width="${W}" height="${H}" fill="#e9f3f8"/>` + chartGrid();
    else s += `<rect width="${W}" height="${H}" fill="url(#water)"/>` + waterTexture(night);
    s += landMarkup(sc.land, chart);
    s += shoalMarkup(sc.shoals, chart);
    s += fairwayMarkup(sc.fairway);
    s += sc.extra || '';
    s += routesMarkup(sc.routes);
    (sc.marks || []).forEach(m => { s += markSymbol(m, night, chart); }); /* marks on top of routes */
    (sc.boats || []).forEach(b => { s += boatMarkup(b, night, after); });
    (sc.boats || []).forEach(b => { if (b.badge) s += badgeMarkup(b.badge, b); });
    s += windMarkup(sc.wind);
    s += compassMarkup(sc.compass, night);
    s += notesMarkup(sc.notes);
    s += caption(after ? (sc.afterCaption || sc.caption) : sc.caption);
    return s + '</svg>';
  }

  /* Night view from the helm. sc.lights = [[color, dx, dy, pattern?]], sc.cx / sc.cy centre, sc.drift = -1 | 0 | 1 */
  function view(sc) {
    const horizon = 275;
    let s = svgOpen('night') + defs(true);
    s += `<rect width="${W}" height="${horizon}" fill="url(#sky)"/><rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#sea)"/>`;
    for (let i = 0; i < 40; i++) {
      const x = (i * 211 + 37) % W, y = (i * 83 + 11) % (horizon - 60);
      s += `<circle cx="${x}" cy="${y}" r="${(i % 3) * 0.4 + 0.6}" fill="#ffffff" opacity="${0.35 + (i % 4) * 0.15}"/>`;
    }
    s += `<line x1="0" y1="${horizon}" x2="${W}" y2="${horizon}" stroke="rgba(120,150,200,0.35)" stroke-width="1"/>`;
    for (let i = 0; i < 9; i++) {
      const y = horizon + 18 + i * 24;
      s += `<path d="M0,${y} q60,-4 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>`;
    }
    const groups = sc.groups || [{ lights: sc.lights, cx: sc.cx, cy: sc.cy, drift: sc.drift, hull: sc.hull, hullW: sc.hullW }];
    groups.forEach(g => {
      const cx = g.cx != null ? g.cx : 400, cy = g.cy != null ? g.cy : 240;
      const drift = g.drift || 0;
      let inner = '';
      if (g.hull) {
        inner += `<ellipse cx="0" cy="${horizon - cy + 2}" rx="${g.hullW || 70}" ry="9" fill="#060b16" opacity="0.9"/>`;
      }
      (g.lights || []).forEach(([c, dx, dy, pattern]) => {
        const col = lightColor(c);
        const reflY = horizon + 14;
        const anim = pattern ? flashAnim(pattern) : '';
        inner += `<g>${anim}<rect x="${dx - 4}" y="${reflY - cy}" width="8" height="${80 + dy * 0.2}" fill="${col}" opacity="0.18" filter="url(#blur)"/>
          <circle cx="${dx}" cy="${dy}" r="6.5" fill="${col}" filter="url(#glow)"/></g>`;
      });
      s += `<g transform="translate(${cx},${cy})">${inner}
        <animateTransform attributeName="transform" type="translate" from="${cx},${cy}" to="${cx + drift * 50},${cy}" dur="9s" fill="freeze"/></g>`;
    });
    /* own bow */
    s += `<path d="M250,${H} L400,370 L550,${H} Z" fill="#0a0f1c" stroke="#2a3550" stroke-width="2"/>
      <path d="M330,${H} L400,392 L470,${H}" fill="none" stroke="#2a3550" stroke-width="1.5"/>
      <text x="400" y="${H - 12}" text-anchor="middle" class="caption" opacity="0.7">Oma keula – näkymä ruorista eteenpäin</text>`;
    s += notesMarkup(sc.notes);
    if (sc.caption) s += `<rect x="0" y="0" width="${W}" height="34" fill="rgba(5,13,28,0.55)"/><text x="${W / 2}" y="22" text-anchor="middle" class="caption">${esc(sc.caption)}</text>`;
    return s + '</svg>';
  }

  /* Profile view of a spar buoy. sc.bands = colours top→bottom, sc.top = ['coneUp','coneUp'] etc, sc.light = {color, pattern} */
  function markScene(sc) {
    const night = !!sc.night;
    const horizon = 300;
    let s = svgOpen(night ? 'night' : 'day') + defs(night);
    s += `<rect width="${W}" height="${horizon}" fill="url(#sky)"/><rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#sea)"/>`;
    if (night) {
      for (let i = 0; i < 30; i++) {
        const x = (i * 227 + 53) % W, y = (i * 71 + 17) % (horizon - 80);
        s += `<circle cx="${x}" cy="${y}" r="${(i % 3) * 0.4 + 0.6}" fill="#ffffff" opacity="${0.3 + (i % 4) * 0.15}"/>`;
      }
    } else {
      s += `<ellipse cx="640" cy="90" rx="70" ry="22" fill="#ffffff" opacity="0.8"/><ellipse cx="610" cy="78" rx="40" ry="20" fill="#ffffff" opacity="0.8"/>`;
      s += `<polygon points="0,${horizon} 0,${horizon - 22} 90,${horizon - 30} 200,${horizon - 18} 260,${horizon}" fill="#5f7a3a" opacity="0.9"/>`;
    }
    s += buoyMarkup(sc, 400, horizon + 30, night);
    /* waves */
    for (let i = 0; i < 5; i++) {
      const y = horizon + 10 + i * 36;
      s += `<path d="M-120,${y} q40,-6 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0" fill="none" stroke="rgba(255,255,255,${night ? 0.07 : 0.3})" stroke-width="3">
        <animateTransform attributeName="transform" type="translate" from="0,0" to="80,0" dur="${5 + i}s" repeatCount="indefinite"/></path>`;
    }
    s += notesMarkup(sc.notes);
    s += caption(sc.caption);
    return s + '</svg>';
  }

  function topmark(kind, x, y, night) {
    const col = night ? '#0d1626' : C.black;
    const stroke = night ? '#1a2540' : 'none';
    switch (kind) {
      case 'coneUp': return `<path d="M${x - 16},${y + 14} L${x + 16},${y + 14} L${x},${y - 14} Z" fill="${col}" stroke="${stroke}"/>`;
      case 'coneDown': return `<path d="M${x - 16},${y - 14} L${x + 16},${y - 14} L${x},${y + 14} Z" fill="${col}" stroke="${stroke}"/>`;
      case 'ball': return `<circle cx="${x}" cy="${y}" r="14" fill="${col}" stroke="${stroke}"/>`;
      case 'ballRed': return `<circle cx="${x}" cy="${y}" r="14" fill="${night ? '#0d1626' : C.markRed}" stroke="${stroke}"/>`;
      case 'cyl': return `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" fill="${night ? '#0d1626' : C.markRed}" stroke="${stroke}"/>`;
      case 'coneGreen': return `<path d="M${x - 16},${y + 14} L${x + 16},${y + 14} L${x},${y - 14} Z" fill="${night ? '#0d1626' : C.markGreen}" stroke="${stroke}"/>`;
      case 'x': return `<path d="M${x - 14},${y - 14} L${x + 14},${y + 14} M${x + 14},${y - 14} L${x - 14},${y + 14}" stroke="${night ? '#0d1626' : C.markYellow}" stroke-width="7" stroke-linecap="round"/>`;
    }
    return '';
  }

  const bandColor = { black: C.black, yellow: C.markYellow, red: C.markRed, green: C.markGreen, white: '#f8f9fa' };

  function buoyMarkup(sc, x, baseY, night, noRock) {
    const bodyH = 200, bodyW = 30, top = baseY - bodyH;
    let s = `<g>`;
    const bands = sc.bands || ['red'];
    if (sc.stripes) {
      const n = 6, w = bodyW / n;
      for (let i = 0; i < n; i++) s += `<rect x="${x - bodyW / 2 + i * w}" y="${top}" width="${w}" height="${bodyH}" fill="${night ? '#0d1626' : (i % 2 ? '#f8f9fa' : C.markRed)}"/>`;
    } else {
      const h = bodyH / bands.length;
      bands.forEach((b, i) => { s += `<rect x="${x - bodyW / 2}" y="${top + i * h}" width="${bodyW}" height="${h}" fill="${night ? '#0d1626' : bandColor[b]}"/>`; });
    }
    s += `<rect x="${x - bodyW / 2}" y="${top}" width="${bodyW}" height="${bodyH}" fill="none" stroke="${night ? '#1a2540' : 'rgba(0,0,0,0.35)'}" stroke-width="2"/>`;
    /* topmarks stacked upwards (sc.top lists them top→bottom) */
    let y = top - 22;
    const tops = (sc.top || []).slice().reverse();
    tops.forEach(k => { s += topmark(k, x, y, night); y -= 36; });
    if (sc.top && sc.top.length) s += `<line x1="${x}" y1="${top}" x2="${x}" y2="${y + 22}" stroke="${night ? '#1a2540' : C.black}" stroke-width="3"/>`;
    /* reflective tape bands (Finnish spars carry reflectors, not lights): sc.reflectors = ['blue','yellow'] top→bottom */
    if (sc.reflectors) {
      const refl = { blue: '#3b82ff', yellow: '#ffe14a', red: '#ff3b3b', green: '#35e06a', white: '#ffffff' };
      const bh = 26, gap = 14;
      sc.reflectors.forEach((c, i) => {
        const ry = top + 24 + i * (bh + gap);
        s += `<rect x="${x - bodyW / 2 - 2}" y="${ry}" width="${bodyW + 4}" height="${bh}" fill="${refl[c] || c}" filter="url(#glowS)"/>`;
      });
    }
    /* light at the very top */
    if (sc.light) {
      const ly = (sc.top && sc.top.length) ? y + 10 : top - 10;
      s += `<circle cx="${x}" cy="${ly}" r="8" fill="${lightColor(sc.light.color || 'w')}" filter="url(#glow)">${flashAnim(sc.light.pattern)}</circle>`;
      s += `<rect x="${x - 5}" y="${baseY + 8}" width="10" height="120" fill="${lightColor(sc.light.color || 'w')}" opacity="0.2" filter="url(#blur)">${flashAnim(sc.light.pattern)}</rect>`;
    }
    s += `<ellipse cx="${x}" cy="${baseY}" rx="${bodyW}" ry="7" fill="none" stroke="rgba(255,255,255,${night ? 0.15 : 0.6})" stroke-width="2"/>`;
    if (!noRock) s += `<animateTransform attributeName="transform" type="rotate" values="-2.5 ${x} ${baseY};2.5 ${x} ${baseY};-2.5 ${x} ${baseY}" dur="6s" repeatCount="indefinite"/>`;
    return s + '</g>';
  }

  /* Leading marks. sc.offset = horizontal offset of the front (lower) board, sc.align = animate into line */
  function rangeScene(sc) {
    const horizon = 300;
    let s = svgOpen('day') + defs(false);
    s += `<rect width="${W}" height="${horizon}" fill="url(#sky)"/><rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#sea)"/>`;
    s += `<polygon points="0,${horizon} 0,${horizon - 40} 160,${horizon - 60} 330,${horizon - 48} 470,${horizon - 70} 640,${horizon - 44} 800,${horizon - 58} 800,${horizon}" fill="#5f7a3a"/>`;
    s += `<polygon points="0,${horizon} 0,${horizon - 12} 800,${horizon - 16} 800,${horizon}" fill="#8a7b55"/>`;
    const board = (x, y, w, h) => `<rect x="${x - 2}" y="${y}" width="4" height="${horizon - y}" fill="#444"/>
      <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#ffffff" stroke="#222" stroke-width="2"/>
      <rect x="${x - w / 6}" y="${y - h}" width="${w / 3}" height="${h}" fill="${C.markRed}"/>`;
    s += board(400, 190, 46, 64);
    const offset = sc.offset || 0;
    s += `<g transform="translate(${offset},0)">${board(400, 268, 62, 84)}
      ${sc.align ? `<animateTransform attributeName="transform" type="translate" from="${offset},0" to="0,0" dur="3s" begin="0.5s" fill="freeze"/>` : ''}</g>`;
    s += `<text x="400" y="110" text-anchor="middle" class="small">Ylempi taulu (kauempana)</text>`;
    s += `<text x="${400 + offset}" y="${horizon + 26}" text-anchor="middle" class="small">Alempi taulu (lähempänä)${sc.align ? `<animate attributeName="x" from="${400 + offset}" to="400" dur="3s" begin="0.5s" fill="freeze"/>` : ''}</text>`;
    s += `<path d="M250,${H} L400,400 L550,${H} Z" fill="#f1f3f5" stroke="${C.outline}" stroke-width="2"/>`;
    s += caption(sc.caption);
    return s + '</svg>';
  }

  /* Own boat with light sectors (top-down, heading north). sc.quiz hides lights and labels. */
  function sectorsScene(sc) {
    let s = svgOpen('night') + defs(true);
    s += `<rect width="${W}" height="${H}" fill="url(#water)"/>`;
    const cx = 400, cy = 262, R = 185;
    if (sc.quiz) {
      s += `<g transform="translate(${cx},${cy}) rotate(270) scale(2.2)">${boatBody({ kind: 'power' }, true)}</g>`;
      s += `<text x="${cx}" y="${cy + 150}" text-anchor="middle" class="small">Sinä</text>`;
      s += caption(sc.caption);
      return s + '</svg>';
    }
    const sector = (a1, a2, col) => {
      const p1 = [cx + Math.cos(rad(a1)) * R, cy + Math.sin(rad(a1)) * R];
      const p2 = [cx + Math.cos(rad(a2)) * R, cy + Math.sin(rad(a2)) * R];
      const large = (a2 - a1) > 180 ? 1 : 0;
      return `<path d="M${cx},${cy} L${P(p1)} A${R},${R} 0 ${large} 1 ${P(p2)} Z" fill="${col}" opacity="0.28" stroke="${col}" stroke-width="1.5"/>`;
    };
    /* heading north = 270. port sector 157.5→270, starboard 270→382.5, stern 22.5→157.5 */
    s += sector(157.5, 270, C.red) + sector(270, 382.5, C.green) + sector(22.5, 157.5, C.white);
    if (sc.allRound) s += `<circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="none" stroke="${C.white}" stroke-width="2" stroke-dasharray="6 6" opacity="0.6"/>`;
    s += `<g transform="translate(${cx},${cy}) rotate(270) scale(2.2)">${boatBody({ kind: 'power' }, true)}
      <circle cx="0" cy="-11" r="4" fill="${C.red}" filter="url(#glowS)"/><circle cx="0" cy="11" r="4" fill="${C.green}" filter="url(#glowS)"/>
      <circle cx="-34" cy="0" r="4" fill="${C.white}" filter="url(#glowS)"/><circle cx="${sc.allRound ? 2 : 12}" cy="0" r="4.5" fill="${C.white}" filter="url(#glowS)"/></g>`;
    s += `<text x="${cx - 150}" y="${cy - 110}" text-anchor="end" class="small">Punainen sivuvalo 112,5°</text>`;
    s += `<text x="${cx + 150}" y="${cy - 110}" class="small">Vihreä sivuvalo 112,5°</text>`;
    s += `<text x="${cx}" y="${cy + 150}" text-anchor="middle" class="small">Perävalo 135° (valkoinen)</text>`;
    s += `<text x="${cx}" y="${cy - 212}" text-anchor="middle" class="small">${esc(sc.allRound ? 'Ympäri näkyvä valkoinen valo 360°' : 'Mastovalo 225° (valkoinen)')}</text>`;
    s += caption(sc.caption);
    return s + '</svg>';
  }

  /* ---------- Finnish waterway traffic signs (vesiliikennemerkit) ---------- */

  /* spec: { kind: 'ban' | 'limit' | 'info', symbol, value }
   * ban   = white, red border, red diagonal (kieltomerkki)
   * limit = white, red border, no diagonal (rajoitusmerkki)
   * info  = blue with white symbol (tiedotusmerkki)
   * Symbols are drawn in a -100..100 box. */
  /* Symbols follow the Finnish vesiliikennemerkit (as in Veneilyn aapinen / Traficom). Inner white area is ±76. */
  function signSymbol(symbol, value, ink) {
    const T = (txt, size, y) => `<text y="${y}" text-anchor="middle" fill="${ink}" style="font-size:${size}px;font-weight:700;font-family:Arial,Helvetica,sans-serif">${esc(txt)}</text>`;
    const arrow = (x, y1, y2) => { /* shaft from y1 to y2, head at y2 */
      const d = y2 < y1 ? -1 : 1;
      return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - d * 14}" stroke="${ink}" stroke-width="10"/><path d="M${x - 13},${y2 - d * 20} L${x + 13},${y2 - d * 20} L${x},${y2} Z" fill="${ink}"/>`;
    };
    /* two thick waves, as on the official sign */
    const wavy = y => `<path d="M-58,${y} q15,-26 30,0 t30,0 t30,0 t30,0" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>`;
    switch (symbol) {
      case 'speed': return T(value || '10', String(value || '10').length > 2 ? 78 : 104, 38);
      case 'wave': return wavy(-16) + wavy(22);
      /* anchor as on the sign: arms at the top, shank down to a ring */
      case 'anchor': return `<path d="M-60,-26 Q0,-74 60,-26" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M-60,-26 L-50,-54 L-74,-42 Z" fill="${ink}"/><path d="M60,-26 L50,-54 L74,-42 Z" fill="${ink}"/><line x1="0" y1="-50" x2="0" y2="48" stroke="${ink}" stroke-width="11"/><line x1="-24" y1="34" x2="24" y2="34" stroke="${ink}" stroke-width="9"/><circle cx="0" cy="58" r="10" fill="none" stroke="${ink}" stroke-width="7"/>`;
      /* mooring bollard with a rope */
      case 'bollard': return `<rect x="-24" y="-24" width="48" height="66" rx="6" fill="${ink}"/><ellipse cx="0" cy="-30" rx="38" ry="14" fill="${ink}"/><rect x="-42" y="42" width="84" height="14" rx="3" fill="${ink}"/><path d="M-62,14 Q-20,-10 30,10 Q60,22 70,8" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`;
      case 'overtake': return arrow(-28, 60, -10) + arrow(28, 10, -60);
      case 'meet': return arrow(-28, -60, 60) + arrow(28, 60, -60);
      case 'height': return T(value || '24,5', String(value || '').length > 3 ? 56 : 66, 48) + `<path d="M-20,-66 L20,-66 L0,-34 Z" fill="${ink}"/>`;
      case 'depth': return T(value || '2,4', 66, -6) + `<path d="M-20,66 L20,66 L0,34 Z" fill="${ink}"/>`;
      case 'width': return T(value || '14,5', 52, 18) + `<path d="M-72,-22 L-72,22 L-46,0 Z" fill="${ink}"/><path d="M72,-22 L72,22 L46,0 Z" fill="${ink}"/>`;
      case 'stop': return `<rect x="-46" y="-8" width="92" height="16" fill="${ink}"/>`;
      case 'warn': return `<rect x="-8" y="-52" width="16" height="104" fill="${ink}"/>`;
      case 'horn': return `<circle cx="0" cy="0" r="27" fill="${ink}"/>`;
      case 'current': return [-30, 0, 30].map(x => `<path d="M${x},-58 q-18,14 0,29 t0,29 t0,29" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`).join('');
    }
    return '';
  }

  /* spec: { kind: 'ban' | 'limit' | 'board', symbol, value, text }
   * ban   = white, thick red border, red diagonal top-left → bottom-right (kieltomerkki)
   * limit = white, thick red border, no diagonal (rajoitus-, varoitus- ja käskymerkit)
   * board = yellow cable / pipeline board with black text (kaapeli- ja johtotaulu) */
  function signMarkup(spec, cx, cy, size) {
    const k = size / 200;
    let s = `<g transform="translate(${cx},${cy}) scale(${k})">`;
    if (spec.kind === 'board') {
      s += `<rect x="-130" y="-52" width="260" height="104" fill="#ffd400" stroke="#111" stroke-width="5"/>`;
      s += `<text y="24" text-anchor="middle" textLength="224" lengthAdjust="spacingAndGlyphs" fill="#111" style="font-size:66px;font-weight:900;font-family:Arial,Helvetica,sans-serif">${esc(spec.text || 'KAAPELI')}</text>`;
      return s + '</g>';
    }
    s += `<rect x="-100" y="-100" width="200" height="200" rx="4" fill="#d62828" stroke="#333" stroke-width="2"/>`;
    s += `<rect x="-76" y="-76" width="152" height="152" fill="#ffffff"/>`;
    s += signSymbol(spec.symbol, spec.value, '#111111');
    if (spec.kind === 'ban') s += `<line x1="-76" y1="-76" x2="76" y2="76" stroke="#d62828" stroke-width="15"/>`;
    return s + '</g>';
  }

  /* A sign seen from the boat. sc.where: 'shore' (default) | 'pier' | 'bridge'. Signs stand on land or structures, never in open water. */
  function signScene(sc) {
    const horizon = 300;
    const where = sc.where || 'shore';
    const size = sc.size || 180;
    let s = svgOpen('day') + defs(false);
    s += `<rect width="${W}" height="${horizon}" fill="url(#sky)"/><rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#sea)"/>`;
    s += `<ellipse cx="150" cy="80" rx="70" ry="22" fill="#ffffff" opacity="0.8"/><ellipse cx="190" cy="70" rx="40" ry="18" fill="#ffffff" opacity="0.8"/>`;
    const waves = () => {
      let w = '';
      for (let i = 0; i < 4; i++) {
        const y = horizon + 24 + i * 40;
        w += `<path d="M-120,${y} q40,-6 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3">
        <animateTransform attributeName="transform" type="translate" from="0,0" to="80,0" dur="${5 + i}s" repeatCount="indefinite"/></path>`;
      }
      return w;
    };
    const post = (x, topY, groundY) => `<rect x="${x - 6}" y="${topY}" width="12" height="${groundY - topY}" fill="#6b4f2a"/>`;
    const sx = 520, sy = 150;
    if (where === 'bridge') {
      /* bridge deck across the fairway, sign on the shore by the abutment */
      s += `<rect x="0" y="34" width="${W}" height="20" fill="#adb5bd" stroke="#495057" stroke-width="2"/>`;
      for (let x = 10; x < W; x += 40) s += `<rect x="${x}" y="14" width="4" height="20" fill="#495057"/>`;
      s += `<line x1="0" y1="14" x2="${W}" y2="14" stroke="#495057" stroke-width="3"/>`;
      s += `<rect x="0" y="54" width="${W}" height="36" fill="#6c757d" stroke="#495057" stroke-width="2"/>`;
      s += `<rect x="150" y="90" width="64" height="${horizon + 30 - 90}" fill="#8d99ae" stroke="#495057" stroke-width="2"/>`;
      s += `<rect x="640" y="90" width="64" height="${horizon - 50 - 90}" fill="#8d99ae" stroke="#495057" stroke-width="2"/>`;
    }
    if (where === 'pier') {
      s += waves();
      /* wooden pier from the right, sign at its end */
      s += `<polygon points="620,${horizon + 70} 800,${horizon + 40} 800,${H} 560,${H}" fill="#5f7a3a"/>`;
      for (let x = 400; x < 800; x += 90) s += `<rect x="${x}" y="${horizon + 56}" width="14" height="80" fill="#5a4328"/>`;
      s += `<polygon points="340,${horizon + 44} 800,${horizon + 30} 800,${horizon + 64} 340,${horizon + 78}" fill="#a67c52" stroke="#6b4f2a" stroke-width="2"/>`;
      for (let x = 360; x < 800; x += 30) s += `<line x1="${x}" y1="${horizon + 44 - (x - 340) * 0.03}" x2="${x}" y2="${horizon + 78 - (x - 340) * 0.03}" stroke="#8a6440" stroke-width="1.5"/>`;
      s += post(400, sy + size / 2, horizon + 60);
      s += signMarkup(sc.sign, 400, sy, size);
    } else {
      /* shore on the right, sign standing on the land */
      s += `<polygon points="330,${H} 330,${horizon + 46} 400,${horizon + 10} 480,${horizon - 20} 560,${horizon - 30} 660,${horizon - 62} 800,${horizon - 50} 800,${H}" fill="#5f7a3a"/>`;
      s += `<polygon points="330,${horizon + 46} 400,${horizon + 10} 480,${horizon - 20} 560,${horizon - 30} 560,${horizon - 10} 480,${horizon} 400,${horizon + 30} 330,${horizon + 66}" fill="#8a7b55"/>`;
      [690, 740, 780].forEach((x, i) => { s += `<path d="M${x},${horizon - 50 - i * 6} l-18,40 h36 z M${x},${horizon - 72 - i * 6} l-14,32 h28 z" fill="#3f6b2a"/>`; });
      s += waves();
      if (sc.sign.kind === 'board') {
        s += post(sx - 90, sy + 40, horizon + 10) + post(sx + 90, sy + 40, horizon + 10);
        s += signMarkup(sc.sign, sx, sy + 10, size * 0.9);
      } else {
        s += post(sx, sy + size / 2, horizon + 10);
        s += signMarkup(sc.sign, sx, sy, size);
      }
    }
    s += `<path d="M110,${H} L250,412 L390,${H} Z" fill="#f1f3f5" stroke="${C.outline}" stroke-width="2"/>`;
    s += notesMarkup(sc.notes);
    s += caption(sc.caption);
    return s + '</svg>';
  }

  function signIcon(spec) {
    return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">${signMarkup(spec, 80, 80, spec.kind === 'board' ? 110 : 130)}</svg>`;
  }

  function render(sc, after) {
    switch (sc.type) {
      case 'view': return view(sc);
      case 'mark': return markScene(sc);
      case 'range': return rangeScene(sc);
      case 'sectors': return sectorsScene(sc);
      case 'sign': return signScene(sc);
      default: return topdown(sc, !!after);
    }
  }

  /* Small buoy icon for the rules page. */
  /* Day signal tile for the rules page: the side-profile card with the shapes on the mast. */
  function dayShapeIcon(kind, vessel) {
    return `<svg viewBox="-82 -62 164 124" xmlns="http://www.w3.org/2000/svg">${badgeMarkup({ kind, x: 0, y: 0 }, { x: 0, y: 0, kind: vessel })}</svg>`;
  }

  function buoyIcon(sc) {
    return `<svg viewBox="300 10 200 350" xmlns="http://www.w3.org/2000/svg">${defs(false)}${buoyMarkup(sc, 400, 330, false, true)}</svg>`;
  }

  /* Small light pattern icon for the rules page. list = [[color, dx, dy]] */
  function lightsIcon(list) {
    let s = `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">${defs(true)}`;
    list.forEach(([c, dx, dy]) => { s += `<circle cx="${80 + dx}" cy="${70 + dy}" r="6" fill="${lightColor(c)}" filter="url(#glow)"/>`; });
    return s + '</svg>';
  }

  /* Restart SMIL animations of an inserted SVG so they play from zero. */
  function restart(svg) {
    if (!svg) return;
    try { svg.setCurrentTime(0); svg.unpauseAnimations(); } catch (e) { /* older browsers */ }
  }

  /* Drawing primitives are shared with the driving simulation (sim.js). */
  global.Scenes = { render, restart, buoyIcon, lightsIcon, signIcon, dayShapeIcon, flashAnim, boatBody, boatLights, chartMark, signMarkup, badgeMarkup, defs };
})(window);
