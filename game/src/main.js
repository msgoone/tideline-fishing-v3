import { SPECIES, TIER_NAMES, TIER_COLORS, LANE_NAMES, LANE_Y, SHOP, COMBO_MULT } from './data.js';
import { rr, pill, text, drawFish, drawAngler, drawHook } from './art.js';

const cv = document.getElementById('game');
const c = cv.getContext('2d');
const W = 1280, H = 720;
cv.width = W; cv.height = H;
const q = new URLSearchParams(location.search);
const shot = q.get('shot');
let seed = parseInt(q.get('seed') || '7', 10) || 7;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
const pick = (a) => a[Math.floor(rnd() * a.length)];

const G = {
  mode: '90s', phase: 'aim', t: 0, timeLeft: 90, casts: 0, caught: 0, coins: 0,
  bestKg: 0, combo: 0, bestCombo: 0, escapes: 0, snaps: 0,
  aimX: 820, aimY: 402, hooks: [], fish: [], floaters: [], splashes: [],
  log: new Map(), upgrades: { hook: 0, lure: 0, line: 0 },
  current: 3.2, currentDir: 1, currentTimer: 12, overlay: null, muted: false,
  reel: 0, tension: 0, surge: 0, waitT: 0, msg: 'AIM WITH MOUSE — CLICK TO CAST 3 HOOKS!',
  msgT: 0, over: false, rank: '', paused: false,
};
const best = JSON.parse(localStorage.getItem('triplehook-best') || '{"coins":0,"kg":0}');

function speciesForLane(lane) {
  const pool = SPECIES.filter((s) => s.lane === lane);
  const luck = G.upgrades.lure * 0.06;
  let r = rnd() - luck;
  const weights = [0.42, 0.30, 0.17, 0.08, 0.03];
  let tier = 0;
  while (tier < 4 && r > weights[tier]) { r -= weights[tier]; tier++; }
  const inTier = pool.filter((s) => s.tier === tier);
  return inTier.length ? pick(inTier) : pick(pool);
}
function spawnFish() {
  const lane = Math.floor(rnd() * 3);
  const sp = speciesForLane(lane);
  const dir = rnd() < 0.5 ? 1 : -1;
  return {
    sp, lane, dir, x: 300 + rnd() * 900, y: LANE_Y[lane] + (rnd() - 0.5) * 56,
    vx: dir * (26 + rnd() * 42), wig: rnd() * 9, hooked: -1, kg: +(sp.kg * (0.75 + rnd() * 0.7)).toFixed(1),
  };
}
for (let i = 0; i < 17; i++) G.fish.push(spawnFish());

let AC = null;
function beep(f, d = 0.12, type = 'sine', v = 0.08) {
  if (G.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d);
    o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  } catch (e) { /* audio optional */ }
}
function floater(s, x, y, color, size = 30) { G.floaters.push({ s, x, y, color, size, life: 1.6 }); }
function splash(x, y, n = 14) {
  for (let i = 0; i < n; i++) G.splashes.push({ x, y, vx: (rnd() - 0.5) * 260, vy: -80 - rnd() * 220, life: 0.7 });
}
function say(s) { G.msg = s; G.msgT = 3.2; }

