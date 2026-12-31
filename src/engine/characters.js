// ============================================================================
// WOODLANDS — High-Detail Painted Character Portraits & Animated 2D Sprites
// Renders studio-illustrated dark-fantasy artwork with breathing, talking bounce,
// mood lighting, directional facing, walking stride sway, and lantern glow.
// ============================================================================

import { assets } from './assets.js';

const PORTRAIT_KEY = {
  rowan:     'portrait_rowan',
  marlowe:   'portrait_marlowe',
  vex:       'portrait_vex',
  gideon:    'portrait_gideon',
  warden:    'portrait_warden',
  duchess:   'portrait_duchess',
  sovereign: 'portrait_sovereign',
};

const SPRITE_SPEC = {
  rowan:     { key: 'sprite_rowan',   height: 92,  flipDefault: 1,  aura: 'rgba(44, 244, 255, 0.16)' },
  marlowe:   { key: 'sprite_marlowe', height: 98,  flipDefault: 1,  aura: 'rgba(255, 207, 86, 0.24)' },
  vex:       { key: 'sprite_vex',     height: 92,  flipDefault: 1,  aura: 'rgba(255, 46, 189, 0.22)' },
  gideon:    { key: 'sprite_gideon',  height: 92,  flipDefault: 1,  aura: 'rgba(44, 244, 255, 0.14)' },
  snare_maw: { key: 'enemy_snaremaw', height: 86,  flipDefault: 1,  aura: 'rgba(230, 25, 56, 0.24)' },
  warden:    { key: 'boss_warden',    height: 150, flipDefault: 1,  aura: 'rgba(255, 207, 86, 0.24)' },
  duchess:   { key: 'boss_duchess',   height: 146, flipDefault: 1,  aura: 'rgba(255, 46, 189, 0.26)' },
  sovereign: { key: 'boss_sovereign', height: 174, flipDefault: 1,  aura: 'rgba(230, 25, 56, 0.34)' },
};

