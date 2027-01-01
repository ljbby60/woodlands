// ============================================================================
// WOODLANDS — CHAPTER V CINEMATIC: THE CLOCKWORK BETRAYAL (CORRUPTED LIVY!)
//   • Slow, readable pacing (~7–8 seconds per dialogue line!) with crisp
//     multi-line wrapped captions so every twist beat is crystal clear!
//   • Lord Chronos snaps his fingers atop the Shattered Clocktower
//   • Violet Eclipse lightning hijacks Livy's twin crimson blades & mind!
//   • Corrupted Livy fights her own mind, then slashes Marlowe in crimson!
//   • BIG RIBBA leaps heroically in front of Rowan to protect Little Boss!
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v16';
import { renderDetailedOverworldSprite } from '../engine/characters.js?v=20270101v16';
import { filterText } from '../engine/content_filter.js';

function drawWrappedCaption(ctx, text, w, h, barH, color) {
  const clean = filterText(text);
  const fSize = Math.max(15, Math.min(22, Math.round(w * 0.02)));
  ctx.font = `700 ${fSize}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;

  const maxW = Math.min(w - 56, 980);
  const words = clean.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineH = fSize * 1.38;
  const centerY = h - barH * 0.5;
  const startY = centerY - ((lines.length - 1) * lineH) * 0.5;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, w * 0.5, startY + idx * lineH);
  });
}

export class Ch5LivyTwistScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.done = false;
    this.duration = 36.0;
    this.played = {};
    this.sparks = [];
    this.bloodDrops = [];

    this.skipBtn = document.getElementById('btn-skip-intro');
    this._onSkipClick = (e) => {
      if (this.done) return;
      e.stopPropagation();
      this.skip();
    };
    this._onKeyDown = (e) => {
      if (this.done) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        this.skip();
      }
    };
  }

  start() {
    this.t = 0;
    this.done = false;
    this.played = {};
    this.sparks = [];
    this.bloodDrops = [];
    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP CINEMATIC ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);
    audio.playExplorationTheme('shrine');
  }

  _cleanup() {
    if (this.skipBtn) {
      this.skipBtn.classList.add('hidden');
      this.skipBtn.textContent = 'SKIP INTRO ▸▸';
      this.skipBtn.removeEventListener('click', this._onSkipClick);
    }
    window.removeEventListener('keydown', this._onKeyDown);
  }

  skip() {
    if (this.done) return;
    this.done = true;
    this._cleanup();
    audio.playUiConfirm();
    if (this.onComplete) this.onComplete();
  }

  update(dt) {
    if (this.done) return;
    this.t += dt;

    // 7.0s: Chronos fires mind-control Eclipse lightning into Livy's blades!
    if (this.t >= 7.0 && !this.played.hijack) {
      this.played.hijack = true;
      audio.playSlashHit(true);
      audio.playWarningDrone(7.5);
      for (let i = 0; i < 44; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 240;
        this.sparks.push({ x: 0, y: 0, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, col: i % 2 === 0 ? '#ff2ebd' : '#ffcf56' });
      }
    }
    // 20.5s: Corrupted Livy lunges & slashes Marlowe!
    if (this.t >= 20.5 && !this.played.slash) {
      this.played.slash = true;
      audio.playSlashHit(true);
      for (let i = 0; i < 30; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 220;
        this.bloodDrops.push({ x: 0, y: 0, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 40, life: 1 });
      }
    }
    // 28.0s: BIG RIBBA leaps in front of Rowan!
    if (this.t >= 28.0 && !this.played.ribba) {
      this.played.ribba = true;
      audio.playSaveChime();
    }

    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life = Math.max(0, s.life - dt * 0.55);
    }
    for (const b of this.bloodDrops) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 260 * dt;
      b.life = Math.max(0, b.life - dt * 0.55);
    }

    if (this.t >= this.duration) {
      this.done = true;
      this._cleanup();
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
    const cy = h * 0.43;
    const cr = Math.min(w, h) * 0.34;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.38)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(t * (t > 7.0 ? -1.1 : 0.35));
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
      (t > 7.0 && t < 7.8) || (t > 20.5 && t < 21.3) || (t > 28.0 && t < 28.8)
        ? Math.sin(t * 95) * 14
        : 0;
    ctx.translate(shake, shake * 0.5);

    // Glass Clocktower Summit Platform
    const gy = h * 0.65;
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
    const marloweKnock = t >= 20.5 ? Math.min(1, (t - 20.5) * 2.0) * -36 : 0;
    renderDetailedOverworldSprite(ctx, { x: marloweX + marloweKnock, y: gy + 8, facing: 'right' }, 'marlowe', t, false);

    // Livy -> Corrupted Livy trembling & lunging!
    const livyCorrupted = t >= 7.0;
    let livyX = w * 0.48;
    if (t >= 14.5 && t < 19.8) {
      // Shaking violently trying to resist mind control!
      livyX = w * 0.48 + Math.sin(t * 40) * 5;
    } else if (t >= 19.8 && t < 23.0) {
      const p = Math.min(1, (t - 19.8) / 0.7);
      livyX = w * 0.48 - p * (w * 0.14);
    } else if (t >= 23.0) {
      livyX = w * 0.56;
    }
    renderDetailedOverworldSprite(
      ctx,
      { x: livyX, y: gy + 2, facing: livyCorrupted ? 'left' : 'right' },
      livyCorrupted ? 'corrupted_livy' : 'livy',
      t,
      t >= 19.8 && t < 20.7
    );

    // BIG RIBBA leaps heroically in front of Rowan at t >= 27.6!
    if (t >= 27.6) {
      const leap = Math.min(1, (t - 27.6) / 0.55);
      const rx = w * 0.12 + leap * (w * 0.24);
      const ry = gy + 8 - Math.sin(leap * Math.PI) * 110;
      renderDetailedOverworldSprite(ctx, { x: rx, y: ry, facing: 'right' }, 'big_ribba', t, true);
    }

    // Violet Eclipse Mind-Control Lightning Beam from Chronos -> Livy!
    if (t >= 6.6 && t < 13.8) {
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
    if (t > 20.5 && t < 20.95) {
      ctx.fillStyle = `rgba(255, 24, 58, ${(20.95 - t) * 1.5})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }

    // Letterbox bars + Slow, Crisp Multi-Line Subtitle Box (~7–8 seconds per beat!)
    ctx.restore();
    const topBarH = Math.max(46, h * 0.075);
    const botBarH = Math.max(108, h * 0.165);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, topBarH);
    ctx.fillRect(0, h - botBarH, w, botBarH);

    let caption = '';
    let capColor = '#ffcf56';
    if (t < 7.0) {
      caption = 'LORD CHRONOS: "Did Livy never tell you WHERE her twin crimson blades were forged?"';
      capColor = '#ffcf56';
    } else if (t < 14.5) {
      caption = 'LORD CHRONOS: "FROM THE ECLIPSE CORE ITSELF!! RISE, MY PUPPET — SLAY YOUR OWN FRIENDS!!"';
      capColor = '#ff2ebd';
    } else if (t < 20.5) {
      caption = 'CORRUPTED LIVY: "Ngh—my head!! I can’t stop my own hands... ROWAN, GET BACK!!"';
      capColor = '#ff4d6d';
    } else if (t < 28.0) {
      caption = 'MARLOWE: "GAH!! LIVY — SNAP OUT OF IT!! CHRONOS IS HIJACKING YOUR MIND THROUGH YOUR BLADES!!"';
      capColor = '#ffcf56';
    } else {
      caption = 'BIG RIBBA: "NOBODY TOUCHES LITTLE BOSS!! STAND BEHIND ME — WE’RE BREAKIN’ THAT CURSE RIGHT NOW!!"';
      capColor = '#63e6a8';
    }

    drawWrappedCaption(ctx, caption, w, h, botBarH, capColor);

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHAPTER V CINEMATIC — THE CLOCKWORK BETRAYAL', w * 0.5, topBarH * 0.5);
  }
}
