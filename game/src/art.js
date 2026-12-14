// Chunky cartoon art for TRIPLEHOOK: big silhouettes, thick outlines, flat saturated colour.
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function pill(c, x, y, w, h, fill, stroke) {
  rr(c, x, y, w, h, h / 2);
  c.fillStyle = fill; c.fill();
  if (stroke) { c.lineWidth = 3; c.strokeStyle = stroke; c.stroke(); }
}
export function text(c, s, x, y, size, color, align = 'left', weight = 900) {
  c.font = `${weight} ${size}px system-ui, Arial, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(s, x, y);
}
// One fat fish, facing dir (+1 right, -1 left). size = body length px.
export function drawFish(c, sp, x, y, dir, wiggle, alpha = 1) {
  const L = sp.size, H = L * 0.52;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.scale(dir, 1);
  c.rotate(Math.sin(wiggle) * 0.08);
  // tail
  const wag = Math.sin(wiggle * 2.2) * L * 0.10;
  c.beginPath();
  c.moveTo(-L * 0.34, 0);
  c.lineTo(-L * 0.62, -H * 0.52 + wag);
  c.lineTo(-L * 0.52, wag * 0.4);
  c.lineTo(-L * 0.62, H * 0.52 + wag);
  c.closePath();
  c.fillStyle = sp.fin; c.fill();
  c.lineWidth = 4; c.strokeStyle = 'rgba(6,40,60,.55)'; c.stroke();
  // body
  c.beginPath();
  c.ellipse(0, 0, L * 0.46, H * 0.5, 0, 0, Math.PI * 2);
  c.fillStyle = sp.body; c.fill();
  c.lineWidth = 5; c.strokeStyle = 'rgba(6,40,60,.65)'; c.stroke();
  // belly
  c.beginPath();
  c.ellipse(L * 0.05, H * 0.20, L * 0.34, H * 0.26, 0, 0, Math.PI);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  // stripes
  c.strokeStyle = sp.fin; c.lineWidth = Math.max(4, L * 0.07); c.lineCap = 'round';
  for (const sx of [-0.16, 0.02]) {
    c.beginPath();
    c.moveTo(L * sx, -H * 0.36);
    c.quadraticCurveTo(L * (sx + 0.07), 0, L * sx, H * 0.36);
    c.stroke();
  }
  // dorsal + side fin
  c.beginPath();
  c.moveTo(-L * 0.12, -H * 0.42);
  c.quadraticCurveTo(L * 0.05, -H * 0.78, L * 0.22, -H * 0.40);
  c.closePath(); c.fillStyle = sp.fin; c.fill();
  c.beginPath();
  c.ellipse(-L * 0.02, H * 0.16, L * 0.16, H * 0.20, 0.7, 0, Math.PI * 2);
  c.fillStyle = sp.fin; c.fill();
  // gill + eye + mouth
  c.strokeStyle = 'rgba(6,40,60,.5)'; c.lineWidth = 4;
  c.beginPath(); c.arc(L * 0.20, 0, H * 0.34, -1.1, 1.1); c.stroke();
  c.beginPath(); c.arc(L * 0.30, -H * 0.14, Math.max(6, L * 0.075), 0, Math.PI * 2);
  c.fillStyle = '#fff'; c.fill(); c.stroke();
  c.beginPath(); c.arc(L * 0.325, -H * 0.14, Math.max(3, L * 0.038), 0, Math.PI * 2);
  c.fillStyle = '#10222e'; c.fill();
  c.beginPath(); c.arc(L * 0.44, H * 0.10, L * 0.055, 0.2, Math.PI - 0.4);
  c.strokeStyle = 'rgba(6,40,60,.7)'; c.lineWidth = 4; c.stroke();
  c.restore();
}
// Big dock angler with a bent rod; rodTip returned for line drawing.
export function drawAngler(c, x, y, bend, t) {
  c.save(); c.translate(x, y); c.scale(0.84, 0.84);
  // legs + boots
  c.fillStyle = '#274156';
  rr(c, -26, -86, 22, 80, 9); c.fill();
  rr(c, 8, -86, 22, 80, 9); c.fill();
  c.fillStyle = '#5b3a1e';
  rr(c, -34, -14, 36, 15, 6); c.fill();
  rr(c, 4, -14, 36, 15, 6); c.fill();
  // coat
  c.beginPath();
  c.moveTo(-38, -88); c.lineTo(-30, -176); c.quadraticCurveTo(0, -192, 34, -176);
  c.lineTo(42, -88); c.closePath();
  c.fillStyle = '#ff7b00'; c.fill();
  c.lineWidth = 5; c.strokeStyle = 'rgba(60,30,0,.55)'; c.stroke();
  c.fillStyle = '#ffd60a'; rr(c, -30, -128, 66, 16, 8); c.fill();
  // head + hat
  c.beginPath(); c.arc(2, -206, 30, 0, Math.PI * 2);
  c.fillStyle = '#ffcf9f'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(60,30,0,.5)'; c.stroke();
  c.beginPath(); c.arc(14, -210, 4.5, 0, Math.PI * 2); c.fillStyle = '#10222e'; c.fill();
  c.beginPath(); c.arc(16, -192, 10, 0.15, Math.PI - 0.6);
  c.strokeStyle = '#8a4b12'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#0b7285';
  rr(c, -42, -238, 92, 14, 7); c.fill();
  rr(c, -24, -268, 58, 34, 12); c.fill();
  c.fillStyle = '#ffd60a'; rr(c, -24, -244, 58, 10, 5); c.fill();
  // arms to rod grip
  const gripX = 78, gripY = -168 + Math.sin(t * 2) * 2;
  c.strokeStyle = '#ff7b00'; c.lineWidth = 20; c.lineCap = 'round';
  c.beginPath(); c.moveTo(26, -166); c.lineTo(gripX - 16, gripY + 8); c.stroke();
  c.beginPath(); c.moveTo(20, -150); c.lineTo(gripX + 6, gripY - 4); c.stroke();
  c.beginPath(); c.arc(gripX, gripY, 11, 0, Math.PI * 2);
  c.fillStyle = '#ffcf9f'; c.fill();
  // rod, bent by `bend` 0..1
  const tipX = gripX + 215, tipY = gripY - 150 + bend * 95;
  c.strokeStyle = '#3b2f2f'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(gripX - 34, gripY + 22);
  c.quadraticCurveTo(gripX + 120, gripY - 128 + bend * 30, tipX, tipY); c.stroke();
  c.strokeStyle = '#ffd60a'; c.lineWidth = 3;
  for (const f of [0.35, 0.6, 0.85]) {
    const gx = gripX + 215 * f, gy = gripY - 150 * f + bend * 95 * f * f + Math.sin(f * 3) * 4;
    c.beginPath(); c.arc(gx, gy, 6, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  return { x: x + (gripX + 215) * 0.84, y: y + (gripY - 150 + bend * 95) * 0.84 };
}
export function drawHook(c, x, y, glow) {
  c.save(); c.translate(x, y);
  if (glow) {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 34);
    g.addColorStop(0, 'rgba(255,214,10,.85)'); g.addColorStop(1, 'rgba(255,214,10,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = '#e9ecef'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 4);
  c.arc(7, 4, 8, Math.PI, Math.PI * 0.15, true); c.stroke();
  c.beginPath(); c.arc(0, -20, 5, 0, Math.PI * 2); c.stroke();
  // bait worm
  c.strokeStyle = '#ff5d8f'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(-4, -8); c.quadraticCurveTo(8, 0, -2, 10); c.stroke();
  c.restore();
}