// ============================================================================
// DIALOGUE BUST PORTRAITS (High-Res Painted Artwork + Expressive Mood Lighting)
// ============================================================================
export function renderDetailedPortrait(ctx, who, mood, t, talkOpen) {
  const w = ctx.canvas.width || 128;
  const h = ctx.canvas.height || 128;

  ctx.fillStyle = '#030408';
  ctx.fillRect(0, 0, w, h);

  const imgKey = PORTRAIT_KEY[who];
  const img = imgKey ? assets.get(imgKey) : null;

  if (img) {
    const breath = Math.sin(t * 2.6) * 1.4;
    const talkBounce = talkOpen ? -2.2 : 0;
    const scale = 1.03 + Math.sin(t * 2.6) * 0.01;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5 + breath + talkBounce);
    ctx.scale(scale, scale);

    // Subtle shake when shocked/angry/bloody
    if (mood === 'angry' || mood === 'shocked') {
      ctx.translate(Math.sin(t * 36) * 1.1, Math.cos(t * 29) * 0.7);
    }

    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();

    // Expressive mood lighting glaze (crimson for blood/anger, cyan for shock, gold for warmth)
    if (mood === 'bloody' || mood === 'angry') {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.15, w * 0.5, h * 0.5, w * 0.65);
      grad.addColorStop(0, 'rgba(230, 25, 56, 0)');
      grad.addColorStop(1, 'rgba(230, 25, 56, 0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (mood === 'shocked') {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.2, w * 0.5, h * 0.5, w * 0.65);
      grad.addColorStop(0, 'rgba(44, 244, 255, 0)');
      grad.addColorStop(1, 'rgba(44, 244, 255, 0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle dark vignette frame so portrait melts seamlessly into black RPG box
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.34, w * 0.5, h * 0.5, w * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // Eerie atmospheric procedural portrait for The Listener (cluster of luminous ancient eyes in black roots)
  ctx.save();
  const rg = ctx.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, w * 0.56);
  rg.addColorStop(0, 'rgba(158, 91, 255, 0.32)');
  rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  // Swirling shadow root tendrils
  ctx.strokeStyle = 'rgba(110, 62, 185, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.32;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * (0.24 + (i % 3) * 0.08), a, a + 1.05);
    ctx.stroke();
  }

  const eyes = [
    [0.50, 0.40, 0.11, '#ffcf56'],
    [0.29, 0.53, 0.075, '#2cf4ff'],
    [0.71, 0.53, 0.075, '#2cf4ff'],
    [0.39, 0.68, 0.06, '#ff2ebd'],
    [0.61, 0.68, 0.06, '#ff2ebd'],
    [0.50, 0.78, 0.048, '#9e5bff'],
  ];
  eyes.forEach(([fx, fy, fr, col], idx) => {
    const b = Math.sin(t * 1.3 + idx * 1.55) > -0.92 ? 1 : 0.1;
    const ex = w * fx;
    const ey = h * fy + Math.sin(t * 2 + idx) * 1.8;
    const er = w * fr;
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(ex, ey, er, er * 0.54 * b, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(ex, ey, er * 0.2, er * 0.46 * b, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// ============================================================================
// OVERWORLD ANIMATED CHARACTER & BOSS SPRITES (Real Painted Transparent PNGs)
// ============================================================================
export function renderDetailedOverworldSprite(ctx, ent, sprite, time, isMoving = false) {
  ctx.save();
  ctx.translate(ent.x, ent.y);

  const spec = SPRITE_SPEC[sprite];
  const img = spec ? assets.get(spec.key) : null;

  // Ground contact shadow + subtle ambient rim pool
  const shadowW = sprite === 'sovereign' ? 46 : sprite === 'warden' || sprite === 'duchess' ? 34 : 22;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, 8, shadowW, shadowW * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  if (spec?.aura) {
    const ag = ctx.createRadialGradient(0, -spec.height * 0.35, 6, 0, -spec.height * 0.35, spec.height * 0.72);
    ag.addColorStop(0, spec.aura);
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, -spec.height * 0.35, spec.height * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  if (img && spec) {
    // Organic idle breathing + lively walking step bounce & slight lean
    const walkBounce = isMoving ? Math.abs(Math.sin(time * 13)) * -5.5 : Math.sin(time * 2.6 + ent.x * 0.03) * 1.4;
    const walkTilt = isMoving ? Math.sin(time * 13) * 0.055 : 0;
    const squashY = isMoving ? 1 + Math.sin(time * 26) * 0.025 : 1 + Math.sin(time * 2.6) * 0.012;
    const squashX = 1 / Math.sqrt(squashY);

    // Flip sprite horizontally when facing left
    const flipX = ent.facing === 'left' ? -1 : 1;

    const targetH = spec.height;
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const targetW = targetH * aspect;

    ctx.save();
    ctx.translate(0, 8 + walkBounce);
    ctx.rotate(walkTilt);
    ctx.scale(flipX * squashX, squashY);

    // Crisp drop glow so dark ink silhouettes read cleanly on pitch-black forest floor
    ctx.shadowColor =
      sprite === 'marlowe'
        ? 'rgba(255, 207, 86, 0.35)'
        : sprite === 'rowan'
        ? 'rgba(44, 244, 255, 0.25)'
        : sprite === 'sovereign' || sprite === 'snare_maw'
        ? 'rgba(230, 25, 56, 0.38)'
        : 'rgba(158, 91, 255, 0.28)';
    ctx.shadowBlur = 14;

    ctx.drawImage(img, -targetW * 0.5, -targetH, targetW, targetH);
    ctx.restore();

    // Extra flickering warm golden aura around Marlowe's held lantern!
    if (sprite === 'marlowe') {
      const lx = flipX * 22;
      const ly = -38 + walkBounce;
      const flick = 0.85 + 0.15 * Math.sin(time * 7.5);
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 42 * flick);
      lg.addColorStop(0, 'rgba(255, 232, 130, 0.52)');
      lg.addColorStop(0.5, 'rgba(255, 195, 70, 0.14)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 42 * flick, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  // Eerie floating vortex of ancient eyes for The Listener
  ctx.translate(0, Math.sin(time * 2.2) * 5 - 32);
  ctx.strokeStyle = 'rgba(158, 91, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 26, time, time + 4.4);
  ctx.stroke();
  [[-14, -4, '#2cf4ff'], [14, -4, '#2cf4ff'], [0, -16, '#ffcf56'], [-7, 10, '#ff2ebd'], [7, 10, '#ff2ebd']].forEach(([x, y, c]) => {
    ctx.fillStyle = c;
    ctx.shadowColor = c;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}