function cast() {
  if (G.phase !== 'aim' || G.over) return;
  G.casts++; G.phase = 'wait'; G.waitT = 0; G.reel = 0; G.tension = 0;
  G.hooks = [0, 1, 2].map((lane) => ({
    lane, x: G.aimX + (lane - 1) * 96, y: 150, ty: LANE_Y[lane],
    state: 'sink', biteAt: 0.7 + rnd() * 2.4 - G.upgrades.hook * 0.25, fish: null,
  }));
  beep(520, 0.15, 'triangle'); say('3 HOOKS DOWN — SHALLOW · MID · DEEP!');
}
function landFish() {
  const landed = G.hooks.filter((h) => h.fish);
  const n = landed.length;
  const mult = COMBO_MULT[n] || 1;
  let total = 0;
  for (const h of landed) {
    const f = h.fish;
    const laneMult = [1, 2, 4][h.lane];
    const pay = Math.round(f.sp.coins * laneMult * (f.kg / f.sp.kg));
    total += pay;
    G.caught++; G.bestKg = Math.max(G.bestKg, f.kg);
    const prev = G.log.get(f.sp.name);
    G.log.set(f.sp.name, { sp: f.sp, count: (prev?.count || 0) + 1, bestKg: Math.max(prev?.bestKg || 0, f.kg) });
    floater(`+${pay}`, f.x, f.y - 70, '#ffd60a', 34);
    splash(f.x, 196, 18);
    G.fish = G.fish.filter((x) => x !== f);
    G.fish.push(spawnFish());
  }
  total *= mult;
  G.coins += total; G.combo = n; G.bestCombo = Math.max(G.bestCombo, n);
  if (n === 3) { say(`TRIPLE! ALL 3 HOOKS — x5 COMBO = +${total} COINS!`); beep(880, 0.3, 'triangle', 0.12); }
  else if (n === 2) { say(`DOUBLE! 2 HOOKS — x2 COMBO = +${total} COINS`); beep(740, 0.22, 'triangle'); }
  else if (n === 1) { say(`LANDED! +${total} COINS — GO FOR ALL 3 NEXT CAST`); beep(620, 0.18, 'triangle'); }
  else { say('NO BITE — CAST AGAIN!'); G.escapes++; }
  G.hooks = []; G.phase = 'aim';
}
function endDay() {
  G.over = true;
  const score = G.coins + G.log.size * 250;
  G.rank = score >= 15000 ? 'S' : score >= 10500 ? 'A' : score >= 6500 ? 'B' : 'C';
  if (G.coins > best.coins) { best.coins = G.coins; best.kg = G.bestKg; localStorage.setItem('triplehook-best', JSON.stringify(best)); }
  say(`DAY OVER — RANK ${G.rank}! PRESS R TO FISH AGAIN`);
}
function reset(mode) {
  Object.assign(G, { mode, phase: 'aim', timeLeft: mode === 'free' ? 999 : 90, casts: 0, caught: 0, coins: 0, bestKg: 0, combo: 0, bestCombo: 0, escapes: 0, snaps: 0, hooks: [], log: new Map(), upgrades: { hook: 0, lure: 0, line: 0 }, over: false, overlay: null });
  if (mode === 'daily') seed = 20261214;
  say('AIM WITH MOUSE — CLICK TO CAST 3 HOOKS!');
}
function buy(i) {
  const item = SHOP[i], lvl = G.upgrades[item.id];
  const price = item.base * (lvl + 1);
  if (lvl >= 3) return say(`${item.name} MAXED!`);
  if (G.coins < price) return say(`NEED ${price} COINS FOR ${item.name}`);
  G.coins -= price; G.upgrades[item.id]++;
  say(`${item.name} LV${G.upgrades[item.id]} — ${item.desc}`); beep(980, 0.2, 'triangle');
}

let holding = false;
cv.addEventListener('mousemove', (e) => {
  const r = cv.getBoundingClientRect();
  G.aimX = Math.max(430, Math.min(1180, (e.clientX - r.left) * W / r.width));
  G.aimY = Math.max(240, Math.min(560, (e.clientY - r.top) * H / r.height));
});
cv.addEventListener('mousedown', () => { holding = true; if (G.phase === 'aim') cast(); });
addEventListener('mouseup', () => { holding = false; });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ') { holding = true; if (G.phase === 'aim') cast(); e.preventDefault(); }
  if (k === 'l') G.overlay = G.overlay === 'log' ? null : 'log';
  if (k === 's') G.overlay = G.overlay === 'shop' ? null : 'shop';
  if (k === 'm') G.muted = !G.muted;
  if (k === 'p') G.paused = !G.paused;
  if (k === 'r') reset(G.mode);
  if (k === '1') buy(0); if (k === '2') buy(1); if (k === '3') buy(2);
  if (k === 'arrowleft') G.aimX = Math.max(430, G.aimX - 40);
  if (k === 'arrowright') G.aimX = Math.min(1180, G.aimX + 40);
});
addEventListener('keyup', (e) => { if (e.key === ' ') holding = false; });

