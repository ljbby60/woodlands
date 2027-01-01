// ============================================================================
// WOODLANDS — GRAND FINALE ENDING CINEMATIC: THE RETURN OF THE SUN!
//   • The pitch-black curse shatters forever across the entire Woodlands!
//   • Blazing golden sunrise floods over Firefly City, the Royal Frog Kingdom's
//     giant castles, Eclipse City, and your reunited squad on the hilltop!
//   • Your Angelic Fallen Friend smiles warmly before drifting into the dawn!
// ============================================================================

import { audio } from '../engine/audio.js';
import { store } from '../engine/state.js';
import { renderDetailedOverworldSprite } from '../engine/characters.js?v=20270101v12';
import { filterText } from '../engine/content_filter.js';

export class Ch6GrandFinaleScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.done = false;
    this.duration = 17.5;
    this.petals = [];
  }

  start() {
    this.t = 0;
    this.done = false;
    this.petals = [];
    for (let i = 0; i < 55; i++) {
      this.petals.push({
        x: Math.random(),
        y: Math.random(),
        vx: 0.02 + Math.random() * 0.04,
        vy: -0.02 - Math.random() * 0.05,
        col: i % 3 === 0 ? '#fff4b5' : i % 3 === 1 ? '#ffcf56' : '#63e6a8',
      });
    }
    audio.playTitleTheme();
    audio.playSaveChime();
  }

  skip() {
    if (this.done) return;
    this.done = true;
    if (this.onComplete) this.onComplete();
  }

  update(dt) {
    if (this.done) return;
    this.t += dt;
    for (const p of this.petals) {
      p.x = (p.x + p.vx * dt) % 1;
      p.y = (p.y + p.vy * dt + 1) % 1;
    }
    if (this.t >= this.duration) {
      this.done = true;
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.t;
    const dawn = Math.min(1, t / 5.5);
    const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'pip';
    const fallenName = fallen === 'troll' ? 'GRUMBLEGUT' : 'PIP';
    const angelSprite = fallen === 'troll' ? 'angel_troll' : 'angel_pip';
    const savedSprite = fallen === 'troll' ? 'firefly_folk' : 'bridge_troll';

    ctx.save();
    // Rising Golden Sunrise Sky over the Woodlands for the FIRST TIME IN 100 YEARS!
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, dawn < 0.4 ? '#160d2e' : '#2d4b8e');
    sky.addColorStop(0.45, dawn < 0.3 ? '#471a38' : '#f28b50');
    sky.addColorStop(1, '#ffcf56');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Rising Golden Sun blazing above the emerald canopy!
    const sunY = h * 0.68 - dawn * (h * 0.36);
    const sunR = Math.min(w, h) * 0.14;
    const halo = ctx.createRadialGradient(w * 0.5, sunY, sunR * 0.4, w * 0.5, sunY, sunR * 3.8);
    halo.addColorStop(0, 'rgba(255, 250, 215, 0.95)');
    halo.addColorStop(0.45, 'rgba(255, 207, 86, 0.42)');
    halo.addColorStop(1, 'rgba(255, 207, 86, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(w * 0.5, sunY, sunR * 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.arc(w * 0.5, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Lush Sunlit Woodland Hilltop Silhouette
    const gy = h * 0.72;
    ctx.fillStyle = '#17472c';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, gy + 120, w * 0.78, 175, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(0, gy + 110, w, h);

    // ENTIRE HEROIC CREW STANDING TOGETHER WATCHING THE SUNRISE!!
    renderDetailedOverworldSprite(ctx, { x: w * 0.30, y: gy + 12, facing: 'right' }, 'big_ribba', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.40, y: gy + 6, facing: 'right' }, savedSprite, t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.48, y: gy + 4, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.55, y: gy + 4, facing: 'left' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.62, y: gy + 6, facing: 'left' }, 'livy', t, false);

    // Angelic friend glowing brightly & slowly floating peacefully upward into the morning sun after t=10!
    const rise = Math.max(0, (t - 10.5) / 6.0);
    const angelY = gy - 26 - rise * (h * 0.42);
    ctx.globalAlpha = Math.max(0.15, 1 - rise * 0.85);
    renderDetailedOverworldSprite(ctx, { x: w * 0.72, y: angelY, facing: 'left' }, angelSprite, t, false);
    ctx.globalAlpha = 1;

    // Golden sunrise petals drifting across the whole screen
    for (const p of this.petals) {
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x * w, p.y * h, 5, 5);
    }

    // Center Title Reveal near end
    if (t >= 12.5) {
      const a = Math.min(1, (t - 12.5) / 2.0);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff8d4';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 24;
      ctx.font = '800 38px "Cinzel", serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE SUN HAS RETURNED TO THE WOODLANDS', w * 0.5, h * 0.25);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fillRect(0, h - 98, w, 98);

    let caption = '';
    if (t < 4.8) {
      caption = 'FOR THE FIRST TIME IN A HUNDRED YEARS, GOLDEN SUNLIGHT FLOODS THE WOODLANDS...';
    } else if (t < 9.8) {
      caption = `ANGEL ${fallenName}: "We did it, guys... Firefly City, the Frog Kingdom, Eclipse City—everyone’s finally free!"`;
    } else if (t < 13.8) {
      caption = 'MARLOWE: "Look at that sky, Rowan. No more void. Just daylight—and the greatest crew to ever live."';
    } else {
      caption = 'THANK YOU FOR PLAYING WOODLANDS (CHAPTERS I – VI COMPLETE!)';
    }

    ctx.fillStyle = '#ffcf56';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(filterText(caption), w * 0.5, h - 46, w - 60);
  }
}
