// ============================================================================
// WOODLANDS — Mandatory Startup Sequence
// Part A: Stark Pitch-Black Mature Content Warning (4s hold + smooth fades)
// Part B: Excessively Long (30.5s) 60fps AAA Blockbuster Studio Intro
//         STRICT TEXT RULE: ONLY "LJSTUDIOS" and "PRESENTED BY LIAM"
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v15';
import { input } from '../engine/input.js';
import { isKidsMode } from '../engine/content_filter.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export class BootScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.phase = 'warning'; // 'warning' -> 'studio' -> 'done'
    this.t = 0;
    this.totalElapsed = 0;

    // Part A timings: 0.85s fade-in + 4.6s full hold + 0.95s fade-out = 6.4s
    this.warningDuration = 6.4;
    // Part B timings: 30.5s excessively dramatic AAA blockbuster studio bumper
    this.studioDuration = 30.5;

    this.skipBtn = document.getElementById('btn-skip-intro');
    if (this.skipBtn) {
      this.skipBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.skip();
      });
      this.skipBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.skip();
      });
    }

    this._initAAAEntities();
  }

  _initAAAEntities() {
    // 3D starfield / dust depth particles
    this.stars = [];
    for (let i = 0; i < 240; i++) {
      this.stars.push({
        x: (Math.random() - 0.5) * 2.4,
        y: (Math.random() - 0.5) * 2.4,
        z: 0.1 + Math.random() * 2.5,
        size: 0.7 + Math.random() * 2.2,
        hue: Math.random() < 0.55 ? 'gold' : Math.random() < 0.8 ? 'cyan' : 'white',
        twinkle: Math.random() * Math.PI * 2,
      });
    }

    // Converging particle ribbons (spiral into LJSTUDIOS burst)
    this.ribbons = [];
    for (let i = 0; i < 140; i++) {
      this.ribbons.push({
        angle: (i / 140) * Math.PI * 2 * 3,
        radius: 0.35 + (i / 140) * 1.15,
        speed: 0.7 + Math.random() * 1.2,
        z: (Math.random() - 0.5) * 1.2,
        color: i % 3 === 0 ? '#ffd87a' : i % 3 === 1 ? '#4cf7ff' : '#ffffff',
        size: 1.4 + Math.random() * 2.6,
      });
    }

    // Burst sparks launched on LJSTUDIOS impact (t = 10.2s)
    this.burstSparks = [];
    for (let i = 0; i < 160; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.08 + Math.random() * 0.85;
      this.burstSparks.push({
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.65,
        size: 1.2 + Math.random() * 3.1,
        drag: 0.8 + Math.random() * 1.4,
        color: Math.random() < 0.62 ? '#ffdf88' : Math.random() < 0.88 ? '#6ef8ff' : '#ffffff',
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 3D metallic prism vertices (rotating octahedron/diamond shards)
    this.prisms = [];
    for (let i = 0; i < 14; i++) {
      this.prisms.push({
        orbitR: 0.28 + (i % 5) * 0.13,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.12),
        orbitPhase: (i / 14) * Math.PI * 2,
        tilt: (Math.random() - 0.5) * 1.1,
        scale: 0.03 + (i % 3) * 0.018,
      });
    }
  }

  start() {
    this.phase = 'warning';
    this.t = 0;
    this.totalElapsed = 0;
    if (this.skipBtn) this.skipBtn.classList.add('hidden');
    audio.playWarningDrone(this.warningDuration);
  }

  skip() {
    if (this.phase === 'done') return;
    this.phase = 'done';
    if (this.skipBtn) this.skipBtn.classList.add('hidden');
    audio.stopMusic(0.12);
    audio.playUiMove();
    this.onComplete();
  }

  update(dt) {
    if (this.phase === 'done') return;
    this.t += dt;
    this.totalElapsed += dt;

    // Show SKIP INTRO button smoothly after a brief 0.7s grace period so the initial TAP TO BEGIN tap doesn't accidentally skip
    if (this.totalElapsed >= 0.7 && this.skipBtn && this.skipBtn.classList.contains('hidden')) {
      this.skipBtn.classList.remove('hidden');
    }

    // Allow keyboard skip (Escape / Space / Enter / Z) after grace period
    if (this.totalElapsed >= 0.7 && (input.consumeConfirm() || input.consumeCancel())) {
      this.skip();
      return;
    }

    if (this.phase === 'warning') {
      if (this.t >= this.warningDuration) {
        this.phase = 'studio';
        this.t = 0;
        audio.playAAAStudioIntro();
      }
    } else if (this.phase === 'studio') {
      if (this.t >= this.studioDuration) {
        this.phase = 'done';
        if (this.skipBtn) this.skipBtn.classList.add('hidden');
        this.onComplete();
      }
    }
  }

  render(ctx, w, h) {
    // Pure pitch black canvas base
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    if (this.phase === 'warning') {
      this._renderWarning(ctx, w, h);
    } else if (this.phase === 'studio') {
      this._renderAAAStudio(ctx, w, h);
    }
  }

  // ==========================================================================
  // PART A — STARK MATURE CONTENT WARNING & DISCLAIMER
  // ==========================================================================
  _renderWarning(ctx, w, h) {
    const fadeIn = smoothstep(0.0, 0.85, this.t);
    const fadeOut = 1 - smoothstep(this.warningDuration - 0.95, this.warningDuration, this.t);
    const alpha = clamp01(fadeIn * fadeOut);

    if (alpha <= 0.001) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle crimson atmospheric pulse behind the stark text
    const pulse = 0.05 + 0.025 * Math.sin(this.t * 2.2);
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.min(w, h) * 0.55);
    rad.addColorStop(0, `rgba(190, 14, 34, ${pulse})`);
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Helper for clean word-wrapping on narrow portrait phones
    const drawWrapped = (text, centerY, maxW, lineHeight) => {
      if (ctx.measureText(text).width <= maxW) {
        ctx.fillText(text, w * 0.5, centerY);
        return centerY + lineHeight;
      }
      const words = text.split(' ');
      const lines = [];
      let cur = '';
      for (const word of words) {
        const test = cur ? `${cur} ${word}` : word;
        if (ctx.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = word;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, w * 0.5, centerY + idx * lineHeight);
      });
      return centerY + lines.length * lineHeight;
    };

    const maxTextW = w * 0.86;
    const headlineSize = Math.max(17, Math.min(34, w * 0.036));
    const subSize = Math.max(12, Math.min(18, w * 0.02));
    const discSize = Math.max(11, Math.min(15, w * 0.017));

    const topY = h * 0.5 - Math.min(82, h * 0.13);

    // Thin crimson warning bar accent
    const barW = Math.min(w * 0.34, 240);
    ctx.fillStyle = 'rgba(230, 25, 56, 0.85)';
    ctx.fillRect(w * 0.5 - barW * 0.5, topY - 22, barW, 2);

    const kids = isKidsMode();
    // Primary warning line
    ctx.font = `700 ${headlineSize}px "Cinzel", Georgia, serif`;
    ctx.fillStyle = '#f5f6fa';
    ctx.shadowColor = kids ? 'rgba(99, 230, 168, 0.4)' : 'rgba(230, 25, 56, 0.35)';
    ctx.shadowBlur = 18;
    let nextY = drawWrapped(
      kids ? 'KIDS VERSION (CLEAN DIALOGUE) ACTIVE.' : 'THE FOLLOWING IS NOT SUITABLE FOR CHILDREN.',
      topY + headlineSize * 0.55,
      maxTextW,
      headlineSize * 1.25
    );

    // Subtext line
    ctx.shadowBlur = 0;
    ctx.font = `500 ${subSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = 'rgba(205, 212, 226, 0.86)';
    nextY = drawWrapped(
      kids
        ? 'Clean family-friendly dialogue enabled. Switch versions anytime on the Title Screen or Settings without losing save progress.'
        : 'Contains blood, mature themes, substance humor, and strong language.',
      nextY + Math.max(12, subSize * 0.7),
      maxTextW,
      subSize * 1.4
    );

    // Entertainment-only & do-not-attempt disclaimer lines
    ctx.font = `600 ${discSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = 'rgba(255, 207, 86, 0.88)';
    nextY = drawWrapped(
      'All content is fictional and strictly for entertainment purposes only.',
      nextY + Math.max(14, discSize * 1.0),
      maxTextW,
      discSize * 1.45
    );

    ctx.fillStyle = 'rgba(255, 84, 108, 0.92)';
    ctx.font = `700 ${discSize}px "Space Grotesk", sans-serif`;
    drawWrapped(
      'DO NOT ATTEMPT ANYTHING DEPICTED IN THIS GAME.',
      nextY + Math.max(6, discSize * 0.5),
      maxTextW,
      discSize * 1.45
    );

    ctx.restore();
  }

  // ==========================================================================
  // PART B — EXCESSIVELY LONG, HIGH-BUDGET AAA STUDIO BUMPER (30.5s)
  // ==========================================================================
  _renderAAAStudio(ctx, w, h) {
    const t = this.t;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const minDim = Math.min(w, h);

    // Master global fade in (0..1.5s) & final fade to black (28.2..30.3s)
    const masterFade = smoothstep(0.0, 1.5, t) * (1 - smoothstep(28.2, 30.3, t));

    // Dramatic camera zoom choreography
    const camZoom =
      1.0 +
      0.06 * smoothstep(0, 10.2, t) +
      0.08 * smoothstep(10.2, 18.2, t) -
      0.05 * smoothstep(18.2, 20.4, t) +
      0.07 * smoothstep(20.4, 29.0, t);

    // Subtle impact shake on 10.2s (LJSTUDIOS hit) and 20.4s (PRESENTED BY LIAM hit)
    let shakeX = 0;
    let shakeY = 0;
    if (t >= 10.2 && t < 11.4) {
      const mag = (1 - (t - 10.2) / 1.2) ** 2 * 14;
      shakeX = Math.sin(t * 78) * mag;
      shakeY = Math.cos(t * 63) * mag * 0.7;
    } else if (t >= 20.4 && t < 21.1) {
      const mag = (1 - (t - 20.4) / 0.7) ** 2 * 5;
      shakeX = Math.sin(t * 62) * mag;
      shakeY = Math.cos(t * 54) * mag;
    }

    ctx.save();
    ctx.globalAlpha = masterFade;
    ctx.translate(cx + shakeX, cy + shakeY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-cx, -cy);

    // 1. DEEP CINEMATIC NEBULA & VOLUMETRIC BACKDROP
    const nebIntensity =
      0.35 * smoothstep(0.5, 5.5, t) +
      0.45 * smoothstep(9.8, 10.6, t) * (1 - 0.35 * smoothstep(17.5, 19.5, t)) +
      0.28 * smoothstep(20.0, 22.0, t);

    const bgGrad = ctx.createRadialGradient(
      cx + Math.sin(t * 0.35) * w * 0.08,
      cy + Math.cos(t * 0.25) * h * 0.06,
      minDim * 0.02,
      cx,
      cy,
      Math.max(w, h) * 0.78
    );
    bgGrad.addColorStop(0, `rgba(28, 42, 76, ${0.42 * nebIntensity})`);
    bgGrad.addColorStop(0.32, `rgba(18, 22, 46, ${0.34 * nebIntensity})`);
    bgGrad.addColorStop(0.68, `rgba(14, 8, 24, ${0.22 * nebIntensity})`);
    bgGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -100, w + 200, h + 200);

    // 2. VOLUMETRIC ROTATING GOD-RAYS (IMAX light shafts)
    this._renderGodRays(ctx, cx, cy, Math.max(w, h), t, nebIntensity);

    // 3. 3D FLY-THROUGH STARFIELD & GOLDEN DUST MOTES
    this._renderStarfield(ctx, w, h, cx, cy, t);

    // 4. CONVERGING METALLIC PRISM RINGS & PARTICLE VORTEX (Act 1 & Act 2 build-up: 0s - 18s)
    if (t < 21.0) {
      const prismVis = smoothstep(1.2, 4.5, t) * (1 - smoothstep(17.6, 20.2, t));
      if (prismVis > 0.005) {
        this._renderPrismsAndRibbons(ctx, cx, cy, minDim, t, prismVis);
      }
    }

    // 5. SHOCKWAVE & IMPACT BURST AT t = 10.2s
    if (t >= 10.15 && t < 16.5) {
      this._renderImpactBurst(ctx, cx, cy, minDim, t - 10.2);
    }

    // 6. SEQUENCE 1 TEXT: "LJSTUDIOS" (10.2s -> 19.2s)
    if (t >= 10.1 && t <= 19.5) {
      this._renderLJStudiosTitle(ctx, w, h, cx, cy, t);
    }

    // 7. CINEMATIC AURORA SWEEP TRANSITION (17.8s -> 21.6s)
    if (t >= 17.6 && t <= 22.4) {
      this._renderTransitionSweep(ctx, w, h, cx, cy, t);
    }

    // 8. SEQUENCE 2 TEXT: "PRESENTED BY LIAM" (20.2s -> 29.6s)
    if (t >= 20.1 && t <= 29.8) {
      this._renderPresentedByLiam(ctx, w, h, cx, cy, t);
    }

    // 9. ANAMORPHIC LENS FLARES (Sweeping across key cinematic beats)
    this._renderAnamorphicFlare(ctx, w, h, cx, cy, t);

    ctx.restore();

    // Subtle widescreen cinema letterbox bars that gracefully frame the AAA studio bumper
    const barH = Math.max(0, h * 0.065 * masterFade);
    if (barH > 1) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);
    }
  }

  _renderGodRays(ctx, cx, cy, maxDim, t, intensity) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rayCount = 12;
    for (let i = 0; i < rayCount; i++) {
      const baseAngle = (i / rayCount) * Math.PI * 2 + t * (i % 2 === 0 ? 0.055 : -0.04);
      const spread = 0.07 + 0.04 * Math.sin(t * 0.6 + i);
      const rayAlpha = (0.028 + 0.022 * Math.sin(t * 1.1 + i * 1.7)) * intensity;
      if (rayAlpha <= 0.002) continue;

      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxDim * 0.72);
      if (i % 3 === 0) {
        grad.addColorStop(0, `rgba(255, 214, 118, ${rayAlpha * 1.4})`);
        grad.addColorStop(0.55, `rgba(255, 175, 72, ${rayAlpha * 0.45})`);
      } else {
        grad.addColorStop(0, `rgba(74, 240, 255, ${rayAlpha * 1.25})`);
        grad.addColorStop(0.55, `rgba(70, 118, 255, ${rayAlpha * 0.35})`);
      }
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxDim * 0.75, baseAngle - spread, baseAngle + spread);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _renderStarfield(ctx, w, h, cx, cy, t) {
    const speedBoost = 0.14 + 0.48 * smoothstep(5.5, 10.1, t) * (1 - smoothstep(10.3, 12.2, t));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.stars) {
      let z = ((s.z - t * speedBoost) % 2.4 + 2.4) % 2.4 + 0.08;
      const px = cx + (s.x / z) * Math.min(w, h) * 0.65;
      const py = cy + (s.y / z) * Math.min(w, h) * 0.65;
      if (px < -40 || px > w + 40 || py < -40 || py > h + 40) continue;

      const depthAlpha = clamp01((2.4 - z) / 2.2) * (0.45 + 0.55 * Math.sin(t * 2.4 + s.twinkle));
      const r = (s.size / z) * 0.75;
      ctx.fillStyle =
        s.hue === 'gold'
          ? `rgba(255, 222, 138, ${depthAlpha * 0.85})`
          : s.hue === 'cyan'
          ? `rgba(110, 245, 255, ${depthAlpha * 0.8})`
          : `rgba(255, 255, 255, ${depthAlpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(px, py, Math.min(4.5, r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderPrismsAndRibbons(ctx, cx, cy, minDim, t, vis) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Pull factor: particles spiral tightly inward as t approaches 10.2s, then expand outward into an orbiting halo
    const converge = smoothstep(5.0, 10.15, t);
    const postExpand = smoothstep(10.2, 12.4, t);
    const radialScale = (1 - converge * 0.86) + postExpand * 0.92;

    // Luminous orbital halo rings
    const ringCount = 3;
    for (let i = 0; i < ringCount; i++) {
      const r = minDim * (0.19 + i * 0.085) * radialScale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * (0.28 + i * 0.14) * (i % 2 === 0 ? 1 : -1));
      ctx.scale(1.32, 0.42 + 0.14 * Math.sin(t * 0.7 + i));
      ctx.strokeStyle =
        i === 0
          ? `rgba(255, 214, 114, ${0.42 * vis})`
          : i === 1
          ? `rgba(74, 242, 255, ${0.36 * vis})`
          : `rgba(255, 255, 255, ${0.2 * vis})`;
      ctx.lineWidth = 2.2 - i * 0.4;
      ctx.shadowColor = i === 0 ? '#ffcf56' : '#2cf4ff';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(8, r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Converging particle ribbons
    for (const p of this.ribbons) {
      const a = p.angle + t * p.speed * (1 + converge * 1.4);
      const r = p.radius * minDim * 0.46 * radialScale;
      const x = cx + Math.cos(a) * r * 1.25;
      const y = cy + Math.sin(a) * r * 0.52 + Math.sin(a * 2 + t) * 18;
      const trailX = cx + Math.cos(a - 0.14) * r * 1.25;
      const trailY = cy + Math.sin(a - 0.14) * r * 0.52 + Math.sin((a - 0.14) * 2 + t) * 18;

      ctx.strokeStyle = p.color;
      ctx.globalAlpha = 0.55 * vis;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(trailX, trailY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Metallic 3D crystal shards orbiting the core before the explosion
    const shardFade = vis * (1 - smoothstep(10.0, 10.6, t));
    if (shardFade > 0.01) {
      for (const pr of this.prisms) {
        const ang = pr.orbitPhase + t * pr.orbitSpeed * (1 + converge * 2.2);
        const rad = pr.orbitR * minDim * (1 - converge * 0.85);
        const sx = cx + Math.cos(ang) * rad * 1.3;
        const sy = cy + Math.sin(ang) * rad * 0.58;
        const sz = pr.scale * minDim;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang + t * 1.5);
        ctx.globalAlpha = 0.65 * shardFade;
        const g = ctx.createLinearGradient(-sz, -sz, sz, sz);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#ffd470');
        g.addColorStop(1, '#2cf4ff');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.4);
        ctx.lineTo(sz * 0.75, 0);
        ctx.lineTo(0, sz * 1.4);
        ctx.lineTo(-sz * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Blazing core buildup right before t = 10.2s
    const coreBuild = smoothstep(6.2, 10.18, t) * (1 - smoothstep(10.22, 11.4, t));
    if (coreBuild > 0.01) {
      const cr = minDim * (0.06 + coreBuild * 0.34);
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      cg.addColorStop(0, `rgba(255, 255, 255, ${coreBuild})`);
      cg.addColorStop(0.28, `rgba(255, 224, 130, ${coreBuild * 0.85})`);
      cg.addColorStop(0.62, `rgba(44, 244, 255, ${coreBuild * 0.45})`);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _renderImpactBurst(ctx, cx, cy, minDim, elapsed) {
    if (elapsed < 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Expanding double shockwave rings
    const ring1 = easeOutExpo(clamp01(elapsed / 1.9));
    const ringAlpha1 = (1 - clamp01(elapsed / 1.75)) * 0.85;
    if (ringAlpha1 > 0.01) {
      ctx.strokeStyle = `rgba(255, 232, 165, ${ringAlpha1})`;
      ctx.lineWidth = Math.max(1.5, 10 * (1 - ring1));
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, ring1 * minDim * 0.95, 0, Math.PI * 2);
      ctx.stroke();
    }

    const ring2 = easeOutExpo(clamp01((elapsed - 0.14) / 2.2));
    const ringAlpha2 = (1 - clamp01((elapsed - 0.14) / 2.1)) * 0.65;
    if (elapsed > 0.14 && ringAlpha2 > 0.01) {
      ctx.strokeStyle = `rgba(60, 244, 255, ${ringAlpha2})`;
      ctx.lineWidth = Math.max(1, 6 * (1 - ring2));
      ctx.shadowColor = '#2cf4ff';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(cx, cy, ring2 * minDim * 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // White flash at moment of detonation
    const flash = Math.max(0, 1 - elapsed / 0.55);
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(255, 248, 232, ${flash * 0.55})`;
      ctx.fillRect(-100, -100, cx * 2 + 200, cy * 2 + 200);
    }

    // Radial glowing burst embers drifting outward
    const emberFade = 1 - smoothstep(2.8, 6.2, elapsed);
    if (emberFade > 0.01) {
      for (const sp of this.burstSparks) {
        const d = (1 - Math.exp(-elapsed * sp.drag)) / sp.drag;
        const px = cx + sp.vx * d * minDim * 1.35;
        const py = cy + sp.vy * d * minDim * 1.35 + Math.sin(elapsed * 2 + sp.phase) * 8;
        ctx.globalAlpha = emberFade * (0.55 + 0.45 * Math.sin(elapsed * 5 + sp.phase));
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(px, py, sp.size * (0.6 + 0.4 * emberFade), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  _renderLJStudiosTitle(ctx, w, h, cx, cy, t) {
    const enter = easeOutExpo(clamp01((t - 10.2) / 1.35));
    const exit = 1 - smoothstep(17.5, 19.3, t);
    const alpha = clamp01(enter * exit);
    if (alpha <= 0.005) return;

    const fontSize = Math.max(30, Math.min(118, w * 0.095));
    const scale = 1.28 - 0.28 * enter + 0.08 * smoothstep(17.4, 19.4, t);
    const tracking = fontSize * (0.28 - 0.1 * enter + 0.06 * smoothstep(10.2, 18.0, t));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${fontSize}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = 'LJSTUDIOS';

    // Measure custom letter-spaced width
    const chars = [...text];
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);

    // Subtle dramatic metallic reflection glow behind letters
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(0, 0, fontSize * 0.1, 0, 0, totalW * 0.65);
    glow.addColorStop(0, `rgba(255, 212, 110, ${0.32 * alpha})`);
    glow.addColorStop(0.5, `rgba(44, 244, 255, ${0.14 * alpha})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-totalW * 0.8, -fontSize * 1.6, totalW * 1.6, fontSize * 3.2);
    ctx.restore();

    // Sculpted chrome-gold metallic gradient with animated specular light sweep
    const sweepPos = ((t - 10.6) * 0.34) % 1.8 - 0.4;
    const sweepX = -totalW * 0.6 + sweepPos * totalW * 1.2;

    const fillGrad = ctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
    fillGrad.addColorStop(0, '#fff9e6');
    fillGrad.addColorStop(0.32, '#ffd97d');
    fillGrad.addColorStop(0.52, '#ffffff');
    fillGrad.addColorStop(0.72, '#d49a3a');
    fillGrad.addColorStop(1, '#7a4d12');

    // Slight chromatic edge halo (ultra-cinematic IMAX feel)
    const chroma = Math.max(0, 1 - (t - 10.2) / 1.4) * 5;
    if (chroma > 0.2) {
      this._drawTrackedText(ctx, chars, widths, totalW, tracking, -chroma, 0, 'rgba(44, 244, 255, 0.55)');
      this._drawTrackedText(ctx, chars, widths, totalW, tracking, chroma, 0, 'rgba(255, 46, 120, 0.45)');
    }

    // Extruded dark shadow depth
    this._drawTrackedText(ctx, chars, widths, totalW, tracking, 0, 4, 'rgba(0, 0, 0, 0.85)');

    // Main gleaming metallic letters
    ctx.shadowColor = 'rgba(255, 207, 86, 0.65)';
    ctx.shadowBlur = 26;
    this._drawTrackedText(ctx, chars, widths, totalW, tracking, 0, 0, fillGrad);

    // Sweeping white-gold specular glint over the letters
    const glintGrad = ctx.createLinearGradient(sweepX - fontSize * 1.2, -fontSize, sweepX + fontSize * 1.2, fontSize);
    glintGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    glintGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.92)');
    glintGrad.addColorStop(0.55, 'rgba(130, 248, 255, 0.78)');
    glintGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.shadowBlur = 0;
    this._drawTrackedText(ctx, chars, widths, totalW, tracking, 0, 0, glintGrad);

    // Sleek luminous horizontal accent lines above & below (pure geometry, zero extra text)
    const lineGrow = easeOutExpo(clamp01((t - 10.7) / 1.5));
    const lineW = totalW * 0.62 * lineGrow;
    const lineGrad = ctx.createLinearGradient(-lineW, 0, lineW, 0);
    lineGrad.addColorStop(0, 'rgba(255, 215, 110, 0)');
    lineGrad.addColorStop(0.5, 'rgba(255, 224, 140, 0.92)');
    lineGrad.addColorStop(1, 'rgba(44, 244, 255, 0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(-lineW, -fontSize * 0.74, lineW * 2, 1.8);
    ctx.fillRect(-lineW, fontSize * 0.72, lineW * 2, 1.8);

    ctx.restore();
  }

  _renderTransitionSweep(ctx, w, h, cx, cy, t) {
    const p = clamp01((t - 17.8) / 3.4);
    const sweepAlpha = Math.sin(p * Math.PI);
    const sweepX = -w * 0.25 + p * w * 1.5;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(sweepX - w * 0.22, 0, sweepX + w * 0.22, h * 0.35);
    g.addColorStop(0, 'rgba(44, 244, 255, 0)');
    g.addColorStop(0.5, `rgba(110, 240, 255, ${0.3 * sweepAlpha})`);
    g.addColorStop(0.7, `rgba(255, 214, 120, ${0.26 * sweepAlpha})`);
    g.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  _renderPresentedByLiam(ctx, w, h, cx, cy, t) {
    const enter = smoothstep(20.3, 22.1, t);
    const exit = 1 - smoothstep(27.6, 29.5, t);
    const alpha = clamp01(enter * exit);
    if (alpha <= 0.005) return;

    const fontSize = Math.max(18, Math.min(54, w * 0.044));
    const tracking = fontSize * (0.44 - 0.12 * enter + 0.05 * smoothstep(22.0, 28.5, t));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${fontSize}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = 'PRESENTED BY LIAM';
    const chars = [...text];
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);

    // Sweeping light rays radiating behind "PRESENTED BY LIAM"
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const ang = -0.35 + i * 0.14 + Math.sin(t * 0.55 + i) * 0.06;
      ctx.save();
      ctx.rotate(ang);
      const rg = ctx.createLinearGradient(-totalW * 0.85, 0, totalW * 0.85, 0);
      rg.addColorStop(0, 'rgba(255, 224, 140, 0)');
      rg.addColorStop(0.5, `rgba(255, 226, 150, ${0.12 * alpha})`);
      rg.addColorStop(1, 'rgba(72, 242, 255, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-totalW * 0.9, -fontSize * 0.45, totalW * 1.8, fontSize * 0.9);
      ctx.restore();
    }
    ctx.restore();

    // Luxury platinum-gold text fill
    const grad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.48, '#f5e4bc');
    grad.addColorStop(1, '#c9a66b');

    ctx.shadowColor = 'rgba(255, 220, 140, 0.55)';
    ctx.shadowBlur = 22;
    this._drawTrackedText(ctx, chars, widths, totalW, tracking, 0, 0, grad);

    // Sweeping specular optical beam gliding across the words
    const beamT = clamp01((t - 21.0) / 5.5);
    const beamX = -totalW * 0.65 + beamT * totalW * 1.3;
    const beamGrad = ctx.createLinearGradient(beamX - fontSize * 2, 0, beamX + fontSize * 2, 0);
    beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    beamGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
    beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.shadowBlur = 0;
    this._drawTrackedText(ctx, chars, widths, totalW, tracking, 0, 0, beamGrad);

    ctx.restore();
  }

  _drawTrackedText(ctx, chars, widths, totalW, tracking, ox, oy, fillStyle) {
    ctx.fillStyle = fillStyle;
    let cursor = -totalW * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const cw = widths[i];
      ctx.fillText(chars[i], cursor + cw * 0.5 + ox, oy);
      cursor += cw + tracking;
    }
  }

  _renderAnamorphicFlare(ctx, w, h, cx, cy, t) {
    // Sweeps prominently across the big beats (9.6-12.6s and 20.2-25.5s)
    const flare1 = smoothstep(9.5, 10.25, t) * (1 - smoothstep(10.8, 13.8, t));
    const flare2 = smoothstep(20.1, 21.1, t) * (1 - smoothstep(24.5, 27.6, t));
    const strength = Math.max(flare1, flare2 * 0.8);
    if (strength <= 0.01) return;

    const fx =
      flare1 >= flare2
        ? cx + Math.sin((t - 10.2) * 1.1) * w * 0.18
        : cx + ((t - 20.4) / 6.5 - 0.5) * w * 0.65;
    const fy = cy;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Long horizontal anamorphic cyan/gold streak
    const streak = ctx.createLinearGradient(fx - w * 0.55, fy, fx + w * 0.55, fy);
    streak.addColorStop(0, 'rgba(44, 244, 255, 0)');
    streak.addColorStop(0.35, `rgba(44, 244, 255, ${0.22 * strength})`);
    streak.addColorStop(0.5, `rgba(255, 245, 210, ${0.75 * strength})`);
    streak.addColorStop(0.65, `rgba(255, 200, 110, ${0.24 * strength})`);
    streak.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = streak;
    ctx.fillRect(fx - w * 0.55, fy - 2.5, w * 1.1, 5);

    // Core star burst
    const core = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.min(w, h) * 0.24);
    core.addColorStop(0, `rgba(255, 255, 255, ${0.7 * strength})`);
    core.addColorStop(0.25, `rgba(255, 224, 140, ${0.32 * strength})`);
    core.addColorStop(0.6, `rgba(44, 244, 255, ${0.12 * strength})`);
    core.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(fx, fy, Math.min(w, h) * 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Optical bokeh ghosts along the flare axis
    const ghosts = [-0.45, -0.22, 0.28, 0.52];
    ghosts.forEach((gPos, idx) => {
      const gx = cx + (fx - cx) * -gPos * 2.2;
      const gr = 14 + idx * 10;
      ctx.strokeStyle =
        idx % 2 === 0
          ? `rgba(70, 242, 255, ${0.18 * strength})`
          : `rgba(255, 210, 120, ${0.16 * strength})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(gx, fy, gr, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.restore();
  }
}
