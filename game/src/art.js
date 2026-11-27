// Tom's Great Escape — every picture in the game is drawn here in code.
// Flat autumn colours, no image files, no fonts from the network.
import { GROUND_Y, PALETTE as P, VIEW_H, VIEW_W } from './config.js';

function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function rect(ctx, x, y, w, h) { ctx.fillRect(x, y, w, h); }

// ---- scenery ---------------------------------------------------------------
export function drawBackground(ctx, zone, scroll, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, zone.sky[0]);
  grad.addColorStop(1, zone.sky[1]);
  ctx.fillStyle = grad;
  rect(ctx, 0, 0, VIEW_W, VIEW_H);

  // Sun + drifting clouds.
  ctx.fillStyle = '#fff3c4';
  circle(ctx, 820 - (scroll * 0.02 % 120), 70, 34);
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 - scroll * 0.08) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    const cy = 60 + i * 42;
    ellipse(ctx, cx, cy, 52, 16);
    ellipse(ctx, cx + 34, cy + 6, 38, 13);
  }

  // Far hills / tree line, slow parallax.
  ctx.fillStyle = zone.name === 'KITCHEN' ? '#7a4a2b' : '#6d8f3f';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.lineTo(x, 330 - 26 * Math.sin((x + scroll * 0.15) * 0.012));
  }
  ctx.lineTo(VIEW_W, 420);
  ctx.lineTo(0, 420);
  ctx.closePath();
  ctx.fill();

  // Autumn trees on the far line.
  for (let i = 0; i < 7; i++) {
    const tx = ((i * 173 - scroll * 0.3) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
    ctx.fillStyle = '#7a4a21';
    rect(ctx, tx - 4, 330, 8, 46);
    ctx.fillStyle = ['#c96a1e', '#d98a2b', '#b8541e'][i % 3];
    circle(ctx, tx, 318, 26);
    circle(ctx, tx - 18, 330, 18);
    circle(ctx, tx + 18, 330, 18);
  }

  // Kitchen zone: the wall and the big oven at the back.
  if (zone.name === 'KITCHEN') {
    ctx.fillStyle = '#8a5a30';
    rect(ctx, 0, 300, VIEW_W, 130);
    ctx.fillStyle = '#a9713a';
    for (let x = 0; x < VIEW_W; x += 86) rect(ctx, x, 300, 3, 130);
    ctx.fillStyle = '#5d6d7e';
    rect(ctx, 60, 250, 150, 150);
    ctx.fillStyle = '#2c3e50';
    rect(ctx, 78, 300, 114, 80);
    ctx.fillStyle = '#f39c12';
    rect(ctx, 86, 308, 98, 64);
    ctx.fillStyle = '#e67e22';
    for (let i = 0; i < 4; i++) {
      const fx = 96 + i * 24 + Math.sin(t * 6 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(fx, 372);
      ctx.lineTo(fx + 8, 344 + Math.sin(t * 9 + i * 2) * 5);
      ctx.lineTo(fx + 16, 372);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Ground: grass strip + dirt track.
  ctx.fillStyle = zone.grass;
  rect(ctx, 0, GROUND_Y - 14, VIEW_W, 20);
  ctx.fillStyle = zone.dirt;
  rect(ctx, 0, GROUND_Y + 6, VIEW_W, VIEW_H - GROUND_Y);
  // Speed lines on the dirt.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 9; i++) {
    const sx = ((i * 137 - scroll * 1.0) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
    rect(ctx, sx, GROUND_Y + 26 + (i % 3) * 16, 46, 4);
  }
}

// ---- Tom the turkey ----------------------------------------------------------
export function drawTurkey(ctx, x, y, opts) {
  const { frame = 0, airborne = false, sliding = false, hidden = false, flash = false } = opts;
  ctx.save();
  if (flash && Math.floor(performance.now() / 120) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.translate(x, y);

  if (hidden) { ctx.globalAlpha = 0.55; } // peeking from behind the hay

  if (sliding) {
    // Low duck: body flattened, tail up.
    ctx.fillStyle = P.turkeyBody;
    ellipse(ctx, 0, -16, 34, 14);
    ctx.fillStyle = P.turkeyDark;
    ellipse(ctx, -26, -12, 12, 8);
    ctx.fillStyle = P.turkeyHead;
    circle(ctx, 30, -24, 11);
    ctx.fillStyle = P.turkeyBeak;
    ctx.beginPath(); ctx.moveTo(38, -26); ctx.lineTo(48, -22); ctx.lineTo(38, -19); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.turkeyWattle;
    ellipse(ctx, 36, -14, 3, 6);
    ctx.fillStyle = '#222';
    circle(ctx, 33, -27, 2);
  } else {
    const bob = airborne ? 0 : Math.sin(frame * 0.45) * 2;
    const legSwing = airborne ? 0.5 : Math.sin(frame * 0.45) * 10;
    // Fanned tail.
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-24, -34 + bob);
      ctx.rotate(i * 0.32);
      ctx.fillStyle = P.turkeyTail[(i + 2) % 3];
      ctx.beginPath(); ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7e8c9';
      ctx.beginPath(); ctx.ellipse(0, -44, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -8); ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -8); ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = P.turkeyBody;
    ellipse(ctx, 0, -30 + bob, 30, 26);
    ctx.fillStyle = P.turkeyDark;
    ellipse(ctx, -4, -22 + bob, 22, 14);
    // Wing.
    ctx.fillStyle = P.turkeyDark;
    ellipse(ctx, -2, -32 + bob, 16, 11);
    // Head + beak + wattle.
    ctx.fillStyle = P.turkeyHead;
    circle(ctx, 26, -58 + bob, 13);
    ctx.fillStyle = P.turkeyBeak;
    ctx.beginPath(); ctx.moveTo(36, -60 + bob); ctx.lineTo(48, -55 + bob); ctx.lineTo(36, -51 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.turkeyWattle;
    ellipse(ctx, 34, -46 + bob, 4, 8);
    ctx.fillStyle = '#222';
    circle(ctx, 30, -61 + bob, 2.5);
    // Worried eyebrow when the farmer is near.
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(24, -68 + bob); ctx.lineTo(34, -65 + bob); ctx.stroke();
  }
  ctx.restore();
}

// ---- The farmer --------------------------------------------------------------
export function drawFarmer(ctx, x, y, frame) {
  const legSwing = Math.sin(frame * 0.5) * 12;
  ctx.save();
  ctx.translate(x, y);
  // Legs (overalls).
  ctx.strokeStyle = P.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -34); ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -34); ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Body: plaid shirt + overalls.
  ctx.fillStyle = P.farmerShirt;
  rect(ctx, -16, -62, 32, 32);
  ctx.fillStyle = P.farmerOveralls;
  rect(ctx, -14, -44, 28, 14);
  ctx.fillStyle = '#f7e8c9';
  circle(ctx, -8, -38, 2.5);
  circle(ctx, 8, -38, 2.5);
  // Arm reaching forward, pitchfork in hand.
  ctx.strokeStyle = P.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(12, -56); ctx.lineTo(30, -44); ctx.stroke();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(28, -78); ctx.lineTo(38, -10); ctx.stroke();
  ctx.strokeStyle = '#d5d8dc';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(28 + i * 6, -78); ctx.lineTo(30 + i * 6, -92); ctx.stroke();
  }
  // Head + straw hat + moustache.
  ctx.fillStyle = P.farmerSkin;
  circle(ctx, 0, -74, 13);
  ctx.fillStyle = P.farmerHat;
  ellipse(ctx, 0, -84, 20, 6);
  ctx.fillRect(-10, -98, 20, 14);
  ctx.fillStyle = '#5d3a1a';
  ellipse(ctx, -2, -68, 8, 3);
  ctx.fillStyle = '#222';
  circle(ctx, 5, -76, 2);
  ctx.restore();
}

