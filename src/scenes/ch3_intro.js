// ============================================================================
// WOODLANDS — CHAPTER III UPGRADED CINEMATIC OPENING CUTSCENE
// "THE SHADOW BEHIND THE PINES" (25.2s, 60fps widescreen, skippable!)
//   • Shot 1 (0–7.8s): Storm-lit low-angle FRONT walk-in with ROWAN, MARLOWE,
//     AND PIP stepping forward together through rain, lightning & glowing petals,
//     plus blazing CHAPTER III Title Reveal.
//   • Shot 2 (7.8–13.8s): Moonlit crane shot parting the dense forest pines
//     behind Firefly City to reveal LIVY'S HIDDEN MANSION glowing violet & gold.
//   • Shot 3 (13.8–19.4s): Dramatic hero close-up reveal of LIVY on her mansion
//     balcony drawing twin crimson blades as lightning flashes behind her.
//   • Shot 4 (19.4–25.2s): THE EMERALD RIFT tears open above the Lantern Spire
//     with THE ROOT QUEEN rising over the forest canopy!
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v16';
import {
  renderOldTimeyHouse,
  renderPixelTree,
  renderStreetLamp,
  renderPixelMushrooms,
} from '../engine/characters.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export class Chapter3IntroScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 25.2;
    this.stepSoundAccum = 0;
    this.lastFlashIdx = -1;
    this.rain = [];
    this.spores = [];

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
    this.stepSoundAccum = 0;
    this.lastFlashIdx = -1;

    this.rain = [];
    for (let i = 0; i < 85; i++) {
      this.rain.push({
        x: Math.random(),
        y: Math.random(),
        len: 12 + Math.random() * 20,
        speed: 0.75 + Math.random() * 0.65,
      });
    }

    this.spores = [];
    for (let i = 0; i < 70; i++) {
      this.spores.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.8 + Math.random() * 3.0,
        speed: 0.02 + Math.random() * 0.045,
        phase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? '#63e6a8' : i % 3 === 1 ? '#ff2ebd' : '#ffcf56',
      });
    }

    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP CUTSCENE ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);

    audio.playExplorationTheme('canopy');
  }

  skip() {
    if (!this.active) return;
    audio.playUiConfirm();
    this._finish();
  }

  _finish() {
    if (!this.active) return;
    this.active = false;
    if (this.skipBtn) {
      this.skipBtn.classList.add('hidden');
      this.skipBtn.textContent = 'SKIP INTRO ▸▸';
      this.skipBtn.removeEventListener('click', this._onSkipClick);
    }
    window.removeEventListener('keydown', this._onKeyDown);
    if (this.onComplete) this.onComplete();
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;

    // Dramatic footsteps during Shot 1 squad walk-in
    if (this.time > 0.5 && this.time < 7.6) {
      this.stepSoundAccum += dt;
      if (this.stepSoundAccum >= 0.64) {
        this.stepSoundAccum = 0;
        audio.playFootstep();
      }
    }

    // Thunder strikes at key beats
    const thunderBeats = [2.4, 15.1, 20.6];
    thunderBeats.forEach((beat, idx) => {
      if (this.time >= beat && this.lastFlashIdx < idx) {
        this.lastFlashIdx = idx;
        if (typeof audio.playBodyExplosion === 'function') {
          audio.playBodyExplosion();
        } else {
          audio.playSlashHit(true);
        }
      }
    });

    for (const r of this.rain) {
      r.y += r.speed * dt;
      r.x -= r.speed * 0.16 * dt;
      if (r.y > 1.05) {
        r.y = -0.05;
        r.x = Math.random() * 1.15;
      }
    }

    for (const s of this.spores) {
      s.y -= s.speed * dt;
      s.x += Math.sin(this.time * 1.8 + s.phase) * 0.01 * dt;
      if (s.y < -0.05) {
        s.y = 1.05;
        s.x = Math.random();
      }
    }

    if (this.time >= this.totalDuration) {
      this._finish();
    }
  }

  render(ctx, w, h) {
    if (!this.active) return;
    const t = this.time;

    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    let subtitleSpeaker = '';
    let subtitleText = '';
    let shotFade = 1;

    if (t < 7.8) {
      this._renderShot1SquadStormWalk(ctx, w, h, t);
      shotFade = smoothstep(0, 0.85, t) * (1 - smoothstep(7.1, 7.8, t));
      if (t > 4.8 && t < 7.4) {
        subtitleText = 'With the Mayor’s lockdown broken, an ancient storm tears open above Firefly City...';
      }
    } else if (t < 13.8) {
      const lt = t - 7.8;
      this._renderShot2HiddenMansionReveal(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.55, lt) * (1 - smoothstep(5.3, 6.0, lt));
      subtitleSpeaker = 'BEHIND THE EASTERN PINES';
      subtitleText = 'Past the hidden forest barrier stands a forgotten violet mansion—known only to those recommended.';
    } else if (t < 19.4) {
      const lt = t - 13.8;
      this._renderShot3LivyHeroReveal(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.45, lt) * (1 - smoothstep(4.9, 5.6, lt));
      subtitleSpeaker = 'LIVY — THE BLADE OF THE MANSION';
      subtitleText = '“You’re the crew everyone’s whispering about? Find the recommendation first... then come talk.”';
    } else {
      const lt = t - 19.4;
      this._renderShot4EmeraldRiftBoss(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.45, lt) * (1 - smoothstep(4.9, 5.8, lt));
      subtitleSpeaker = 'THE EMERALD RIFT';
      subtitleText = 'Deep beyond the Lantern Spire, the Root Queen wakes. You will need Livy to survive what’s coming.';
    }

    // Rain streaks + glowing spores
    this._renderAtmosphere(ctx, w, h, t);

    // Lightning flash pulses
    const flash =
      Math.max(
        0,
        1 - Math.abs(t - 2.4) * 5.2,
        1 - Math.abs(t - 15.1) * 4.5,
        1 - Math.abs(t - 20.6) * 4.2
      );
    if (flash > 0.02) {
      ctx.fillStyle = `rgba(215, 255, 240, ${flash * 0.42})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Widescreen cinema letterbox bars
    const barH = Math.max(44, Math.min(82, Math.round(h * 0.125)));
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
    ctx.strokeStyle = 'rgba(255, 46, 189, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, barH); ctx.lineTo(w, barH);
    ctx.moveTo(0, h - barH); ctx.lineTo(w, h - barH);
    ctx.stroke();

    if (subtitleText) {
      ctx.save();
      ctx.globalAlpha = clamp01(shotFade);
      ctx.textAlign = 'center';
      if (subtitleSpeaker) {
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ff2ebd';
        ctx.fillText(subtitleSpeaker, w * 0.5, h - barH + 22);
      }
      ctx.font = `500 ${w < 640 ? 13 : 16}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = '#f5f6fb';
      ctx.fillText(subtitleText, w * 0.5, h - barH + (subtitleSpeaker ? 44 : 34));
      ctx.restore();
    }

    if (shotFade < 0.999) {
      ctx.fillStyle = `rgba(0, 0, 0, ${clamp01(1 - shotFade)})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  // ==========================================================================
  // SHOT 1: LOW-ANGLE FRONT STORM WALK-IN (ROWAN + MARLOWE + PIP!)
  // ==========================================================================
  _renderShot1SquadStormWalk(ctx, w, h, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#040814');
    sky.addColorStop(0.45, '#0c2420');
    sky.addColorStop(0.82, '#241028');
    sky.addColorStop(1, '#070a0d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Swirling emerald + magenta storm vortex high in the sky
    const vx = w * 0.5;
    const vy = h * 0.34;
    const vg = ctx.createRadialGradient(vx, vy, 12, vx, vy, Math.max(w, h) * 0.52);
    vg.addColorStop(0, 'rgba(99, 230, 168, 0.42)');
    vg.addColorStop(0.42, 'rgba(255, 46, 189, 0.22)');
    vg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // Jagged lightning bolt at beat 2.4s
    if (Math.abs(t - 2.4) < 0.25) {
      ctx.save();
      ctx.strokeStyle = '#63e6a8';
      ctx.shadowColor = '#63e6a8';
      ctx.shadowBlur = 22;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.62, 0);
      ctx.lineTo(w * 0.56, h * 0.22);
      ctx.lineTo(w * 0.64, h * 0.36);
      ctx.lineTo(w * 0.54, h * 0.58);
      ctx.stroke();
      ctx.restore();
    }

    // Converging towering pine silhouettes looking UP from worm's-eye angle
    const vanishX = w * 0.5;
    const vanishY = -h * 0.14;
    [-0.48, -0.36, -0.24, 0.24, 0.36, 0.48].forEach((frac, idx) => {
      const baseX = w * (0.5 + frac * (1 + t * 0.03));
      const trunkW = (30 + (idx % 2) * 16) * (w / 1000 + 0.5);
      ctx.fillStyle = idx % 2 === 0 ? '#05120c' : '#091f15';
      ctx.beginPath();
      ctx.moveTo(baseX - trunkW, h);
      ctx.lineTo(baseX + trunkW, h);
      ctx.lineTo(vanishX + frac * w * 0.3 + trunkW * 0.25, vanishY);
      ctx.lineTo(vanishX + frac * w * 0.3 - trunkW * 0.25, vanishY);
      ctx.closePath();
      ctx.fill();
    });

    const walkPhase = t * 4.8;
    const approach = smoothstep(0, 7.6, t);
    const unit = Math.min(w, h) / 420;

    // PIP (left flank, bouncing lantern-buddy marching proudly!)
    const pipScale = (0.72 + approach * 0.34) * unit;
    const pipX = w * 0.5 - Math.min(165, w * 0.19);
    const pipY = h * 0.78 + Math.abs(Math.sin(walkPhase + 0.9)) * -10 * unit;
    ctx.save();
    ctx.translate(Math.round(pipX), Math.round(pipY));
    this._drawHeroicFrontPip(ctx, pipScale, walkPhase + 0.9, t);
    ctx.restore();

    // MARLOWE (right flank, golden lantern blazing through rain!)
    const marScale = (0.82 + approach * 0.36) * unit;
    const marX = w * 0.5 + Math.min(165, w * 0.19);
    const marY = h * 0.78 + Math.abs(Math.sin(walkPhase - 0.7)) * -8 * unit;
    ctx.save();
    ctx.translate(Math.round(marX), Math.round(marY));
    this._drawHeroicFrontMarlowe(ctx, marScale, walkPhase - 0.7);
    ctx.restore();

    // ROWAN (center foreground hero — dramatic upward-tilted zoom-in!)
    const rowanScale = (1.16 + approach * 0.66) * unit;
    const rowanX = w * 0.5 + Math.sin(walkPhase) * 6 * unit;
    const rowanY = h * 0.95 + Math.abs(Math.sin(walkPhase)) * -14 * unit;
    ctx.save();
    ctx.translate(Math.round(rowanX), Math.round(rowanY));
    this._drawHeroicFrontRowan(ctx, rowanScale, walkPhase, t);
    ctx.restore();

    // CHAPTER III TITLE CARD
    const titleAlpha = smoothstep(0.9, 1.9, t) * (1 - smoothstep(4.6, 5.6, t));
    if (titleAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = titleAlpha;
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.max(13, Math.round(w * 0.015))}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#63e6a8';
      ctx.shadowColor = '#63e6a8';
      ctx.shadowBlur = 18;
      ctx.fillText('CHAPTER III', w * 0.5, h * 0.22);

      ctx.font = `900 ${Math.max(26, Math.round(Math.min(w * 0.056, 62)))}px "Cinzel", serif`;
      ctx.fillStyle = '#ff2ebd';
      ctx.shadowColor = 'rgba(255, 46, 189, 0.85)';
      ctx.shadowBlur = 28;
      ctx.fillText('THE SHADOW BEHIND THE PINES', w * 0.5, h * 0.22 + Math.max(40, Math.min(64, w * 0.058)));
      ctx.restore();
    }
  }

  // ==========================================================================
  // SHOT 2: PARTING THE FOREST TREES TO REVEAL LIVY'S HIDDEN MANSION!
  // ==========================================================================
  _renderShot2HiddenMansionReveal(ctx, w, h, lt) {
    const open = smoothstep(0.4, 4.2, lt);

    // Moonlit forest clearing sky
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#07141a');
    bg.addColorStop(0.55, '#123828');
    bg.addColorStop(1, '#102e1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Huge glowing full moon behind the mansion spires
    const moonR = Math.min(w, h) * 0.14;
    const mg = ctx.createRadialGradient(w * 0.5, h * 0.34, moonR * 0.2, w * 0.5, h * 0.34, moonR * 2.4);
    mg.addColorStop(0, 'rgba(255, 240, 195, 0.92)');
    mg.addColorStop(0.4, 'rgba(255, 46, 189, 0.24)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.34, moonR * 0.68, 0, Math.PI * 2);
    ctx.fill();

    // Mansion courtyard + iron gate glowing behind the trees!
    const zoom = 0.92 + open * 0.24;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.64);
    ctx.scale(zoom, zoom);

    ctx.fillStyle = '#1d3b28';
    ctx.fillRect(-w, -40, w * 2, h);

    // Cobblestone pathway leading straight to the mansion doors
    ctx.fillStyle = '#2d2834';
    ctx.beginPath();
    ctx.moveTo(-45, 0);
    ctx.lineTo(45, 0);
    ctx.lineTo(135, h * 0.45);
    ctx.lineTo(-135, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // LIVY'S HIDDEN MANSION
    renderOldTimeyHouse(ctx, {
      x: 0,
      y: 26,
      w: 360,
      h: 235,
      roofColor: '#2a1236',
      wallColor: '#302238',
      trimColor: '#ffcf56',
      accentColor: '#ff2ebd',
      sign: '✦ LIVY’S HIDDEN MANSION ✦',
    }, this.time);

    renderStreetLamp(ctx, -205, 36, this.time);
    renderStreetLamp(ctx, 205, 36, this.time);
    renderPixelMushrooms(ctx, -255, 76, 1.35, '#ff2ebd', this.time);
    renderPixelMushrooms(ctx, 255, 76, 1.35, '#63e6a8', this.time);
    ctx.restore();

    // Foreground dense pine trees physically PARTING LEFT & RIGHT to unveil the secret mansion!
    const partDist = open * (w * 0.36);
    renderPixelTree(ctx, w * 0.38 - partDist, h * 0.72, 2.5, 'rgba(99,230,168,0.45)');
    renderPixelTree(ctx, w * 0.18 - partDist * 0.7, h * 0.78, 2.8, 'rgba(99,230,168,0.35)');
    renderPixelTree(ctx, w * 0.62 + partDist, h * 0.72, 2.5, 'rgba(99,230,168,0.45)');
    renderPixelTree(ctx, w * 0.82 + partDist * 0.7, h * 0.78, 2.8, 'rgba(99,230,168,0.35)');
  }

  // ==========================================================================
  // SHOT 3: HEROIC CLOSE-UP REVEAL OF LIVY DRAWING TWIN CRIMSON BLADES!
  // ==========================================================================
  _renderShot3LivyHeroReveal(ctx, w, h, lt) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#12061c');
    bg.addColorStop(0.55, '#2b0d2c');
    bg.addColorStop(1, '#091a14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Dramatic diagonal neon crimson/magenta speed aura behind Livy
    const aura = ctx.createRadialGradient(w * 0.5, h * 0.52, 16, w * 0.5, h * 0.52, Math.max(w, h) * 0.48);
    aura.addColorStop(0, 'rgba(255, 46, 189, 0.52)');
    aura.addColorStop(0.45, 'rgba(255, 36, 66, 0.25)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Mansion wrought-iron balcony railing silhouette
    ctx.fillStyle = '#09070d';
    ctx.fillRect(0, h * 0.74, w, h * 0.26);
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.74);
    ctx.lineTo(w, h * 0.74);
    ctx.stroke();

    // Heroic zoomed-in pixel close-up of LIVY!
    const zoom = (1.18 + smoothstep(0, 4.8, lt) * 0.34) * (Math.min(w, h) / 420);
    ctx.save();
    ctx.translate(Math.round(w * 0.5), Math.round(h * 0.88));
    this._drawHeroicFrontLivy(ctx, zoom, lt, this.time);
    ctx.restore();

    // Nameplate flash when she ignites her blades
    const nameA = smoothstep(1.2, 1.9, lt) * (1 - smoothstep(4.2, 4.9, lt));
    if (nameA > 0.01) {
      ctx.save();
      ctx.globalAlpha = nameA;
      ctx.textAlign = 'left';
      const nx = Math.max(36, w * 0.08);
      const ny = h * 0.32;
      ctx.font = `900 ${Math.max(34, Math.round(w * 0.055))}px "Cinzel", serif`;
      ctx.fillStyle = '#ffcf56';
      ctx.shadowColor = '#ff2ebd';
      ctx.shadowBlur = 22;
      ctx.fillText('LIVY', nx, ny);
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ff2ebd';
      ctx.fillText('MANDATORY CREW ALLY • MANSION FIGHTER', nx + 2, ny + 22);
      ctx.restore();
    }
  }

  // ==========================================================================
  // SHOT 4: THE EMERALD RIFT & THE ROOT QUEEN RISING!
  // ==========================================================================
  _renderShot4EmeraldRiftBoss(ctx, w, h, lt) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040c09');
    bg.addColorStop(0.55, '#0b2b1d');
    bg.addColorStop(1, '#1c0512');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Massive glowing vertical rift tearing open the sky
    const riftW = (28 + smoothstep(0, 2.2, lt) * 145) * (w / 960);
    const rg = ctx.createLinearGradient(w * 0.5 - riftW, 0, w * 0.5 + riftW, 0);
    rg.addColorStop(0, 'rgba(0,0,0,0)');
    rg.addColorStop(0.35, 'rgba(99, 230, 168, 0.45)');
    rg.addColorStop(0.5, 'rgba(255, 46, 189, 0.85)');
    rg.addColorStop(0.65, 'rgba(99, 230, 168, 0.45)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(w * 0.5 - riftW * 1.4, 0, riftW * 2.8, h);

    // Giant looming silhouette of THE ROOT QUEEN rising from the rift!
    const rise = smoothstep(0.6, 3.8, lt);
    const qx = w * 0.5;
    const qy = h * (0.86 - rise * 0.24);
    const sc = (1.1 + rise * 0.35) * (Math.min(w, h) / 420);

    ctx.save();
    ctx.translate(qx, qy);

    // Writhing thorny crown tentacles
    ctx.strokeStyle = '#63e6a8';
    ctx.lineWidth = Math.max(3, 5 * sc);
    for (let i = -3; i <= 3; i++) {
      const ang = -Math.PI * 0.5 + i * 0.28 + Math.sin(this.time * 3 + i) * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -40 * sc);
      ctx.quadraticCurveTo(
        Math.cos(ang) * 90 * sc,
        Math.sin(ang) * 95 * sc,
        Math.cos(ang) * 165 * sc,
        Math.sin(ang) * 150 * sc
      );
      ctx.stroke();
    }

    // Obsidian royal mantle silhouette
    ctx.fillStyle = '#070a0c';
    ctx.beginPath();
    ctx.moveTo(-85 * sc, 95 * sc);
    ctx.lineTo(-42 * sc, -58 * sc);
    ctx.lineTo(0, -92 * sc);
    ctx.lineTo(42 * sc, -58 * sc);
    ctx.lineTo(85 * sc, 95 * sc);
    ctx.closePath();
    ctx.fill();

    // Five burning crimson & emerald eyes snapping open!
    const eyeOpen = smoothstep(1.2, 2.2, lt);
    if (eyeOpen > 0.05) {
      const eyes = [
        [0, -46, '#ff2442', 11],
        [-24, -30, '#63e6a8', 7],
        [24, -30, '#63e6a8', 7],
        [-14, -12, '#ffcf56', 6],
        [14, -12, '#ffcf56', 6],
      ];
      for (const [ex, ey, col, rad] of eyes) {
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.ellipse(ex * sc, ey * sc, rad * sc, Math.max(1.5, rad * 0.55 * eyeOpen * sc), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ==========================================================================
  // HEROIC FRONT-FACING PIXEL MODELS
  // ==========================================================================
  _drawHeroicFrontRowan(ctx, sc, walkPhase, t) {
    const px = Math.max(2, Math.round(5 * sc));
    const put = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(gw * px), Math.ceil(gh * px));
    };
    const leftLegY = Math.sin(walkPhase) > 0 ? -2 : 0;
    const rightLegY = Math.sin(walkPhase) <= 0 ? -2 : 0;
    const scarfWave = Math.round(Math.sin(t * 8.5) * 2.4);

    put(-7, -8 + leftLegY, 5, 9, '#090a12');
    put(-6, -7 + leftLegY, 3, 6, '#3b2b22');
    put(2, -8 + rightLegY, 5, 9, '#090a12');
    put(3, -7 + rightLegY, 3, 6, '#3b2b22');

    put(-12, -26, 24, 20, '#070910');
    put(-11, -25, 22, 18, '#1d2336');
    put(-9, -24, 18, 16, '#2d3752');
    put(-3, -23, 6, 15, '#121521');
    put(-2, -14, 4, 3, '#ffcf56');

    const armL = Math.round(Math.sin(walkPhase) * 1.5);
    put(-15, -24 + armL, 4, 13, '#1d2336');
    put(-15, -13 + armL, 4, 3, '#e4ddd1');
    put(11, -24 - armL, 4, 13, '#1d2336');
    put(11, -15 - armL, 4, 3, '#ff2442');
    put(11, -12 - armL, 4, 3, '#e4ddd1');

    // Whipping cyan scarf in the storm wind
    put(-10, -28, 20, 5, '#12a3b8');
    put(-9, -27, 18, 3, '#2cf4ff');
    put(8 + scarfWave, -26, 6, 11, '#2cf4ff');
    put(9 + scarfWave, -25, 4, 9, '#8ffbff');

    put(-11, -46, 22, 19, '#070910');
    put(-10, -45, 20, 17, '#1d2336');
    put(-8, -41, 16, 13, '#e4ddd1');
    put(-8, -42, 16, 5, '#131622');
    put(-7, -38, 3, 3, '#131622');
    put(5, -38, 3, 3, '#131622');

    put(-6, -35, 4, 3, '#0b101d');
    put(2, -35, 4, 3, '#0b101d');
    put(-5, -35, 2, 2, '#2cf4ff');
    put(3, -35, 2, 2, '#2cf4ff');
    put(4, -31, 3, 1, '#ff2442');
    put(-2, -30, 4, 1, '#5e524a');
  }

  _drawHeroicFrontMarlowe(ctx, sc, walkPhase) {
    const px = Math.max(2, Math.round(4 * sc));
    const put = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(gw * px), Math.ceil(gh * px));
    };
    const bob = Math.round(Math.sin(walkPhase) * 1);
    put(-5, -34 + bob, 10, 4, '#241a3b');
    put(-8, -30 + bob, 16, 4, '#332452');
    put(-8, -27 + bob, 16, 2, '#ffcf56');
    put(-13, -25 + bob, 26, 3, '#171126');
    put(-7, -22 + bob, 14, 9, '#08070f');
    put(-5, -20 + bob, 3, 2, '#ffcf56');
    put(2, -20 + bob, 3, 2, '#ffcf56');
    put(-2, -16 + bob, 5, 1, '#ffcf56');
    put(-10, -13, 20, 16, '#2b1e45');
    put(-2, -11, 4, 3, '#ffcf56');
    put(-13, -12, 4, 6, '#ffcf56');
    put(-12, -11, 2, 4, '#fff8d4');
  }

  _drawHeroicFrontPip(ctx, sc, walkPhase, t) {
    const px = Math.max(2, Math.round(4 * sc));
    const put = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(gw * px), Math.ceil(gh * px));
    };
    const bob = Math.round(Math.sin(walkPhase) * 1.4);
    const orbWave = Math.round(Math.sin(t * 7) * 1.4);
    // Glowing golden head-lantern bobble!
    put(-3 + orbWave, -35 + bob, 6, 5, '#ffcf56');
    put(-2 + orbWave, -34 + bob, 4, 3, '#fff8d4');
    // Hooded lantern creature head
    put(-8, -29 + bob, 16, 12, '#d4962a');
    put(-7, -28 + bob, 14, 10, '#ffcf56');
    put(-6, -26 + bob, 12, 8, '#121521');
    // Big bright eager eyes
    put(-4, -24 + bob, 3, 3, '#fff8d4');
    put(1, -24 + bob, 3, 3, '#fff8d4');
    // Violet tunic + gold trim
    put(-8, -17, 16, 13, '#342254');
    put(-6, -16, 12, 11, '#9e5bff');
    put(-3, -15, 6, 7, '#ffcf56');
    put(-6, -4, 4, 4, '#3b2b22');
    put(2, -4, 4, 4, '#3b2b22');
  }

  _drawHeroicFrontLivy(ctx, sc, lt, t) {
    const px = Math.max(2, Math.round(5.2 * sc));
    const put = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(gw * px), Math.ceil(gh * px));
    };
    const wind = Math.round(Math.sin(t * 9) * 2.2);
    const bladeRaise = smoothstep(0.8, 2.0, lt);

    // Emerald & dark combat jacket + gold belt
    put(-12, -26, 24, 22, '#070910');
    put(-11, -25, 22, 20, '#203d31');
    put(-9, -24, 18, 18, '#36614d');
    put(-5, -24, 10, 17, '#1d2336');
    put(-3, -13, 6, 3, '#ffcf56');

    // Twin glowing crimson-magenta energy blades drawn outward!
    if (bladeRaise > 0.05) {
      const len = Math.round(14 * bladeRaise);
      put(-15 - len, -18, len + 2, 3, '#ff2442');
      put(-15 - len, -17, len + 2, 1, '#fff5d6');
      put(13, -18, len + 2, 3, '#ff2442');
      put(13, -17, len + 2, 1, '#fff5d6');
    }

    // Crimson neck bandana & fluttering ribbon tails in storm wind
    put(-10, -29, 20, 4, '#b80f2a');
    put(-9, -28, 18, 3, '#ff2442');
    put(9 + wind, -28, 7, 4, '#ff2442');
    put(12 + wind, -26, 5, 3, '#b80f2a');

    // Dark hair w/ bright gold-tipped streak + crimson headband!
    put(-11, -46, 22, 19, '#080910');
    put(-10, -45, 20, 6, '#ff2442'); // Crimson headband!
    put(-9, -44, 18, 3, '#ff4d6a');
    put(-10, -40, 20, 12, '#131622');
    put(6, -42, 4, 11, '#ffcf56');   // Iconic gold-streaked hair lock!
    put(7, -41, 2, 9, '#fff4b5');

    // Sharp pale face + fierce glowing magenta eyes + smirk
    put(-7, -39, 14, 11, '#e8e2d6');
    put(-7, -40, 14, 3, '#131622');
    put(-5, -35, 4, 3, '#090a12');
    put(1, -35, 4, 3, '#090a12');
    put(-4, -35, 2, 2, '#ff2ebd');
    put(2, -35, 2, 2, '#ff2ebd');
    put(-4, -35, 1, 1, '#ffffff');
    put(2, -35, 1, 1, '#ffffff');
    // Confident smirk
    put(-2, -30, 5, 1, '#59093c');
    put(3, -31, 2, 1, '#59093c');
  }

  _renderAtmosphere(ctx, w, h, t) {
    // Slanted neon-lit storm rain
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 245, 230, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const r of this.rain) {
      const rx = r.x * w;
      const ry = r.y * h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - r.len * 0.22, ry + r.len);
    }
    ctx.stroke();

    // Glowing emerald & magenta wind spores
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.spores) {
      const pulse = 0.45 + 0.55 * Math.sin(t * 3.8 + s.phase);
      ctx.globalAlpha = pulse * 0.72;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(Math.round(s.x * w), Math.round(s.y * h), Math.ceil(s.r), Math.ceil(s.r));
    }
    ctx.restore();
  }
}
