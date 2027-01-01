// ============================================================================
// WOODLANDS — CHAPTER IV CINEMATIC #1: THE SHATTERING OF PRIDE
//   • Slow, readable cinematic pacing (~6–7s per dialogue beat) with wrapped
//     multi-line captions so every word is easy to read and understand!
//   • Shot 1 (0.0–12.0s): Cocky crew confronts The Null Knight; Marlowe says
//     "You don't exist." — AND HIS POWERS FAIL!
//   • Shot 2 (12.0–30.8s): The Null Knight strikes down BOTH Grumblegut the
//     Bridge Troll AND Pip! Rowan, Livy, and Marlowe survive in horrified shock.
//   • Shot 3 (30.8–44.0s): THE LIGHT OF GOD shines down from the sky upon the
//     two fallen friends — forcing the player to choose ONLY ONE to save!
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v17';
import { filterText } from '../engine/content_filter.js';
import {
  renderDetailedOverworldSprite,
  renderPixelTree,
} from '../engine/characters.js?v=20270101v17';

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

export class Chapter4TragedyScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 44.0;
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
      if (['Escape'].includes(e.code)) {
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

    // 12.0s: Marlowe's "You don't exist." FAILS — anti-magic shatter!
    if (!this.failTriggered && this.time >= 12.0) {
      this.failTriggered = true;
      audio.stopMusic(0.08);
      audio.playUiCancel();
      audio.playSlashHit(false);
    }

    // 18.2s: Null Knight strikes down Grumblegut!
    if (!this.trollHit && this.time >= 18.2) {
      this.trollHit = true;
      audio.playSlashHit(true);
      audio.playBodyExplosion();
    }

    // 24.4s: Null Knight strikes down Pip!
    if (!this.pipHit && this.time >= 24.4) {
      this.pipHit = true;
      audio.playSlashHit(true);
      audio.playBodyExplosion();
      audio.playWarningDrone(9.0);
    }

    // 30.8s: THE LIGHT OF GOD SHINES DOWN!
    if (!this.lightTriggered && this.time >= 30.8) {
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
    if ((t >= 18.2 && t < 19.3) || (t >= 24.4 && t < 25.5)) {
      const start = t >= 24.4 ? 24.4 : 18.2;
      const mag = (1 - (t - start) / 1.1) ** 2 * 18;
      shakeX = Math.sin(t * 88) * mag;
      shakeY = Math.cos(t * 72) * mag;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Bleak ashen sky turning solemn gold when God's Light breaks through
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (t >= 30.8) {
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

    const floorY = h * 0.62;
    ctx.fillStyle = '#181a24';
    ctx.fillRect(0, floorY - 65, w, h - floorY + 110);

    renderPixelTree(ctx, w * 0.11, floorY - 40, 1.35, 'rgba(255, 36, 66, 0.35)');
    renderPixelTree(ctx, w * 0.89, floorY - 40, 1.35, 'rgba(255, 36, 66, 0.35)');

    const knightX = w * 0.68 - smoothstep(17.2, 18.2, t) * 70 + smoothstep(28.5, 31.2, t) * 190;
    const knightY = floorY + 10;

    // THE NULL KNIGHT (retreats into void mist once God's Light shines)
    if (t < 31.6) {
      const fadeOut = 1 - smoothstep(29.0, 31.4, t);
      ctx.save();
      ctx.globalAlpha = fadeOut;
      // Anti-magic dark shockwave when Marlowe's erasure fails!
      if (t >= 11.9 && t < 14.8) {
        const rp = smoothstep(11.9, 14.6, t);
        ctx.strokeStyle = `rgba(255, 36, 66, ${1 - rp})`;
        ctx.lineWidth = 8 * (1 - rp) + 2;
        ctx.beginPath();
        ctx.arc(knightX, knightY - 36, 30 + rp * 260, 0, Math.PI * 2);
        ctx.stroke();
      }
      renderDetailedOverworldSprite(ctx, { x: knightX, y: knightY, facing: 'left' }, 'null_knight', t, false);
      ctx.restore();
    }

    // Marlowe's golden halo SHATTERING at t = 12.0s!
    const marloweX = w * 0.36;
    const marloweY = floorY + 8;
    if (t >= 6.4 && t < 14.0) {
      const broken = t >= 12.0;
      ctx.save();
      ctx.strokeStyle = broken ? '#ff2442' : '#ffcf56';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      const r = broken ? 30 + (t - 12.0) * 35 : 30;
      ctx.globalAlpha = broken ? clamp01(1 - (t - 12.0) * 0.55) : 0.9;
      ctx.beginPath();
      ctx.arc(marloweX, marloweY - 46, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Survivors: Rowan, Marlowe, Livy (knocked back slightly when allies fall)
    const recoil = smoothstep(18.2, 19.6, t) * 28;
    renderDetailedOverworldSprite(ctx, { x: marloweX - recoil, y: marloweY, facing: 'right' }, 'marlowe', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.27 - recoil, y: floorY + 26, facing: 'right' }, 'rowan', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.19 - recoil, y: floorY + 12, facing: 'right' }, 'livy', t, false);

    // GRUMBLEGUT THE BRIDGE TROLL — Stands proud -> Lunges to shield -> Collapses fallen!
    const trollX = w * 0.48;
    const trollY = floorY + 22;
    if (t < 18.2) {
      const jump = smoothstep(17.3, 18.2, t) * 26;
      renderDetailedOverworldSprite(ctx, { x: trollX + jump, y: trollY, facing: 'right' }, 'bridge_troll', t, false);
    } else {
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
    const pipX = w * 0.42 + smoothstep(21.4, 24.2, t) * 95;
    const pipY = floorY + 46;
    if (t < 24.4) {
      renderDetailedOverworldSprite(ctx, { x: pipX, y: pipY, facing: 'right' }, 'firefly_folk', t, t >= 21.4 && t < 24.2);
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

    // Crimson void slash arcs at 18.2s and 24.4s
    if ((t >= 18.15 && t < 18.95) || (t >= 24.35 && t < 25.15)) {
      const s = t >= 24.35 ? 24.35 : 18.15;
      const a = 1 - (t - s) / 0.8;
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
    // 30.8s+: THE LIGHT OF GOD SHINES DOWN FROM HEAVEN OVER GRUMBLEGUT & PIP!
    // =========================================================================
    if (t >= 30.8) {
      const lightP = smoothstep(30.8, 33.4, t);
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
    if ((t >= 18.2 && t < 18.9) || (t >= 24.4 && t < 25.1)) {
      const s = t >= 24.4 ? 24.4 : 18.2;
      ctx.fillStyle = `rgba(255, 24, 52, ${(1 - (t - s) / 0.7) * 0.65})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (t >= 30.8 && t < 31.8) {
      ctx.fillStyle = `rgba(255, 245, 195, ${(1 - (t - 30.8) / 1.0) * 0.72})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Widescreen letterbox & slow, clear multi-line subtitles (~6–7 seconds each!)
    const topBarH = Math.max(46, h * 0.075);
    const botBarH = Math.max(106, h * 0.16);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, topBarH);
    ctx.fillRect(0, h - botBarH, w, botBarH);

    ctx.fillStyle = 'rgba(255, 207, 86, 0.72)';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHAPTER IV CINEMATIC — THE SHATTERING OF PRIDE', w * 0.5, topBarH * 0.5);

    let caption = '';
    let capColor = '#f5f6fa';
    if (t >= 0.6 && t < 6.2) {
      caption = 'GRUMBLEGUT: "Ha! Just another mini-boss? Hey Marlowe—do the thing! Make him disappear!"';
      capColor = '#63e6a8';
    } else if (t >= 6.2 && t < 12.0) {
      caption = 'MARLOWE: "Easy. Everybody step back and watch... You don’t exist."';
      capColor = '#ffcf56';
    } else if (t >= 12.0 && t < 18.2) {
      caption = 'THE NULL KNIGHT: "YOUR GOD HAS NO VOICE HERE." — MARLOWE’S POWERS SHATTER AND FAIL!!';
      capColor = '#ff4d6d';
    } else if (t >= 18.2 && t < 24.4) {
      caption = 'GRUMBLEGUT LEAPS IN FRONT OF ROWAN TO BLOCK THE STRIKE — AND FALLS TO THE VOID BLADE!!';
      capColor = '#ff4d6d';
    } else if (t >= 24.4 && t < 30.8) {
      caption = 'PIP RUSHES OUT TO SAVE GRUMBLEGUT — AND IS STRUCK DOWN RIGHT BESIDE HIM!!';
      capColor = '#ff4d6d';
    } else if (t >= 30.8 && t < 37.0) {
      caption = '✦ SUDDENLY, THE LIGHT OF GOD BREAKS THROUGH THE DARKNESS AND SHINES UPON THE FALLEN... ✦';
      capColor = '#fff4b5';
    } else if (t >= 37.0) {
      caption = 'VOICE OF HEAVEN: "MY LIGHT CAN ONLY PULL ONE SOUL BACK TO EARTH. YOU MUST CHOOSE WHO LIVES..."';
      capColor = '#ffcf56';
    }

    if (caption) {
      drawWrappedCaption(ctx, caption, w, h, botBarH, capColor);
    }

    const fadeIn = 1 - smoothstep(0, 0.7, t);
    const fadeOut = smoothstep(this.totalDuration - 0.9, this.totalDuration, t);
    const blackAlpha = Math.max(fadeIn, fadeOut);
    if (blackAlpha > 0.001) {
      ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }

    ctx.restore();
  }
}