function update(dt) {
  if (G.paused) return;
  G.t += dt;
  if (!G.over && G.mode !== 'free') { G.timeLeft -= dt; if (G.timeLeft <= 0) { G.timeLeft = 0; endDay(); } }
  G.msgT -= dt;
  G.currentTimer -= dt;
  if (G.currentTimer <= 0) {
    G.currentTimer = 12; G.currentDir *= -1; G.current = +(2.1 + rnd() * 2.6).toFixed(1);
    say(`CURRENT FLIPS ${G.currentDir > 0 ? '→' : '←'} ${G.current} kn — SCHOOL TURNS!`);
    beep(330, 0.15, 'sine');
  }
  for (const f of G.fish) {
    f.wig += dt * 6;
    if (f.hooked >= 0) {
      const h = G.hooks[f.hooked];
      if (h) { f.x += (h.x - f.x) * dt * 5; f.y += (h.y + 26 - f.y) * dt * 5; f.dir = f.x < 300 ? 1 : -1; }
      continue;
    }
    f.x += (f.vx + G.currentDir * G.current * 7) * dt;
    f.y += Math.sin(G.t * 1.7 + f.wig) * 9 * dt;
    if (f.x > 1260) { f.x = 1260; f.dir = -1; f.vx = -Math.abs(f.vx); }
    if (f.x < 330) { f.x = 330; f.dir = 1; f.vx = Math.abs(f.vx); }
  }
  if (G.phase === 'wait') {
    G.waitT += dt;
    let hooked = 0;
    for (const h of G.hooks) {
      if (h.state === 'sink') { h.y += (h.ty - h.y) * dt * 3.2; if (Math.abs(h.y - h.ty) < 4) h.state = 'wait'; }
      else if (h.state === 'wait' && G.waitT > h.biteAt) {
        const cands = G.fish.filter((f) => f.hooked < 0 && f.lane === h.lane)
          .sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
        if (cands[0] && Math.abs(cands[0].x - h.x) < 330) {
          h.fish = cands[0]; h.state = 'hooked'; cands[0].hooked = h.lane;
          splash(h.x, 196, 10); beep(760 + h.lane * 120, 0.12, 'square', 0.05);
          floater('BITE!', h.x, h.y - 58, '#7bf1a8', 30);
        } else h.biteAt = G.waitT + 0.8;
      }
      if (h.fish) hooked++;
    }
    if (hooked === 3 || (hooked > 0 && G.waitT > 4.2) || G.waitT > 6.5) {
      if (hooked > 0) { G.phase = 'reel'; G.surge = 1.2; say(`${hooked} FISH ON! HOLD CLICK / SPACE TO REEL — EASE OFF IN THE RED!`); }
      else landFish();
    }
  }
  if (G.phase === 'reel') {
    G.surge -= dt;
    if (G.surge <= 0) G.surge = 1.4 + rnd() * 1.6;
    const surging = G.surge < 0.55;
    const cap = 100 + G.upgrades.line * 18;
    if (holding) {
      G.reel += dt * (surging ? 0.16 : 0.30);
      G.tension += dt * (surging ? 46 : 17);
      if (Math.floor(G.t * 14) % 3 === 0) beep(220 + G.tension * 3, 0.05, 'square', 0.03);
    } else {
      G.tension -= dt * 34;
      G.reel = Math.max(0, G.reel - dt * 0.03);
    }
    G.tension = Math.max(0, G.tension);
    for (const h of G.hooks) if (h.fish) { h.x += (300 - h.x) * dt * G.reel * 0.9; h.y += (210 - h.y) * dt * G.reel * 0.9; }
    if (G.tension >= cap) {
      G.snaps++; G.escapes += G.hooks.filter((h) => h.fish).length;
      for (const h of G.hooks) if (h.fish) { h.fish.hooked = -1; h.fish.vx = 190; }
      G.hooks = []; G.phase = 'aim'; say('LINE SNAPPED! EASE OFF WHEN THEY SURGE!'); beep(140, 0.4, 'sawtooth', 0.1);
    } else if (G.reel >= 1) landFish();
  }
  for (const f of G.floaters) { f.y -= dt * 46; f.life -= dt; }
  G.floaters = G.floaters.filter((f) => f.life > 0);
  for (const s of G.splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 620 * dt; s.life -= dt; }
  G.splashes = G.splashes.filter((s) => s.life > 0);
}

