// ============================================================================
// WOODLANDS — CHAPTER II CINEMATIC OPENING CUTSCENE ("FIREFLY CITY")
//   • Shot 1 (0–9.2s): Low-angle, upward-tilted FRONT close-up of Rowan
//     walking slowly straight toward the camera with Marlowe behind,
//     framed against towering black trees & golden valley embers + Chapter II Card.
//   • Shot 2 (9.2–20.8s): Sweeping cinematic tour across EVERY part of Firefly City:
//     (A) Rickety Toll Bridge & Grumblegut the Bridge Troll
//     (B) Glimmer's Potions & Swords Shopfront (potions & swords glowing!)
//     (C) Old-Timey Cottages, Homeless Burn Barrels & Crazy Tin-Hat Barnaby
//     (D) Firefly Plaza (glowing Firefly-folk) & Flashing Police Precinct
//   • Shot 3 (20.8–25.6s): Zoom in on LANTERN-GUIDE FLICK waving you over!
// ============================================================================

import { audio } from '../engine/audio.js';
import {
  renderDetailedOverworldSprite,
  renderOldTimeyHouse,
  renderStreetLamp,
  renderBurnBarrel,
  renderPixelTree,
  renderPixelMushrooms,
} from '../engine/characters.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export class Chapter2IntroScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 25.8;
    this.stepSoundAccum = 0;
    this.fireflies = [];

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

    // Seed golden valley fireflies
    this.fireflies = [];
    for (let i = 0; i < 64; i++) {
      this.fireflies.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.8,
        speed: 0.015 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        color: i % 5 === 0 ? '#2cf4ff' : i % 7 === 0 ? '#ff9b42' : '#ffcf56',
      });
    }

    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP CUTSCENE ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);

    audio.playExplorationTheme('firefly');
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

    // Rhythmic cinematic slow footsteps during Shot 1 (Rowan walking toward camera)
    if (this.time > 0.6 && this.time < 9.0) {
      this.stepSoundAccum += dt;
      if (this.stepSoundAccum >= 0.72) {
        this.stepSoundAccum = 0;
        audio.playFootstep();
      }
    }

    for (const f of this.fireflies) {
      f.y -= f.speed * dt;
      f.x += Math.sin(this.time * 1.6 + f.phase) * 0.008 * dt;
      if (f.y < -0.05) {
        f.y = 1.05;
        f.x = Math.random();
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

    // Choose active cinematic shot
    let subtitleSpeaker = '';
    let subtitleText = '';
    let shotFade = 1;

    if (t < 9.2) {
      // SHOT 1: LOW-ANGLE FRONT ZOOMED-IN WALK-IN (CAMERA AIMED UP AT ROWAN!)
      this._renderShot1FrontWalkIn(ctx, w, h, t);
      shotFade = smoothstep(0, 0.9, t) * (1 - smoothstep(8.5, 9.2, t));
      if (t > 6.2 && t < 8.8) {
        subtitleText = 'Beyond the Hollow Archway, golden lantern-light bleeds through the black treeline...';
      }
    } else if (t < 12.2) {
      // SHOT 2A: THE RICKETY TOLL BRIDGE & GRUMBLEGUT THE BRIDGE TROLL
      const lt = t - 9.2;
      this._renderShot2ABridge(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.45, lt) * (1 - smoothstep(2.55, 3.0, lt));
      subtitleSpeaker = 'THE RICKETY TOLL BRIDGE';
      subtitleText = 'A creaking timber bridge crosses the glowing chasm—guarded by Grumblegut the Bridge Troll.';
    } else if (t < 15.2) {
      // SHOT 2B: GLIMMER'S POTIONS & SWORDS SHOP ROW
      const lt = t - 12.2;
      this._renderShot2BShopRow(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.45, lt) * (1 - smoothstep(2.55, 3.0, lt));
      subtitleSpeaker = 'MARKET ROW — POTIONS & SWORDS';
      subtitleText = 'Old-timey storefronts glow through the fog, stocked with bubbling potions and forged swords.';
    } else if (t < 18.2) {
      // SHOT 2C: OLD-TIMEY COTTAGES, CRAZY LOCALS & HOMELESS ALLEY
      const lt = t - 15.2;
      this._renderShot2CCottagesAlley(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.45, lt) * (1 - smoothstep(2.55, 3.0, lt));
      subtitleSpeaker = 'OLD-TIMEY HOUSES & BACK ALLEYS';
      subtitleText = 'Every crooked cottage door stands unlocked—home to elders, street prophets, and alley drifters.';
    } else if (t < 20.8) {
      // SHOT 2D: FIREFLY PLAZA & FLASHING POLICE PRECINCT
      const lt = t - 18.2;
      this._renderShot2DPlazaPolice(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.45, lt) * (1 - smoothstep(2.2, 2.6, lt));
      subtitleSpeaker = 'FIREFLY PLAZA & THE LANTERN WATCH';
      subtitleText = 'Glowing Firefly-folk fill the cobblestone square... under the watchful eye of Firefly Police.';
    } else {
      // SHOT 3: SWOOP DOWN & ZOOM IN ON YOUR CITY GUIDE (FLICK!)
      const lt = t - 20.8;
      this._renderShot3MeetGuide(ctx, w, h, lt);
      shotFade = smoothstep(0, 0.5, lt) * (1 - smoothstep(4.3, 5.0, lt));
      subtitleSpeaker = 'FLICK — FIREFLY CITY GUIDE';
      subtitleText = '“HEY! NEWCOMERS! Over here! I’m Flick—your official Firefly City Guide! Come on, follow me!”';
    }

    // Floating golden fireflies across every shot
    this._renderFireflies(ctx, w, h);

    // Widescreen Cinema Letterbox Bars (2.35:1 blockbuster feel!)
    const barH = Math.max(44, Math.min(82, Math.round(h * 0.125)));
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, barH); ctx.lineTo(w, barH);
    ctx.moveTo(0, h - barH); ctx.lineTo(w, h - barH);
    ctx.stroke();

    // Cinematic subtitle text inside bottom letterbox bar
    if (subtitleText) {
      ctx.save();
      ctx.globalAlpha = clamp01(shotFade);
      ctx.textAlign = 'center';
      if (subtitleSpeaker) {
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffcf56';
        ctx.letterSpacing = '0.16em';
        ctx.fillText(subtitleSpeaker, w * 0.5, h - barH + 22);
      }
      ctx.font = `500 ${w < 640 ? 13 : 16}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = '#f3f5fa';
      ctx.fillText(subtitleText, w * 0.5, h - barH + (subtitleSpeaker ? 44 : 34));
      ctx.restore();
    }

    // Cross-fade black veil between shots
    if (shotFade < 0.999) {
      ctx.fillStyle = `rgba(0, 0, 0, ${clamp01(1 - shotFade)})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  // ==========================================================================
  // SHOT 1: LOW-ANGLE UPWARD-TILTED FRONT CLOSE-UP OF ROWAN WALKING IN!
  // ==========================================================================
  _renderShot1FrontWalkIn(ctx, w, h, t) {
    // Deep valley twilight sky + rising golden Firefly City horizon glow
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#010207');
    sky.addColorStop(0.52, '#081020');
    sky.addColorStop(0.84, '#241a10');
    sky.addColorStop(1, '#09070a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Distant warm golden glow of Firefly City in the low horizon behind Rowan
    const horizonY = h * 0.72;
    const glow = ctx.createRadialGradient(w * 0.5, horizonY, 18, w * 0.5, horizonY, Math.max(w, h) * 0.55);
    glow.addColorStop(0, 'rgba(255, 207, 86, 0.45)');
    glow.addColorStop(0.45, 'rgba(44, 244, 255, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Low-angle converging black forest trunks leaning INWARD toward the sky (worm's-eye camera aimed UP!)
    ctx.save();
    const vanishX = w * 0.5;
    const vanishY = -h * 0.12;
    const treePositions = [-0.46, -0.34, -0.22, 0.22, 0.34, 0.46];
    treePositions.forEach((frac, idx) => {
      const baseX = w * (0.5 + frac * (1 + t * 0.025));
      const trunkW = (32 + (idx % 2) * 18) * (w / 1000 + 0.5);
      ctx.fillStyle = idx % 2 === 0 ? '#05060c' : '#0b0e18';
      ctx.beginPath();
      ctx.moveTo(baseX - trunkW, h);
      ctx.lineTo(baseX + trunkW, h);
      ctx.lineTo(vanishX + frac * w * 0.32 + trunkW * 0.28, vanishY);
      ctx.lineTo(vanishX + frac * w * 0.32 - trunkW * 0.28, vanishY);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Distant silhouette of Marlowe trailing behind holding the glowing brass lantern
    const walkPhase = t * 4.4;
    const marScale = (0.72 + t * 0.032) * Math.min(w, h) / 480;
    const marX = w * 0.5 + Math.min(130, w * 0.15);
    const marY = h * 0.72 + Math.abs(Math.sin(walkPhase - 0.8)) * -6;
    ctx.save();
    ctx.translate(marX, marY);
    // Warm swinging lantern halo behind Marlowe
    const lg = ctx.createRadialGradient(-28 * marScale, -48 * marScale, 4, -28 * marScale, -48 * marScale, 95 * marScale);
    lg.addColorStop(0, 'rgba(255, 224, 115, 0.75)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(-28 * marScale, -48 * marScale, 95 * marScale, 0, Math.PI * 2);
    ctx.fill();
    // Stylized pixel Marlowe front silhouette walking behind
    this._drawHeroicFrontMarlowe(ctx, marScale, walkPhase - 0.8);
    ctx.restore();

    // HERO SHOT: ZOOMED-IN LOW-ANGLE FRONT CLOSE-UP OF ROWAN WALKING RIGHT TOWARD THE CAMERA!
    const approach = smoothstep(0, 9.0, t);
    const baseUnit = Math.min(w, h) / 420;
    const rowanScale = (1.18 + approach * 0.62) * baseUnit; // Slowly zooms ALL the way in!
    const stepBob = Math.abs(Math.sin(walkPhase)) * -14 * baseUnit;
    const stepSway = Math.sin(walkPhase) * 7 * baseUnit;
    const rowanX = w * 0.5 - Math.min(35, w * 0.03) + stepSway;
    const rowanY = h * 0.94 + stepBob; // Anchored low so camera looks UP at him!

    ctx.save();
    ctx.translate(Math.round(rowanX), Math.round(rowanY));
    this._drawHeroicFrontRowan(ctx, rowanScale, walkPhase, t);
    ctx.restore();

    // Dramatic Chapter II Title Overlay (fades in during Rowan's slow heroic walk!)
    const titleAlpha = smoothstep(1.3, 2.4, t) * (1 - smoothstep(5.6, 6.8, t));
    if (titleAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = titleAlpha;
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.max(13, Math.round(w * 0.014))}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#2cf4ff';
      ctx.shadowColor = '#2cf4ff';
      ctx.shadowBlur = 16;
      ctx.fillText('CHAPTER II', w * 0.5, h * 0.24);

      ctx.font = `900 ${Math.max(32, Math.round(Math.min(w * 0.072, 74)))}px "Cinzel", serif`;
      ctx.fillStyle = '#ffcf56';
      ctx.shadowColor = 'rgba(255, 196, 64, 0.85)';
      ctx.shadowBlur = 28;
      ctx.fillText('FIREFLY CITY', w * 0.5, h * 0.24 + Math.max(44, Math.min(72, w * 0.068)));
      ctx.restore();
    }
  }

  /**
   * Draws a crisp, expressive Undertale/Deltarune-inspired FRONT-FACING close-up of Rowan
   * viewed from a low upward camera angle as he walks straight toward the viewer!
   */
  _drawHeroicFrontRowan(ctx, sc, walkPhase, t) {
    const px = Math.max(2, Math.round(5 * sc));
    const put = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(gw * px), Math.ceil(gh * px));
    };

    const leftLegY = Math.sin(walkPhase) > 0 ? -2 : 0;
    const rightLegY = Math.sin(walkPhase) <= 0 ? -2 : 0;
    const scarfWave = Math.round(Math.sin(t * 6.5) * 1.6);

    // Subtle rim backlight from Firefly City behind Rowan
    const rim = ctx.createRadialGradient(0, -26 * px, 4 * px, 0, -26 * px, 26 * px);
    rim.addColorStop(0, 'rgba(255, 207, 86, 0.34)');
    rim.addColorStop(0.55, 'rgba(44, 244, 255, 0.16)');
    rim.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(0, -26 * px, 26 * px, 0, Math.PI * 2);
    ctx.fill();

    // Boots & legs stepping forward toward the low camera
    put(-7, -8 + leftLegY, 5, 9, '#090a12');
    put(-6, -7 + leftLegY, 3, 6, '#3b2b22');
    put(2, -8 + rightLegY, 5, 9, '#090a12');
    put(3, -7 + rightLegY, 3, 6, '#3b2b22');

    // Long hooded traveler coat torso (broad hero perspective from below!)
    put(-12, -26, 24, 20, '#070910');
    put(-11, -25, 22, 18, '#1d2336');
    put(-9, -24, 18, 16, '#2d3752');
    // Coat lapels & brass belt buckle
    put(-3, -23, 6, 15, '#121521');
    put(-2, -14, 4, 3, '#ffcf56');
    // Swinging sleeves + crimson bloodstained right sleeve cuff!
    const armL = Math.round(Math.sin(walkPhase) * 1.5);
    const armR = -armL;
    put(-15, -24 + armL, 4, 13, '#1d2336');
    put(-15, -13 + armL, 4, 3, '#e4ddd1');
    put(11, -24 + armR, 4, 13, '#1d2336');
    put(11, -15 + armR, 4, 3, '#ff2442'); // Vivid crimson blood on sleeve cuff
    put(11, -12 + armR, 4, 3, '#e4ddd1');

    // Flowing luminous neon cyan scarf fluttering across chest & trailing sideways!
    put(-10, -28, 20, 5, '#12a3b8');
    put(-9, -27, 18, 3, '#2cf4ff');
    put(7 + scarfWave, -25, 5, 11, '#2cf4ff');
    put(8 + scarfWave, -24, 3, 9, '#8ffbff');

    // Deep dark hood framing face (tilted slightly down toward low camera)
    put(-11, -46, 22, 19, '#070910');
    put(-10, -45, 20, 17, '#1d2336');
    put(-9, -44, 18, 4, '#2d3752');

    // Face & messy Undertale-style dark bangs
    put(-8, -41, 16, 13, '#e4ddd1');
    put(-8, -42, 16, 5, '#131622');
    put(-7, -38, 3, 3, '#131622');
    put(-1, -38, 3, 2, '#131622');
    put(5, -38, 3, 3, '#131622');

    // Expressive glowing cyan eyes looking straight ahead into Firefly City!
    const blink = Math.sin(t * 1.1) > -0.94;
    if (blink) {
      put(-6, -35, 4, 3, '#0b101d');
      put(2, -35, 4, 3, '#0b101d');
      put(-5, -35, 2, 2, '#2cf4ff');
      put(3, -35, 2, 2, '#2cf4ff');
      put(-5, -35, 1, 1, '#ffffff');
      put(3, -35, 1, 1, '#ffffff');
    } else {
      put(-6, -34, 4, 1, '#0b101d');
      put(2, -34, 4, 1, '#0b101d');
    }

    // Cheek crimson smear & resolute expression
    put(4, -31, 3, 1, '#ff2442');
    put(5, -30, 2, 1, '#b80f2a');
    put(-2, -30, 4, 1, '#5e524a');
  }

  _drawHeroicFrontMarlowe(ctx, sc, walkPhase) {
    const px = Math.max(2, Math.round(4 * sc));
    const put = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(gw * px), Math.ceil(gh * px));
    };
    const bob = Math.round(Math.sin(walkPhase) * 1);
    // Wide-brimmed ranger/witch hat + gold buckle
    put(-5, -34 + bob, 10, 4, '#241a3b');
    put(-8, -30 + bob, 16, 4, '#332452');
    put(-8, -27 + bob, 16, 2, '#ffcf56');
    put(-13, -25 + bob, 26, 3, '#171126');
    // Shadow face & bright glowing amber eyes + smirk
    put(-7, -22 + bob, 14, 9, '#08070f');
    put(-5, -20 + bob, 3, 2, '#ffcf56');
    put(2, -20 + bob, 3, 2, '#ffcf56');
    put(-2, -16 + bob, 5, 1, '#ffcf56');
    // Violet cloak + swaying brass lantern
    put(-10, -13, 20, 16, '#2b1e45');
    put(-2, -11, 4, 3, '#ffcf56');
    put(-13, -12, 4, 6, '#ffcf56');
    put(-12, -11, 2, 4, '#fff8d4');
  }

  // ==========================================================================
  // SHOT 2A: THE RICKETY TOLL BRIDGE & BRIDGE TROLL
  // ==========================================================================
  _renderShot2ABridge(ctx, w, h, lt) {
    const panX = -lt * 44;
    ctx.save();
    ctx.fillStyle = '#040812';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5 + panX;
    const cy = h * 0.54;

    // Glowing neon chasm river beneath the bridge
    const rv = ctx.createLinearGradient(cx - 190, 0, cx + 190, 0);
    rv.addColorStop(0, '#021826');
    rv.addColorStop(0.5, '#0c7c99');
    rv.addColorStop(1, '#021826');
    ctx.fillStyle = rv;
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 32;
    ctx.fillRect(cx - 170, 0, 340, h);
    ctx.shadowBlur = 0;

    // Rickety timber bridge planks across the chasm
    ctx.fillStyle = '#241812';
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 3;
    ctx.fillRect(cx - 260, cy - 66, 520, 132);
    ctx.strokeRect(cx - 260, cy - 66, 520, 132);
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.22)';
    for (let x = cx - 245; x < cx + 250; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, cy - 64); ctx.lineTo(x, cy + 64);
      ctx.stroke();
    }

    renderPixelTree(ctx, cx - 320, cy - 110, 1.3, 'rgba(44,244,255,0.4)');
    renderPixelTree(ctx, cx + 340, cy - 105, 1.35, 'rgba(255,207,86,0.4)');
    renderStreetLamp(ctx, cx - 210, cy - 62, this.time);
    renderStreetLamp(ctx, cx + 210, cy - 62, this.time);
    renderPixelMushrooms(ctx, cx - 290, cy + 95, 1.3, '#ffcf56', this.time);
    renderPixelMushrooms(ctx, cx + 300, cy + 95, 1.3, '#2cf4ff', this.time);

    // GRUMBLEGUT THE BRIDGE TROLL thumping his club dead center!
    renderDetailedOverworldSprite(ctx, { x: cx + 10, y: cy + 12, facing: 'left' }, 'bridge_troll', this.time, false);
    ctx.restore();
  }

  // ==========================================================================
  // SHOT 2B: GLIMMER'S POTIONS & SWORDS SHOP ROW!
  // ==========================================================================
  _renderShot2BShopRow(ctx, w, h, lt) {
    const panX = 50 - lt * 42;
    ctx.save();
    ctx.fillStyle = '#09080c';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5 + panX;
    const cy = h * 0.62;

    // Cobblestone market boulevard
    ctx.fillStyle = '#1b1920';
    ctx.fillRect(0, cy - 30, w, h);
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.12)';
    ctx.lineWidth = 1.5;
    for (let x = -40; x < w + 60; x += 42) {
      for (let y = cy - 20; y < h; y += 26) {
        ctx.strokeRect(x + ((Math.floor(y / 26) % 2) * 18), y, 34, 18);
      }
    }

    // Old-timey shopfront: GLIMMER'S POTIONS & SWORDS + neighboring clock parlor
    renderOldTimeyHouse(ctx, {
      x: cx,
      y: cy + 12,
      w: 310,
      h: 205,
      roofColor: '#1f2d45',
      wallColor: '#33261e',
      trimColor: '#69462d',
      accentColor: '#2cf4ff',
      sign: '◈ GLIMMER’S POTIONS & SWORDS',
    }, this.time);

    renderOldTimeyHouse(ctx, {
      x: cx + 360,
      y: cy + 12,
      w: 250,
      h: 170,
      roofColor: '#2c1c3b',
      wallColor: '#302520',
      trimColor: '#5c3c28',
      accentColor: '#ffcf56',
      sign: 'HOLLIS CLOCKS',
    }, this.time);

    renderStreetLamp(ctx, cx - 200, cy + 28, this.time);
    renderStreetLamp(ctx, cx + 195, cy + 28, this.time);

    // Glimmer waving outside + floating preview icons of glowing POTIONS & SWORDS!
    renderDetailedOverworldSprite(ctx, { x: cx - 75, y: cy + 48, facing: 'right' }, 'firefly_shop', this.time, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 95, y: cy + 56, facing: 'left' }, 'firefly_folk', this.time, false);

    // Glowing holographic pixel Potion & Sword signboards floating above shop eaves
    const bob = Math.sin(this.time * 4) * 5;
    // Pixel Potion Flask (left of shop)
    ctx.save();
    ctx.translate(cx - 115, cy - 190 + bob);
    ctx.fillStyle = '#ff2442';
    ctx.shadowColor = '#ff2442';
    ctx.shadowBlur = 18;
    ctx.fillRect(-10, -4, 20, 18);
    ctx.fillStyle = '#2cf4ff';
    ctx.fillRect(-4, -12, 8, 8);
    ctx.fillStyle = '#f5f4ee';
    ctx.fillRect(-6, -15, 12, 4);
    ctx.restore();

    // Pixel Sword (right of shop)
    ctx.save();
    ctx.translate(cx + 115, cy - 190 - bob);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#2cf4ff';
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 18;
    ctx.fillRect(-3, -24, 6, 30);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(-10, 4, 20, 5);
    ctx.fillStyle = '#5c3c28';
    ctx.fillRect(-3, 9, 6, 10);
    ctx.restore();

    ctx.restore();
  }

  // ==========================================================================
  // SHOT 2C: OLD-TIMEY COTTAGES, HOMELESS BURN BARREL & CRAZY BARNABY!
  // ==========================================================================
  _renderShot2CCottagesAlley(ctx, w, h, lt) {
    const panX = -40 + lt * 40;
    ctx.save();
    ctx.fillStyle = '#08060a';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5 + panX;
    const cy = h * 0.62;

    ctx.fillStyle = '#18151a';
    ctx.fillRect(0, cy - 30, w, h);

    renderOldTimeyHouse(ctx, {
      x: cx - 185,
      y: cy + 8,
      w: 255,
      h: 175,
      roofColor: '#3d1b2c',
      wallColor: '#362822',
      trimColor: '#66432e',
      accentColor: '#ffcf56',
      sign: 'WICK COTTAGE',
    }, this.time);

    renderOldTimeyHouse(ctx, {
      x: cx + 195,
      y: cy + 8,
      w: 265,
      h: 180,
      roofColor: '#211c26',
      wallColor: '#2a221f',
      trimColor: '#4f3526',
      accentColor: '#ff7b47',
      sign: 'CROOKED INN',
    }, this.time);

    // Flickering homeless burn barrel + Old Cinder warming hands + Crazy Tin-Hat Barnaby!
    renderBurnBarrel(ctx, cx - 22, cy + 56, this.time);
    renderDetailedOverworldSprite(ctx, { x: cx - 68, y: cy + 62, facing: 'right' }, 'firefly_homeless', this.time, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 65, y: cy + 54, facing: 'left' }, 'firefly_crazy', this.time, false);
    renderDetailedOverworldSprite(ctx, { x: cx - 185, y: cy + 44, facing: 'down' }, 'firefly_elder', this.time, false);
    renderStreetLamp(ctx, cx + 12, cy - 10, this.time);
    ctx.restore();
  }

  // ==========================================================================
  // SHOT 2D: FIREFLY PLAZA & FLASHING POLICE PRECINCT!
  // ==========================================================================
  _renderShot2DPlazaPolice(ctx, w, h, lt) {
    const panX = 30 - lt * 35;
    ctx.save();
    ctx.fillStyle = '#070810';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5 + panX;
    const cy = h * 0.62;

    ctx.fillStyle = '#1b1a24';
    ctx.fillRect(0, cy - 40, w, h);

    // Glowing Firefly Plaza ring
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 45, 220, 75, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Police Precinct with flashing red/blue beacon!
    renderOldTimeyHouse(ctx, {
      x: cx,
      y: cy - 8,
      w: 300,
      h: 195,
      roofColor: '#182442',
      wallColor: '#252936',
      trimColor: '#3e4a66',
      accentColor: '#3884ff',
      sign: '★ FIREFLY POLICE',
      isPolice: true,
    }, this.time);

    renderStreetLamp(ctx, cx - 220, cy + 16, this.time);
    renderStreetLamp(ctx, cx + 220, cy + 16, this.time);

    // Bustling Firefly-folk + 2 patrolling Police Constables!
    renderDetailedOverworldSprite(ctx, { x: cx - 125, y: cy + 52, facing: 'right' }, 'firefly_folk', this.time, false);
    renderDetailedOverworldSprite(ctx, { x: cx + 135, y: cy + 48, facing: 'left' }, 'firefly_folk', this.time, false);
    renderDetailedOverworldSprite(ctx, { x: cx - 45, y: cy + 32, facing: 'down' }, 'firefly_cop', this.time, true);
    renderDetailedOverworldSprite(ctx, { x: cx + 48, y: cy + 36, facing: 'down' }, 'firefly_cop', this.time, true);
    ctx.restore();
  }

  // ==========================================================================
  // SHOT 3: ZOOM IN ON YOUR CITY GUIDE ("FLICK") AT FIREFLY CITY GATES!
  // ==========================================================================
  _renderShot3MeetGuide(ctx, w, h, lt) {
    ctx.save();
    ctx.fillStyle = '#08070d';
    ctx.fillRect(0, 0, w, h);

    // Warm golden welcome spotlight zooming in on Flick!
    const zoom = 1.0 + smoothstep(0, 3.6, lt) * 0.65;
    ctx.translate(w * 0.5, h * 0.54);
    ctx.scale(zoom, zoom);

    const halo = ctx.createRadialGradient(0, -10, 14, 0, -10, 210);
    halo.addColorStop(0, 'rgba(255, 207, 86, 0.42)');
    halo.addColorStop(0.55, 'rgba(44, 244, 255, 0.14)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -10, 210, 0, Math.PI * 2);
    ctx.fill();

    // Cobblestone gate pad + streetlamps
    ctx.fillStyle = '#201c22';
    ctx.beginPath();
    ctx.ellipse(0, 44, 175, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    renderStreetLamp(ctx, -115, 28, this.time);
    renderStreetLamp(ctx, 115, 28, this.time);

    // Friendly waving CITY GUIDE FLICK in center (larger heroic framing!)
    ctx.save();
    ctx.scale(1.85, 1.85);
    renderDetailedOverworldSprite(ctx, { x: 0, y: 18, facing: 'down' }, 'firefly_folk', this.time, false);
    // Little waving golden tour-flag / map next to Flick!
    const wave = Math.sin(this.time * 10) * 0.25;
    ctx.save();
    ctx.translate(18, -14);
    ctx.rotate(wave);
    ctx.fillStyle = '#5c3c28';
    ctx.fillRect(0, -18, 2, 26);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(2, -18, 12, 8);
    ctx.fillStyle = '#121521';
    ctx.fillRect(5, -16, 6, 2);
    ctx.restore();
    ctx.restore();

    // Rowan & Marlowe approaching from left foreground
    renderDetailedOverworldSprite(ctx, { x: -125 + lt * 12, y: 62, facing: 'right' }, 'rowan', this.time, true);
    renderDetailedOverworldSprite(ctx, { x: -175 + lt * 12, y: 58, facing: 'right' }, 'marlowe', this.time, true);

    ctx.restore();
  }

  _renderFireflies(ctx, w, h) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.fireflies) {
      const pulse = 0.45 + 0.55 * Math.sin(this.time * 3.5 + f.phase);
      const fx = f.x * w;
      const fy = f.y * h;
      ctx.globalAlpha = pulse * 0.78;
      ctx.fillStyle = f.color;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(Math.round(fx), Math.round(fy), Math.ceil(f.r), Math.ceil(f.r));
    }
    ctx.restore();
  }
}
