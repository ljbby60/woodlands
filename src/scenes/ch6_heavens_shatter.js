// ============================================================================
// WOODLANDS — CHAPTER VI OPENING CINEMATIC: THE SHATTERED HEAVENS & ANGELIC RETURN!
//   • Lord Chronos's shattered clocktower cracks the pitch-black sky in half!
//   • Floating astral islands rise into a blazing golden-magenta storm!
//   • A BEAM OF HEAVEN DESCENDS — YOUR FALLEN CH IV FRIEND (PIP OR GRUMBLEGUT)
//     RETURNS WITH ANGEL WINGS & A GOLDEN HALO FOR THE GRAND FINALE!!
// ============================================================================

import { audio } from '../engine/audio.js';
import { store } from '../engine/state.js';
import { renderDetailedOverworldSprite } from '../engine/characters.js?v=20270101v12';
import { filterText } from '../engine/content_filter.js';

export class Ch6HeavensShatterScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.done = false;
    this.duration = 16.5;
    this.played = {};
    this.feathers = [];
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
    audio.playTitleTheme();
  }

  skip() {
    if (this.done) return;
    this.done = true;
    if (this.onComplete) this.onComplete();
  }

  update(dt) {
    if (this.done) return;
    this.t += dt;
    if (this.t >= 4.2 && !this.played.beam) {
      this.played.beam = true;
      audio.playSaveChime();
    }
    if (this.t >= 9.5 && !this.played.reunion) {
      this.played.reunion = true;
      audio.playHeal();
    }
    for (const f of this.feathers) {
      f.y = (f.y + f.vy * dt) % 1;
    }
    if (this.t >= this.duration) {
      this.done = true;
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.t;
    const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'pip';
    const fallenName = fallen === 'troll' ? 'GRUMBLEGUT' : 'PIP';
    const angelSprite = fallen === 'troll' ? 'angel_troll' : 'angel_pip';

    ctx.save();
    // Cosmic Shattered Heavens Gradient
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
    ctx.lineWidth = 4 + Math.min(8, t * 1.4);
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h * 0.16);
    ctx.lineTo(w * 0.38, h * 0.22);
    ctx.lineTo(w * 0.5, h * 0.14);
    ctx.lineTo(w * 0.65, h * 0.24);
    ctx.lineTo(w * 0.88, h * 0.15);
    ctx.stroke();
    ctx.restore();

    // Floating Starlight Bridge
    const gy = h * 0.67;
    ctx.fillStyle = '#251742';
    ctx.fillRect(w * 0.08, gy - 20, w * 0.84, 60);
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.08, gy - 20, w * 0.84, 60);

    // Squad standing awestruck looking up!
    renderDetailedOverworldSprite(ctx, { x: w * 0.26, y: gy + 4, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.34, y: gy + 8, facing: 'right' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.41, y: gy + 6, facing: 'right' }, 'livy', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.16, y: gy + 10, facing: 'right' }, 'big_ribba', t, false);

    // RADIANT GOLDEN BEAM OF HEAVEN OPENING AT t >= 4.0!
    if (t >= 4.0) {
      const open = Math.min(1, (t - 4.0) / 1.4);
      const beamW = 140 * open;
      const gx = w * 0.65;
      const beam = ctx.createLinearGradient(gx, 0, gx, gy + 20);
      beam.addColorStop(0, 'rgba(255, 248, 210, 0.92)');
      beam.addColorStop(0.6, 'rgba(255, 207, 86, 0.55)');
      beam.addColorStop(1, 'rgba(255, 207, 86, 0.08)');
      ctx.fillStyle = beam;
      ctx.fillRect(gx - beamW * 0.5, 45, beamW, gy - 20);

      // ANGELIC FALLEN FRIEND DESCENDING SMOOTHLY FROM HEAVEN!!
      const desc = Math.min(1, Math.max(0, (t - 5.0) / 4.2));
      const ease = 1 - Math.pow(1 - desc, 3);
      const ay = 105 + ease * (gy - 105);
      renderDetailedOverworldSprite(ctx, { x: gx, y: ay, facing: 'left' }, angelSprite, t, false);
    }

    // Drifting golden angel feathers
    for (const f of this.feathers) {
      ctx.fillStyle = 'rgba(255, 244, 181, 0.8)';
      const fx = f.x * w + Math.sin(t * 2.5 + f.sway) * 18;
      const fy = f.y * h;
      ctx.fillRect(fx, fy, 6, 3);
    }

    ctx.restore();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, 52);
    ctx.fillRect(0, h - 106, w, 106);

    let caption = '';
    if (t < 4.2) {
      caption = 'THE PITCH-BLACK SKY ABOVE THE WOODLANDS SHATTERS IN HALF!!';
    } else if (t < 9.2) {
      caption = `MARLOWE: "WAIT A SECOND... LOOK UP AT THAT GOLDEN LIGHT!! IS THAT... ${fallenName}?!"`;
    } else if (t < 13.0) {
      caption = `ANGEL ${fallenName}: "Thought you guys were gonna finish the game without me?! Heaven gave me a one-day pass!!"`;
    } else {
      caption = 'ROWAN’S ENTIRE CREW STANDS REUNITED — WELCOME TO CHAPTER VI: THE SHATTERED HEAVENS!!';
    }

    ctx.fillStyle = '#fff4b5';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(filterText(caption), w * 0.5, h - 54, w - 60);

    ctx.fillStyle = '#ffcf56';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('CHAPTER VI — THE SHATTERED HEAVENS', w * 0.5, 32);
  }
}
