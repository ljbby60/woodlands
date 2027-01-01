// ============================================================================
// WOODLANDS — CHAPTER IV CINEMATIC #1: THE SHATTERING OF PRIDE
//   • Shot 1 (0.0–5.2s): Cocky crew confronts The Null Knight; Marlowe says
//     "You don't exist." — AND HIS POWERS FAIL!
//   • Shot 2 (5.2–14.5s): The Null Knight strikes down BOTH Grumblegut the
//     Bridge Troll AND Pip! Rowan, Livy, and Marlowe survive in horrified shock.
//   • Shot 3 (14.5–19.5s): THE LIGHT OF GOD shines down from the sky upon the
//     two fallen friends — forcing the player to choose ONLY ONE to save!
// ============================================================================

import { audio } from '../engine/audio.js';
import { filterText } from '../engine/content_filter.js';
import {
  renderDetailedOverworldSprite,
  renderPixelTree,
} from '../engine/characters.js?v=20270101v12';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export class Chapter4TragedyScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 19.5;
    this.failTriggered = false;
    this.trollHit = false;
    this.pipHit = false;
    this.lightTriggered = false;
    this.sparks = [];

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
    this.failTriggered = false;
    this.trollHit = false;
    this.pipHit = false;
    this.lightTriggered = false;

    this.sparks = [];
    for (let i = 0; i < 65; i++) {
      this.sparks.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.8,
        speed: 0.03 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
      });
    }

    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP CINEMATIC ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);
    audio.playExplorationTheme('shrine');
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

    // 5.2s: Marlowe's "You don't exist." FAILS — anti-magic shatter!
    if (!this.failTriggered && this.time >= 5.2) {
      this.failTriggered = true;
      audio.stopMusic(0.08);
      audio.playUiCancel();
      audio.playSlashHit(false);
    }

    // 8.6s: Null Knight strikes down Grumblegut!
    if (!this.trollHit && this.time >= 8.6) {
      this.trollHit = true;
      audio.playSlashHit(true);
      audio.playBodyExplosion();
    }

    // 11.2s: Null Knight strikes down Pip!
    if (!this.pipHit && this.time >= 11.2) {
      this.pipHit = true;
      audio.playSlashHit(true);
      audio.playBodyExplosion();
      audio.playWarningDrone(7.8);
    }

    // 14.5s: THE LIGHT OF GOD SHINES DOWN!
    if (!this.lightTriggered && this.time >= 14.5) {
      this.lightTriggered = true;
      audio.playSaveChime();
      audio.playHeal();
    }

    if (this.time >= this.totalDuration) {
      this._cleanup();
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.time;
    let shakeX = 0;
    let shakeY = 0;
    if ((t >= 8.6 && t < 9.5) || (t >= 11.2 && t < 12.1)) {
      const start = t >= 11.2 ? 11.2 : 8.6;
      const mag = (1 - (t - start) / 0.9) ** 2 * 18;
      shakeX = Math.sin(t * 88) * mag;
      shakeY = Math.cos(t * 72) * mag;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Bleak ashen sky turning solemn gold when God's Light breaks through
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (t >= 14.5) {
      bg.addColorStop(0, '#1e1b2c');
      bg.addColorStop(0.55, '#191c26');
      bg.addColorStop(1, '#08090f');
    } else {
      bg.addColorStop(0, '#0a0712');
      bg.addColorStop(0.55, '#15121d');
      bg.addColorStop(1, '#06070c');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    const floorY = h * 0.63;
    ctx.fillStyle = '#181a24';
    ctx.fillRect(0, floorY - 65, w, h - floorY + 110);

    renderPixelTree(ctx, w * 0.11, floorY - 40, 1.35, 'rgba(255, 36, 66, 0.35)');
    renderPixelTree(ctx, w * 0.89, floorY - 40, 1.35, 'rgba(255, 36, 66, 0.35)');

    const knightX = w * 0.68 - smoothstep(8.1, 8.6, t) * 70 + smoothstep(13.2, 15.0, t) * 190;
    const knightY = floorY + 10;

    // THE NULL KNIGHT (retreats into void mist once God's Light shines)
    if (t < 15.2) {
      const fadeOut = 1 - smoothstep(13.6, 15.1, t);
      ctx.save();
      ctx.globalAlpha = fadeOut;
      // Anti-magic dark shockwave when Marlowe's erasure fails!
      if (t >= 5.15 && t < 7.0) {
        const rp = smoothstep(5.15, 6.8, t);
        ctx.strokeStyle = `rgba(255, 36, 66, ${1 - rp})`;
        ctx.lineWidth = 8 * (1 - rp) + 2;
        ctx.beginPath();
        ctx.arc(knightX, knightY - 36, 30 + rp * 260, 0, Math.PI * 2);
        ctx.stroke();
      }
      renderDetailedOverworldSprite(ctx, { x: knightX, y: knightY, facing: 'left' }, 'null_knight', t, false);
      ctx.restore();
    }

    // Marlowe's golden halo SHATTERING at t = 5.2s!
    const marloweX = w * 0.36;
    const marloweY = floorY + 8;
    if (t >= 3.2 && t < 6.2) {
      const broken = t >= 5.2;
      ctx.save();
      ctx.strokeStyle = broken ? '#ff2442' : '#ffcf56';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      const r = broken ? 30 + (t - 5.2) * 45 : 30;
      ctx.globalAlpha = broken ? clamp01(1 - (t - 5.2)) : 0.9;
      ctx.beginPath();
      ctx.arc(marloweX, marloweY - 46, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Survivors: Rowan, Marlowe, Livy (knocked back slightly when allies fall)
    const recoil = smoothstep(8.6, 9.6, t) * 28;
    renderDetailedOverworldSprite(ctx, { x: marloweX - recoil, y: marloweY, facing: 'right' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.27 - recoil, y: floorY + 26, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.19 - recoil, y: floorY + 12, facing: 'right' }, 'livy', t, false);

    // GRUMBLEGUT THE BRIDGE TROLL — Stands proud -> Lunges to shield -> Collapses fallen!
    const trollX = w * 0.48;
    const trollY = floorY + 22;
    if (t < 8.6) {
      const jump = smoothstep(8.1, 8.6, t) * 26;
      renderDetailedOverworldSprite(ctx, { x: trollX + jump, y: trollY, facing: 'right' }, 'bridge_troll', t, false);
    } else {
      // Spreading dark crimson pool under Grumblegut
      ctx.fillStyle = 'rgba(180, 12, 34, 0.78)';
      ctx.beginPath();
      ctx.ellipse(trollX + 12, trollY + 14, 48, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(trollX + 12, trollY + 8);
      ctx.rotate(Math.PI * 0.47);
      renderDetailedOverworldSprite(ctx, { x: 0, y: 0, facing: 'right' }, 'bridge_troll', 0, false);
      ctx.restore();
    }

    // PIP — Stands cheerful -> Rushes to help Grumblegut -> Struck down beside him!
    const pipX = w * 0.42 + smoothstep(9.4, 11.1, t) * 95;
    const pipY = floorY + 46;
    if (t < 11.2) {
      renderDetailedOverworldSprite(ctx, { x: pipX, y: pipY, facing: 'right' }, 'firefly_folk', t, t >= 9.4 && t < 11.1);
    } else {
      ctx.fillStyle = 'rgba(180, 12, 34, 0.78)';
      ctx.beginPath();
      ctx.ellipse(pipX, pipY + 12, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(pipX, pipY + 6);
      ctx.rotate(-Math.PI * 0.47);
      renderDetailedOverworldSprite(ctx, { x: 0, y: 0, facing: 'right' }, 'firefly_folk', 0, false);
      ctx.restore();
    }

    // Crimson void slash arcs at 8.6s and 11.2s
    if ((t >= 8.55 && t < 9.15) || (t >= 11.15 && t < 11.75)) {
      const s = t >= 11.15 ? 11.15 : 8.55;
      const a = 1 - (t - s) / 0.6;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 36, 66, ${a})`;
      ctx.shadowColor = '#ff2442';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(w * 0.35, floorY - 70);
      ctx.lineTo(w * 0.72, floorY + 80);
      ctx.stroke();
      ctx.restore();
    }

    // =========================================================================
    // 14.5s+: THE LIGHT OF GOD SHINES DOWN FROM HEAVEN OVER GRUMBLEGUT & PIP!
    // =========================================================================
    if (t >= 14.5) {
      const lightP = smoothstep(14.5, 16.4, t);
      const beamCx = (trollX + pipX) * 0.5 + 8;
      const beamW = 240 * lightP;
      const grad = ctx.createLinearGradient(beamCx, 0, beamCx, floorY + 80);
      grad.addColorStop(0, `rgba(255, 245, 195, ${0.72 * lightP})`);
      grad.addColorStop(0.6, `rgba(255, 214, 102, ${0.42 * lightP})`);
      grad.addColorStop(1, 'rgba(255, 214, 102, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(beamCx - beamW * 0.45, 0);
      ctx.lineTo(beamCx + beamW * 0.45, 0);
      ctx.lineTo(beamCx + beamW * 0.85, floorY + 80);
      ctx.lineTo(beamCx - beamW * 0.85, floorY + 80);
      ctx.closePath();
      ctx.fill();

      // Rising golden heavenly motes
      ctx.save();
      for (const sp of this.sparks) {
        const sy = h - (((sp.y + t * sp.speed) % 1) * h);
        const sx = beamCx + (sp.x - 0.5) * beamW * 1.4;
        ctx.fillStyle = `rgba(255, 240, 175, ${0.65 * lightP})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Impact crimson flashes & heavenly flash
    if ((t >= 8.6 && t < 9.2) || (t >= 11.2 && t < 11.8)) {
      const s = t >= 11.2 ? 11.2 : 8.6;
      ctx.fillStyle = `rgba(255, 24, 52, ${(1 - (t - s) / 0.6) * 0.65})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (t >= 14.5 && t < 15.3) {
      ctx.fillStyle = `rgba(255, 245, 195, ${(1 - (t - 14.5) / 0.8) * 0.72})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Widescreen letterbox & subtitles
    const barH = Math.max(40, h * 0.095);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    let caption = '';
    let capColor = '#f5f6fa';
    if (t >= 0.8 && t < 3.0) {
      caption = 'GRUMBLEGUT: "Ha! Another mini-boss? Hey Marlowe, do the thing!"';
      capColor = '#63e6a8';
    } else if (t >= 3.0 && t < 5.1) {
      caption = 'MARLOWE: "Easy. Step back, guys... You don’t exist."';
      capColor = '#ffcf56';
    } else if (t >= 5.2 && t < 8.4) {
      caption = 'THE NULL KNIGHT: "YOUR GOD HAS NO VOICE HERE." — MARLOWE’S POWERS FAIL!!';
      capColor = '#ff4d6d';
    } else if (t >= 8.6 && t < 11.1) {
      caption = 'GRUMBLEGUT LEAPS TO SHIELD ROWAN — AND FALLS TO THE VOID BLADE!!';
      capColor = '#ff4d6d';
    } else if (t >= 11.2 && t < 14.3) {
      caption = 'PIP RUSHES TO SAVE HIM — AND FALLS BESIDE GRUMBLEGUT!!';
      capColor = '#ff4d6d';
    } else if (t >= 14.6 && t < 17.0) {
      caption = '✦ THE LIGHT OF GOD SHINES DOWN FROM HEAVEN UPON THE FALLEN... ✦';
      capColor = '#fff4b5';
    } else if (t >= 17.0) {
      caption = 'VOICE OF HEAVEN: "MY LIGHT CAN ONLY PULL ONE SOUL BACK. CHOOSE WHO LIVES..."';
      capColor = '#ffcf56';
    }

    if (caption) {
      const fSize = Math.max(12, Math.min(20, w * 0.02));
      ctx.font = `700 ${fSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = capColor;
      ctx.fillText(filterText(caption), w * 0.5, h - barH * 0.5);
    }

    const fadeIn = 1 - smoothstep(0, 0.55, t);
    const fadeOut = smoothstep(this.totalDuration - 0.7, this.totalDuration, t);
    const blackAlpha = Math.max(fadeIn, fadeOut);
    if (blackAlpha > 0.001) {
      ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }

    ctx.restore();
  }
}
