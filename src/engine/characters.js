// ============================================================================
// WOODLANDS — High-Detail Procedural Character Portraits & Sprites Renderer
// Shared art module used by Dialogue Box, World Exploration, and Cutscenes.
// ============================================================================

export function renderDetailedPortrait(ctx, who, mood, t, talkOpen) {
  const w = 128;
  const h = 128;

  // Deep dramatic backdrop
  ctx.fillStyle = '#030408';
  ctx.fillRect(0, 0, w, h);

  // Atmospheric rim lighting keyed to character & mood
  const rimMap = {
    rowan: mood === 'bloody' ? 'rgba(230,25,56,0.38)' : 'rgba(44,244,255,0.28)',
    marlowe: mood === 'angry' ? 'rgba(255,36,66,0.36)' : 'rgba(255,207,86,0.3)',
    vex: 'rgba(255,46,189,0.34)',
    gideon: 'rgba(72,190,230,0.24)',
    listener: 'rgba(158,91,255,0.34)',
    warden: mood === 'bloody' ? 'rgba(255,36,66,0.42)' : 'rgba(255,207,86,0.28)',
    duchess: 'rgba(255,46,145,0.38)',
    sovereign: 'rgba(255,30,60,0.46)',
  };
  const rg = ctx.createRadialGradient(64, 66, 8, 64, 66, 68);
  rg.addColorStop(0, rimMap[who] || 'rgba(44,244,255,0.25)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  // Subtle floating dust motes inside portrait frame
  ctx.save();
  ctx.globalAlpha = 0.4;
  for (let i = 0; i < 6; i++) {
    const px = ((i * 29 + t * 8) % 116) + 6;
    const py = ((i * 37 - t * 10 + 128) % 116) + 6;
    ctx.fillStyle = i % 2 === 0 ? '#ffcf56' : '#2cf4ff';
    ctx.fillRect(px, py, 1.5, 1.5);
  }
  ctx.restore();

  const bob = Math.sin(t * 3.0) * 1.4;
  const blink = Math.sin(t * 0.95) > -0.94;

  ctx.save();
  ctx.translate(0, bob);

  if (who === 'rowan') {
    // Back hood silhouette
    const cloakG = ctx.createLinearGradient(20, 60, 108, 128);
    cloakG.addColorStop(0, '#1c2438');
    cloakG.addColorStop(1, '#090c14');
    ctx.fillStyle = cloakG;
    ctx.beginPath();
    ctx.arc(64, 64, 40, Math.PI * 0.92, Math.PI * 0.08);
    ctx.lineTo(114, 128);
    ctx.lineTo(14, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(44,244,255,0.32)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner dark hood depth
    ctx.fillStyle = '#06080f';
    ctx.beginPath();
    ctx.ellipse(64, 66, 31, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Layered cyan scarf wrapped around neck with folds
    const scarfG = ctx.createLinearGradient(32, 86, 96, 114);
    scarfG.addColorStop(0, '#0e697d');
    scarfG.addColorStop(0.5, '#2cf4ff');
    scarfG.addColorStop(1, '#0c4e61');
    ctx.fillStyle = scarfG;
    ctx.beginPath();
    ctx.roundRect(30, 88, 68, 24, 10);
    ctx.fill();
    // Scarf crease highlights
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(36, 96);
    ctx.quadraticCurveTo(64, 103, 92, 95);
    ctx.moveTo(40, 104);
    ctx.quadraticCurveTo(64, 110, 88, 103);
    ctx.stroke();
    // Hanging scarf tail
    ctx.fillStyle = '#158fa6';
    ctx.beginPath();
    ctx.moveTo(76, 108);
    ctx.lineTo(91, 108);
    ctx.lineTo(96, 128);
    ctx.lineTo(78, 128);
    ctx.closePath();
    ctx.fill();

    // Neck shadow
    ctx.fillStyle = '#a4aec2';
    ctx.fillRect(56, 80, 16, 12);

    // Sculpted face with soft jawline shading
    const skinG = ctx.createRadialGradient(58, 58, 4, 64, 64, 30);
    skinG.addColorStop(0, '#f4f6fb');
    skinG.addColorStop(0.75, '#cfd8e8');
    skinG.addColorStop(1, '#98a4bc');
    ctx.fillStyle = skinG;
    ctx.beginPath();
    ctx.moveTo(42, 56);
    ctx.quadraticCurveTo(41, 80, 64, 88);
    ctx.quadraticCurveTo(87, 80, 86, 56);
    ctx.quadraticCurveTo(85, 36, 64, 36);
    ctx.quadraticCurveTo(43, 36, 42, 56);
    ctx.closePath();
    ctx.fill();

    // Cheek shadow & subtle nose bridge
    ctx.fillStyle = 'rgba(15, 22, 38, 0.14)';
    ctx.beginPath();
    ctx.moveTo(64, 63);
    ctx.lineTo(66, 72);
    ctx.lineTo(62, 72);
    ctx.closePath();
    ctx.fill();

    // Detailed expressive eyes
    const eyeH = !blink ? 1.5 : mood === 'shocked' ? 9 : 6;
    ctx.fillStyle = '#070910';
    ctx.beginPath();
    ctx.roundRect(47, 58, 12, eyeH, 2);
    ctx.roundRect(69, 58, 12, eyeH, 2);
    ctx.fill();
    if (blink) {
      // Glowing cyan irises + specular dot
      ctx.fillStyle = '#2cf4ff';
      ctx.fillRect(51, 59, 5, Math.max(2, eyeH - 2));
      ctx.fillRect(72, 59, 5, Math.max(2, eyeH - 2));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(52, 60, 2, 2);
      ctx.fillRect(73, 60, 2, 2);
    }

    // Expressive eyebrows
    ctx.strokeStyle = '#0d111b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (mood === 'angry') {
      ctx.moveTo(46, 52); ctx.lineTo(60, 56);
      ctx.moveTo(82, 52); ctx.lineTo(68, 56);
    } else if (mood === 'shocked') {
      ctx.moveTo(46, 51); ctx.quadraticCurveTo(53, 47, 60, 52);
      ctx.moveTo(68, 52); ctx.quadraticCurveTo(75, 47, 82, 51);
    } else {
      ctx.moveTo(46, 54); ctx.lineTo(60, 53);
      ctx.moveTo(68, 53); ctx.lineTo(82, 54);
    }
    ctx.stroke();

    // Tousled layered dark bangs with cool rim highlight
    ctx.fillStyle = '#0b0e17';
    ctx.beginPath();
    ctx.moveTo(37, 62);
    ctx.quadraticCurveTo(38, 30, 64, 28);
    ctx.quadraticCurveTo(90, 30, 91, 62);
    ctx.lineTo(84, 52);
    ctx.lineTo(79, 59);
    ctx.lineTo(70, 46);
    ctx.lineTo(63, 57);
    ctx.lineTo(55, 45);
    ctx.lineTo(48, 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(44,244,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(44, 38);
    ctx.quadraticCurveTo(64, 30, 84, 38);
    ctx.stroke();

    // Crimson blood smudge across cheek when bloody/shocked
    if (mood === 'bloody' || mood === 'shocked') {
      ctx.fillStyle = '#e61938';
      ctx.beginPath();
      ctx.ellipse(76, 73, 5.5, 2.2, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(79, 74, 2.2, 6);
    }

    // Mouth
    ctx.fillStyle = '#181c28';
    if (talkOpen) {
      ctx.beginPath();
      ctx.roundRect(57, 76, 14, 6, 3);
      ctx.fill();
    } else {
      ctx.fillRect(58, 78, 12, 2.2);
    }
  } else if (who === 'marlowe') {
    // High-collared violet-black trenchcoat with gold trim & lantern glow
    const coatG = ctx.createLinearGradient(20, 84, 108, 128);
    coatG.addColorStop(0, '#2a1d42');
    coatG.addColorStop(1, '#0d0917');
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(18, 128);
    ctx.lineTo(34, 84);
    ctx.lineTo(94, 84);
    ctx.lineTo(110, 128);
    ctx.closePath();
    ctx.fill();

    // Dramatic upturned gold-lined lapels
    ctx.fillStyle = '#160f26';
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 84);
    ctx.lineTo(54, 108);
    ctx.lineTo(30, 118);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(92, 84);
    ctx.lineTo(74, 108);
    ctx.lineTo(98, 118);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ornate brass medallion clasp
    ctx.fillStyle = '#ffcf56';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(64, 102, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Shadowed enigmatic face under wide brim
    ctx.fillStyle = '#090712';
    ctx.beginPath();
    ctx.ellipse(64, 67, 25, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,207,86,0.22)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Crooked wide-brimmed witch/ranger hat with glowing rune band & brass buckle
    ctx.fillStyle = '#181129';
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(64, 48, 48, 12, -0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hat cone with crooked bent tip
    ctx.beginPath();
    ctx.moveTo(38, 46);
    ctx.quadraticCurveTo(50, 16, 62, 10);
    ctx.quadraticCurveTo(75, 18, 90, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold hatband & buckle
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(42, 42);
    ctx.quadraticCurveTo(64, 47, 86, 40);
    ctx.stroke();
    ctx.fillStyle = '#fff0a8';
    ctx.fillRect(60, 39, 9, 8);
    ctx.fillStyle = '#181129';
    ctx.fillRect(62, 41, 5, 4);

    // Expressive glowing amber/crimson eyes
    const eyeCol = mood === 'angry' ? '#ff2442' : '#ffcf56';
    ctx.fillStyle = eyeCol;
    ctx.shadowColor = eyeCol;
    ctx.shadowBlur = 14;
    if (!blink) {
      ctx.fillRect(48, 63, 12, 2);
      ctx.fillRect(68, 63, 12, 2);
    } else if (mood === 'smirk') {
      ctx.beginPath();
      ctx.moveTo(47, 61); ctx.lineTo(60, 62); ctx.lineTo(54, 67); ctx.closePath();
      ctx.moveTo(81, 59); ctx.lineTo(68, 62); ctx.lineTo(75, 67); ctx.closePath();
      ctx.fill();
    } else if (mood === 'shocked') {
      ctx.beginPath();
      ctx.arc(54, 63, 6.2, 0, Math.PI * 2);
      ctx.arc(74, 63, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090712';
      ctx.beginPath();
      ctx.arc(54, 63, 2, 0, Math.PI * 2);
      ctx.arc(74, 63, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(47, 60); ctx.lineTo(60, 62); ctx.lineTo(53, 68); ctx.closePath();
      ctx.moveTo(81, 60); ctx.lineTo(68, 62); ctx.lineTo(75, 68); ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Signature sharp grin / fang smirk
    ctx.strokeStyle = mood === 'bloody' ? '#ff2442' : '#ffcf56';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (mood === 'smirk') {
      ctx.moveTo(50, 77);
      ctx.quadraticCurveTo(66, 86 + talkOpen * 5, 80, 73);
    } else if (mood === 'angry' || mood === 'shocked') {
      ctx.roundRect(53, 75, 22, 6 + talkOpen * 6, 2);
    } else {
      ctx.moveTo(52, 78);
      ctx.quadraticCurveTo(64, 82 + talkOpen * 5, 76, 76);
    }
    ctx.stroke();
  } else if (who === 'vex') {
    // Mossy robe & spotted stem
    ctx.fillStyle = '#1f1533';
    ctx.beginPath();
    ctx.moveTo(30, 128);
    ctx.lineTo(42, 64);
    ctx.lineTo(86, 64);
    ctx.lineTo(98, 128);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan underside mushroom gills
    ctx.fillStyle = '#1c3b4f';
    ctx.beginPath();
    ctx.ellipse(64, 58, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(44,244,255,0.45)';
    ctx.lineWidth = 1.2;
    for (let gx = 28; gx <= 100; gx += 8) {
      ctx.beginPath();
      ctx.moveTo(64, 56);
      ctx.lineTo(gx, 64);
      ctx.stroke();
    }

    // Lush shaded neon magenta mushroom cap
    const capG = ctx.createRadialGradient(54, 34, 6, 64, 46, 52);
    capG.addColorStop(0, '#ff59d0');
    capG.addColorStop(0.55, '#c91285');
    capG.addColorStop(1, '#57073b');
    ctx.fillStyle = capG;
    ctx.shadowColor = '#ff2ebd';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(64, 48, 48, 28, 0, Math.PI, 0);
    ctx.quadraticCurveTo(64, 64, 16, 48);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Glowing cyan bioluminescent spots
    ctx.fillStyle = '#2cf4ff';
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 8;
    [[38, 40, 5.5], [60, 29, 7], [84, 38, 5.5], [48, 49, 3.8], [76, 49, 4]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Unhinged wide eyes + sharp grin
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(52, 78, 7.5, 0, Math.PI * 2);
    ctx.arc(76, 78, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#07050c';
    ctx.beginPath();
    ctx.arc(53, 78, 3, 0, Math.PI * 2);
    ctx.arc(75, 78, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#12081c';
    ctx.strokeStyle = '#ff2ebd';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(46, 93);
    ctx.quadraticCurveTo(64, 102 + talkOpen * 8, 82, 92);
    ctx.quadraticCurveTo(64, 95, 46, 93);
    ctx.fill();
    ctx.stroke();
  } else if (who === 'gideon') {
    // Torn outdoor parka with straps
    ctx.fillStyle = '#1d2d38';
    ctx.beginPath();
    ctx.roundRect(24, 88, 80, 44, 12);
    ctx.fill();
    ctx.strokeStyle = '#47657a';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 90, 10, 38);
    ctx.strokeRect(82, 90, 10, 38);

    // Face
    ctx.fillStyle = '#d7dfeb';
    ctx.beginPath();
    ctx.ellipse(64, 65, 24, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    // Layered bloodstained bandage wrap
    ctx.fillStyle = '#eef2f7';
    ctx.beginPath();
    ctx.roundRect(38, 40, 52, 16, 6);
    ctx.fill();
    ctx.strokeStyle = '#b9c4d4';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(40, 48); ctx.lineTo(88, 46);
    ctx.stroke();
    ctx.fillStyle = '#e61938';
    ctx.beginPath();
    ctx.ellipse(75, 48, 6.5, 4.5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cracked spectacles with glinting lenses
    ctx.fillStyle = 'rgba(44,244,255,0.16)';
    ctx.strokeStyle = '#2cf4ff';
    ctx.lineWidth = 2;
    ctx.fillRect(43, 58, 18, 13);
    ctx.strokeRect(43, 58, 18, 13);
    ctx.fillRect(67, 58, 18, 13);
    ctx.strokeRect(67, 58, 18, 13);
    ctx.beginPath();
    ctx.moveTo(61, 64); ctx.lineTo(67, 64);
    // Crack in right lens
    ctx.moveTo(74, 58); ctx.lineTo(79, 65); ctx.lineTo(84, 69);
    ctx.stroke();
    // Worried pupils
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(50, 63, 4, 4);
    ctx.fillRect(73, 63, 4, 4);

    // Trembling mouth
    ctx.fillStyle = '#181c26';
    ctx.fillRect(57, 79, 14, 2.5 + talkOpen * 4);
  } else if (who === 'listener') {
    // Swirling shadow tendrils
    ctx.strokeStyle = 'rgba(158, 91, 255, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.4;
      ctx.beginPath();
      ctx.arc(64, 64, 34 + (i % 2) * 10, a, a + 1.1);
      ctx.stroke();
    }
    const eyes = [
      [64, 52, 12, '#ffcf56'],
      [38, 66, 8.5, '#2cf4ff'],
      [90, 66, 8.5, '#2cf4ff'],
      [50, 84, 6.5, '#ff2ebd'],
      [78, 84, 6.5, '#ff2ebd'],
      [64, 96, 5, '#9e5bff'],
    ];
    eyes.forEach(([ex, ey, er, col], idx) => {
      const b = Math.sin(t * 1.4 + idx * 1.5) > -0.9 ? 1 : 0.12;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(ex, ey, er, er * 0.56 * b, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(ex, ey, er * 0.22, er * 0.46 * b, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (who === 'warden') {
    // THE HOLLOW WARDEN — Card-Throwing Stag-Skull Guardian (Detailed!)
    // Tattered royal woodland cloak
    ctx.fillStyle = '#120d1c';
    ctx.beginPath();
    ctx.moveTo(16, 128);
    ctx.lineTo(36, 78);
    ctx.lineTo(92, 78);
    ctx.lineTo(112, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Floating glowing playing card beside shoulder!
    ctx.save();
    ctx.translate(104, 88 + Math.sin(t * 4) * 3);
    ctx.rotate(0.22);
    ctx.fillStyle = '#f8f5ec';
    ctx.strokeStyle = '#ff2442';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-8, -12, 16, 24);
    ctx.strokeRect(-8, -12, 16, 24);
    ctx.fillStyle = '#ff2442';
    ctx.beginPath();
    ctx.moveTo(0, -5); ctx.lineTo(4, 0); ctx.lineTo(0, 5); ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Branched bone antlers
    ctx.strokeStyle = '#3b304d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(46, 42); ctx.lineTo(20, 12);
    ctx.moveTo(32, 26); ctx.lineTo(42, 12);
    ctx.moveTo(38, 34); ctx.lineTo(20, 32);
    ctx.moveTo(82, 42); ctx.lineTo(108, 12);
    ctx.moveTo(96, 26); ctx.lineTo(86, 12);
    ctx.moveTo(90, 34); ctx.lineTo(108, 32);
    ctx.stroke();

    // Sculpted ivory-obsidian stag skull mask
    const maskG = ctx.createLinearGradient(36, 28, 92, 108);
    maskG.addColorStop(0, '#2a2338');
    maskG.addColorStop(0.5, '#191424');
    maskG.addColorStop(1, '#0d0a14');
    ctx.fillStyle = maskG;
    ctx.strokeStyle = mood === 'bloody' ? '#ff2442' : '#ffcf56';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(90, 48);
    ctx.lineTo(82, 92);
    ctx.lineTo(64, 108);
    ctx.lineTo(46, 92);
    ctx.lineTo(38, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing gold/crimson eyes
    const eyeCol = mood === 'bloody' ? '#ff2442' : '#ffcf56';
    ctx.fillStyle = eyeCol;
    ctx.shadowColor = eyeCol;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(51, 60, 7, 10, -0.22, 0, Math.PI * 2);
    ctx.ellipse(77, 60, 7, 10, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Crimson fracture dripping down skull
    ctx.strokeStyle = '#ff1e3c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(77, 70);
    ctx.lineTo(74, 86);
    ctx.lineTo(79, 98);
    ctx.stroke();

    if (talkOpen) {
      ctx.fillStyle = '#ff2442';
      ctx.fillRect(54, 86, 20, 7);
    }
  } else if (who === 'duchess') {
    // THE BRIAR DUCHESS — Boss 2 (Porcelain Mask, Crimson Thorn Crown, Magenta Veils)
    // Flowing crimson-magenta veil collar
    const gownG = ctx.createLinearGradient(20, 78, 108, 128);
    gownG.addColorStop(0, '#5c0a2c');
    gownG.addColorStop(1, '#14050e');
    ctx.fillStyle = gownG;
    ctx.beginPath();
    ctx.moveTo(14, 128);
    ctx.quadraticCurveTo(32, 82, 64, 86);
    ctx.quadraticCurveTo(96, 82, 114, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ff2ebd';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Crown of glowing obsidian thorns & neon roses
    ctx.strokeStyle = '#ff2ebd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 46); ctx.lineTo(42, 18); ctx.lineTo(54, 38);
    ctx.lineTo(64, 12); ctx.lineTo(74, 38); ctx.lineTo(86, 18); ctx.lineTo(96, 46);
    ctx.stroke();

    // Cracked white porcelain aristocratic mask
    ctx.fillStyle = '#f2eef5';
    ctx.beginPath();
    ctx.ellipse(64, 65, 25, 31, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark crimson crack down left eye
    ctx.strokeStyle = '#e61938';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(52, 38); ctx.lineTo(56, 56); ctx.lineTo(50, 78);
    ctx.stroke();

    // Slanted magenta glowing eyes
    ctx.fillStyle = '#ff2ebd';
    ctx.shadowColor = '#ff2ebd';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(52, 60, 7, 4, -0.25, 0, Math.PI * 2);
    ctx.ellipse(76, 60, 7, 4, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Painted crimson lips
    ctx.fillStyle = '#e61938';
    ctx.beginPath();
    ctx.ellipse(64, 80, 9, talkOpen ? 5 : 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (who === 'sovereign') {
    // THE CANOPY SOVEREIGN — Final Boss (Eldritch Forest God with Halo of Burning Eyes)
    // Blazing crimson-gold halo ring
    ctx.strokeStyle = '#ffcf56';
    ctx.shadowColor = '#ff2442';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 58, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Abyssal horned silhouette
    ctx.fillStyle = '#07050c';
    ctx.strokeStyle = '#ff2442';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, 128);
    ctx.lineTo(36, 44);
    ctx.lineTo(50, 14);
    ctx.lineTo(64, 34);
    ctx.lineTo(78, 14);
    ctx.lineTo(92, 44);
    ctx.lineTo(106, 128);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Triple pairs of blazing eyes (gold center, crimson outer)
    const eyes = [
      [64, 50, 10, '#ffcf56'],
      [48, 66, 6.5, '#ff2442'],
      [80, 66, 6.5, '#ff2442'],
      [56, 78, 4.5, '#2cf4ff'],
      [72, 78, 4.5, '#2cf4ff'],
    ];
    eyes.forEach(([ex, ey, er, col]) => {
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(ex, ey, er, er * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#000000';
      ctx.fillRect(ex - 1.5, ey - er * 0.45, 3, er * 0.9);
    });

    // Jagged glowing maw when talking
    if (talkOpen) {
      ctx.fillStyle = '#ff1e3c';
      ctx.beginPath();
      ctx.moveTo(46, 94); ctx.lineTo(64, 105); ctx.lineTo(82, 94); ctx.lineTo(64, 90);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

// ============================================================================
// HIGH-DETAIL 2D OVERWORLD CHARACTER SPRITES (Walking Stride, Shaded Cloaks, Accessories)
// ============================================================================
export function renderDetailedOverworldSprite(ctx, ent, sprite, time, isMoving = false) {
  ctx.save();
  ctx.translate(ent.x, ent.y);

  const stride = isMoving ? Math.sin(time * 14) : 0;
  const bob = isMoving ? Math.abs(Math.sin(time * 14)) * -2.8 : Math.sin(time * 3.2 + ent.x * 0.03) * 1.1;

  // Soft dark ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 16, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (sprite === 'rowan') {
    // Animated boots/legs
    ctx.fillStyle = '#0d1018';
    ctx.fillRect(-7, 4 + stride * 3.5, 5.5, 8);
    ctx.fillRect(1.5, 4 - stride * 3.5, 5.5, 8);

    ctx.translate(0, bob);

    // Flowing cyan scarf tail behind cloak
    const tailSway = Math.sin(time * 6) * 2.5 + (ent.facing === 'right' ? -4 : ent.facing === 'left' ? 4 : 0);
    ctx.fillStyle = '#158fa6';
    ctx.beginPath();
    ctx.moveTo(4, -15);
    ctx.lineTo(12 + tailSway, -4);
    ctx.lineTo(7 + tailSway, -2);
    ctx.lineTo(1, -12);
    ctx.closePath();
    ctx.fill();

    // Shaded hooded traveler coat with collar folds & crimson cuff stain
    const coatG = ctx.createLinearGradient(-12, -20, 12, 8);
    coatG.addColorStop(0, '#222c42');
    coatG.addColorStop(1, '#0d111c');
    ctx.fillStyle = coatG;
    ctx.strokeStyle = 'rgba(44, 244, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-10, -18);
    ctx.lineTo(10, -18);
    ctx.lineTo(12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Belt & tiny crimson smear on right sleeve
    ctx.fillStyle = '#332924';
    ctx.fillRect(-10, -4, 20, 3);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(-2, -4.5, 4, 4);
    ctx.fillStyle = '#e61938';
    ctx.fillRect(8, -6, 3.5, 5);

    // Luminous cyan wrapped scarf
    ctx.fillStyle = '#2cf4ff';
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.roundRect(-11, -19, 22, 6, 3);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Head with shaded face & windswept dark hair
    ctx.fillStyle = '#e4eaf6';
    ctx.beginPath();
    ctx.arc(0, -28, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0a0d16';
    ctx.beginPath();
    ctx.arc(0, -30, 11.2, Math.PI * 0.9, Math.PI * 0.1);
    ctx.lineTo(10, -24);
    ctx.lineTo(5, -29);
    ctx.lineTo(0, -25);
    ctx.lineTo(-6, -29);
    ctx.lineTo(-11, -24);
    ctx.closePath();
    ctx.fill();

    if (ent.facing !== 'up') {
      const ox = ent.facing === 'left' ? -3 : ent.facing === 'right' ? 3 : 0;
      ctx.fillStyle = '#070910';
      ctx.fillRect(-5 + ox, -28, 3.5, 3.8);
      ctx.fillRect(2 + ox, -28, 3.5, 3.8);
      ctx.fillStyle = '#2cf4ff';
      ctx.fillRect(-4 + ox, -27, 1.8, 2);
      ctx.fillRect(3 + ox, -27, 1.8, 2);
    }
  } else if (sprite === 'marlowe') {
    // Boots
    ctx.fillStyle = '#110c1c';
    ctx.fillRect(-6, 4 + stride * 3, 4.5, 7);
    ctx.fillRect(2, 4 - stride * 3, 4.5, 7);

    ctx.translate(0, bob);

    // Shaded violet-obsidian trenchcoat with gold hem
    const coatG = ctx.createLinearGradient(-13, -18, 13, 8);
    coatG.addColorStop(0, '#2c1e45');
    coatG.addColorStop(1, '#100a1a');
    ctx.fillStyle = coatG;
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-14, 7);
    ctx.lineTo(-9, -19);
    ctx.lineTo(9, -19);
    ctx.lineTo(14, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold clasp & lapel lines
    ctx.fillStyle = '#ffcf56';
    ctx.beginPath();
    ctx.arc(0, -14, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Shadowed head & glowing amber eyes
    ctx.fillStyle = '#08060e';
    ctx.beginPath();
    ctx.arc(0, -26, 9.5, 0, Math.PI * 2);
    ctx.fill();
    if (ent.facing !== 'up') {
      const ox = ent.facing === 'left' ? -2.5 : ent.facing === 'right' ? 2.5 : 0;
      ctx.fillStyle = '#ffcf56';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 9;
      ctx.fillRect(-4.5 + ox, -27, 3.2, 2.6);
      ctx.fillRect(1.5 + ox, -27, 3.2, 2.6);
      ctx.shadowBlur = 0;
    }

    // Crooked wide-brimmed ranger hat + gold buckle
    ctx.fillStyle = '#181129';
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -33, 18, 5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9, -33);
    ctx.lineTo(3, -49);
    ctx.lineTo(10, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(-2, -37, 5, 4);

    // Ornate swinging brass lantern with pulsing warm halo!
    const lx = ent.facing === 'left' ? -17 : 17;
    const sway = Math.sin(time * 4.2) * 2;
    const aura = ctx.createRadialGradient(lx + sway, -10, 2, lx + sway, -10, 28);
    aura.addColorStop(0, 'rgba(255, 224, 120, 0.55)');
    aura.addColorStop(1, 'rgba(255, 207, 86, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(lx + sway, -10, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3b0';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 14;
    ctx.fillRect(lx + sway - 3.5, -15, 7, 10);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#241c14';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx + sway - 3.5, -15, 7, 10);
  } else if (sprite === 'vex') {
    ctx.translate(0, bob);
    // Cloak & walking stick
    ctx.strokeStyle = '#5c426e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, 10); ctx.lineTo(18, -18);
    ctx.stroke();
    ctx.fillStyle = '#27173d';
    ctx.beginPath();
    ctx.moveTo(-11, 8); ctx.lineTo(-8, -16); ctx.lineTo(8, -16); ctx.lineTo(11, 8);
    ctx.closePath();
    ctx.fill();
    // Spotted magenta cap
    ctx.fillStyle = '#e01b9c';
    ctx.shadowColor = '#ff2ebd';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.ellipse(0, -23, 22, 13, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2cf4ff';
    ctx.beginPath();
    ctx.arc(-9, -27, 3, 0, Math.PI * 2);
    ctx.arc(7, -29, 3.5, 0, Math.PI * 2);
    ctx.arc(0, -25, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.5, -14, 3, 0, Math.PI * 2);
    ctx.arc(4.5, -14, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.fillRect(-5, -15, 1.8, 1.8);
    ctx.fillRect(4, -15, 1.8, 1.8);
  } else if (sprite === 'gideon') {
    ctx.translate(0, bob);
    ctx.fillStyle = '#1f2e3b';
    ctx.beginPath();
    ctx.roundRect(-11, -18, 22, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#d5dde8';
    ctx.beginPath();
    ctx.arc(0, -26, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#edf2f7';
    ctx.fillRect(-10, -34, 20, 6);
    ctx.fillStyle = '#e61938';
    ctx.fillRect(3, -33, 5, 4);
    ctx.strokeStyle = '#2cf4ff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-8, -28, 7, 5);
    ctx.strokeRect(1, -28, 7, 5);
  } else if (sprite === 'listener') {
    ctx.translate(0, Math.sin(time * 2.2) * 4);
    ctx.strokeStyle = 'rgba(158, 91, 255, 0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -24, 18, time, time + 4.2);
    ctx.stroke();
    [[-10, -22, '#2cf4ff'], [10, -22, '#2cf4ff'], [0, -33, '#ffcf56'], [0, -14, '#ff2ebd']].forEach(([x, y, c]) => {
      ctx.fillStyle = c;
      ctx.shadowColor = c;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(x, y, 5.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (sprite === 'snare_maw') {
    ctx.translate(0, Math.sin(time * 6) * 2);
    ctx.fillStyle = '#140817';
    ctx.strokeStyle = '#ff2442';
    ctx.shadowColor = '#ff2442';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -14, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2cf4ff';
    ctx.fillRect(-9, -19, 5, 4);
    ctx.fillRect(4, -19, 5, 4);
    ctx.strokeStyle = '#ff2442';
    ctx.beginPath();
    ctx.moveTo(-10, -8); ctx.lineTo(-4, -4); ctx.lineTo(0, -8); ctx.lineTo(4, -4); ctx.lineTo(10, -8);
    ctx.stroke();
  } else if (sprite === 'warden') {
    // Detailed Boss 1 Overworld Sprite: The Hollow Warden + orbiting glowing cards!
    ctx.translate(0, Math.sin(time * 2.4) * 3);
    ctx.fillStyle = '#120d1c';
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-22, 12); ctx.lineTo(-15, -40); ctx.lineTo(15, -40); ctx.lineTo(22, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing lantern core
    ctx.fillStyle = '#2cf4ff';
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(0, -18, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Antlers
    ctx.strokeStyle = '#3b304d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, -56); ctx.lineTo(-28, -82);
    ctx.moveTo(10, -56); ctx.lineTo(28, -82);
    ctx.stroke();

    // Stag skull mask + glowing eyes
    ctx.fillStyle = '#1e182b';
    ctx.strokeStyle = '#ffcf56';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -72); ctx.lineTo(16, -54); ctx.lineTo(11, -34); ctx.lineTo(0, -28); ctx.lineTo(-11, -34); ctx.lineTo(-16, -54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf56';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(-6, -52, 3.6, 0, Math.PI * 2);
    ctx.arc(6, -52, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Two orbiting glowing throwing cards!
    for (let i = 0; i < 2; i++) {
      const a = time * 2.2 + i * Math.PI;
      const cx = Math.cos(a) * 34;
      const cy = -34 + Math.sin(a) * 10;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = '#f8f5ec';
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-4, -6, 8, 12);
      ctx.strokeRect(-4, -6, 8, 12);
      ctx.restore();
    }
  } else if (sprite === 'duchess') {
    // Detailed Boss 2 Overworld Sprite: The Briar Duchess
    ctx.translate(0, Math.sin(time * 2.6) * 3.5);
    ctx.fillStyle = '#38081d';
    ctx.strokeStyle = '#ff2ebd';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-26, 12); ctx.quadraticCurveTo(-16, -24, -10, -40);
    ctx.lineTo(10, -40); ctx.quadraticCurveTo(16, -24, 26, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Porcelain mask + thorn crown
    ctx.fillStyle = '#f2eef5';
    ctx.beginPath();
    ctx.ellipse(0, -52, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff2ebd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -62); ctx.lineTo(-8, -76); ctx.lineTo(0, -64); ctx.lineTo(8, -76); ctx.lineTo(14, -62);
    ctx.stroke();
    ctx.fillStyle = '#ff2ebd';
    ctx.shadowColor = '#ff2ebd';
    ctx.shadowBlur = 12;
    ctx.fillRect(-6, -54, 4, 2.5);
    ctx.fillRect(2, -54, 4, 2.5);
  } else if (sprite === 'sovereign') {
    // Detailed Final Boss Overworld Sprite: The Canopy Sovereign
    ctx.translate(0, Math.sin(time * 2.0) * 4);
    ctx.strokeStyle = '#ffcf56';
    ctx.shadowColor = '#ff2442';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -54, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#090612';
    ctx.strokeStyle = '#ff2442';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-30, 14); ctx.lineTo(-20, -60); ctx.lineTo(-10, -86);
    ctx.lineTo(0, -68); ctx.lineTo(10, -86); ctx.lineTo(20, -60); ctx.lineTo(30, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffcf56';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(0, -54, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff2442';
    ctx.beginPath();
    ctx.arc(-9, -43, 3, 0, Math.PI * 2);
    ctx.arc(9, -43, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
