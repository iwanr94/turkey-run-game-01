// Tom's Great Escape — the HUD: score, distance, zone, lives, farmer meter.
import { PALETTE as P, VIEW_W } from './config.js';

export function drawHud(ctx, state) {
  const { score, distance, zoneName, lives, maxLives, gap, maxGap } = state;
  ctx.fillStyle = P.hudBg;
  ctx.beginPath();
  ctx.roundRect(10, 10, VIEW_W - 20, 46, 10);
  ctx.fill();

  ctx.fillStyle = P.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`SCORE ${score}`, 24, 40);
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText(`${Math.floor(distance)} m  ·  ${zoneName}`, 210, 39);

  // Lives as hearts.
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < maxLives; i++) hearts += i < lives ? '♥ ' : '♡ ';
  ctx.fillStyle = lives === 1 ? P.warn : '#ff8fa3';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText(hearts, VIEW_W - 230, 40);

  // Farmer meter: how close the farmer is behind Tom.
  const frac = 1 - Math.max(0, Math.min(1, gap / maxGap)); // 1 = on Tom's tail
  const bx = VIEW_W - 218, bw = 196;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(bx, 20, bw, 12, 6); ctx.fill();
  ctx.fillStyle = frac > 0.7 ? P.warn : frac > 0.45 ? '#f39c12' : '#58a447';
  ctx.beginPath(); ctx.roundRect(bx, 20, bw * frac, 12, 6); ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', bx, 46);
  if (frac > 0.7) {
    ctx.fillStyle = P.warn;
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", VIEW_W / 2, 84);
  }
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 540);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
  ctx.fillText("TOM'S GREAT ESCAPE", VIEW_W / 2, 120);
  ctx.fillStyle = '#f7e8c9';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText('One turkey. One farmer. One Thanksgiving dinner to dodge.', VIEW_W / 2, 158);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText('Run the farmyard, slip through the barn, survive the kitchen —', VIEW_W / 2, 196);
  ctx.fillText('and make it 1,800 m to the woods, free.', VIEW_W / 2, 222);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText('SPACE / ↑ / click — jump      ↓ — slide & hide in hay', VIEW_W / 2, 268);
  ctx.fillText('Grab corn for points. A stumble lets the farmer close in.', VIEW_W / 2, 296);
  const pulse = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ff8c42';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 360);
  ctx.globalAlpha = 1;
}

export function drawEnd(ctx, kind, stats) {
  ctx.fillStyle = kind === 'escaped' ? 'rgba(34, 90, 40, 0.62)' : 'rgba(90, 20, 10, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, 540);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#c8f7a5';
    ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 140);
    ctx.fillStyle = '#f7e8c9';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('Tom made it to the woods. Thanksgiving is cancelled — for him.', VIEW_W / 2, 182);
  } else {
    ctx.fillStyle = '#ffb3a0';
    ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 140);
    ctx.fillStyle = '#f7e8c9';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('The farmer got his turkey. The oven was already hot…', VIEW_W / 2, 182);
  }
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText(`SCORE ${stats.score}   ·   ${Math.floor(stats.distance)} m   ·   ${stats.corn} corn`, VIEW_W / 2, 240);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText(`Best distance: ${Math.floor(stats.best)} m`, VIEW_W / 2, 274);
  ctx.fillStyle = '#ff8c42';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 340);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, 540);
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 270);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText('Press P to keep running', VIEW_W / 2, 306);
}