// ---------- drawing ----------
function drawScene() {
  // sky + sun + clouds
  const sky = c.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#8be9fd'); sky.addColorStop(1, '#e8fbff');
  c.fillStyle = sky; c.fillRect(0, 0, W, 210);
  c.beginPath(); c.arc(1175, 92, 46, 0, Math.PI * 2); c.fillStyle = '#ffd60a'; c.fill();
  c.lineWidth = 6; c.strokeStyle = '#ff9f1c'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.92)';
  for (const [cx, cy, s] of [[420, 74, 1], [760, 52, 0.8], [1010, 104, 0.65]]) {
    c.beginPath();
    c.ellipse(cx, cy, 74 * s, 26 * s, 0, 0, Math.PI * 2);
    c.ellipse(cx + 46 * s, cy + 8 * s, 52 * s, 20 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  // distant hills, boat, birds
  c.fillStyle = '#7fc8a9';
  c.beginPath(); c.ellipse(560, 214, 300, 62, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#5da982';
  c.beginPath(); c.ellipse(980, 216, 340, 78, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#e63946';
  c.beginPath(); c.moveTo(1052, 188); c.lineTo(1148, 188); c.lineTo(1128, 208); c.lineTo(1070, 208); c.closePath(); c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(1100, 186); c.lineTo(1100, 138); c.lineTo(1136, 186); c.closePath(); c.fill();
  c.strokeStyle = '#0b7285'; c.lineWidth = 3.5; c.lineCap = 'round';
  for (const [bx, by] of [[520, 132], [600, 112], [880, 128]]) {
    c.beginPath(); c.arc(bx - 13, by, 13, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.beginPath(); c.arc(bx + 13, by, 13, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  }
  // water lanes
  const laneCols = ['#17b6cf', '#0e86b8', '#0a5e8f'];
  for (let i = 0; i < 3; i++) {
    c.fillStyle = laneCols[i];
    c.fillRect(0, 196 + i * 134, W, 134);
    c.fillStyle = 'rgba(255,255,255,.16)';
    for (let x = 330; x < W; x += 92) {
      c.beginPath();
      c.ellipse(x + Math.sin(G.t * 2 + x) * 7, 216 + i * 134, 30, 6, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  // seaweed + rocks
  c.strokeStyle = '#12805c'; c.lineWidth = 9; c.lineCap = 'round';
  for (let x = 380; x < 1240; x += 118) {
    c.beginPath(); c.moveTo(x, 598);
    c.quadraticCurveTo(x + Math.sin(G.t * 2 + x) * 16, 548, x + Math.sin(G.t * 2 + x + 1) * 22, 508);
    c.stroke();
  }
  c.fillStyle = '#5a6c7d';
  for (const [x, w] of [[520, 90], [900, 120], [1150, 80]]) {
    c.beginPath(); c.ellipse(x, 602, w / 2, 24, 0, Math.PI, 0); c.fill();
  }
  // dock
  c.fillStyle = '#8a5a33'; c.fillRect(0, 356, 300, 26);
  c.fillStyle = '#a9713f';
  for (let x = 4; x < 296; x += 48) c.fillRect(x, 356, 42, 26);
  c.fillStyle = '#6e4525';
  c.fillRect(36, 382, 26, 216); c.fillRect(238, 382, 26, 216);
  // bucket + crate of fish
  c.fillStyle = '#e63946'; rr(c, 196, 306, 62, 52, 8); c.fill();
  c.fillStyle = '#f1fa8c'; rr(c, 196, 306, 62, 13, 6); c.fill();
  text(c, `${G.caught}`, 227, 340, 30, '#ffffff', 'center');
  // fish (unhooked first)
  for (const f of G.fish) if (f.hooked < 0) drawFish(c, f.sp, f.x, f.y, f.dir, f.wig);
  for (let i = 0; i < 3; i++) {
    pill(c, 312, LANE_Y[i] - 19, 138, 38, 'rgba(4,47,66,.85)', '#ffd60a');
    text(c, LANE_NAMES[i], 381, LANE_Y[i] + 1, 19, '#ffffff', 'center');
  }
  // aim marker
  if (G.phase === 'aim' && !G.over) {
    c.strokeStyle = '#ffd60a'; c.lineWidth = 4; c.setLineDash([10, 8]);
    for (let lane = 0; lane < 3; lane++) {
      c.beginPath(); c.arc(G.aimX + (lane - 1) * 96, LANE_Y[lane], 40, 0, Math.PI * 2); c.stroke();
    }
    c.setLineDash([]);
    pill(c, G.aimX - 118, 150, 236, 36, '#ffd60a', '#7a4d00');
    text(c, 'CAST 3 HOOKS HERE', G.aimX, 169, 20, '#4a2f00', 'center');
  }
  const bend = G.phase === 'reel' ? 0.35 + G.tension / 160 : G.phase === 'wait' ? 0.25 : 0.08;
  const tip = drawAngler(c, 128, 356, Math.min(1, bend), G.t);
  // lines + hooks + hooked fish + labels
  for (const h of G.hooks) {
    c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + h.x) / 2, Math.min(tip.y, h.y) - 46, h.x, h.y - 18); c.stroke();
    if (h.fish) {
      drawFish(c, h.fish.sp, h.fish.x, h.fish.y, -1, h.fish.wig + G.t * 9);
      const label = `${h.fish.sp.name.toUpperCase()} ${h.fish.kg}kg`;
      c.font = '900 19px system-ui, Arial'; const w = c.measureText(label).width + 30;
      pill(c, h.fish.x - w / 2, h.fish.y - h.fish.sp.size * 0.30 - 42, w, 34, '#062f42', TIER_COLORS[h.fish.sp.tier]);
      text(c, label, h.fish.x, h.fish.y - h.fish.sp.size * 0.30 - 24, 19, '#ffffff', 'center');
    }
    drawHook(c, h.x, h.y, !!h.fish);
  }
  for (const s of G.splashes) {
    c.beginPath(); c.arc(s.x, s.y, 4.5, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
  }
}
function drawHUD() {
  c.fillStyle = '#062f42'; c.fillRect(0, 0, W, 64);
  text(c, 'TRIPLEHOOK', 18, 33, 34, '#ffd60a');
  const school = G.fish.filter((f) => f.hooked < 0).length;
  const items = [
    [`TIME ${G.mode === 'free' ? '∞' : Math.ceil(G.timeLeft) + 's'}`, G.timeLeft < 15 ? '#ff5964' : '#ffffff'],
    [`CASTS ${G.casts}`, '#ffffff'],
    [`CAUGHT ${G.caught}`, '#7bf1a8'],
    [`SPECIES ${G.log.size}/18`, '#4cc9f0'],
    [`COINS ${G.coins.toLocaleString()}`, '#ffd60a'],
    [`COMBO x${COMBO_MULT[G.combo] || 1}`, '#ff9f1c'],
    [`BEST ${G.bestKg}kg`, '#ffb3c7'],
  ];
  let x = 252;
  for (const [s, col] of items) {
    c.font = '900 21px system-ui, Arial';
    const w = c.measureText(s).width + 26;
    pill(c, x, 13, w, 38, 'rgba(255,255,255,.10)', 'rgba(255,255,255,.35)');
    text(c, s, x + w / 2, 33, 21, col, 'center');
    x += w + 9;
  }
  // twist banner + living current
  pill(c, 18, 74, 560, 44, '#ffd60a', '#7a4d00');
  text(c, '1 CAST = 3 HOOKS · LAND ALL 3 FOR x5', 298, 97, 25, '#4a2f00', 'center');
  pill(c, 592, 74, 430, 44, '#062f42', '#4cc9f0');
  text(c, `CURRENT ${G.currentDir > 0 ? '→' : '←'} ${G.current}kn · SCHOOL ${school} FISH`, 807, 97, 23, '#ffffff', 'center');
  pill(c, 1036, 74, 226, 44, '#062f42', '#7bf1a8');
  text(c, `BEST DAY ${best.coins.toLocaleString()}`, 1149, 97, 22, '#7bf1a8', 'center');
  // tension meter
  if (G.phase === 'reel') {
    const cap = 100 + G.upgrades.line * 18;
    rr(c, 390, 126, 500, 34, 17); c.fillStyle = 'rgba(6,47,66,.85)'; c.fill();
    const frac = Math.min(1, G.tension / cap);
    rr(c, 396, 132, 488 * frac, 22, 11);
    c.fillStyle = frac > 0.78 ? '#ff5964' : frac > 0.5 ? '#ff9f1c' : '#7bf1a8'; c.fill();
    text(c, `LINE TENSION ${Math.round(frac * 100)}%${G.surge < 0.55 ? ' — SURGE! EASE OFF!' : ''}`, 640, 144, 20, '#ffffff', 'center');
    rr(c, 390, 164, 500, 16, 8); c.fillStyle = 'rgba(6,47,66,.7)'; c.fill();
    rr(c, 393, 167, 494 * G.reel, 10, 5); c.fillStyle = '#4cc9f0'; c.fill();
  }
  // message
  if (G.msgT > 0 || G.over) {
    c.font = '900 26px system-ui, Arial';
    const w = Math.min(1180, c.measureText(G.msg).width + 56);
    pill(c, (W - w) / 2, G.phase === 'reel' ? 560 : 556, w, 48, 'rgba(6,47,66,.92)', '#ffd60a');
    text(c, G.msg, W / 2, (G.phase === 'reel' ? 560 : 556) + 25, 26, '#ffffff', 'center');
  }
  drawBottom();
}
function drawBottom() {
  c.fillStyle = '#062f42'; c.fillRect(0, 612, W, 108);
  text(c, 'LOG', 18, 634, 20, '#4cc9f0');
  SPECIES.forEach((sp, i) => {
    const x = 96 + i * 40, got = G.log.has(sp.name);
    c.beginPath(); c.arc(x, 634, 17, 0, Math.PI * 2);
    c.fillStyle = got ? sp.body : 'rgba(255,255,255,.13)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = got ? TIER_COLORS[sp.tier] : 'rgba(255,255,255,.3)'; c.stroke();
    if (got) text(c, '✓', x, 635, 18, '#062f42', 'center');
  });
  text(c, `${G.log.size}/18`, 800, 634, 22, '#ffffff');
  // shop chips
  SHOP.forEach((item, i) => {
    const x = 18 + i * 308, lvl = G.upgrades[item.id], price = item.base * (lvl + 1);
    rr(c, x, 658, 292, 50, 12);
    c.fillStyle = G.coins >= price && lvl < 3 ? '#14532d' : 'rgba(255,255,255,.08)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#ffd60a'; c.stroke();
    text(c, `[${i + 1}] ${item.name} LV${lvl}`, x + 16, 676, 20, '#ffffff');
    text(c, lvl >= 3 ? 'MAX' : `${price} coins · ${item.desc}`, x + 16, 698, 17, '#ffd60a');
  });
  text(c, 'CLICK cast/reel · L log · S shop · R restart', 1258, 634, 18, '#bfe9ff', 'right');
  if (G.over) {
    rr(c, 390, 190, 500, 300, 24); c.fillStyle = 'rgba(6,47,66,.96)'; c.fill();
    c.lineWidth = 5; c.strokeStyle = '#ffd60a'; c.stroke();
    text(c, `RANK ${G.rank}`, 640, 252, 76, '#ffd60a', 'center');
    text(c, `${G.caught} fish · ${G.log.size}/18 species · ${G.coins.toLocaleString()} coins`, 640, 318, 26, '#ffffff', 'center');
    text(c, `best fish ${G.bestKg}kg · best combo ${G.bestCombo}/3 · snaps ${G.snaps}`, 640, 358, 23, '#bfe9ff', 'center');
    text(c, 'PRESS R TO FISH AGAIN', 640, 424, 28, '#7bf1a8', 'center');
  }
}
function drawOverlay() {
  if (!G.overlay) return;
  c.fillStyle = 'rgba(3,25,38,.97)'; c.fillRect(0, 64, W, 548);
  if (G.overlay === 'log') {
    text(c, `SPECIES LOG — ${G.log.size}/18 CAUGHT`, 640, 104, 38, '#ffd60a', 'center');
    SPECIES.forEach((sp, i) => {
      const col = i % 6, row = Math.floor(i / 6);
      const x = 58 + col * 198, y = 140 + row * 152;
      const got = G.log.get(sp.name);
      rr(c, x, y, 184, 138, 16);
      c.fillStyle = got ? 'rgba(255,255,255,.96)' : 'rgba(255,255,255,.14)'; c.fill();
      c.lineWidth = 4; c.strokeStyle = TIER_COLORS[sp.tier]; c.stroke();
      drawFish(c, { ...sp, size: 92 }, x + 92, y + 52, 1, 1.2, got ? 1 : 0.28);
      text(c, got ? sp.name.toUpperCase() : '???', x + 92, y + 102, 18, got ? '#062f42' : '#9fc6d8', 'center');
      text(c, got ? `${TIER_NAMES[sp.tier]} x${got.count} · ${got.bestKg}kg` : `${TIER_NAMES[sp.tier]} · ${LANE_NAMES[sp.lane]}`, x + 92, y + 124, 15, got ? '#0b7285' : '#9fc6d8', 'center');
    });
  } else {
    text(c, `TACKLE SHOP — ${G.coins.toLocaleString()} COINS`, 640, 120, 40, '#ffd60a', 'center');
    SHOP.forEach((item, i) => {
      const x = 150 + i * 340, lvl = G.upgrades[item.id], price = item.base * (lvl + 1);
      rr(c, x, 190, 300, 300, 22); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill();
      c.lineWidth = 5; c.strokeStyle = '#ffd60a'; c.stroke();
      text(c, item.name, x + 150, 250, 30, '#062f42', 'center');
      text(c, item.desc, x + 150, 302, 24, '#0b7285', 'center');
      text(c, `LV ${lvl}/3`, x + 150, 356, 40, '#ff7b00', 'center');
      pill(c, x + 55, 402, 190, 52, lvl >= 3 ? '#adb5bd' : '#14532d', '#ffd60a');
      text(c, lvl >= 3 ? 'MAXED' : `BUY [${i + 1}] ${price}`, x + 150, 429, 24, '#ffffff', 'center');
    });
    text(c, 'DEEP LANE PAYS x4 — UPGRADE, THEN CAST DEEP', 640, 548, 26, '#7bf1a8', 'center');
  }
}
function draw() {
  drawScene(); drawHUD(); drawOverlay();
  for (const f of G.floaters) {
    c.globalAlpha = Math.min(1, f.life);
    text(c, f.s, f.x, f.y, f.size, f.color, 'center');
    c.globalAlpha = 1;
  }
  if (G.paused) { c.fillStyle = 'rgba(3,25,38,.6)'; c.fillRect(0, 0, W, H); text(c, 'PAUSED — P TO RESUME', 640, 360, 52, '#ffffff', 'center'); }
  const st = document.getElementById('status');
  if (st) st.textContent = `${G.caught} fish caught, ${G.coins} coins, ${Math.ceil(G.timeLeft)} seconds left`;
}

// ---------- shot staging ----------
function stage(kind) {
  G.casts = 9; G.caught = 17; G.coins = 2480; G.bestKg = 9.6; G.combo = 3; G.timeLeft = 74;
  const got = [0, 1, 2, 3, 6, 7, 8, 9, 12, 13, 15];
  for (const i of got) G.log.set(SPECIES[i].name, { sp: SPECIES[i], count: 1 + (i % 3), bestKg: SPECIES[i].kg });
  const heroFish = [SPECIES[3], SPECIES[10], SPECIES[16]];
  G.hooks = heroFish.map((sp, lane) => {
    const f = { sp, lane, dir: -1, x: 660 + lane * 170, y: LANE_Y[lane], vx: 0, wig: lane * 2, hooked: lane, kg: sp.kg };
    G.fish.push(f);
    return { lane, x: f.x, y: f.y - 26, ty: LANE_Y[lane], state: 'hooked', biteAt: 0, fish: f };
  });
  G.phase = 'reel'; G.reel = 0.45; G.tension = kind === 'fight' ? 84 : 46; G.surge = kind === 'fight' ? 0.3 : 1.4;
  say(kind === 'fight' ? 'SURGE! EASE OFF — LINE AT 84%!' : 'TRIPLE HOOKED! HOLD TO REEL ALL 3 — x5 COMBO!');
  if (kind === 'log') { G.overlay = 'log'; G.phase = 'aim'; G.hooks = []; }
  if (kind === 'shop') { G.overlay = 'shop'; G.phase = 'aim'; G.hooks = []; G.coins = 2480; G.upgrades = { hook: 1, lure: 1, line: 0 }; }
}
if (shot) stage(shot);
if (q.get('sim')) {
  // abstract fuzz: 100 days of casts, bite/reel probabilities from the real rules
  let days = 0, totalCoins = 0, triples = 0, snaps = 0, caughtAll = 0;
  for (let d = 0; d < 100; d++) {
    let t = 90, coins = 0;
    while (t > 0) {
      t -= 7.5;
      let landed = 0;
      for (let lane = 0; lane < 3; lane++) if (rnd() < 0.78) landed++;
      if (landed && rnd() < 0.10) { snaps++; continue; }
      if (landed === 3) triples++;
      caughtAll += landed;
      coins += landed * 130 * (COMBO_MULT[landed] || 1);
    }
    days++; totalCoins += coins;
  }
  console.log(JSON.stringify({ days, avgCoins: Math.round(totalCoins / days), triples, snaps, avgCaught: +(caughtAll / days).toFixed(1) }));
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else G.t += dt;
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
