// Tom's Great Escape — game loop, states, collisions, scoring, rendering.
import {
  CORN_SCORE, FINISH_M, GAP_CORN, GAP_DRIFT, GAP_HIDE, GAP_STUMBLE, GRAVITY,
  GROUND_Y, MAX_GAP, PX_PER_M, START_GAP, START_LIVES, TURKEY_X, VIEW_H,
  VIEW_W, ZONE_BONUS, ZONES,
} from './config.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { drawBackground, drawCorn, drawFarmer, drawFence, drawHayBale, drawKnife, drawOven, drawPumpkin, drawTurkey } from './art.js';
import { buildLevel, metresToPx, zoneAt } from './world.js';
import { Corn, Farmer, Obstacle, Turkey } from './entities.js';
import { drawEnd, drawHud, drawPaused, drawTitle } from './hud.js';

const KNIFE_PIVOT_Y = 70;
const KNIFE_LEN = 320;
const SEED = 20261127;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundFX();
    this.input = new Input(canvas, () => this.sound.ensure());
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.state = 'title';
    this.best = 0;
    try { this.best = Number(localStorage.getItem('tom-best-m')) || 0; } catch (e) { this.best = 0; }
    this.time = 0;
    this.last = 0;
    this.resetRun();
    this.applyShotParam();
    window.__game = this;
  }

  resetRun() {
    this.level = buildLevel(SEED);
    this.obstacles = this.level
      .filter((i) => i.kind === 'obstacle')
      .map((i) => new Obstacle(i.type, metresToPx(i.m)));
    this.corns = this.level
      .filter((i) => i.kind === 'corn')
      .map((i) => new Corn(metresToPx(i.m), i.h));
    this.turkey.reset();
    this.scroll = 0;
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.lives = START_LIVES;
    this.gap = START_GAP;
    this.zoneIndex = 0;
    this.banner = null;
    this.alarmTimer = 0;
    this.speed = ZONES[0].speed;
  }

  // ?shot=title|play|caught|escaped — renders one chosen screen for screenshots.
  // ?shot=play&at=<metres> starts the run part-way along the course.
  applyShotParam() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (!shot) return;
    if (shot === 'play') {
      this.start();
      const at = Number(params.get('at'));
      if (Number.isFinite(at) && at > 0 && at < FINISH_M) {
        this.distance = at;
        this.scroll = at * PX_PER_M;
        this.zoneIndex = ZONES.findIndex((z) => at >= z.from && at < z.to);
        if (this.zoneIndex < 0) this.zoneIndex = ZONES.length - 1;
      }
      return;
    }
    if (shot === 'caught' || shot === 'escaped') {
      this.distance = shot === 'escaped' ? FINISH_M : 520;
      this.scroll = this.distance * PX_PER_M;
      this.score = shot === 'escaped' ? 2140 : 640;
      this.corn = shot === 'escaped' ? 18 : 7;
      this.lives = shot === 'escaped' ? 2 : 0;
      this.gap = shot === 'escaped' ? 240 : 0;
      this.zoneIndex = ZONES.findIndex((z) => this.distance >= z.from && this.distance < z.to);
      if (this.zoneIndex < 0) this.zoneIndex = ZONES.length - 1;
      this.state = shot;
      this.finishStats();
    }
  }

  start() {
    this.resetRun();
    this.state = 'playing';
    this.sound.ensure();
    this.sound.gobble();
  }

  finishStats() {
    this.stats = { score: this.score, distance: this.distance, corn: this.corn, best: Math.max(this.best, this.distance) };
    if (this.distance > this.best) {
      this.best = this.distance;
      try { localStorage.setItem('tom-best-m', String(Math.floor(this.best))); } catch (e) { /* no storage */ }
    }
  }

  speedFor() {
    const zone = zoneAt(this.distance);
    return zone.speed + Math.min(60, this.distance * 0.02);
  }

  loop = (ts) => {
    const dt = Math.min(0.05, (ts - this.last) / 1000 || 0.016);
    this.last = ts;
    this.time += dt;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  };

  update(dt) {
    if (this.state === 'title') {
      this.farmer.update(dt);
      if (this.input.consumeAny() || this.input.consumeJump()) this.start();
      return;
    }
    if (this.state === 'paused') {
      if (this.input.consumePause()) this.state = 'playing';
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.consumeRestart() || this.input.consumeJump()) this.start();
      return;
    }
    if (this.state !== 'playing') return;

    if (this.input.consumePause()) { this.state = 'paused'; return; }
    const wantsJump = this.input.consumeJump();
    this.turkey.update(dt, this.input, wantsJump);
    this.farmer.update(dt);
    if (wantsJump && !this.turkey.airborne) this.sound.jump();

    // Advance the world.
    this.speed = this.speedFor();
    this.scroll += this.speed * dt;
    this.distance = this.scroll / PX_PER_M;
    this.score = Math.floor(this.distance) + this.corn * CORN_SCORE + this.zoneIndex * ZONE_BONUS;

    // Zone changes: bonus + banner.
    const zi = ZONES.findIndex((z) => this.distance >= z.from && this.distance < z.to);
    if (zi !== this.zoneIndex && zi >= 0) {
      this.zoneIndex = zi;
      this.banner = {
        text: zi === 1 ? 'THE BARN — hold ↓ by hay bales to hide!' : 'THE KITCHEN — the oven is HOT, mind the knife!',
        timer: 2.4,
      };
    }
    if (this.banner) { this.banner.timer -= dt; if (this.banner.timer <= 0) this.banner = null; }

    // The farmer keeps gaining, slowly.
    this.gap -= GAP_DRIFT * dt;
    if (this.turkey.hidden) this.gap += GAP_HIDE * dt;
    this.gap = Math.min(MAX_GAP, this.gap);
    if (this.gap < 90) {
      this.alarmTimer -= dt;
      if (this.alarmTimer <= 0) { this.sound.alarm(); this.alarmTimer = 1.1; }
    }
    if (this.gap <= 0) { this.endRun('caught'); return; }

    // Hiding: holding ↓ while overlapping a hay bale.
    const nearHay = this.obstacles.find((o) => o.type === 'hay' && this.overlapsX(o, 30) && !o.hit);
    if (nearHay && this.turkey.sliding && !this.turkey.hidden) {
      this.turkey.hide();
      this.gap = Math.min(MAX_GAP, this.gap + GAP_HIDE);
    }

    // Obstacles: collision + passing.
    for (const o of this.obstacles) {
      const sx = o.x - this.scroll;
      if (sx < -160 || sx > VIEW_W + 160) continue;
      o.update(dt, this.speed);
      if (!o.passed && sx + o.w < TURKEY_X - 28) o.passed = true;
      if (o.hit || this.turkey.invulnerable) continue;
      if (o.type === 'knife') {
        if (this.knifeHits(o)) this.stumble();
      } else if (o.type === 'hay') {
        continue; // hay bales never hurt Tom — they hide him
      } else if (this.aabbHits(o)) {
        this.stumble();
      }
    }

    // Corn.
    for (const c of this.corns) {
      if (c.taken) continue;
      const sx = c.x - this.scroll;
      if (sx < -40 || sx > VIEW_W + 40) continue;
      if (Math.abs(sx - TURKEY_X) < 52 && c.y > this.turkey.top - 14 && c.y < GROUND_Y + 8) {
        c.taken = true;
        this.corn += 1;
        this.gap = Math.min(MAX_GAP, this.gap + GAP_CORN);
        this.sound.pickup();
      }
    }

    if (this.distance >= FINISH_M) this.endRun('escaped');
  }

  overlapsX(o, pad) {
    const sx = o.x - this.scroll;
    return sx + o.w > TURKEY_X - 28 - pad && sx < TURKEY_X + 28 + pad;
  }

  aabbHits(o) {
    const sx = o.x - this.scroll;
    const tx0 = TURKEY_X - 28, tx1 = TURKEY_X + 28;
    const ty0 = this.turkey.top, ty1 = GROUND_Y;
    const ox0 = sx, ox1 = sx + o.w;
    const oy0 = o.top, oy1 = GROUND_Y;
    return tx1 > ox0 + 6 && tx0 < ox1 - 6 && ty1 > oy0 + 6 && ty0 < oy1;
  }

  // The swinging carving knife: test the blade segment against Tom's box.
  knifeHits(o) {
    const sx = o.x - this.scroll;
    const angle = Math.sin(this.time * 2.2 + o.x * 0.01) * 0.85;
    const tipX = sx + Math.sin(angle) * KNIFE_LEN;
    const tipY = KNIFE_PIVOT_Y + Math.cos(angle) * KNIFE_LEN;
    const tx0 = TURKEY_X - 28, tx1 = TURKEY_X + 28;
    const ty0 = this.turkey.top, ty1 = GROUND_Y;
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const px = sx + (tipX - sx) * f;
      const py = KNIFE_PIVOT_Y + (tipY - KNIFE_PIVOT_Y) * f;
      if (px > tx0 - 8 && px < tx1 + 8 && py > ty0 - 8 && py < ty1) return true;
    }
    return false;
  }

  stumble() {
    this.lives -= 1;
    this.gap -= GAP_STUMBLE;
    this.turkey.stumble();
    this.sound.stumble();
    if (this.lives <= 0) this.endRun('caught');
  }

  endRun(kind) {
    this.state = kind;
    this.finishStats();
    if (kind === 'escaped') this.sound.fanfare();
    else this.sound.gobble();
  }

  render() {
    const ctx = this.ctx;
    const zone = zoneAt(this.distance);
    drawBackground(ctx, zone, this.scroll, this.time);

    // World-space items.
    const drawObstacles = () => {
      for (const o of this.obstacles) {
        const sx = o.x - this.scroll;
        if (sx < -180 || sx > VIEW_W + 180) continue;
        if (o.type === 'fence') drawFence(ctx, sx, GROUND_Y, o.w);
        else if (o.type === 'pumpkin') drawPumpkin(ctx, sx + o.r, GROUND_Y, o.r, o.roll);
        else if (o.type === 'oven') drawOven(ctx, sx, GROUND_Y, o.w, o.h, this.time);
        else if (o.type === 'knife') {
          const angle = Math.sin(this.time * 2.2 + o.x * 0.01) * 0.85;
          drawKnife(ctx, sx, KNIFE_PIVOT_Y, angle, KNIFE_LEN);
        } else if (o.type === 'hay') drawHayBale(ctx, sx, GROUND_Y, o.w, o.h);
      }
    };
    const drawTurkeyNow = () => drawTurkey(ctx, TURKEY_X, this.turkey.y, {
      frame: this.turkey.frame,
      airborne: this.turkey.airborne,
      sliding: this.turkey.sliding,
      hidden: this.turkey.hidden,
      flash: this.turkey.flashing,
    });

    for (const c of this.corns) {
      if (c.taken) continue;
      const sx = c.x - this.scroll;
      if (sx < -40 || sx > VIEW_W + 40) continue;
      drawCorn(ctx, sx, c.y, Math.sin(this.time * 3 + c.phase) * 3);
    }

    // The farmer runs behind Tom (left edge when close).
    const farmerX = TURKEY_X - this.gap;
    if (farmerX > -90 && this.state !== 'title') {
      drawFarmer(ctx, farmerX, GROUND_Y, this.farmer.frame);
    }

    // Hidden Tom ducks behind the hay bale: draw him first, bale over him.
    if (this.turkey.hidden) { drawTurkeyNow(); drawObstacles(); }
    else { drawObstacles(); drawTurkeyNow(); }

    if (this.state === 'playing' || this.state === 'paused') {
      drawHud(ctx, {
        score: this.score, distance: this.distance, zoneName: zone.name,
        lives: this.lives, maxLives: START_LIVES, gap: this.gap, maxGap: MAX_GAP,
      });
      if (this.banner) {
        ctx.fillStyle = 'rgba(43, 29, 18, 0.8)';
        ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        const w = ctx.measureText(this.banner.text).width + 36;
        ctx.beginPath(); ctx.roundRect((VIEW_W - w) / 2, 66, w, 34, 8); ctx.fill();
        ctx.fillStyle = '#ffe9b8';
        ctx.fillText(this.banner.text, VIEW_W / 2, 90);
      }
      if (this.state === 'paused') drawPaused(ctx);
    } else if (this.state === 'title') {
      drawTurkey(ctx, 130, GROUND_Y, { frame: this.time * 14, airborne: false });
      drawFarmer(ctx, 40, GROUND_Y, this.time * 14);
      drawTitle(ctx, this.time);
    } else if (this.state === 'caught' || this.state === 'escaped') {
      drawEnd(ctx, this.state, this.stats);
    }
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
requestAnimationFrame(game.loop);
