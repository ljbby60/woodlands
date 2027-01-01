// ============================================================================
// WOODLANDS — GRAND FINALE ENDING CINEMATIC & CREDITS
//   • Act I   (0.0–28.0s):  All 4 kingdoms get golden daylight & everyone you
//                           met celebrates (Thicket, Firefly City, Frog Kingdom,
//                           Eclipse City)
//   • Act II  (28.0–36.5s): Your friends say goodbye & move to live peacefully
//                           in sunlit Firefly City — leaving Rowan alone
//   • Act III (36.5–46.5s): ANGELIC AURA-FARMING MUSIC DROPS! Rowan walks back
//                           into town to find an UNREALISTICALLY HUGE GOD-CASTLE
//                           (dwarfing even the Frog Castle!) lined with an insane
//                           army of bowing golden guards because everyone thinks
//                           you're literally God!
//   • Act IV  (46.5–60.5s): Rowan sits ALONE on the towering Celestial God-Throne
//                           aura-farming in radiant light -> slow cinematic zoom
//                           right onto Rowan's face: "I can get used to this."
//   • Act V   (60.5–68.5s): Dramatic ZOOM-OUT "WOODLANDS" title reveal
//   • Act VI  (68.5–82.0s): Smooth scrolling End Credits -> Title Screen
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v17';
import { store } from '../engine/state.js';
import {
  renderDetailedOverworldSprite,
  renderPixelTree,
} from '../engine/characters.js?v=20270101v17';
import { filterText } from '../engine/content_filter.js';

