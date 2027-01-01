// ============================================================================
// WOODLANDS — CHAPTER III CINEMATIC #1: MARLOWE'S AMBUSH, HEART-STAB & REVIVAL
//   • Shot 1 (0.0–4.2s): Shadowy Root-Reaper assassin creeps up behind Marlowe
//   • Shot 2 (4.2–8.2s): Stabbed straight through the heart! Massive crimson
//     blood splatter hits the camera screen & drips down the glass!
//   • Shot 3 (8.2–18.4s): 10 FULL SECONDS of silence — everyone thinks he's dead!
//   • Shot 4 (18.4–23.0s): Golden eyes snap open! Marlowe sits right back up,
//     yanks the blade out, and drops: "Oh shit... I forgot."
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v17';
import { filterText } from '../engine/content_filter.js';
import {
  renderDetailedOverworldSprite,
  renderPixelTree,
  renderStreetLamp,
} from '../engine/characters.js?v=20270101v17';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export class Chapter3MarloweDeathScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 23.0;
    this.stabTriggered = false;
    this.droneTriggered = false;
    this.reviveTriggered = false;
    this.quoteTriggered = false;

    this.lensSplatters = [];
    this.sprayDrops = [];
    this.ash = [];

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
    this.stabTriggered = false;
    this.droneTriggered = false;
    this.reviveTriggered = false;
    this.quoteTriggered = false;

    // Pre-generate glossy crimson blood splatters that slam onto the camera lens at t=4.45s!
    this.lensSplatters = [
      { x: 0.24, y: 0.30, r: 44, dripSpeed: 11, dripLen: 110, blobs: [[-18, -14, 16], [20, 12, 14], [10, -24, 11]] },
      { x: 0.68, y: 0.26, r: 52, dripSpeed: 14, dripLen: 145, blobs: [[-24, 12, 18], [22, -16, 15], [-10, -28, 12]] },
      { x: 0.48, y: 0.52, r: 36, dripSpeed: 9,  dripLen: 95,  blobs: [[18, -8, 12], [-16, 14, 13]] },
      { x: 0.80, y: 0.58, r: 30, dripSpeed: 8,  dripLen: 85,  blobs: [[-14, -10, 11], [12, 14, 9]] },
      { x: 0.16, y: 0.64, r: 28, dripSpeed: 7,  dripLen: 75,  blobs: [[14, -12, 10], [-10, 12, 9]] },
      { x: 0.57, y: 0.20, r: 22, dripSpeed: 12, dripLen: 100, blobs: [[10, 8, 8]] },
      { x: 0.37, y: 0.72, r: 24, dripSpeed: 6,  dripLen: 60,  blobs: [[-12, -8, 9]] },
    ];

    // High-velocity arterial spray droplets erupting from Marlowe's chest on impact
    this.sprayDrops = [];
    for (let i = 0; i < 65; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.45;
      const spd = 120 + Math.random() * 440;
      this.sprayDrops.push({
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        r: 2.5 + Math.random() * 6.5,
        bright: Math.random() > 0.35,
      });
    }

    this.ash = [];
    for (let i = 0; i < 55; i++) {
      this.ash.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.5,
        speed: 0.025 + Math.random() * 0.045,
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

    // 4.45s: STAB THROUGH THE HEART + CAMERA LENS BLOOD SPLATTER!
    if (!this.stabTriggered && this.time >= 4.45) {
      this.stabTriggered = true;
      audio.stopMusic(0.08);
      audio.playSlashHit(true);
      audio.playBodyExplosion();
    }

    // 8.2s: Start eerie 10-second death silence drone
    if (!this.droneTriggered && this.time >= 8.2) {
      this.droneTriggered = true;
      audio.playWarningDrone(10.0);
    }

    // 18.4s: MARLOWE'S EYES SNAP OPEN GOLD!
    if (!this.reviveTriggered && this.time >= 18.4) {
      this.reviveTriggered = true;
      audio.stopMusic(0.05);
      audio.playSaveChime();
    }

    // 20.3s: "Oh shit... I forgot."
    if (!this.quoteTriggered && this.time >= 20.3) {
      this.quoteTriggered = true;
      audio.playVoiceBlip('marlowe');
    }

    if (this.time >= this.totalDuration) {
      this._cleanup();
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.time;

    // Shake on heart-stab impact and revival snap
    let shakeX = 0;
    let shakeY = 0;
    if (t >= 4.45 && t < 5.65) {
      const mag = (1 - (t - 4.45) / 1.2) ** 2 * 22;
      shakeX = Math.sin(t * 90) * mag;
      shakeY = Math.cos(t * 74) * mag;
    } else if (t >= 18.4 && t < 19.1) {
      const mag = (1 - (t - 18.4) / 0.7) ** 2 * 8;
      shakeX = Math.sin(t * 70) * mag;
      shakeY = Math.cos(t * 60) * mag;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Rich dark emerald-obsidian Sunken Citadel courtyard backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (t >= 18.4) {
      bg.addColorStop(0, '#141222');
      bg.addColorStop(0.55, '#1d2428');
      bg.addColorStop(1, '#090b10');
    } else if (t >= 4.45) {
      bg.addColorStop(0, '#12050a');
      bg.addColorStop(0.55, '#161b1c');
      bg.addColorStop(1, '#07080b');
    } else {
      bg.addColorStop(0, '#071411');
      bg.addColorStop(0.55, '#102920');
      bg.addColorStop(1, '#080e0d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    // Dramatic zoom-in camera choreography
    let camZoom = 1.0;
    if (t < 4.45) {
      camZoom = 1.0 + 0.14 * smoothstep(0, 4.4, t);
    } else if (t < 8.2) {
      camZoom = 1.24 - 0.10 * smoothstep(4.45, 8.2, t);
    } else if (t < 18.4) {
      camZoom = 1.14 - 0.06 * smoothstep(8.2, 18.4, t);
    } else {
      camZoom = 1.08 + 0.18 * smoothstep(18.4, 21.8, t);
    }

    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w * 0.5, -h * 0.52);

    // Citadel stone floor + glowing ruin circle
    const floorY = h * 0.62;
    ctx.fillStyle = '#1b2029';
    ctx.fillRect(0, floorY - 70, w, h - floorY + 120);
    ctx.strokeStyle = t >= 18.4 ? 'rgba(255, 207, 86, 0.55)' : 'rgba(99, 230, 168, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, floorY + 30, Math.min(280, w * 0.34), 66, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Citadel trees & street lamps framing the shot
    renderPixelTree(ctx, w * 0.14, floorY - 40, 1.35, 'rgba(99, 230, 168, 0.4)');
    renderPixelTree(ctx, w * 0.86, floorY - 40, 1.35, 'rgba(99, 230, 168, 0.4)');
    renderStreetLamp(ctx, w * 0.26, floorY - 10, t);
    renderStreetLamp(ctx, w * 0.74, floorY - 10, t);

    const marloweX = w * 0.5;
    const marloweY = floorY + 22;

    // Spreading crimson blood pool underneath Marlowe after stab!
    if (t >= 4.55) {
      const poolP = smoothstep(4.55, 11.5, t);
      const poolR = 14 + poolP * 92;
      const poolGrad = ctx.createRadialGradient(marloweX, marloweY + 14, 4, marloweX, marloweY + 14, poolR);
      poolGrad.addColorStop(0, 'rgba(220, 16, 44, 0.96)');
      poolGrad.addColorStop(0.65, 'rgba(135, 8, 26, 0.88)');
      poolGrad.addColorStop(1, 'rgba(60, 0, 10, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(marloweX, marloweY + 14, poolR * 1.35, poolR * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Squad members watching in horror (Rowan, Livy, Grumblegut the Bridge Troll!)
    const rushIn = smoothstep(8.0, 10.2, t);
    renderDetailedOverworldSprite(
      ctx,
      { x: w * 0.34 + rushIn * 36, y: marloweY + 20, facing: 'right' },
      'rowan',
      t,
      t >= 8.0 && t < 10.2
    );
    renderDetailedOverworldSprite(
      ctx,
      { x: w * 0.24 + rushIn * 44, y: marloweY + 42, facing: 'right' },
      'livy',
      t,
      t >= 8.0 && t < 10.2
    );
    renderDetailedOverworldSprite(
      ctx,
      { x: w * 0.72 - rushIn * 42, y: marloweY + 26, facing: 'left' },
      'bridge_troll',
      t,
      t >= 8.0 && t < 10.2
    );

    // Shadowy Root-Reaper Assassin lunging from BEHIND Marlowe (0..7.5s)
    if (t < 7.8) {
      const creep = smoothstep(0.6, 3.8, t);
      const lunge = smoothstep(3.9, 4.48, t);
      const retreat = smoothstep(5.8, 7.6, t);
      const ax = marloweX - 190 + creep * 105 + lunge * 58 - retreat * 280;
      const ay = marloweY - 12 - retreat * 40;
      ctx.save();
      ctx.globalAlpha = 1 - retreat;
      // Dark horned shadow assassin silhouette
      ctx.fillStyle = '#090612';
      ctx.shadowColor = '#ff2442';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 78);
      ctx.lineTo(ax + 26, ay - 46);
      ctx.lineTo(ax + 34, ay + 12);
      ctx.lineTo(ax - 32, ay + 12);
      ctx.lineTo(ax - 24, ay - 48);
      ctx.closePath();
      ctx.fill();
      // Glowing crimson assassin eyes
      ctx.fillStyle = '#ff2442';
      ctx.fillRect(ax + 6, ay - 56, 8, 4);
      ctx.fillRect(ax - 8, ay - 56, 8, 4);
      // Jagged crimson thorn-blade thrusting forward!
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ax + 12, ay - 26);
      ctx.lineTo(ax + 64 + lunge * 74, ay - 22);
      ctx.stroke();
      ctx.strokeStyle = '#fff0f2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax + 18, ay - 26);
      ctx.lineTo(ax + 64 + lunge * 74, ay - 22);
      ctx.stroke();
      ctx.restore();
    }

    // MARLOWE — Standing -> Impaled -> Collapsed Dead for 10s -> Revives Glowing Gold!
    if (t < 6.4) {
      // Standing / Getting stabbed through the heart!
      const recoil = t >= 4.45 ? smoothstep(4.45, 5.2, t) * 14 : 0;
      renderDetailedOverworldSprite(
        ctx,
        { x: marloweX + recoil, y: marloweY, facing: 'right' },
        'marlowe',
        t,
        false
      );

      // Blade tip bursting clean OUT the front of Marlowe's chest/heart!
      if (t >= 4.42) {
        const tipExt = smoothstep(4.42, 4.62, t) * 54;
        ctx.save();
        ctx.strokeStyle = '#ff2442';
        ctx.shadowColor = '#ff2442';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(marloweX + recoil + 4, marloweY - 26);
        ctx.lineTo(marloweX + recoil + 4 + tipExt, marloweY - 23);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(marloweX + recoil + 6, marloweY - 26);
        ctx.lineTo(marloweX + recoil + 4 + tipExt, marloweY - 23);
        ctx.stroke();
        ctx.restore();
      }
    } else if (t < 18.4) {
      // COLLAPSED MOTIONLESS ON THE GROUND FOR 10 FULL SECONDS!
      ctx.save();
      ctx.translate(marloweX + 8, marloweY + 6);
      ctx.rotate(Math.PI * 0.48);
      renderDetailedOverworldSprite(ctx, { x: 0, y: 0, facing: 'right' }, 'marlowe', 0, false);
      // Crimson blade still jutting from Marlowe's chest
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.lineTo(36, -24);
      ctx.stroke();
      ctx.restore();
    } else {
      // 18.4s+: SITS RIGHT BACK UP WITH BLAZING GOD-HALO & GOLDEN EYES!
      const standP = smoothstep(18.4, 19.6, t);
      const godGlow = ctx.createRadialGradient(marloweX, marloweY - 28, 6, marloweX, marloweY - 28, 130 * standP);
      godGlow.addColorStop(0, 'rgba(255, 224, 110, 0.72)');
      godGlow.addColorStop(0.45, 'rgba(44, 244, 255, 0.28)');
      godGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = godGlow;
      ctx.beginPath();
      ctx.arc(marloweX, marloweY - 28, 130 * standP, 0, Math.PI * 2);
      ctx.fill();

      // Spinning golden god-halo behind Marlowe's crooked hat!
      ctx.save();
      ctx.translate(marloweX, marloweY - 46);
      ctx.rotate(t * 1.4);
      ctx.strokeStyle = '#ffcf56';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 34 * standP, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(marloweX, marloweY);
      ctx.rotate((1 - standP) * Math.PI * 0.45);
      renderDetailedOverworldSprite(ctx, { x: 0, y: 0, facing: 'right' }, 'marlowe', t, false);
      ctx.restore();

      // Tossed crimson blade flying off to the right!
      if (t >= 19.1 && t < 20.8) {
        const tossP = smoothstep(19.1, 20.6, t);
        const bx = marloweX + 20 + tossP * 190;
        const by = marloweY - 30 - Math.sin(tossP * Math.PI) * 90 + tossP * 55;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(tossP * 9);
        ctx.strokeStyle = '#ff2442';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(22, 0);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Arterial blood spray particles bursting from chest at t=4.45..6.0s
    if (t >= 4.45 && t < 6.4) {
      const dtSpray = t - 4.45;
      const alpha = clamp01(1 - dtSpray / 1.9);
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const p of this.sprayDrops) {
        const px = marloweX + p.vx * dtSpray;
        const py = marloweY - 26 + p.vy * dtSpray + 290 * dtSpray * dtSpray;
        ctx.fillStyle = p.bright ? '#ff2442' : '#9e0b22';
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore(); // end camera zoom

    // Falling ash motes during the silent 10-second death hold
    ctx.save();
    for (const a of this.ash) {
      const ay = ((a.y + t * a.speed) % 1) * h;
      const ax = (a.x + Math.sin(t * 1.4 + a.phase) * 0.015) * w;
      ctx.fillStyle = t >= 18.4 ? 'rgba(255, 218, 110, 0.5)' : 'rgba(180, 215, 200, 0.35)';
      ctx.beginPath();
      ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // =========================================================================
    // BLOOD SPLATTER DIRECTLY ON THE CAMERA SCREEN / GLASS + SLOW GRAVITY DRIPS!
    // =========================================================================
    if (t >= 4.52) {
      const splatAge = t - 4.52;
      const splatPop = smoothstep(0, 0.14, splatAge);
      const clearOut = t >= 19.6 ? 1 - smoothstep(19.6, 22.4, t) * 0.65 : 1;
      ctx.save();
      ctx.globalAlpha = 0.88 * clearOut;
      for (const s of this.lensSplatters) {
        const sx = s.x * w;
        const sy = s.y * h;
        const sr = s.r * splatPop;
        const drip = Math.min(s.dripLen, splatAge * s.dripSpeed);

        // Main glossy crimson droplet on the camera glass
        ctx.fillStyle = '#c40d28';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();

        // Satellite splatter blobs
        for (const [ox, oy, br] of s.blobs) {
          ctx.beginPath();
          ctx.arc(sx + ox * splatPop, sy + oy * splatPop, br * splatPop, 0, Math.PI * 2);
          ctx.fill();
        }

        // Slow vertical blood drip sliding down the camera screen!
        if (drip > 4) {
          ctx.fillStyle = '#a80920';
          ctx.beginPath();
          ctx.roundRect(sx - sr * 0.18, sy, sr * 0.36, drip, sr * 0.18);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(sx, sy + drip, sr * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }

        // Wet specular highlight on the lens blood
        ctx.fillStyle = 'rgba(255, 160, 175, 0.32)';
        ctx.beginPath();
        ctx.arc(sx - sr * 0.28, sy - sr * 0.28, sr * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Impact crimson flash (4.45s) & golden awakening flash (18.4s)
    if (t >= 4.45 && t < 5.25) {
      const f = (1 - (t - 4.45) / 0.8) * 0.78;
      ctx.fillStyle = `rgba(255, 24, 52, ${f})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (t >= 18.4 && t < 19.3) {
      const f = (1 - (t - 18.4) / 0.9) * 0.82;
      ctx.fillStyle = `rgba(255, 224, 120, ${f})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Widescreen letterbox bars
    const barH = Math.max(38, h * 0.09);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    // Cinematic subtitles inside the bottom letterbox!
    let caption = '';
    let capColor = '#f5f6fa';
    if (t >= 1.2 && t < 4.2) {
      caption = 'GRUMBLEGUT: "WAIT—MARLOWE!! BEHIND YOU!!"';
      capColor = '#63e6a8';
    } else if (t >= 4.5 && t < 7.8) {
      caption = '— A JAGGED CRIMSON BLADE PUNCHES STRAIGHT THROUGH MARLOWE’S HEART —';
      capColor = '#ff4d6d';
    } else if (t >= 8.6 && t < 11.4) {
      caption = 'LIVY: "NO—MARLOWE!! MARLOWE, GET UP!! PLEASE!!"';
      capColor = '#ff2ebd';
    } else if (t >= 11.8 && t < 15.0) {
      caption = 'GRUMBLEGUT: "Damn... straight through the heart. Little lantern guy’s gone..."';
      capColor = '#a8c2b4';
    } else if (t >= 15.2 && t < 18.2) {
      caption = '... (10 seconds of dead silence over Marlowe’s motionless body) ...';
      capColor = 'rgba(200, 208, 224, 0.72)';
    } else if (t >= 18.6 && t < 20.2) {
      caption = '— MARLOWE’S EYES SNAP OPEN BLAZING PURE GOLD —';
      capColor = '#ffcf56';
    } else if (t >= 20.2) {
      caption = 'MARLOWE: "Oh shit... I forgot."';
      capColor = '#ffcf56';
    }

    if (caption) {
      const fSize = Math.max(13, Math.min(22, w * 0.022));
      ctx.font = `700 ${fSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = capColor;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 10;
      ctx.fillText(filterText(caption), w * 0.5, h - barH * 0.5);
      ctx.shadowBlur = 0;
    }

    // Fade in / fade out edges
    const fadeIn = 1 - smoothstep(0, 0.55, t);
    const fadeOut = smoothstep(this.totalDuration - 0.75, this.totalDuration, t);
    const blackAlpha = Math.max(fadeIn, fadeOut);
    if (blackAlpha > 0.001) {
      ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }

    ctx.restore();
  }
}
