// ============================================================================
// WOODLANDS — CHAPTER V CINEMATIC: THE CLOCKWORK BETRAYAL (CORRUPTED LIVY!)
//   • Lord Chronos snaps his fingers atop the Shattered Clocktower
//   • Violet Eclipse lightning hijacks Livy's twin crimson blades & mind!
//   • Corrupted Livy lunges & slashes Marlowe's shoulder in a burst of crimson!
//   • BIG RIBBA leaps in front of Rowan to tank her follow-up slash!
// ============================================================================

import { audio } from '../engine/audio.js';
import { renderDetailedOverworldSprite } from '../engine/characters.js?v=20270101v12';
import { filterText } from '../engine/content_filter.js';

export class Ch5LivyTwistScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.done = false;
    this.duration = 16.5;
    this.played = {};
    this.sparks = [];
    this.bloodDrops = [];
  }

  start() {
    this.t = 0;
    this.done = false;
    this.played = {};
    this.sparks = [];
    this.bloodDrops = [];
    audio.playExplorationTheme('shrine');
  }

  skip() {
    if (this.done) return;
    this.done = true;
    if (this.onComplete) this.onComplete();
  }

  update(dt) {
    if (this.done) return;
    this.t += dt;

    if (this.t >= 3.0 && !this.played.hijack) {
      this.played.hijack = true;
      audio.playSlashHit(true);
      audio.playWarningDrone(5.5);
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 240;
        this.sparks.push({ x: 0, y: 0, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, col: i % 2 === 0 ? '#ff2ebd' : '#ffcf56' });
      }
    }
    if (this.t >= 7.6 && !this.played.slash) {
      this.played.slash = true;
      audio.playSlashHit(true);
      for (let i = 0; i < 28; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 220;
        this.bloodDrops.push({ x: 0, y: 0, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 40, life: 1 });
      }
    }
    if (this.t >= 11.4 && !this.played.ribba) {
      this.played.ribba = true;
      audio.playSaveChime();
    }

    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life = Math.max(0, s.life - dt * 0.9);
    }
    for (const b of this.bloodDrops) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 260 * dt;
      b.life = Math.max(0, b.life - dt * 0.75);
    }

    if (this.t >= this.duration) {
      this.done = true;
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.t;
    ctx.save();

    // Astral Clocktower Sky Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a041a');
    bg.addColorStop(0.55, '#200b3b');
    bg.addColorStop(1, '#090412');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Colossal glowing golden clockface spinning behind the summit!
    const cx = w * 0.5;
    const cy = h * 0.44;
    const cr = Math.min(w, h) * 0.34;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.38)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(t * (t > 3 ? -1.4 : 0.45));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = i % 3 === 0 ? '#ff2ebd' : '#ffcf56';
      ctx.fillRect(Math.cos(a) * (cr - 14) - 4, Math.sin(a) * (cr - 14) - 4, 8, 8);
    }
    ctx.strokeStyle = '#ff2442';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -cr * 0.72);
    ctx.stroke();
    ctx.restore();

    // Screen shake during hijack & slash impacts
    const shake =
      (t > 3.0 && t < 3.6) || (t > 7.6 && t < 8.3) || (t > 11.4 && t < 12.1)
        ? Math.sin(t * 95) * 14
        : 0;
    ctx.translate(shake, shake * 0.5);

    // Glass Clocktower Summit Platform
    const gy = h * 0.66;
    ctx.fillStyle = '#1b1132';
    ctx.fillRect(w * 0.08, gy - 26, w * 0.84, 70);
    ctx.strokeStyle = '#ff2ebd';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.08, gy - 26, w * 0.84, 70);

    // Lord Chronos floating high right
    const chronosX = w * 0.76;
    const chronosY = gy - 24;
    renderDetailedOverworldSprite(ctx, { x: chronosX, y: chronosY, facing: 'left' }, 'lord_chronos', t, false);

    // Rowan & Marlowe on left
    const rowanX = w * 0.24;
    const marloweX = w * 0.34;
    renderDetailedOverworldSprite(ctx, { x: rowanX, y: gy + 4, facing: 'right' }, 'rowan', t, false);
    const marloweKnock = t >= 7.6 ? Math.min(1, (t - 7.6) * 2.5) * -36 : 0;
    renderDetailedOverworldSprite(ctx, { x: marloweX + marloweKnock, y: gy + 8, facing: 'right' }, 'marlowe', t, false);

    // Livy -> Corrupted Livy lunging!
    const livyCorrupted = t >= 3.0;
    let livyX = w * 0.48;
    if (t >= 7.1 && t < 9.5) {
      const p = Math.min(1, (t - 7.1) / 0.5);
      livyX = w * 0.48 - p * (w * 0.14);
    } else if (t >= 9.5) {
      livyX = w * 0.56;
    }
    renderDetailedOverworldSprite(
      ctx,
      { x: livyX, y: gy + 2, facing: livyCorrupted ? 'left' : 'right' },
      livyCorrupted ? 'corrupted_livy' : 'livy',
      t,
      t >= 7.1 && t < 7.7
    );

    // BIG RIBBA leaps heroically in front of Rowan at t >= 11.1!
    if (t >= 11.0) {
      const leap = Math.min(1, (t - 11.0) / 0.45);
      const rx = w * 0.12 + leap * (w * 0.24);
      const ry = gy + 8 - Math.sin(leap * Math.PI) * 110;
      renderDetailedOverworldSprite(ctx, { x: rx, y: ry, facing: 'right' }, 'big_ribba', t, true);
    }

    // Violet Eclipse Mind-Control Lightning Beam from Chronos -> Livy!
    if (t >= 2.7 && t < 5.5) {
      ctx.save();
      ctx.strokeStyle = '#ff2ebd';
      ctx.shadowColor = '#ff2ebd';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(chronosX, chronosY - 40);
      ctx.lineTo((chronosX + livyX) * 0.5, gy - 90 + Math.sin(t * 50) * 18);
      ctx.lineTo(livyX, gy - 32);
      ctx.stroke();
      ctx.restore();
    }

    // Sparks & Crimson Slash Burst
    for (const s of this.sparks) {
      if (s.life <= 0) continue;
      ctx.fillStyle = s.col;
      ctx.globalAlpha = s.life;
      ctx.fillRect(livyX + s.x, gy - 32 + s.y, 5, 5);
    }
    for (const b of this.bloodDrops) {
      if (b.life <= 0) continue;
      ctx.fillStyle = '#ff1c3d';
      ctx.globalAlpha = b.life;
      ctx.beginPath();
      ctx.arc(marloweX + b.x, gy - 20 + b.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Dramatic impact flash
    if (t > 7.6 && t < 7.95) {
      ctx.fillStyle = `rgba(255, 24, 58, ${(7.95 - t) * 1.9})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }

    // Letterbox bars + Crisp Subtitle Caption Box
    ctx.restore();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, 52);
    ctx.fillRect(0, h - 106, w, 106);

    let caption = '';
    if (t < 3.0) {
      caption = 'LORD CHRONOS: "Did Livy never tell you WHERE her twin crimson blades were forged?"';
    } else if (t < 7.2) {
      caption = 'LORD CHRONOS: "FROM THE ECLIPSE CORE ITSELF!! RISE, MY PUPPET—SLAY YOUR FRIENDS!!"';
    } else if (t < 11.0) {
      caption = 'MARLOWE: "GAH!! LIVY—SNAP OUT OF IT!! HE’S HIJACKING YOUR MIND!!"';
    } else {
      caption = 'BIG RIBBA: "NOBODY TOUCHES LITTLE BOSS!! WE’RE BREAKIN’ THAT CURSE RIGHT NOW!!"';
    }

    ctx.fillStyle = '#ffcf56';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(filterText(caption), w * 0.5, h - 54, w - 60);

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('CHAPTER V CINEMATIC — THE CLOCKWORK BETRAYAL', w * 0.5, 32);
  }
}
