// ============================================================================
// WOODLANDS — CHAPTER III CINEMATIC #2: MARLOWE'S GOD-BLESSED BACKSTORY FLASHBACK
//   • Styled like WATCHING REAL TOP-DOWN RETRO GAMEPLAY FROM LONG AGO!
//     (NOT a slow forward-walking cutscene — actual playable-style RPG action,
//     retro HUD with "HP: ∞ / ∞", floating damage numbers, and RPG command box!)
//   • Beat 1 (0–5.5s): Young Marlowe explores the Sacred Golden Altar (gameplay style)
//   • Beat 2 (5.5–11.5s): THE GOD OF THE WOODLANDS descends and blesses him into
//     the ALMIGHTY GUIDER OF THE FOREST (Immortal body — only a headshot can kill him!)
//   • Beat 3 (11.5–16.5s): Live gameplay-style battle clip — shadow beasts stab his
//     chest for "0 DMG (IMMORTAL!)" -> Marlowe triggers [YOU DON'T EXIST.] -> ALL ERASED!
//   • Beat 4 (16.5–20.5s): Why he guides every lost traveler (including finding Rowan!)
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v16';
import {
  renderDetailedOverworldSprite,
  renderPixelTree,
  renderStreetLamp,
  renderPixelMushrooms,
} from '../engine/characters.js?v=20270101v16';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export class Chapter3MarloweFlashbackScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.active = false;
    this.time = 0;
    this.totalDuration = 20.5;
    this.blessSfxPlayed = false;
    this.hitSfxPlayed = false;
    this.eraseSfxPlayed = false;
    this.guideSfxPlayed = false;
    this.stepAccum = 0;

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
    this.blessSfxPlayed = false;
    this.hitSfxPlayed = false;
    this.eraseSfxPlayed = false;
    this.guideSfxPlayed = false;
    this.stepAccum = 0;

    if (this.skipBtn) {
      this.skipBtn.textContent = 'SKIP FLASHBACK ▸▸';
      this.skipBtn.classList.remove('hidden');
      this.skipBtn.addEventListener('click', this._onSkipClick);
    }
    window.addEventListener('keydown', this._onKeyDown);
    audio.playExplorationTheme('glade');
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

    // Footsteps during the playable-style top-down exploration segment
    if (this.time > 0.6 && this.time < 5.0) {
      this.stepAccum += dt;
      if (this.stepAccum >= 0.32) {
        this.stepAccum = 0;
        audio.playFootstep();
      }
    }

    if (!this.blessSfxPlayed && this.time >= 6.4) {
      this.blessSfxPlayed = true;
      audio.playSaveChime();
      audio.playHeal();
    }

    if (!this.hitSfxPlayed && this.time >= 12.6) {
      this.hitSfxPlayed = true;
      audio.playSlashHit(false);
    }

    if (!this.eraseSfxPlayed && this.time >= 14.3) {
      this.eraseSfxPlayed = true;
      audio.playBodyExplosion();
      audio.playSaveChime();
    }

    if (!this.guideSfxPlayed && this.time >= 17.2) {
      this.guideSfxPlayed = true;
      audio.playHeal();
    }

    if (this.time >= this.totalDuration) {
      this._cleanup();
      if (this.onComplete) this.onComplete();
    }
  }

  render(ctx, w, h) {
    const t = this.time;

    // Shake on god-erasure shockwave
    let shakeX = 0;
    let shakeY = 0;
    if (t >= 14.3 && t < 15.1) {
      const mag = (1 - (t - 14.3) / 0.8) ** 2 * 14;
      shakeX = Math.sin(t * 85) * mag;
      shakeY = Math.cos(t * 70) * mag;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // =========================================================================
    // TOP-DOWN RETRO GAMEPLAY MAP WORLD (Golden-Era Sacred Forest Sanctuary!)
    // =========================================================================
    // Lush nostalgic golden-emerald forest grass tiles
    const floorGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    floorGrad.addColorStop(0, '#1f4530');
    floorGrad.addColorStop(0.6, '#132d21');
    floorGrad.addColorStop(1, '#091410');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Subtle RPG overworld stone path & golden sanctuary altar in center
    const cx = w * 0.5;
    const cy = h * 0.47;

    // Cobblestone crossroads (authentic RPG tile look!)
    ctx.fillStyle = 'rgba(42, 46, 56, 0.88)';
    ctx.fillRect(cx - 72, cy - 220, 144, 480);
    ctx.fillRect(cx - 320, cy - 58, 640, 116);
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 72, cy - 220, 144, 480);

    // Golden Sacred Altar circle in the middle of the map
    const altarGlow = t >= 5.5 ? 0.85 : 0.35;
    ctx.strokeStyle = `rgba(255, 207, 86, ${altarGlow})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 118, 68, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Framing sanctuary trees, mushrooms & lamps (just like actual in-game rooms!)
    renderPixelTree(ctx, cx - 260, cy - 120, 1.25, 'rgba(255, 207, 86, 0.45)');
    renderPixelTree(ctx, cx + 260, cy - 120, 1.25, 'rgba(255, 207, 86, 0.45)');
    renderPixelTree(ctx, cx - 250, cy + 135, 1.2, 'rgba(99, 230, 168, 0.45)');
    renderPixelTree(ctx, cx + 250, cy + 135, 1.2, 'rgba(99, 230, 168, 0.45)');
    renderPixelMushrooms(ctx, cx - 150, cy - 90, 1.05, '#ffcf56', t);
    renderPixelMushrooms(ctx, cx + 150, cy - 90, 1.05, '#2cf4ff', t);
    renderStreetLamp(ctx, cx - 110, cy - 60, t);
    renderStreetLamp(ctx, cx + 110, cy - 60, t);

    // Simulated playable Marlowe movement across the top-down map!
    let mx = cx;
    let my = cy + 150;
    let mFacing = 'right';
    let mMoving = false;

    if (t < 5.0) {
      // Gameplay-style top-down exploration: jogs right, cuts around altar, steps onto golden rune!
      mMoving = true;
      if (t < 2.1) {
        const p = smoothstep(0.3, 2.1, t);
        mx = cx - 190 + p * 190;
        my = cy + 115 - p * 40;
        mFacing = 'right';
      } else if (t < 3.6) {
        const p = smoothstep(2.1, 3.6, t);
        mx = cx + Math.sin(p * Math.PI) * 55;
        my = cy + 75 - p * 70;
        mFacing = p < 0.5 ? 'right' : 'left';
      } else {
        const p = smoothstep(3.6, 4.9, t);
        mx = cx;
        my = cy + 5 + p * 10;
        mFacing = 'right';
        mMoving = p < 0.95;
      }
    } else if (t < 16.5) {
      mx = cx;
      my = cy + 15;
      mFacing = t >= 12.0 && t < 13.5 ? 'left' : 'right';
      mMoving = false;
    } else {
      // Beat 4 (16.5–20.5s): Lighting lanterns for lost travelers (like finding Rowan!)
      const p = smoothstep(16.5, 19.6, t);
      mx = cx - 80 + p * 120;
      my = cy + 25;
      mFacing = 'right';
      mMoving = p < 0.85;
    }

    // =========================================================================
    // BEAT 2 (5.5–11.5s): THE GOD OF THE WOODLANDS DESCENDS & BLESSES MARLOWE!
    // =========================================================================
    if (t >= 5.2 && t < 11.6) {
      const godIn = smoothstep(5.2, 6.8, t) * (1 - smoothstep(10.4, 11.5, t));
      const godY = cy - 155 + Math.sin(t * 2.4) * 6;

      // Blinding celestial beam descending onto Marlowe
      const beam = ctx.createLinearGradient(cx, 0, cx, cy + 40);
      beam.addColorStop(0, `rgba(255, 224, 120, ${0.55 * godIn})`);
      beam.addColorStop(0.55, `rgba(44, 244, 255, ${0.32 * godIn})`);
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(cx - 75, 0, 150, cy + 45);

      // Radiant celestial Forest God entity (golden geometric wings + blazing eye halo!)
      ctx.save();
      ctx.globalAlpha = godIn;
      ctx.translate(cx, godY);
      ctx.strokeStyle = '#ffcf56';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 4;
      // Halo rings
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#2cf4ff';
      ctx.beginPath();
      ctx.arc(0, 0, 62 + Math.sin(t * 4) * 3, 0, Math.PI * 2);
      ctx.stroke();
      // Six radiant golden wings
      for (let side of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          ctx.fillStyle = k === 0 ? '#fff4b5' : '#ffcf56';
          ctx.beginPath();
          ctx.moveTo(side * 34, k * 10);
          ctx.lineTo(side * (115 - Math.abs(k) * 18), k * 28 - 18 + Math.sin(t * 5 + k) * 6);
          ctx.lineTo(side * 58, k * 16 + 12);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Blazing celestial core eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2cf4ff';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Golden God-Blessing Halo around Marlowe from t >= 6.4s onward!
    if (t >= 6.4) {
      const auraA = smoothstep(6.4, 7.2, t);
      const aura = ctx.createRadialGradient(mx, my - 24, 6, mx, my - 24, 68 * auraA);
      aura.addColorStop(0, 'rgba(255, 224, 120, 0.58)');
      aura.addColorStop(0.6, 'rgba(44, 244, 255, 0.22)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mx, my - 24, 68 * auraA, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Marlowe on the gameplay map!
    renderDetailedOverworldSprite(ctx, { x: mx, y: my, facing: mFacing }, 'marlowe', t, mMoving);

    // =========================================================================
    // BEAT 3 (11.5–16.5s): LIVE GAMEPLAY ACTION — IMMORTAL CHEST HIT + ERASE!
    // =========================================================================
    if (t >= 11.4 && t < 16.5) {
      const monsters = [
        { baseX: cx - 190, baseY: cy + 8, sprite: 'snare_maw', lunge: true },
        { baseX: cx + 185, baseY: cy - 28, sprite: 'briar_executioner', lunge: false },
        { baseX: cx + 165, baseY: cy + 75, sprite: 'abyssal_colossus', lunge: false },
      ];

      if (t < 14.35) {
        const approach = smoothstep(11.4, 12.6, t);
        monsters.forEach((m) => {
          const ex = m.baseX + (cx - m.baseX) * approach * (m.lunge ? 0.72 : 0.45);
          const ey = m.baseY + (cy + 15 - m.baseY) * approach * 0.4;
          renderDetailedOverworldSprite(ctx, { x: ex, y: ey, facing: ex < cx ? 'right' : 'left' }, m.sprite, t, true);
        });

        // Floating RPG combat text: "0 DMG! IMMORTAL BODY (ONLY HEADSHOTS KILL!)"
        if (t >= 12.6 && t < 14.3) {
          const rise = (t - 12.6) * 24;
          ctx.save();
          ctx.font = '800 18px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffcf56';
          ctx.shadowColor = '#000';
          ctx.shadowBlur = 8;
          ctx.fillText('0 DMG — IMMORTAL!', mx, my - 68 - rise);
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.fillStyle = '#2cf4ff';
          ctx.fillText('(ONLY A HEADSHOT CAN KILL HIM!)', mx, my - 48 - rise);
          ctx.restore();
        }
      } else {
        // 14.35s+: BLINDING GOLDEN SHOCKWAVE ERASES ALL 3 MONSTERS INSTANTLY!
        const waveP = smoothstep(14.3, 15.6, t);
        const waveR = 20 + waveP * 420;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 115, ${1 - waveP})`;
        ctx.lineWidth = 10 * (1 - waveP) + 2;
        ctx.beginPath();
        ctx.arc(mx, my - 16, waveR, 0, Math.PI * 2);
        ctx.stroke();

        // Floating "ERASED!" tags where the monsters vanished!
        const textA = 1 - smoothstep(15.2, 16.3, t);
        ctx.globalAlpha = textA;
        ctx.font = '800 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffcf56';
        ctx.fillText('✦ ERASED!', cx - 95, cy - 20 - waveP * 30);
        ctx.fillText('✦ ERASED!', cx + 115, cy - 35 - waveP * 30);
        ctx.fillText('✦ ERASED!', cx + 105, cy + 50 - waveP * 30);
        ctx.restore();
      }
    }

    // =========================================================================
    // BEAT 4 (16.5–20.5s): GUIDING LOST TRAVELERS (ROWAN IN THE DARK!)
    // =========================================================================
    if (t >= 16.5) {
      const a = smoothstep(16.5, 17.4, t);
      ctx.save();
      ctx.globalAlpha = a;
      renderDetailedOverworldSprite(ctx, { x: cx + 110, y: cy + 25, facing: 'left' }, 'rowan', t, false);
      // Warm lantern beam connecting Marlowe to Rowan
      const lg = ctx.createRadialGradient(cx + 75, cy + 10, 6, cx + 75, cy + 10, 120);
      lg.addColorStop(0, 'rgba(255, 218, 100, 0.45)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(cx + 75, cy + 10, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Golden-cyan flash when God blesses Marlowe (6.4s) or on Erase wave (14.3s)
    if (t >= 6.4 && t < 7.1) {
      ctx.fillStyle = `rgba(255, 232, 140, ${(1 - (t - 6.4) / 0.7) * 0.65})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (t >= 14.3 && t < 15.0) {
      ctx.fillStyle = `rgba(44, 244, 255, ${(1 - (t - 14.3) / 0.7) * 0.65})`;
      ctx.fillRect(0, 0, w, h);
    }

    // =========================================================================
    // AUTHENTIC RETRO GAMEPLAY FLASHBACK HUD OVERLAY (Makes it feel like live gameplay!)
    // =========================================================================
    // Warm nostalgic vignette + subtle scanlines
    ctx.fillStyle = 'rgba(255, 204, 110, 0.06)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    // Top-left Retro Flashback Zone Badge (matching the real game HUD!)
    const pad = 16;
    ctx.fillStyle = 'rgba(8, 12, 18, 0.86)';
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad, Math.min(315, w * 0.56), 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffcf56';
    ctx.fillText('◀ FLASHBACK // LONG AGO — SACRED ALTAR', pad + 12, pad + 17);

    // Top-right Simulated Gameplay HP Bar ("MARLOWE | HP: ∞ / ∞")
    const hudW = Math.min(230, w * 0.36);
    ctx.fillStyle = 'rgba(8, 12, 18, 0.86)';
    ctx.strokeStyle = t >= 6.4 ? '#2cf4ff' : 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.roundRect(w - hudW - pad, pad, hudW, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = t >= 6.4 ? '#2cf4ff' : '#f5f6fa';
    ctx.fillText(t >= 6.4 ? 'MARLOWE  HP: ∞ / ∞  [GOD]' : 'MARLOWE  HP: 26 / 26', w - hudW * 0.5 - pad, pad + 17);

    // Bottom Authentic RPG Dialogue / Action Box (just like playing the real game!)
    const boxW = Math.min(760, w - 32);
    const boxH = Math.max(92, Math.min(118, h * 0.17));
    const bx = (w - boxW) * 0.5;
    const by = h - boxH - 18;

    ctx.fillStyle = 'rgba(5, 7, 13, 0.94)';
    ctx.strokeStyle = t >= 6.4 ? '#ffcf56' : '#63e6a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    let speaker = 'FLASHBACK — LONG AGO';
    let line1 = '';
    let line2 = '';
    if (t < 5.2) {
      speaker = 'LONG AGO — BEFORE THE DARKNESS';
      line1 = '* Young Marlowe reaches the Sacred Canopy Altar at the heart of the forest...';
      line2 = '* An ancient golden presence awakens above the glowing tiles.';
    } else if (t < 9.2) {
      speaker = '★ THE GOD OF THE WOODLANDS';
      line1 = '"RISE, MARLOWE. I BLESS YOU AS THE ALMIGHTY GUIDER OF THE FOREST."';
      line2 = '"GUIDE EVERY LOST SOUL THROUGH THE DARK. YOUR BODY SHALL NEVER FALL."';
    } else if (t < 11.6) {
      speaker = '★ GOD BLESSING ACQUIRED';
      line1 = '* MARLOWE unlocked ALMIGHTY GOD POWERS & IMMORTAL BODY!';
      line2 = '* WEAKNESS: Cannot die from any wound—UNLESS struck directly in the head.';
    } else if (t < 14.3) {
      speaker = 'FLASHBACK COMBAT — MARLOWE’S TURN';
      line1 = '* Shadow beasts strike Marlowe’s chest—0 DAMAGE! (Immortal Blessing!)';
      line2 = '▶ [ALMIGHTY COMMAND]: "You don’t exist."';
    } else if (t < 16.5) {
      speaker = '★ REALITY ERASED';
      line1 = '* Every nightmare in the clearing vanishes instantly in golden starlight!';
      line2 = '* (He literally had THIS power the whole time... and forgot about it.)';
    } else {
      speaker = 'THE ALMIGHTY GUIDER';
      line1 = '* Ever since that day, Marlowe walked the woods helping lost travelers...';
      line2 = '* ...which is why he found Rowan in the dark at the very beginning.';
    }

    const titleSz = Math.max(11, Math.min(14, w * 0.016));
    const bodySz = Math.max(12, Math.min(16, w * 0.019));
    ctx.textAlign = 'left';
    ctx.font = `700 ${titleSz}px "JetBrains Mono", monospace`;
    ctx.fillStyle = '#ffcf56';
    ctx.fillText(speaker, bx + 18, by + 24);

    ctx.font = `500 ${bodySz}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = '#f5f6fa';
    ctx.fillText(line1, bx + 18, by + 54);
    ctx.fillStyle = '#b9d6cc';
    ctx.fillText(line2, bx + 18, by + 80);

    // Fade in / fade out
    const fadeIn = 1 - smoothstep(0, 0.55, t);
    const fadeOut = smoothstep(this.totalDuration - 0.75, this.totalDuration, t);
    const blackAlpha = Math.max(fadeIn, fadeOut);
    if (blackAlpha > 0.001) {
      ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
      ctx.fillRect(-20, -20, w + 40, h + 40);
    }

    ctx.restore();
  }
}
