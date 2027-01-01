// ============================================================================
// WOODLANDS — CHAPTER IV CINEMATIC #2: SLOW ASCENSION TO HEAVEN
//   • Dynamically animates WHICHEVER friend the player did NOT choose to save
//     (Pip OR Grumblegut the Bridge Troll!) slowly rising into the golden clouds
//     of Heaven with glowing angel-light wings, drifting feathers & slow, clear
//     heartfelt farewell dialogue!
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v17';
import { filterText } from '../engine/content_filter.js';
import { renderDetailedOverworldSprite } from '../engine/characters.js?v=20270101v17';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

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

export class Chapter4AscensionScene {
  constructor(fallenId, onComplete) {
    this.fallenId = fallenId === 'troll' ? 'troll' : 'pip';
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 28.0;
    this.feathers = [];

    this.skipBtn = document.getElementById('btn-skip-intro');
    this._onSkipClick = (e) => {
      if (!this.active) return;
      e.stopPropagation();
      this.skip();
    };
    this._onKeyDown = (e) => {
      if (!this.active) return;
      if (['Escape'].includes(e.code)) {
        e.preventDefault();
        this.skip();
      }
    };
  }

  start() {
    this.active = true;
    this.time = 0;

    this.feathers = [];
    for (let i = 0; i < 70; i++) {
      this.feathers.push({
        x: Math.random(),
        y: Math.random(),
        r: 2 + Math.random() * 4.5,
        speed: 0.03 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2,
      });
    }

    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP CINEMATIC ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);
    audio.playTitleTheme();
    audio.playSaveChime();
  }

  _cleanup() {
    this.active = false;
    if (this.skipBtn) {
      this.skipBtn.classList.add('hidden');
      this.skipBtn.textContent = 'SKIP INTRO ▸▸';
      this.skipBtn.removeEventListener('click', this._onSkipClick);
    }
    window.removeEventListener('keydown', this._onKeyDown);
  }

  skip() {
    if (!this.active) return;
    this._cleanup();
    audio.playUiConfirm();
    if (this.onComplete) this.onComplete();
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    if (this.time >= this.totalDuration) {
      this._cleanup();
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.time;
    const isPip = this.fallenId === 'pip';
    const fallenSprite = isPip ? 'firefly_folk' : 'bridge_troll';
    const savedSprite = isPip ? 'bridge_troll' : 'firefly_folk';

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fff2c2');
    bg.addColorStop(0.28, '#4a3d68');
    bg.addColorStop(0.65, '#171626');
    bg.addColorStop(1, '#07080e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const floorY = h * 0.70;
    const pillar = ctx.createLinearGradient(cx, 0, cx, floorY + 80);
    pillar.addColorStop(0, 'rgba(255, 252, 230, 0.85)');
    pillar.addColorStop(0.55, 'rgba(255, 224, 130, 0.36)');
    pillar.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = pillar;
    ctx.beginPath();
    ctx.moveTo(cx - 125, 0);
    ctx.lineTo(cx + 125, 0);
    ctx.lineTo(cx + 220, floorY + 80);
    ctx.lineTo(cx - 220, floorY + 80);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const cloudX = cx + side * (110 + i * 52 + Math.sin(t * 0.4 + i) * 14);
      const cloudY = h * 0.14 + (i % 3) * 26;
      const cg = ctx.createRadialGradient(cloudX, cloudY, 8, cloudX, cloudY, 95);
      cg.addColorStop(0, 'rgba(255, 246, 210, 0.48)');
      cg.addColorStop(1, 'rgba(255, 246, 210, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cloudX, cloudY, 95, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#151822';
    ctx.fillRect(0, floorY, w, h - floorY);

    renderDetailedOverworldSprite(ctx, { x: cx - 155, y: floorY + 20, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: cx - 220, y: floorY + 24, facing: 'right' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 155, y: floorY + 20, facing: 'left' }, 'livy', t, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 225, y: floorY + 24, facing: 'left' }, savedSprite, t, false);

    // Slow, graceful ascension stretched cleanly across 28 seconds!
    const riseP = smoothstep(3.0, 25.5, t);
    const fy = floorY + 18 - riseP * (floorY + 60);
    const sway = Math.sin(t * 1.6) * 12;
    const spiritAlpha = 1 - smoothstep(22.8, 26.2, t);

    ctx.save();
    ctx.globalAlpha = spiritAlpha;

    const aura = ctx.createRadialGradient(cx + sway, fy - 24, 6, cx + sway, fy - 24, 88);
    aura.addColorStop(0, 'rgba(255, 252, 230, 0.88)');
    aura.addColorStop(0.5, 'rgba(255, 214, 102, 0.42)');
    aura.addColorStop(1, 'rgba(255, 214, 102, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx + sway, fy - 24, 88, 0, Math.PI * 2);
    ctx.fill();

    const flap = Math.sin(t * 3.0) * 12;
    ctx.fillStyle = 'rgba(255, 250, 224, 0.72)';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 18;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + sway + side * 16, fy - 24);
      ctx.quadraticCurveTo(cx + sway + side * 68, fy - 58 + flap, cx + sway + side * 84, fy - 18 + flap);
      ctx.quadraticCurveTo(cx + sway + side * 46, fy - 6, cx + sway + side * 16, fy - 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#fff4b5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx + sway, fy - 58, 22, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    renderDetailedOverworldSprite(ctx, { x: cx + sway, y: fy, facing: 'right' }, fallenSprite, t, false);
    ctx.restore();

    ctx.save();
    for (const f of this.feathers) {
      const my = h - (((f.y + t * f.speed) % 1) * h);
      const mx = (f.x + Math.sin(t * 1.4 + f.phase) * 0.02) * w;
      ctx.fillStyle = 'rgba(255, 246, 200, 0.65)';
      ctx.beginPath();
      ctx.ellipse(mx, my, f.r * 1.2, f.r * 0.55, Math.sin(t + f.phase), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const topBarH = Math.max(46, h * 0.075);
    const botBarH = Math.max(106, h * 0.16);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, topBarH);
    ctx.fillRect(0, h - botBarH, w, botBarH);

    let caption = '';
    let capColor = '#fff4b5';
    if (isPip) {
      if (t >= 1.2 && t < 9.5) {
        caption = 'PIP: "Hey... don’t cry, Rowan... I’m so glad I got to be your first friend in Firefly City..."';
      } else if (t >= 9.5 && t < 18.2) {
        caption = 'PIP: "Take care of Grumblegut and Livy for me... and kick their asses all the way to the end, okay?"';
      } else if (t >= 18.2) {
        caption = '— PIP SLOWLY RISES INTO THE GOLDEN LIGHT OF HEAVEN —';
        capColor = '#ffcf56';
      }
    } else {
      if (t >= 1.2 && t < 9.5) {
        caption = 'GRUMBLEGUT: "Heh... don’t look so sad, little guy... best squad an old bridge troll ever had..."';
      } else if (t >= 9.5 && t < 18.2) {
        caption = 'GRUMBLEGUT: "Keep Pip and Livy safe... and don’t ever get cocky again..."';
      } else if (t >= 18.2) {
        caption = '— GRUMBLEGUT SLOWLY RISES INTO THE GOLDEN LIGHT OF HEAVEN —';
        capColor = '#ffcf56';
      }
    }

    if (caption) {
      drawWrappedCaption(ctx, caption, w, h, botBarH, capColor);
    }

    const fadeIn = 1 - smoothstep(0, 0.8, t);
    const fadeOut = smoothstep(this.totalDuration - 1.0, this.totalDuration, t);
    const blackAlpha = Math.max(fadeIn, fadeOut);
    if (blackAlpha > 0.001) {
      ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
