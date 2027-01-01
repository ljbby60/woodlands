// ============================================================================
// WOODLANDS — CHAPTER IV CINEMATIC #2: SLOW ASCENSION TO HEAVEN
//   • Dynamically animates WHICHEVER friend the player did NOT choose to save
//     (Pip OR Grumblegut the Bridge Troll!) slowly rising into the golden clouds
//     of Heaven with glowing angel-light wings, drifting feathers & final goodbye!
// ============================================================================

import { audio } from '../engine/audio.js';
import { filterText } from '../engine/content_filter.js';
import { renderDetailedOverworldSprite } from '../engine/characters.js?v=20270101v12';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export class Chapter4AscensionScene {
  constructor(fallenId, onComplete) {
    // fallenId: 'pip' | 'troll'
    this.fallenId = fallenId === 'troll' ? 'troll' : 'pip';
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 15.5;
    this.feathers = [];

    this.skipBtn = document.getElementById('btn-skip-intro');
    this._onSkipClick = (e) => {
      if (!this.active) return;
      e.stopPropagation();
      this.skip();
    };
    this._onKeyDown = (e) => {
      if (!this.active) return;
      if (['Escape', 'Enter', 'Space', 'KeyZ'].includes(e.code)) {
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

    // Sky transitions gently from dark twilight bottom to radiant golden Heaven top!
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fff2c2');
    bg.addColorStop(0.28, '#4a3d68');
    bg.addColorStop(0.65, '#171626');
    bg.addColorStop(1, '#07080e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Radiant Heavenly Pillar shining straight down the center!
    const cx = w * 0.5;
    const floorY = h * 0.72;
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

    // Soft parting golden clouds near the top of Heaven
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

    // Ground stone ledge where Rowan, Marlowe, Livy & the saved friend watch in tears
    ctx.fillStyle = '#151822';
    ctx.fillRect(0, floorY, w, h - floorY);

    renderDetailedOverworldSprite(ctx, { x: cx - 155, y: floorY + 24, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: cx - 220, y: floorY + 28, facing: 'right' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 155, y: floorY + 24, facing: 'left' }, 'livy', t, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 225, y: floorY + 28, facing: 'left' }, savedSprite, t, false);

    // =========================================================================
    // SLOW, GRACEFUL ASCENSION OF THE FALLEN FRIEND INTO HEAVEN!
    // =========================================================================
    const riseP = smoothstep(2.2, 14.2, t);
    const fy = floorY + 18 - riseP * (floorY + 60);
    const sway = Math.sin(t * 1.9) * 12;
    const spiritAlpha = 1 - smoothstep(12.2, 14.6, t);

    ctx.save();
    ctx.globalAlpha = spiritAlpha;

    // Heavenly aura halo behind the ascending soul
    const aura = ctx.createRadialGradient(cx + sway, fy - 24, 6, cx + sway, fy - 24, 88);
    aura.addColorStop(0, 'rgba(255, 252, 230, 0.88)');
    aura.addColorStop(0.5, 'rgba(255, 214, 102, 0.42)');
    aura.addColorStop(1, 'rgba(255, 214, 102, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx + sway, fy - 24, 88, 0, Math.PI * 2);
    ctx.fill();

    // Soft glowing angel-light wings gently flapping as they rise!
    const flap = Math.sin(t * 3.4) * 12;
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

    // Golden halo ring above their head
    ctx.strokeStyle = '#fff4b5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx + sway, fy - 58, 22, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Render the ascending friend's sprite softly illuminated
    renderDetailedOverworldSprite(ctx, { x: cx + sway, y: fy, facing: 'right' }, fallenSprite, t, false);
    ctx.restore();

    // Gently rising glowing golden feathers & light motes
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

    // Widescreen letterbox + tearful farewell subtitles
    const barH = Math.max(40, h * 0.095);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    let caption = '';
    let capColor = '#fff4b5';
    if (isPip) {
      if (t >= 1.2 && t < 5.6) {
        caption = 'PIP: "Hey... don’t cry, Rowan... I’m glad I got to be your first friend in Firefly City..."';
      } else if (t >= 5.6 && t < 10.2) {
        caption = 'PIP: "Take care of Grumblegut and Livy... kick their asses for me, okay?"';
      } else if (t >= 10.2) {
        caption = '— PIP SLOWLY RISES INTO THE GOLDEN LIGHT OF HEAVEN —';
        capColor = '#ffcf56';
      }
    } else {
      if (t >= 1.2 && t < 5.6) {
        caption = 'GRUMBLEGUT: "Heh... don’t look so sad, little guy... best squad an old bridge troll ever had..."';
      } else if (t >= 5.6 && t < 10.2) {
        caption = 'GRUMBLEGUT: "Keep Pip and Livy safe... and don’t ever get cocky again..."';
      } else if (t >= 10.2) {
        caption = '— GRUMBLEGUT SLOWLY RISES INTO THE GOLDEN LIGHT OF HEAVEN —';
        capColor = '#ffcf56';
      }
    }

    if (caption) {
      const fSize = Math.max(12, Math.min(20, w * 0.02));
      ctx.font = `700 ${fSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = capColor;
      ctx.fillText(filterText(caption), w * 0.5, h - barH * 0.5);
    }

    const fadeIn = 1 - smoothstep(0, 0.7, t);
    const fadeOut = smoothstep(this.totalDuration - 0.9, this.totalDuration, t);
    const blackAlpha = Math.max(fadeIn, fadeOut);
    if (blackAlpha > 0.001) {
      ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