// ---- obstacles & pickups -------------------------------------------------------
export function drawFence(ctx, x, y, w) {
  ctx.fillStyle = P.fence;
  rect(ctx, x, y - 46, 8, 46);
  rect(ctx, x + w - 8, y - 46, 8, 46);
  rect(ctx, x, y - 42, w, 7);
  rect(ctx, x, y - 24, w, 7);
}

export function drawPumpkin(ctx, x, y, r, roll) {
  ctx.save();
  ctx.translate(x, y - r);
  ctx.rotate(roll);
  ctx.fillStyle = P.pumpkin;
  circle(ctx, 0, 0, r);
  ctx.fillStyle = P.pumpkinDark;
  ellipse(ctx, 0, 0, r * 0.35, r * 0.85);
  ellipse(ctx, -r * 0.55, 0, r * 0.2, r * 0.7);
  ellipse(ctx, r * 0.55, 0, r * 0.2, r * 0.7);
  ctx.fillStyle = '#2e7d32';
  rect(ctx, -3, -r - 8, 6, 10);
  // Grumpy carved face, spinning with the roll.
  ctx.fillStyle = '#3e2723';
  ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.3); ctx.lineTo(-r * 0.1, -r * 0.1); ctx.lineTo(-r * 0.5, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.3); ctx.lineTo(r * 0.1, -r * 0.1); ctx.lineTo(r * 0.5, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.35);
  ctx.lineTo(-r * 0.25, r * 0.55); ctx.lineTo(0, r * 0.35); ctx.lineTo(r * 0.25, r * 0.55); ctx.lineTo(r * 0.55, r * 0.35);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h, t) {
  ctx.fillStyle = P.oven;
  rect(ctx, x, y - h, w, h);
  ctx.fillStyle = '#2c3e50';
  rect(ctx, x + 10, y - h + 14, w - 20, h - 30);
  ctx.fillStyle = P.ovenGlow;
  rect(ctx, x + 16, y - h + 20, w - 32, h - 42);
  ctx.fillStyle = '#e67e22';
  for (let i = 0; i < 3; i++) {
    const fx = x + 22 + i * 24 + Math.sin(t * 8 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(fx, y - h + 52);
    ctx.lineTo(fx + 8, y - h + 26 + Math.sin(t * 10 + i) * 4);
    ctx.lineTo(fx + 16, y - h + 52);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f7e8c9';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, y - h - 8);
}

export function drawKnife(ctx, pivotX, pivotY, angle, len = 320) {
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  // Handle + long blade hanging from a ceiling hook.
  ctx.fillStyle = '#5d3a1a';
  rect(ctx, -6, 0, 12, 30);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-8, 30); ctx.lineTo(8, 30); ctx.lineTo(0, len); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.moveTo(-4, 34); ctx.lineTo(0, len - 10); ctx.lineTo(3, 34); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Hook.
  ctx.fillStyle = '#7a4a21';
  circle(ctx, pivotX, pivotY, 6);
}

export function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = P.hay;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y - h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.hayDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y - h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + w / 2, y - h / 2, w / 2 - 18, h / 2 - 18, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7a5a10';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAY — hold ↓ to hide', x + w / 2, y + 18);
}

export function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = P.cornHusk;
  ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(-14, -12); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(14, -12); ctx.lineTo(4, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.corn;
  ellipse(ctx, 0, 0, 9, 14);
  ctx.fillStyle = '#d4ac0d';
  for (let r = -1; r <= 1; r++) {
    for (let c = 0; c < 3; c++) circle(ctx, r * 5, -8 + c * 8, 1.6);
  }
  ctx.restore();
}
