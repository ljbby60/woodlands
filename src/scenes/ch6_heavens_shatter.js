// ============================================================================
// WOODLANDS — CHAPTER VI OPENING CINEMATIC: THE SHATTERED HEAVENS!
//   • Slow, readable pacing (~7 seconds per line!) with wrapped subtitles
//   • The pitch-black sky cracks open in blazing gold & crimson light
//   • A beam of Heaven descends — YOUR FALLEN CHAPTER IV FRIEND (Pip OR
//     Grumblegut!) returns with glowing Golden Angel Wings & Halo!
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v16';
import { store } from '../engine/state.js';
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

export class Ch6HeavensShatterScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.done = false;
    this.duration = 28.0;
    this.played = {};
    this.feathers = [];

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
    this.feathers = [];
    for (let i = 0; i < 42; i++) {
      this.feathers.push({
        x: Math.random(),
        y: Math.random(),
        vy: 0.05 + Math.random() * 0.09,
        sway: Math.random() * Math.PI * 2,
      });
    }
    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP CINEMATIC ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);
    audio.playTitleTheme();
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
    if (this.t >= 6.8 && !this.played.beam) {
      this.played.beam = true;
      audio.playSaveChime();
    }
    if (this.t >= 14.2 && !this.played.reunion) {
      this.played.reunion = true;
      audio.playHeal();
    }
    for (const f of this.feathers) {
      f.y = (f.y + f.vy * dt) % 1;
    }
    if (this.t >= this.duration) {
      this.done = true;
      this._cleanup();
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.t;
    const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'pip';
    const fallenName = fallen === 'troll' ? 'GRUMBLEGUT' : 'PIP';
    const angelSprite = fallen === 'troll' ? 'angel_troll' : 'angel_pip';

    ctx.save();
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0c0420');
    bg.addColorStop(0.48, '#300f3f');
    bg.addColorStop(1, '#120826');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Cracked Sky Rift glowing gold & crimson overhead
    ctx.save();
    ctx.strokeStyle = '#ffcf56';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 4 + Math.min(8, t * 0.9);
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h * 0.16);
    ctx.lineTo(w * 0.38, h * 0.22);
    ctx.lineTo(w * 0.5, h * 0.14);
    ctx.lineTo(w * 0.65, h * 0.24);
    ctx.lineTo(w * 0.88, h * 0.15);
    ctx.stroke();
    ctx.restore();

    const gy = h * 0.66;
    ctx.fillStyle = '#251742';
    ctx.fillRect(w * 0.08, gy - 20, w * 0.84, 60);
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.08, gy - 20, w * 0.84, 60);

    renderDetailedOverworldSprite(ctx, { x: w * 0.26, y: gy + 4, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.34, y: gy + 8, facing: 'right' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.41, y: gy + 6, facing: 'right' }, 'livy', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.16, y: gy + 10, facing: 'right' }, 'big_ribba', t, false);

    // RADIANT GOLDEN BEAM OF HEAVEN OPENING AT t >= 6.8!
    if (t >= 6.8) {
      const open = Math.min(1, (t - 6.8) / 1.8);
      const beamW = 140 * open;
      const gx = w * 0.65;
      const beam = ctx.createLinearGradient(gx, 0, gx, gy + 20);
      beam.addColorStop(0, 'rgba(255, 248, 210, 0.92)');
      beam.addColorStop(0.6, 'rgba(255, 207, 86, 0.55)');
      beam.addColorStop(1, 'rgba(255, 207, 86, 0.08)');
      ctx.fillStyle = beam;
      ctx.fillRect(gx - beamW * 0.5, 45, beamW, gy - 20);

      // ANGELIC FALLEN FRIEND DESCENDING SMOOTHLY FROM HEAVEN!!
      const desc = Math.min(1, Math.max(0, (t - 8.2) / 5.8));
      const ease = 1 - Math.pow(1 - desc, 3);
      const ay = 105 + ease * (gy - 105);
      renderDetailedOverworldSprite(ctx, { x: gx, y: ay, facing: 'left' }, angelSprite, t, false);
    }

    for (const f of this.feathers) {
      ctx.fillStyle = 'rgba(255, 244, 181, 0.8)';
      const fx = f.x * w + Math.sin(t * 2.5 + f.sway) * 18;
      const fy = f.y * h;
      ctx.fillRect(fx, fy, 6, 3);
    }

    ctx.restore();
    const topBarH = Math.max(46, h * 0.075);
    const botBarH = Math.max(108, h * 0.165);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, topBarH);
    ctx.fillRect(0, h - botBarH, w, botBarH);

    let caption = '';
    if (t < 6.8) {
      caption = 'THE PITCH-BLACK SKY ABOVE THE WOODLANDS SHATTERS IN HALF — OPENING THE WAY TO THE ECLIPSE GOD!!';
    } else if (t < 14.2) {
      caption = `MARLOWE: "WAIT A SECOND... LOOK UP AT THAT GOLDEN LIGHT!! NO WAY... IS THAT ${fallenName}?!"`;
    } else if (t < 21.5) {
      caption = `ANGEL ${fallenName}: "Thought you guys were gonna finish the game without me?! Heaven gave me a one-day pass!!"`;
    } else {
      caption = 'ROWAN’S ENTIRE CREW STANDS REUNITED — WELCOME TO CHAPTER VI: THE SHATTERED HEAVENS!!';
    }

    drawWrappedCaption(ctx, caption, w, h, botBarH, '#fff4b5');

    ctx.fillStyle = '#ffcf56';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHAPTER VI — THE SHATTERED HEAVENS', w * 0.5, topBarH * 0.5);
  }
}