const finaleLogoImg = new Image();
finaleLogoImg.src = './assets/logo.png';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function drawWrappedCaption(ctx, text, w, h, barH, color) {
  const clean = filterText(text);
  const fSize = Math.max(15, Math.min(22, Math.round(w * 0.0195)));
  ctx.font = `700 ${fSize}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;

  const maxW = Math.min(w - 56, 1000);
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

function drawSunRays(ctx, sunX, sunY, w, h, t, alpha = 0.24) {
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(t * 0.12);
  for (let i = 0; i < 14; i++) {
    ctx.rotate((Math.PI * 2) / 14);
    const g = ctx.createLinearGradient(0, 0, Math.max(w, h) * 0.95, 0);
    g.addColorStop(0, `rgba(255, 248, 200, ${alpha})`);
    g.addColorStop(1, 'rgba(255, 207, 86, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(Math.max(w, h) * 0.95, -56);
    ctx.lineTo(Math.max(w, h) * 0.95, 56);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export class Ch6GrandFinaleScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.done = false;
    this.duration = 82.0;
    this.petals = [];
    this.cues = {};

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
    this.cues = {};
    this.petals = [];
    for (let i = 0; i < 80; i++) {
      this.petals.push({
        x: Math.random(),
        y: Math.random(),
        vx: 0.015 + Math.random() * 0.035,
        vy: -0.02 - Math.random() * 0.045,
        r: 2.5 + Math.random() * 3.5,
        col: i % 4 === 0 ? '#fff8d4' : i % 4 === 1 ? '#ffcf56' : i % 4 === 2 ? '#63e6a8' : '#2cf4ff',
      });
    }
    if (this.skipBtn) {
      if (store.owner.unlocked) {
        this.skipBtn.textContent = 'SKIP FINALE ▸▸';
        this.skipBtn.classList.remove('hidden');
        this.skipBtn.addEventListener('click', this._onSkipClick);
      } else {
        this.skipBtn.classList.add('hidden');
      }
    }
    if (store.owner.unlocked) {
      window.addEventListener('keydown', this._onKeyDown);
    }
    audio.playTitleTheme();
    audio.playSaveChime();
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

    for (const mark of [7.0, 14.0, 21.0, 28.0]) {
      if (this.t >= mark && !this.cues[mark]) {
        this.cues[mark] = true;
        audio.playSaveChime();
      }
    }

    // 36.5s: ANGELIC AURA-FARMING MUSIC DROPS WHEN ROWAN'S COLOSSAL GOD-CASTLE APPEARS!!
    if (this.t >= 36.5 && !this.cues.godAura) {
      this.cues.godAura = true;
      try {
        if (typeof audio.playGodAuraTheme === 'function') {
          audio.playGodAuraTheme();
        } else {
          audio.playTitleTheme();
        }
        audio.playSaveChime();
      } catch (e) {
        console.error('[GRAND FINALE AUDIO]', e);
      }
    }

    // 53.0s: Crisp iconic chime when Rowan says "I can get used to this."
    if (this.t >= 53.0 && !this.cues.smirk) {
      this.cues.smirk = true;
      audio.playSaveChime();
    }

    // 60.5s: Dramatic zoom-out WOODLANDS boom chime
    if (this.t >= 60.5 && !this.cues.titleOut) {
      this.cues.titleOut = true;
      audio.playSaveChime();
    }

    for (const p of this.petals) {
      p.x = (p.x + p.vx * dt) % 1;
      p.y = (p.y + p.vy * dt + 1) % 1;
    }

    if (this.t >= this.duration) {
      this.done = true;
      this._cleanup();
      if (this.onComplete) this.onComplete();
    }
  }

  // --------------------------------------------------------------------------
  // ACT I — ALL 4 KINGDOMS GETTING GOLDEN DAYLIGHT
  // --------------------------------------------------------------------------
  _renderScene1Thicket(ctx, w, h, localT, t) {
    const light = clamp01(localT / 2.6);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, light < 0.3 ? '#0d0c1d' : '#2f5d9f');
    sky.addColorStop(0.55, light < 0.3 ? '#261b3d' : '#f4a261');
    sky.addColorStop(1, '#ffcf56');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sunX = w * 0.5;
    const sunY = h * (0.56 - light * 0.24);
    drawSunRays(ctx, sunX, sunY, w, h, t, 0.26 * light);
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.min(w, h) * 0.09, 0, Math.PI * 2);
    ctx.fill();

    const gy = h * 0.69;
    ctx.fillStyle = '#1b4d32';
    ctx.fillRect(0, gy - 32, w, h - gy + 40);
    renderPixelTree(ctx, w * 0.12, gy - 30, 1.4, 'rgba(255, 207, 86, 0.55)');
    renderPixelTree(ctx, w * 0.88, gy - 30, 1.4, 'rgba(255, 207, 86, 0.55)');
    renderPixelTree(ctx, w * 0.26, gy - 44, 1.15, 'rgba(99, 230, 168, 0.5)');
    renderPixelTree(ctx, w * 0.74, gy - 44, 1.15, 'rgba(99, 230, 168, 0.5)');

    const hop = (ph) => Math.abs(Math.sin(t * 5.2 + ph)) * 12;
    renderDetailedOverworldSprite(ctx, { x: w * 0.34, y: gy + 2 - hop(0), facing: 'right' }, 'vex', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.44, y: gy + 8 - hop(1.1), facing: 'right' }, 'gideon', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.56, y: gy + 4 - hop(2.2), facing: 'left' }, 'warden', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.67, y: gy + 6 - hop(3.1), facing: 'left' }, 'duchess', t, false);
  }

  _renderScene2FireflyCity(ctx, w, h, localT, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#3a86ff');
    sky.addColorStop(0.55, '#8ecae6');
    sky.addColorStop(1, '#ffcf56');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawSunRays(ctx, w * 0.78, h * 0.24, w, h, t, 0.22);
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.24, Math.min(w, h) * 0.085, 0, Math.PI * 2);
    ctx.fill();

    const gy = h * 0.69;
    ctx.fillStyle = '#256c3b';
    ctx.fillRect(0, gy - 40, w, h - gy + 50);
    ctx.fillStyle = '#2ec4b6';
    ctx.fillRect(0, gy + 36, w, 24);

    for (const hxRatio of [0.16, 0.36, 0.64, 0.84]) {
      const hx = w * hxRatio;
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(hx - 48, gy - 110, 96, 76);
      ctx.fillStyle = '#c1121f';
      ctx.beginPath();
      ctx.moveTo(hx - 58, gy - 108);
      ctx.lineTo(hx, gy - 158);
      ctx.lineTo(hx + 58, gy - 108);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(hx - 28, gy - 88, 20, 20);
      ctx.fillRect(hx + 10, gy - 88, 20, 20);
    }

    const hop = (ph) => Math.abs(Math.sin(t * 5.6 + ph)) * 14;
    renderDetailedOverworldSprite(ctx, { x: w * 0.22, y: gy + 6 - hop(0.3), facing: 'right' }, 'firefly_folk', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.34, y: gy + 10 - hop(1.4), facing: 'right' }, 'firefly_shop', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.50, y: gy + 4 - hop(2.5), facing: 'right' }, 'simmils_dealer', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.64, y: gy + 8 - hop(3.4), facing: 'left' }, 'firefly_elder', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.77, y: gy + 6 - hop(4.2), facing: 'left' }, 'firefly_crazy', t, false);
  }

  _renderScene3FrogKingdom(ctx, w, h, localT, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2a6f97');
    sky.addColorStop(0.55, '#ffd166');
    sky.addColorStop(1, '#fff3b0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawSunRays(ctx, w * 0.5, h * 0.23, w, h, t, 0.26);
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.23, Math.min(w, h) * 0.088, 0, Math.PI * 2);
    ctx.fill();

    const gy = h * 0.70;
    const cx = w * 0.5;
    ctx.fillStyle = '#245c38';
    ctx.fillRect(0, gy - 30, w, h - gy + 40);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(cx - 56, gy - 10, 112, 90);

    ctx.fillStyle = '#1d6f42';
    ctx.fillRect(cx - 210, gy - 170, 420, 150);
    ctx.fillRect(cx - 135, gy - 250, 270, 95);
    ctx.fillRect(cx - 65, gy - 315, 130, 80);
    ctx.fillStyle = '#ffcf56';
    for (const tx of [cx - 195, cx - 125, cx, cx + 125, cx + 195]) {
      const topY = tx === cx ? gy - 360 : Math.abs(tx - cx) < 150 ? gy - 295 : gy - 215;
      ctx.beginPath();
      ctx.moveTo(tx - 24, topY + 45);
      ctx.lineTo(tx, topY);
      ctx.lineTo(tx + 24, topY + 45);
      ctx.closePath();
      ctx.fill();
    }

    const hop = (ph) => Math.abs(Math.sin(t * 5.0 + ph)) * 13;
    renderDetailedOverworldSprite(ctx, { x: w * 0.24, y: gy + 10 - hop(0.5), facing: 'right' }, 'frog_guard', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.37, y: gy + 8 - hop(1.5), facing: 'right' }, 'frog_noble', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.50, y: gy + 4 - hop(2.1), facing: 'right' }, 'frog_king', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.63, y: gy + 8 - hop(3.0), facing: 'left' }, 'frog_merchant', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.76, y: gy + 10 - hop(4.1), facing: 'left' }, 'frog_guard', t, false);
  }

  _renderScene4EclipseCity(ctx, w, h, localT, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4361ee');
    sky.addColorStop(0.5, '#f77f00');
    sky.addColorStop(1, '#ffcf56');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    drawSunRays(ctx, w * 0.24, h * 0.24, w, h, t, 0.24);
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.arc(w * 0.24, h * 0.24, Math.min(w, h) * 0.08, 0, Math.PI * 2);
    ctx.fill();

    const cx = w * 0.5;
    const cy = h * 0.41;
    const cr = Math.min(w, h) * 0.24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255, 248, 212, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.rotate(t * 0.9);
    ctx.strokeStyle = '#fff4b5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -cr * 0.72);
    ctx.stroke();
    ctx.restore();

    const gy = h * 0.70;
    ctx.fillStyle = '#2d1e54';
    ctx.fillRect(w * 0.12, gy - 20, w * 0.76, 70);
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.12, gy - 20, w * 0.76, 70);

    const hop = (ph) => Math.abs(Math.sin(t * 5.8 + ph)) * 14;
    renderDetailedOverworldSprite(ctx, { x: w * 0.28, y: gy + 6 - hop(0.2), facing: 'right' }, 'casino_dealer', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.43, y: gy + 6 - hop(1.3), facing: 'right' }, 'firefly_folk', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.57, y: gy + 6 - hop(2.4), facing: 'left' }, 'casino_dealer', t, false);
    renderDetailedOverworldSprite(ctx, { x: w * 0.72, y: gy + 6 - hop(3.5), facing: 'left' }, 'frog_noble', t, false);
  }

  // --------------------------------------------------------------------------
  // ACT II — FRIENDS SAY GOODBYE & GO LIVE PEACEFULLY IN THE SUNLIT CITY
  // --------------------------------------------------------------------------
  _renderAct2FriendsLeave(ctx, w, h, localT, t) {
    const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'pip';
    const savedSprite = fallen === 'troll' ? 'firefly_folk' : 'bridge_troll';
    const angelSprite = fallen === 'troll' ? 'angel_troll' : 'angel_pip';

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#3668a8');
    sky.addColorStop(0.55, '#f4a261');
    sky.addColorStop(1, '#ffe08a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const gy = h * 0.70;
    ctx.fillStyle = '#245e38';
    ctx.fillRect(0, gy - 34, w, h - gy + 40);
    ctx.fillStyle = '#c89f68';
    ctx.fillRect(0, gy + 2, w, 46);

    // Sunlit Firefly City cottages waiting on the right side
    for (const hx of [w * 0.76, w * 0.90]) {
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(hx - 44, gy - 102, 88, 70);
      ctx.fillStyle = '#c1121f';
      ctx.beginPath();
      ctx.moveTo(hx - 54, gy - 100);
      ctx.lineTo(hx, gy - 146);
      ctx.lineTo(hx + 54, gy - 100);
      ctx.closePath();
      ctx.fill();
    }

    // Rowan stands waving gently on the left
    renderDetailedOverworldSprite(ctx, { x: w * 0.22, y: gy + 10, facing: 'right' }, 'rowan', t, false);

    // Friends walk happily rightward into sunlit Firefly City to start their new peaceful lives!
    const walkP = smoothstep(2.0, 8.2, localT);
    const shift = walkP * (w * 0.48);
    const moving = localT > 2.0 && localT < 8.1;
    renderDetailedOverworldSprite(ctx, { x: w * 0.36 + shift, y: gy + 8, facing: 'right' }, 'marlowe', t, moving);
    renderDetailedOverworldSprite(ctx, { x: w * 0.43 + shift, y: gy + 14, facing: 'right' }, 'livy', t, moving);
    renderDetailedOverworldSprite(ctx, { x: w * 0.51 + shift, y: gy + 10, facing: 'right' }, savedSprite, t, moving);
    renderDetailedOverworldSprite(ctx, { x: w * 0.60 + shift, y: gy + 16, facing: 'right' }, 'big_ribba', t, moving);

    // Angelic friend smiles warmly and rises back to Heaven!
    const rise = smoothstep(1.5, 7.5, localT);
    ctx.save();
    ctx.globalAlpha = 1 - rise * 0.85;
    renderDetailedOverworldSprite(ctx, { x: w * 0.55, y: gy - 36 - rise * 220, facing: 'left' }, angelSprite, t, false);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // ACT III — RETURN TO TOWN: THE INSANELY COLOSSAL GOD-CASTLE + ARMY OF GUARDS!
  // --------------------------------------------------------------------------
  _renderAct3GodCastle(ctx, w, h, localT, t) {
    // Blazing Celestial Gold-Azure Sky!
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#141e54');
    sky.addColorStop(0.38, '#464f9c');
    sky.addColorStop(0.75, '#ffbe55');
    sky.addColorStop(1, '#fff6cc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const gy = h * 0.74;

    // Massive angelic sun-halo blazing behind Rowan's MEGA-CASTLE!
    drawSunRays(ctx, cx, h * 0.25, w, h, t, 0.34);
    const halo = ctx.createRadialGradient(cx, h * 0.26, 20, cx, h * 0.26, Math.min(w, h) * 0.52);
    halo.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
    halo.addColorStop(0.45, 'rgba(255, 207, 86, 0.38)');
    halo.addColorStop(1, 'rgba(255, 207, 86, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, h * 0.26, Math.min(w, h) * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Slow dramatic camera tilt-down / zoom reveal of the UNREALISTICALLY HUGE GOD-CASTLE!
    const reveal = smoothstep(0.0, 5.5, localT);
    const camPanY = (1 - reveal) * 55;

    ctx.save();
    ctx.translate(0, camPanY);

    // Tiny Frog Castle far off on the left horizon just to show how INSANELY BIGGER Rowan's God-Castle is!!
    ctx.fillStyle = 'rgba(29, 111, 66, 0.72)';
    ctx.fillRect(w * 0.05, gy - 55, 68, 45);
    ctx.fillRect(w * 0.068, gy - 78, 34, 24);
    ctx.fillStyle = 'rgba(255, 207, 86, 0.75)';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('(FROG CASTLE)', w * 0.05 + 34, gy - 84);

    // =========================================================================
    // ROWAN'S COLOSSAL 5-TIER CELESTIAL GOD-CASTLE (TOWERING INTO THE CLOUDS!)
    // =========================================================================
    const castleW = Math.min(w * 0.78, 760);
    // Tier 1 Base Fortress (White Marble + Solid Gold Trim)
    ctx.fillStyle = '#f2ead7';
    ctx.fillRect(cx - castleW * 0.5, gy - 165, castleW, 165);
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 5;
    ctx.strokeRect(cx - castleW * 0.5, gy - 165, castleW, 165);

    // Tier 2 Cathedral Wing
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(cx - castleW * 0.38, gy - 265, castleW * 0.76, 115);
    ctx.strokeRect(cx - castleW * 0.38, gy - 265, castleW * 0.76, 115);

    // Tier 3 Floating Sun-Keep
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(cx - castleW * 0.25, gy - 355, castleW * 0.5, 100);
    ctx.strokeRect(cx - castleW * 0.25, gy - 355, castleW * 0.5, 100);

    // Tier 4 & Tier 5 Sky-Piercing Spire Cathedral!
    ctx.fillStyle = '#fff8d4';
    ctx.fillRect(cx - castleW * 0.13, gy - 445, castleW * 0.26, 98);
    ctx.strokeRect(cx - castleW * 0.13, gy - 445, castleW * 0.26, 98);

    // 7 Soaring Golden Needle Spires + Floating Halo Ring around the Top Spire!
    const spireOffsets = [-0.47, -0.35, -0.22, 0, 0.22, 0.35, 0.47];
    spireOffsets.forEach((off, idx) => {
      const sx = cx + castleW * off;
      const baseTop =
        idx === 3 ? gy - 445 : idx === 2 || idx === 4 ? gy - 355 : idx === 1 || idx === 5 ? gy - 265 : gy - 165;
      const spireH = idx === 3 ? 115 : idx === 2 || idx === 4 ? 95 : 75;
      ctx.fillStyle = '#ffcf56';
      ctx.beginPath();
      ctx.moveTo(sx - 24, baseTop);
      ctx.lineTo(sx, baseTop - spireH);
      ctx.lineTo(sx + 24, baseTop);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff8d4';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Giant Glowing Stained-Glass Sun-Window & Flowing Waterfalls of Liquid Light!
    ctx.save();
    ctx.fillStyle = '#2cf4ff';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(cx, gy - 295, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Liquid light waterfalls pouring down both castle flanks
    const wfGrad = ctx.createLinearGradient(0, gy - 260, 0, gy);
    wfGrad.addColorStop(0, 'rgba(255, 248, 200, 0.85)');
    wfGrad.addColorStop(1, 'rgba(44, 244, 255, 0.55)');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(cx - castleW * 0.31, gy - 255, 20, 255);
    ctx.fillRect(cx + castleW * 0.31 - 20, gy - 255, 20, 255);
    ctx.restore();

    // Giant Royal Crimson Banners draped with golden crowns!
    for (const bx of [cx - 110, cx + 80]) {
      ctx.fillStyle = '#c1121f';
      ctx.fillRect(bx, gy - 155, 30, 86);
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, gy - 155, 30, 86);
      ctx.fillStyle = '#ffcf56';
      ctx.beginPath();
      ctx.arc(bx + 15, gy - 115, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grand Arched Golden Entrance Doors
    ctx.fillStyle = '#2a1608';
    ctx.beginPath();
    ctx.arc(cx, gy - 54, 42, Math.PI, 0);
    ctx.lineTo(cx + 42, gy);
    ctx.lineTo(cx - 42, gy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Sunlit Marble Courtyard + Mile-Long Red & Gold Carpet
    ctx.fillStyle = '#235c39';
    ctx.fillRect(0, gy, w, h - gy + 80);
    ctx.fillStyle = '#a4161a';
    ctx.beginPath();
    ctx.moveTo(cx - 46, gy);
    ctx.lineTo(cx + 46, gy);
    ctx.lineTo(cx + 120, h + 40);
    ctx.lineTo(cx - 120, h + 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 4;
    ctx.stroke();

    // =========================================================================
    // INSANE ARMY OF GOLDEN GUARDS LINING BOTH SIDES BOWING TO GOD ROWAN!!
    // =========================================================================
    for (let row = 0; row < 6; row++) {
      const p = row / 5;
      const ry = gy + 14 + p * (h * 0.14);
      const spread = 66 + p * 84;
      for (const side of [-1, 1]) {
        const gx = cx + side * spread;
        const gxOuter = cx + side * (spread + 62);
        // Inner & outer columns of golden guards (24 guards total!)
        renderDetailedOverworldSprite(ctx, { x: gx, y: ry, facing: side < 0 ? 'right' : 'left' }, 'frog_guard', t, false);
        renderDetailedOverworldSprite(ctx, { x: gxOuter, y: ry - 4, facing: side < 0 ? 'right' : 'left' }, 'frog_guard', t, false);
      }
    }

    // Rowan walking calmly up the carpet ALONE toward his colossal God-Castle!
    const walkUp = smoothstep(0.6, 8.8, localT);
    const rowanY = gy + h * 0.14 - walkUp * (h * 0.13);
    renderDetailedOverworldSprite(ctx, { x: cx, y: rowanY, facing: 'up' }, 'rowan', t, walkUp < 0.98);

    // Radiant Golden Halo shimmering above Rowan!
    ctx.save();
    ctx.strokeStyle = '#fff8d4';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, rowanY - 46, 17, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // ACT IV — AURA-FARMING ALONE ON THE CELESTIAL GOD-THRONE + CLOSE-UP FACE!
  // --------------------------------------------------------------------------
  _renderAct4GodThroneAuraFarm(ctx, w, h, localT, t) {
    // 0.0 -> 5.8s: Wide Majestic Celestial Throne Hall (Rowan sitting alone aura-farming!)
    // 5.8 -> 14.0s: Smooth epic cinematic zoom straight into Rowan's cool face: "I can get used to this."
    const zoomP = smoothstep(5.6, 9.6, localT);
    const cx = w * 0.5;
    const throneY = h * 0.54;

    ctx.save();
    // Smooth zoom-in directly onto Rowan's face on the throne!
    const scale = 1 + zoomP * 2.15;
    ctx.translate(cx, h * 0.44);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -(throneY - 38));

    // Grand Celestial Cathedral Throne Room Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#140c2b');
    bg.addColorStop(0.45, '#3b2054');
    bg.addColorStop(1, '#12081c');
    ctx.fillStyle = bg;
    ctx.fillRect(-w, -h, w * 3, h * 3);

    // Colossal Blazing Stained-Glass Sun-Wheel behind the Throne!
    const wheelR = Math.min(w, h) * 0.34;
    drawSunRays(ctx, cx, throneY - 60, w, h, t, 0.32);
    ctx.save();
    ctx.translate(cx, throneY - 60);
    ctx.rotate(t * 0.18);
    const wg = ctx.createRadialGradient(0, 0, 12, 0, 0, wheelR);
    wg.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
    wg.addColorStop(0.5, 'rgba(255, 207, 86, 0.55)');
    wg.addColorStop(1, 'rgba(255, 46, 189, 0.15)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 6;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -wheelR);
      ctx.stroke();
    }
    ctx.restore();

    // Marble Dais Stairs & Towering Golden Pillars
    ctx.fillStyle = '#241838';
    ctx.fillRect(0, throneY + 46, w, h);
    ctx.fillStyle = '#f2e6c9';
    ctx.fillRect(cx - 170, throneY + 34, 340, 22);
    ctx.fillRect(cx - 135, throneY + 14, 270, 22);
    ctx.fillStyle = '#a4161a';
    ctx.fillRect(cx - 64, throneY + 14, 128, 300);

    // Towering Golden Pillars flanking the hall
    for (const px of [w * 0.14, w * 0.28, w * 0.72, w * 0.86]) {
      ctx.fillStyle = '#e8d8b5';
      ctx.fillRect(px - 22, 0, 44, throneY + 130);
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 3;
      ctx.strokeRect(px - 22, 0, 44, throneY + 130);
    }

    // Kneeling Golden Guards on both sides of the hall (fade smoothly as camera zooms in)
    for (let i = 0; i < 4; i++) {
      const gy = throneY + 62 + i * 32;
      renderDetailedOverworldSprite(ctx, { x: cx - 145 - i * 36, y: gy, facing: 'right' }, 'frog_guard', t, false);
      renderDetailedOverworldSprite(ctx, { x: cx + 145 + i * 36, y: gy, facing: 'left' }, 'frog_guard', t, false);
    }

    // =========================================================================
    // THE COLOSSAL RADIANT GOLDEN SUN-THRONE!
    // =========================================================================
    ctx.save();
    // High spiked golden throne back
    ctx.fillStyle = '#d49a1a';
    ctx.strokeStyle = '#fff8d4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 72, throneY + 16);
    ctx.lineTo(cx - 60, throneY - 125);
    ctx.lineTo(cx - 28, throneY - 102);
    ctx.lineTo(cx, throneY - 156);
    ctx.lineTo(cx + 28, throneY - 102);
    ctx.lineTo(cx + 60, throneY - 125);
    ctx.lineTo(cx + 72, throneY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crimson velvet throne cushion & armrests
    ctx.fillStyle = '#9b111e';
    ctx.fillRect(cx - 52, throneY - 92, 104, 104);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(cx - 80, throneY - 26, 26, 46);
    ctx.fillRect(cx + 54, throneY - 26, 26, 46);
    ctx.fillRect(cx - 62, throneY - 4, 124, 24);
    ctx.restore();

    // Swirling Divine Aura Rings pulsing around Rowan on the Throne!
    ctx.save();
    for (let r = 0; r < 3; r++) {
      const pulse = ((t * 0.75 + r * 0.33) % 1);
      ctx.strokeStyle = `rgba(255, 224, 118, ${(1 - pulse) * 0.65})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, throneY - 24, 52 + pulse * 95, 18 + pulse * 30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // =========================================================================
    // ROWAN SITTING LIKE AN ABSOLUTE LEGEND ON THE GOD-THRONE (HIGH-DETAIL!)
    // =========================================================================
    ctx.save();
    ctx.translate(cx, throneY - 26);

    // Flowing Royal-Cyan/Gold God-Scarf fluttering smoothly in divine wind
    const wind = Math.sin(t * 4.5) * 6;
    ctx.fillStyle = '#2cf4ff';
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.quadraticCurveTo(-56, 6 + wind, -68, 22 - wind);
    ctx.lineTo(-56, 32 - wind);
    ctx.quadraticCurveTo(-36, 16 + wind, -14, 10);
    ctx.closePath();
    ctx.fill();

    // Dark regal coat seated comfortably, legs crossed/relaxed, arm resting on golden armrest!
    ctx.fillStyle = '#14192b';
    ctx.fillRect(-26, -8, 52, 42);
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-26, -8, 52, 42);
    // Golden trim clasp & scarf collar
    ctx.fillStyle = '#2cf4ff';
    ctx.fillRect(-24, -12, 48, 12);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(-6, -10, 12, 10);
    // Relaxed arms resting on armrests (aura-farming posture!)
    ctx.fillStyle = '#14192b';
    ctx.fillRect(-52, -4, 28, 13);
    ctx.fillRect(24, -4, 28, 13);
    ctx.fillStyle = '#f2d3b5';
    ctx.fillRect(-56, -3, 10, 10);
    ctx.fillRect(46, -3, 10, 10);
    // Boots resting casually on the throne steps
    ctx.fillStyle = '#0d101c';
    ctx.fillRect(-18, 32, 15, 18);
    ctx.fillRect(5, 32, 15, 18);

    // ROWAN'S HEAD & FACE (Crisp detailed close-up for the zoom-in!)
    // Dark tousled hair / hood silhouette
    ctx.fillStyle = '#181e30';
    ctx.beginPath();
    ctx.arc(0, -28, 22, 0, Math.PI * 2);
    ctx.fill();
    // Face
    ctx.fillStyle = '#f5d7b8';
    ctx.fillRect(-15, -36, 30, 24);
    // Hair bangs framing face
    ctx.fillStyle = '#131726';
    ctx.fillRect(-18, -46, 36, 14);
    ctx.fillRect(-18, -36, 5, 14);
    ctx.fillRect(13, -36, 5, 14);
    ctx.beginPath();
    ctx.moveTo(-14, -34);
    ctx.lineTo(-4, -27);
    ctx.lineTo(4, -34);
    ctx.lineTo(13, -28);
    ctx.lineTo(16, -36);
    ctx.lineTo(-16, -36);
    ctx.closePath();
    ctx.fill();

    // Glowing Golden God-Aura Eyes!
    ctx.fillStyle = '#101420';
    ctx.fillRect(-10, -27, 6, 5);
    ctx.fillRect(4, -27, 6, 5);
    ctx.fillStyle = '#ffcf56';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 8;
    ctx.fillRect(-9, -26, 4, 3);
    ctx.fillRect(5, -26, 4, 3);
    ctx.shadowBlur = 0;

    // Cool, confident half-smirk appearing as Rowan says "I can get used to this."!
    const smirk = smoothstep(5.8, 7.2, localT);
    ctx.strokeStyle = '#3a241b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -17);
    ctx.quadraticCurveTo(1, -17 + smirk * 3, 7, -17 - smirk * 2.5);
    ctx.stroke();

    // Radiant Floating Golden Crown-Halo above Rowan's head!
    const hover = Math.sin(t * 3.2) * 2.5;
    ctx.strokeStyle = '#fff8d4';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -56 + hover, 22, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // ACT V — DRAMATIC ZOOM-OUT "WOODLANDS" TITLE REVEAL!
  // --------------------------------------------------------------------------
  _renderAct5WoodlandsZoomOut(ctx, w, h, localT, t) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    // Smooth dramatic pull-back / zoom-out from 1.95x -> 0.72x!
    const zp = smoothstep(0.0, 6.8, localT);
    const scale = 1.95 - zp * 1.23;
    const alpha = clamp01(localT / 1.0) * (1 - smoothstep(6.8, 8.0, localT));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Subtle golden radial glow behind the zooming-out logo
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 260);
    g.addColorStop(0, 'rgba(255, 207, 86, 0.32)');
    g.addColorStop(1, 'rgba(255, 207, 86, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 260, 0, Math.PI * 2);
    ctx.fill();

    if (finaleLogoImg.complete && finaleLogoImg.naturalWidth > 0) {
      const iw = Math.min(340, w * 0.42);
      const ih = (finaleLogoImg.naturalHeight / finaleLogoImg.naturalWidth) * iw;
      ctx.drawImage(finaleLogoImg, -iw * 0.5, -ih * 0.55 - 24, iw, ih);
    }

    ctx.fillStyle = '#fff8d4';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 26;
    const fSize = Math.max(32, Math.min(64, Math.round(w * 0.055)));
    ctx.font = `900 ${fSize}px "Cinzel", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('W O O D L A N D S', 0, 126);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // ACT VI — SMOOTH SCROLLING END CREDITS!
  // --------------------------------------------------------------------------
  _renderAct6Credits(ctx, w, h, localT, t) {
    ctx.fillStyle = '#030308';
    ctx.fillRect(0, 0, w, h);

    // Soft drifting golden stars in background
    for (const p of this.petals) {
      ctx.fillStyle = p.col;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(p.x * w, p.y * h, 3, 3);
    }
    ctx.globalAlpha = 1;

    const credits = [
      { type: 'title', text: 'W O O D L A N D S' },
      { type: 'sub', text: 'THE COMPLETE SIX-CHAPTER SAGA' },
      { type: 'space' },
      { type: 'head', text: 'CREATED & PRESENTED BY' },
      { type: 'name', text: 'LIAM' },
      { type: 'name', text: 'LJSTUDIOS' },
      { type: 'space' },
      { type: 'head', text: 'STARRING' },
      { type: 'name', text: 'ROWAN — THE SUN-GOD OF THE WOODLANDS' },
      { type: 'name', text: 'MARLOWE — THE ALMIGHTY GUIDER OF THE FOREST' },
      { type: 'name', text: 'LIVY — AWAKENED TWIN-BLADE WARRIOR' },
      { type: 'name', text: 'BIG RIBBA — COLOSSAL TITAN BULLFROG' },
      { type: 'name', text: 'GRUMBLEGUT — THE LEGENDARY BRIDGE TROLL' },
      { type: 'name', text: 'PIP — THE FIRST FRIEND OF FIREFLY CITY' },
      { type: 'space' },
      { type: 'head', text: 'ALSO FEATURING' },
      { type: 'name', text: 'KING RIBBERT IV & THE ROYAL FROG KINGDOM' },
      { type: 'name', text: 'FLICK, BRASS & HAZE (SIMMILS ARE LEGAL HERE!)' },
      { type: 'name', text: 'LUCKY LOU, VESPER & TILDA OF ECLIPSE CITY' },
      { type: 'name', text: 'VEX, GIDEON, HOLLOW WARDEN & BRIAR DUCHESS' },
      { type: 'space' },
      { type: 'head', text: 'THE SIX CHAPTERS' },
      { type: 'name', text: 'CHAPTER I — THE PITCH-BLACK THICKET' },
      { type: 'name', text: 'CHAPTER II — FIREFLY CITY' },
      { type: 'name', text: 'CHAPTER III — LIVY & THE SUNKEN CITADEL' },
      { type: 'name', text: 'CHAPTER IV — THE FALLEN & THE ROYAL FROG KINGDOM' },
      { type: 'name', text: 'CHAPTER V — ECLIPSE CITY & THE CLOCKTOWER' },
      { type: 'name', text: 'CHAPTER VI — THE SHATTERED HEAVENS' },
      { type: 'space' },
      { type: 'title', text: 'THANK YOU FOR PLAYING!' },
      { type: 'sub', text: '— LJSTUDIOS —' },
    ];

    const scrollSpeed = 88;
    const baseY = h + 40 - localT * scrollSpeed;
    let y = baseY;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const item of credits) {
      if (item.type === 'space') {
        y += 38;
        continue;
      }
      if (y > -60 && y < h + 60) {
        if (item.type === 'title') {
          ctx.fillStyle = '#ffcf56';
          ctx.shadowColor = '#ffcf56';
          ctx.shadowBlur = 18;
          ctx.font = '800 32px "Cinzel", serif';
          ctx.fillText(item.text, w * 0.5, y);
          ctx.shadowBlur = 0;
        } else if (item.type === 'sub') {
          ctx.fillStyle = '#fff4b5';
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillText(item.text, w * 0.5, y);
        } else if (item.type === 'head') {
          ctx.fillStyle = '#2cf4ff';
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillText(item.text, w * 0.5, y);
        } else {
          ctx.fillStyle = '#f2f4fa';
          ctx.font = '600 18px "Space Grotesk", sans-serif';
          ctx.fillText(item.text, w * 0.5, y);
        }
      }
      y += item.type === 'title' ? 44 : item.type === 'head' ? 32 : 30;
    }

    const fadeOut = smoothstep(11.8, 13.5, localT);
    if (fadeOut > 0.005) {
      ctx.fillStyle = `rgba(0, 0, 0, ${fadeOut})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  render(ctx, w, h) {
    const t = this.t;
    ctx.save();

    let header = '';
    let caption = '';
    let capColor = '#fff4b5';
    let sceneFade = 0;
    let showBars = true;

    if (t < 7.0) {
      this._renderScene1Thicket(ctx, w, h, t, t);
      header = 'SUNRISE OVER THE WOODLANDS — CHAPTER I: THE THICKET & NEON CANOPY';
      caption = 'For the first time in 100 years, warm golden sunlight pours through the dark trees — Vex, Gideon, and even the Hollow Warden look up in awe!';
      sceneFade = Math.max(1 - clamp01(t / 0.7), clamp01((t - 6.4) / 0.6));
    } else if (t < 14.0) {
      const lt = t - 7.0;
      this._renderScene2FireflyCity(ctx, w, h, lt, t);
      header = 'SUNRISE OVER THE WOODLANDS — CHAPTER II & III: FIREFLY CITY';
      caption = 'FLICK & HAZE: "WAIT A SECOND... IS THAT THE ACTUAL SUN?! ROWAN SAVED THE ENTIRE FOREST — EVERYBODY CHEER!!"';
      sceneFade = Math.max(1 - clamp01(lt / 0.6), clamp01((lt - 6.4) / 0.6));
    } else if (t < 21.0) {
      const lt = t - 14.0;
      this._renderScene3FrogKingdom(ctx, w, h, lt, t);
      header = 'SUNRISE OVER THE WOODLANDS — CHAPTER IV: THE ROYAL FROG KINGDOM';
      caption = 'KING RIBBERT IV: "BEHOLD!! GOLDEN DAYLIGHT SHINING ON EVERY CASTLE!! ROWAN MUST BE A LIVING GOD!!"';
      sceneFade = Math.max(1 - clamp01(lt / 0.6), clamp01((lt - 6.4) / 0.6));
    } else if (t < 28.0) {
      const lt = t - 21.0;
      this._renderScene4EclipseCity(ctx, w, h, lt, t);
      header = 'SUNRISE OVER THE WOODLANDS — CHAPTER V: ECLIPSE CITY';
      caption = 'LUCKY LOU & TILDA: "THE GREAT CLOCK IS SPINNING FORWARD AGAIN!! SUNLIGHT IN ECLIPSE CITY — BEST JACKPOT IN HISTORY!!"';
      sceneFade = Math.max(1 - clamp01(lt / 0.6), clamp01((lt - 6.4) / 0.6));
    } else if (t < 36.5) {
      const lt = t - 28.0;
      this._renderAct2FriendsLeave(ctx, w, h, lt, t);
      header = 'EPILOGUE — NEW BEGINNINGS IN FIREFLY CITY';
      caption = 'Your friends wave goodbye and head off to live peaceful, happy lives in sunlit Firefly City — leaving Rowan to walk back into town alone...';
      sceneFade = Math.max(1 - clamp01(lt / 0.7), clamp01((lt - 7.8) / 0.7));
    } else if (t < 46.5) {
      const lt = t - 36.5;
      this._renderAct3GodCastle(ctx, w, h, lt, t);
      header = 'EPILOGUE — THE COLOSSAL GOD-CASTLE OF ROWAN';
      caption = 'When Rowan returns to town, the people have built him a CRAZY MEGA-CASTLE bigger than the Frog Castle — bigger than ANYTHING — lined with an entire army of bowing guards because they think he’s literally GOD!';
      capColor = '#ffcf56';
      sceneFade = Math.max(1 - clamp01(lt / 0.8), clamp01((lt - 9.2) / 0.8));
    } else if (t < 60.5) {
      const lt = t - 46.5;
      this._renderAct4GodThroneAuraFarm(ctx, w, h, lt, t);
      header = 'THE SUN-THRONE — ALL HAIL THE GOD OF THE WOODLANDS';
      if (lt < 6.5) {
        caption = 'Alone atop the towering golden Sun-Throne — radiant angelic light swirling all around while endless guards kneel before him...';
        capColor = '#fff4b5';
      } else {
        caption = 'ROWAN: "I can get used to this."';
        capColor = '#ffcf56';
      }
      sceneFade = Math.max(1 - clamp01(lt / 0.8), clamp01((lt - 13.0) / 1.0));
    } else if (t < 68.5) {
      showBars = false;
      this._renderAct5WoodlandsZoomOut(ctx, w, h, t - 60.5, t);
    } else {
      showBars = false;
      this._renderAct6Credits(ctx, w, h, t - 68.5, t);
    }

    // Golden floating petals / divine embers across the ending shots
    if (showBars) {
      for (const p of this.petals) {
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x * w, p.y * h, p.r, p.r);
      }
    }

    if (sceneFade > 0.005) {
      ctx.fillStyle = `rgba(0, 0, 0, ${sceneFade})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();

    if (showBars) {
      const topBarH = Math.max(46, h * 0.075);
      const botBarH = Math.max(112, h * 0.17);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.fillRect(0, 0, w, topBarH);
      ctx.fillRect(0, h - botBarH, w, botBarH);

      ctx.fillStyle = '#ffcf56';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(header, w * 0.5, topBarH * 0.5);

      drawWrappedCaption(ctx, caption, w, h, botBarH, capColor);
    }
  }
}
