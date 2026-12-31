// ============================================================================
// WOODLANDS — Enhanced Undertale / Deltarune-Style Pixel-Art Renderer
// Crisp nearest-neighbor offscreen pixel grids (imageSmoothingEnabled = false),
// expressive RPG proportions, multi-tone shading, neon glow, and crimson accents.
// ============================================================================

const spriteCache = new Map();

/**
 * Compiles an ASCII pixel matrix + color palette into a crisp offscreen canvas.
 * '.' or ' ' = transparent.
 */
export function bakePixelGrid(cacheKey, rows, palette) {
  if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey);
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  }
  spriteCache.set(cacheKey, c);
  return c;
}

export function drawPixelCanvas(ctx, pxCanvas, dx, dy, scale, flipX = false) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(dx), Math.round(dy));
  if (flipX) ctx.scale(-1, 1);
  const w = Math.round(pxCanvas.width * scale);
  const h = Math.round(pxCanvas.height * scale);
  ctx.drawImage(pxCanvas, Math.round(-w * 0.5), Math.round(-h), w, h);
  ctx.restore();
}

// ============================================================================
// SHARED INDIE-RPG PALETTE ("VOID & VIBRANCE" + UNDERTALE/DELTARUNE CLARITY)
// ============================================================================
const P = {
  // Outlines & darks
  k: '#06070c', // Deep ink outline
  o: '#121521', // Dark obsidian
  d: '#1d2336', // Dark cloak mid
  m: '#2d3752', // Cloak highlight
  s: '#3e4d6e', // Cloak rim
  // Skin / bone / ivory
  w: '#f5f4ee', // Pure highlight white
  i: '#e4ddd1', // Warm pale skin / bone
  n: '#c4b8a8', // Shaded skin / bone
  t: '#8f8275', // Deep shadow skin
  // Hair & browns
  h: '#131622', // Deep dark hair
  b: '#3b2b22', // Leather / boot mid
  u: '#594032', // Leather highlight
  // Bioluminescent Cyan (Rowan scarf / magic)
  C: '#2cf4ff', // Neon cyan bright
  c: '#12a3b8', // Cyan mid
  q: '#0a5e70', // Cyan dark
  // Luminous Gold (Marlowe lantern / halo)
  G: '#ffcf56', // Bright gold
  g: '#d4962a', // Warm gold mid
  y: '#fff4b5', // Lantern flame core
  // Violet / Indigo (Marlowe coat / Shrine)
  V: '#9e5bff', // Electric violet
  v: '#342254', // Dark violet coat
  p: '#221538', // Deep violet shadow
  // Magenta (Vex / Duchess)
  M: '#ff2ebd', // Neon magenta
  e: '#a81475', // Magenta mid
  f: '#59093c', // Dark magenta
  // Vivid Crimson (Blood & danger)
  R: '#ff2442', // Bright crimson blood
  r: '#b80f2a', // Deep blood
  x: '#6e0717', // Dark coagulated red
  // Forest green (Gideon / moss)
  E: '#36614d', // Moss / parka
  a: '#203d31', // Dark moss / parka
  L: '#63e6a8', // Bright glowing moss
};

// ============================================================================
// OVERWORLD PIXEL SPRITES (Stylized Undertale / Deltarune Proportions!)
// ============================================================================

// ROWAN (Protagonist — Kris/Frisk-inspired hooded traveler, cyan scarf, crimson sleeve cuff)
const ROWAN_IDLE = [
  '......kkkkkk......',
  '....kkddddddkk....',
  '...kddmmmmmmddk...',
  '..kdmhhhhhhhhmdk..',
  '..kdhhhhhhhhhhdk..',
  '..kdhhiiihhiihdk..',
  '..kdhiiCiiiCihdk..',
  '...kmiiiiiiiimk...',
  '...kkcCCCCCCckk...',
  '..kCCcCCCCCCcCCk..',
  '.kCCqkdmmmmmkqCCk.',
  '.kCqkddmddmddkqk..',
  '..kkddmddGdmddkk..',
  '...kddmmmmmmdRkk..',
  '...kddooodooodk...',
  '...kdodddoddddk...',
  '....kddk..kddk....',
  '....kbbk..kbbk....',
  '....kbbk..kbbk....',
  '....kkkk..kkkk....',
];

const ROWAN_STEP1 = [
  '......kkkkkk......',
  '....kkddddddkk....',
  '...kddmmmmmmddk...',
  '..kdmhhhhhhhhmdk..',
  '..kdhhhhhhhhhhdk..',
  '..kdhhiiihhiihdk..',
  '..kdhiiCiiiCihdk..',
  '...kmiiiiiiiimk...',
  '...kkcCCCCCCckk...',
  '.kCCCcCCCCCCcCCk..',
  'kCCqkddmmmmmkqCCk.',
  '.kkkdddmddmddkqk..',
  '...kddmddGdmddkk..',
  '...kddmmmmmmdRkk..',
  '...kddooodooodk...',
  '...kddkddodddk....',
  '...kbbk...kddk....',
  '...kkkk...kbbk....',
  '..........kkkk....',
  '..................',
];

const ROWAN_STEP2 = [
  '......kkkkkk......',
  '....kkddddddkk....',
  '...kddmmmmmmddk...',
  '..kdmhhhhhhhhmdk..',
  '..kdhhhhhhhhhhdk..',
  '..kdhhiiihhiihdk..',
  '..kdhiiCiiiCihdk..',
  '...kmiiiiiiiimk...',
  '...kkcCCCCCCckk...',
  '..kCCcCCCCCCcCCk..',
  '.kCCqkdmmdmmkqCCk.',
  '.kCqkddmddmddkqk..',
  '..kkddmddGdmddkk..',
  '...kddmmmmmmdRkk..',
  '...kddooodooodk...',
  '....kddoddkddk....',
  '....kddk...kbbk...',
  '....kbbk...kkkk...',
  '....kkkk..........',
  '..................',
];

// MARLOWE (Companion — Deltarune-style crooked witch-ranger hat, glowing amber eyes & swinging lantern)
const MARLOWE_IDLE = [
  '........kkk.......',
  '.......kvvvk......',
  '......kvvppk......',
  '.....kvvvvppk.....',
  '....kkGGGGGkk.....',
  '..kkvvvvvvvvvkk...',
  '.kGGvvvvvvvvvGGk..',
  '..kkkkkkkkkkkpk...',
  '....kkoooooook....',
  '....koGGooGGok....',
  '....koooooooGk....',
  '...kkvvGvvGvvkk...',
  '..kvvvpvGGvpvvvk..',
  '..kvvppvvvvppvvk.k',
  '..kvppvvvvvvppvkgk',
  '..kvppvvvvvvppkGyG',
  '...kppvvvvvvppkGyG',
  '...kppk....kppkgGk',
  '...kbbk....kbbk.k.',
  '...kkkk....kkkk...',
];

const MARLOWE_STEP1 = [
  '........kkk.......',
  '.......kvvvk......',
  '......kvvppk......',
  '.....kvvvvppk.....',
  '....kkGGGGGkk.....',
  '..kkvvvvvvvvvkk...',
  '.kGGvvvvvvvvvGGk..',
  '..kkkkkkkkkkkpk...',
  '....kkoooooook....',
  '....koGGooGGok....',
  '....koooooooGk....',
  '...kkvvGvvGvvkk...',
  '..kvvvpvGGvpvvvk..',
  '..kvvppvvvvppvvk.k',
  '..kvppvvvvvvppvkgk',
  '..kvppvvvvvvppkGyG',
  '...kppvvvvvvppkGyG',
  '..kbbk.....kppkgGk',
  '..kkkk.....kbbk.k.',
  '...........kkkk...',
];

const MARLOWE_STEP2 = [
  '........kkk.......',
  '.......kvvvk......',
  '......kvvppk......',
  '.....kvvvvppk.....',
  '....kkGGGGGkk.....',
  '..kkvvvvvvvvvkk...',
  '.kGGvvvvvvvvvGGk..',
  '..kkkkkkkkkkkpk...',
  '....kkoooooook....',
  '....koGGooGGok....',
  '....koooooooGk....',
  '...kkvvGvvGvvkk...',
  '..kvvvpvGGvpvvvk..',
  '..kvvppvvvvppvvk.k',
  '..kvppvvvvvvppvkgk',
  '..kvppvvvvvvppkGyG',
  '...kppvvvvvvppkGyG',
  '...kppk.....kbbkGk',
  '...kbbk.....kkkkk.',
  '...kkkk...........',
];

// SPORE-MOUTH VEX (Quirky glowing magenta/cyan mushroom gremlin!)
const VEX_IDLE = [
  '.....kkkkkkkk.....',
  '...kkMMCCMMMMkk...',
  '..kMMCCMMMMCCMMk..',
  '.kMMMMMMeMMMMMMMk.',
  'kMMCCMMeeeMMCCMMMk',
  'kMMMMeeeeeeMMMMMMk',
  '.kffcccccccccccffk',
  '..kkkoooooooookkk.',
  '....koCCoooCCok...',
  '....koooMMMooook..',
  '...kkpvvvpvvvpkk..',
  '..kpvvEEpvvEEvvpk.',
  '..kpvEEvvvvvEEvpk.',
  '...kpvvvvvvvvvpk..',
  '...kppvkkkkvvppk..',
  '....kppk..kppk....',
  '....kbbk..kbbk....',
  '....kkkk..kkkk....',
];

// GIDEON (Terrified lost hiker with cracked cyan glasses & bloody bandage)
const GIDEON_IDLE = [
  '.....kkkkkk.......',
  '....khhhhhhk......',
  '...khwwwwRwhk.....',
  '...khwwwwRwhk.....',
  '...kCwwCCwwCk.....',
  '...kCikCCkiCk.....',
  '...kkiiiiiiikk....',
  '....kmiiiimk......',
  '...kkEEaaEEkk.....',
  '..kEEEaEEaEEEk....',
  '..kEEaaEEaaEEk....',
  '..kEEaaRRaaEEk....',
  '...kEaaaaaaEk.....',
  '...kaadkkdaak.....',
  '....kddk.kddk.....',
  '....kbbk.kbbk.....',
  '....kkkk.kkkk.....',
];

// SNARE-MAW (Feral thorny root-hound)
const SNAREMAW_IDLE = [
  '.............kkkk.....',
  '.......kk..kkookk.....',
  '.....kkookkootoook....',
  '...kkootootootCCook...',
  '..kootooiiiootCCoook..',
  '.koootoiiiiiitoooooRk.',
  'kootooootiiitootoRwwRk',
  'kkooooootoootoootoRRk.',
  '..kootoootoootoootkk..',
  '..kootk..kootk.kootk..',
  '..kttk....kttk..kttk..',
  '..kkkk....kkkk..kkkk..',
];

// ============================================================================
// BOSS SPRITES (Big Expressive Deltarune / Undertale Boss Scale!)
// ============================================================================

// BOSS I: THE HOLLOW WARDEN (Stag-skull, branched antlers, cyan ribcage lantern, crimson tears)
const WARDEN_SPRITE = [
  '..k.....k..............k.....k..',
  '...k...k..k..........k..k...k...',
  '....kk.k.k............k.k.kk....',
  '.....kk.k....kkkkkk....k.kk.....',
  '......kk...kkiiwwiikk...kk......',
  '.......kk.kiiwwiiwwiik.kk.......',
  '........kkiiwkkiiwkkiiik........',
  '.........kiikGGiikGGiik.........',
  '.........kiikGGiikGGiik.........',
  '.........kiiRRiiiiRRiik.........',
  '..........kiiRikikRiik..........',
  '.........kkiiRiiiiRiikk.........',
  '......kkkGGkkiiwwiikkGGkkk......',
  '....kkvvvppvvkkkkkkvvppvvvkk....',
  '...kvvvppvvppkiooikppvvppvvvk...',
  '..kvvppvvppvvkiCCikvvppvvppvvk..',
  '..kvpvvppvvppkCyCykppvvppvvpvk..',
  '.kvvpvvppvvppkiCCikppvvppvvpvvk.',
  '.kvk.kvppvvppkiooikppvvppvk.kvk.',
  '.kk..kvppvvppkkkkkkppvvppvk..kk.',
  '.....kvppvvppvvGGvvppvvppvk.....',
  '.....kvppvvppvvvvvvppvvppvk.....',
  '....kvvppvvppvvvvvvppvvppvvk....',
  '....kvvppvvvvvvkkvvvvvvppvvk....',
  '....kvppvvvvk..kk..kvvvvppvk....',
  '....kppvvvk..........kvvvppk....',
  '....kppvvk............kvvppk....',
  '....kkkkk..............kkkkk....',
];

// BOSS II: THE BRIAR DUCHESS (Porcelain mask, neon magenta rose crown, crimson gown & thorns)
const DUCHESS_SPRITE = [
  '.............kk.............',
  '.........k...kM...k.........',
  '.......k.kM..kM..Mk.k.......',
  '.......kMMkkkMMkkkMMk.......',
  '........kkppppppppkk........',
  '........kpwwwwwwwwpk........',
  '.......kpwwRwwwwwwwpk.......',
  '.......kpwMMwRwwMMwpk.......',
  '.......kpwwwRwwwwwwpk.......',
  '........kpwwRwwRRwpk........',
  '.........kkpwwwwpkk.........',
  '.......kkrrkkkkkkrrkk.......',
  '.....kkrrrMrrrrrrMrrrkk.....',
  '....krrrxxrrrrrrrrxxrrrk....',
  '...krrxxrrMMrrrrMMrrxxrrk...',
  '..krrx.krrrrrMMrrrrrk.xrrk..',
  '..kMk..krrxxrrrrxxrrk..kMk..',
  '.......krrxxrrrrxxrrk.......',
  '......krrrxxrrrrxxrrrk......',
  '.....krrrrxrrrrrrxrrrrk.....',
  '....krrrxxrrrrrrrrxxrrrk....',
  '...krrrxxrrxrrrrxrrxxrrrk...',
  '..krrxxxrrxxrrrrxxrrxxxrrk..',
  '..kMxxxxrrxxxrrxxxrrxxxxMk..',
  '..kkkkkkkkkkkkkkkkkkkkkkkk..',
];

// FINAL BOSS: THE CANOPY SOVEREIGN (Immense obsidian wings, golden halo, 5 burning eyes, crimson mantle)
const SOVEREIGN_SPRITE = [
  '...............GG...............',
  '...........GGG.GG.GGG...........',
  '.........GG...k..k...GG.........',
  '.kk.....G..k..k..k..k..G.....kk.',
  '..kkk..G...kk.k..k.kk...G..kkk..',
  '...kkkkG....kkkoookkk....Gkkkk..',
  '.kkkkkkkG..kkoooooookk..Gkkkkkkk',
  '..kkkkkkkGkooGGooGGookGkkkkkkk..',
  '...kkkoookkooRRooRRookkoookkk...',
  '....kkoooookkoCooCokkkoooook....',
  '.....kkkoookkoooooookkoookk.....',
  '......kkkoookkRkkRkkkoookk......',
  '.......kkvppkvvGGvvkpvvkk.......',
  '........kvppvvpGGpvvppvk........',
  '........kvppvvpRRpvvppvk........',
  '.......kvvppvvpRRpvvppvvk.......',
  '.......kvppvvvppppvvvppvk.......',
  '......kvppvvRvvppvvRvvppvk......',
  '......kvppvRRvvppvvRRvppvk......',
  '.....kvppvvRvvvkkvvvRvvppvk.....',
  '.....kvppvvvvk....kvvvvppvk.....',
  '.....kppRvvvk......kvvvRppk.....',
  '.....kppRvvk........kvvRppk.....',
  '.....kkkkkk..........kkkkkk.....',
];

// ============================================================================
// ENVIRONMENT PIXEL PROPS (Gnarled Obsidian Trees & Bioluminescent Mushrooms!)
// ============================================================================

const PIXEL_TREE = [
  '..........k.......k..........',
  '......k...k..k.k..k...k......',
  '....k..k..kk.k.k.kk..k..k....',
  '..k..kk.kk.kk.k.kk.kk.kk..k..',
  '...kk..kkk..kkokk..kkk..kk...',
  '....kkk..kkoooooookk..kkk....',
  '..k...kkkoooddddoookkk...k...',
  '...kk..kooddLddLddook..kk....',
  '.....kkkoooddddddoookkk......',
  '.......kkooddGGddookk........',
  '.........kooddGddook.........',
  '.........kooddddook..........',
  '.........koodGGdook..........',
  '........koooddddoook.........',
  '.......kooddGddGddook........',
  '......koooddddddddoook.......',
  '....kkoodddooookoodddookk....',
  '..kkooddookk....kkooddookk...',
  '.koodookk..........kkoodook..',
  'kk..kk................kk..kk.',
];

const PIXEL_MUSHROOMS = [
  '.......kkkkkk........',
  '.....kkCCCCCCkk......',
  '....kCCwwCCwwCCk.....',
  '...kCCCCCCCCCCCCk....',
  '...kccqqqqqqqqcck....',
  '..kk.kkoovvvookk.kk..',
  '.kMMk..kovvvok..kVVk.',
  'kMwwMk.kovvvok.kVwwVk',
  'kMMMMk.kovvvok.kVVVVk',
  '.kefk..kovvvok..kvpk.',
  '..kpk..kovvvok..kpk..',
  '.kkpkkkoovvvookkkpkk.',
  'kEEEEEoovvvvvvvoEEEEk',
  '.kkkkkkkkkkkkkkkkkkk.',
];

// ============================================================================
// EXPRESSIVE PIXEL-ART DIALOGUE PORTRAITS (Undertale / Deltarune Spirit!)
// ============================================================================
export function renderDetailedPortrait(ctx, who, mood, t, talkOpen) {
  const w = ctx.canvas.width || 256;
  const h = ctx.canvas.height || 256;

  ctx.fillStyle = '#030408';
  ctx.fillRect(0, 0, w, h);

  // Crisp pixel grid size (32x32 scaled to canvas!)
  const G = 32;
  const px = w / G;
  const blink = Math.sin(t * 0.9) > -0.93;
  const bob = Math.round(Math.sin(t * 3.0) * 0.5);

  const put = (x, y, rw, rh, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.floor(x * px), Math.floor((y + bob) * px), Math.ceil(rw * px), Math.ceil(rh * px));
  };

  // Subtle Undertale-style dark glow behind portrait
  const rimCols = {
    rowan: mood === 'bloody' ? 'rgba(230,25,56,0.34)' : 'rgba(44,244,255,0.22)',
    marlowe: mood === 'angry' ? 'rgba(255,36,66,0.32)' : 'rgba(255,207,86,0.24)',
    vex: 'rgba(255,46,189,0.28)',
    gideon: 'rgba(44,244,255,0.22)',
    listener: 'rgba(158,91,255,0.32)',
    warden: 'rgba(255,207,86,0.28)',
    duchess: 'rgba(255,46,189,0.32)',
    sovereign: 'rgba(255,30,60,0.38)',
  };
  const rg = ctx.createRadialGradient(w * 0.5, h * 0.55, w * 0.08, w * 0.5, h * 0.55, w * 0.55);
  rg.addColorStop(0, rimCols[who] || 'rgba(44,244,255,0.2)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  if (who === 'rowan') {
    // Hooded cloak outline & folds (classic stylized RPG protagonist like Kris!)
    put(6, 5, 20, 27, '#080a10');
    put(7, 6, 18, 26, '#1d2336');
    put(8, 7, 16, 25, '#2b3550');
    put(9, 9, 14, 15, '#070910'); // Deep hood shadow
    // Face
    put(10, 11, 12, 11, '#e8e2d6');
    put(11, 21, 10, 2, '#c9bfb0');
    // Tousled dark bangs shading top of face
    put(9, 8, 14, 5, '#0d101a');
    put(10, 12, 3, 3, '#0d101a');
    put(14, 12, 2, 2, '#0d101a');
    put(19, 12, 3, 3, '#0d101a');
    put(11, 9, 10, 1, '#2d3b59'); // Rim highlight on hair
    // Expressive pixel eyes
    if (blink) {
      const eh = mood === 'shocked' ? 3 : 2;
      put(11, 15, 3, eh, '#06070c');
      put(18, 15, 3, eh, '#06070c');
      put(12, 15, 2, Math.max(1, eh - 1), '#2cf4ff');
      put(19, 15, 2, Math.max(1, eh - 1), '#2cf4ff');
      put(12, 15, 1, 1, '#ffffff');
      put(19, 15, 1, 1, '#ffffff');
    } else {
      put(11, 16, 3, 1, '#06070c');
      put(18, 16, 3, 1, '#06070c');
    }
    // Blood smudge on cheek when bloody/shocked
    if (mood === 'bloody' || mood === 'shocked') {
      put(19, 18, 3, 1, '#ff2442');
      put(20, 19, 1, 2, '#b80f2a');
    }
    // Mouth
    put(14, 20, 4, talkOpen ? 2 : 1, '#121521');
    // Luminous cyan wrapped scarf
    put(7, 23, 18, 6, '#0a5e70');
    put(8, 24, 16, 4, '#12a3b8');
    put(9, 24, 14, 2, '#2cf4ff');
    put(19, 28, 4, 4, '#12a3b8');
    put(20, 28, 2, 4, '#2cf4ff');
  } else if (who === 'marlowe') {
    // Crooked wide-brimmed ranger/witch hat + brass buckle (Deltarune Ralsei-rogue energy!)
    put(13, 2, 7, 3, '#171126');
    put(11, 4, 10, 4, '#241a3b');
    put(9, 8, 14, 3, '#332452');
    put(9, 10, 14, 2, '#d4962a'); // Gold hatband
    put(14, 9, 4, 3, '#ffcf56');  // Brass buckle
    put(15, 10, 2, 1, '#171126');
    put(3, 11, 26, 3, '#171126'); // Wide hat brim
    put(4, 12, 24, 1, '#ffcf56'); // Gold brim edge
    // Shadowed face under brim
    put(9, 14, 14, 9, '#08070f');
    // Glowing amber/crimson pixel eyes
    const ec = mood === 'angry' ? '#ff2442' : '#ffcf56';
    if (blink) {
      if (mood === 'shocked') {
        put(11, 16, 3, 3, ec);
        put(18, 16, 3, 3, ec);
        put(12, 17, 1, 1, '#08070f');
        put(19, 17, 1, 1, '#08070f');
      } else {
        put(11, 16, 3, 2, ec);
        put(18, 16, 3, 2, ec);
        put(12, 16, 1, 1, '#fff6c2');
        put(19, 16, 1, 1, '#fff6c2');
      }
    } else {
      put(11, 17, 3, 1, ec);
      put(18, 17, 3, 1, ec);
    }
    // Cheeky pixel smirk / mouth
    const mc = mood === 'bloody' ? '#ff2442' : '#ffcf56';
    if (mood === 'smirk') {
      put(13, 20, 5, 1, mc);
      put(18, 19, 2, 1, mc);
      if (talkOpen) put(14, 21, 4, 1, mc);
    } else {
      put(13, 20, 6, talkOpen ? 2 : 1, mc);
    }
    // High-collared violet coat + gold clasp
    put(5, 23, 22, 9, '#191129');
    put(7, 23, 18, 9, '#2b1e45');
    put(8, 23, 3, 5, '#ffcf56'); // Collar trim
    put(21, 23, 3, 5, '#ffcf56');
    put(14, 26, 4, 3, '#ffcf56'); // Brass clasp
  } else if (who === 'vex') {
    // Big bouncy spotted magenta mushroom cap + glowing cyan gills
    put(4, 4, 24, 11, '#a81475');
    put(6, 3, 20, 10, '#ff2ebd');
    put(8, 5, 3, 3, '#2cf4ff');
    put(15, 4, 4, 3, '#2cf4ff');
    put(22, 6, 3, 3, '#2cf4ff');
    put(6, 14, 20, 3, '#12a3b8'); // Cyan gills
    put(8, 15, 16, 1, '#2cf4ff');
    // Goofy shadowy face & huge glowing eyes + jagged toothy grin
    put(9, 17, 14, 9, '#130b1f');
    put(11, 18, 3, 3, '#ffffff');
    put(18, 18, 3, 3, '#ffffff');
    put(12, 19, 1, 1, '#000000');
    put(19, 19, 1, 1, '#000000');
    put(11, 22, 10, talkOpen ? 3 : 2, '#ff2ebd');
    put(12, 22, 2, 1, '#ffffff');
    put(16, 22, 2, 1, '#ffffff');
    put(20, 22, 1, 1, '#ffffff');
    // Mossy robe
    put(7, 26, 18, 6, '#203d31');
    put(9, 26, 14, 6, '#36614d');
  } else if (who === 'gideon') {
    put(8, 6, 16, 18, '#d9cfc2');
    put(8, 6, 16, 4, '#241c17'); // Messy hair
    // Bloody head bandage
    put(8, 9, 16, 4, '#f0eee9');
    put(18, 10, 4, 2, '#ff2442');
    put(19, 12, 2, 1, '#b80f2a');
    // Cracked cyan-rimmed glasses
    put(9, 14, 6, 4, '#2cf4ff');
    put(17, 14, 6, 4, '#2cf4ff');
    put(10, 15, 4, 2, '#101824');
    put(18, 15, 4, 2, '#101824');
    put(11, 15, 2, 2, '#ffffff');
    put(19, 15, 2, 2, '#ffffff');
    put(15, 15, 2, 1, '#2cf4ff');
    put(13, 21, 6, talkOpen ? 2 : 1, '#121521');
    put(5, 24, 22, 8, '#203d31');
    put(8, 24, 3, 8, '#594032');
    put(21, 24, 3, 8, '#594032');
  } else if (who === 'warden') {
    // Stylized Undertale-boss stag skull mask + antlers + glowing amber eyes + crimson tears
    put(4, 2, 2, 7, '#59486b'); put(6, 5, 4, 2, '#59486b'); put(2, 4, 3, 2, '#59486b');
    put(26, 2, 2, 7, '#59486b'); put(22, 5, 4, 2, '#59486b'); put(27, 4, 3, 2, '#59486b');
    // Ivory skull
    put(9, 7, 14, 15, '#e4ddd1');
    put(11, 21, 10, 4, '#c4b8a8');
    put(10, 8, 12, 2, '#f5f4ee');
    // Hollow sockets + burning amber eyes
    put(11, 12, 4, 4, '#08070f');
    put(17, 12, 4, 4, '#08070f');
    const wec = mood === 'bloody' ? '#ff2442' : '#ffcf56';
    put(12, 13, 2, 2, wec);
    put(18, 13, 2, 2, wec);
    // Dripping crimson tears
    put(12, 16, 2, 5, '#ff2442');
    put(18, 16, 2, 6, '#ff2442');
    if (talkOpen) put(13, 22, 6, 2, '#08070f');
    // Coat & glowing cyan ribcore peek
    put(5, 25, 22, 7, '#1d142e');
    put(13, 26, 6, 5, '#2cf4ff');
  } else if (who === 'duchess') {
    // Thorn rose crown
    put(7, 3, 2, 5, '#a81475'); put(15, 2, 2, 6, '#ff2ebd'); put(23, 3, 2, 5, '#a81475');
    put(9, 5, 3, 3, '#ff2ebd'); put(20, 5, 3, 3, '#ff2ebd');
    put(8, 7, 16, 2, '#3b0924');
    // Cracked white porcelain mask
    put(9, 9, 14, 15, '#f5f4ee');
    put(10, 10, 12, 13, '#e8e2eb');
    // Crimson crack
    put(12, 9, 1, 6, '#ff2442');
    put(11, 15, 1, 6, '#ff2442');
    // Glowing magenta eyes & crimson lips
    put(11, 14, 4, 2, '#ff2ebd');
    put(17, 14, 4, 2, '#ff2ebd');
    put(13, 20, 6, talkOpen ? 2 : 1, '#e61938');
    put(5, 24, 22, 8, '#59093c');
    put(8, 24, 16, 8, '#8a0f32');
  } else if (who === 'sovereign') {
    // Golden pixel halo
    put(7, 2, 18, 2, '#ffcf56');
    put(5, 4, 2, 14, '#ffcf56');
    put(25, 4, 2, 14, '#ffcf56');
    put(15, 0, 2, 4, '#fff4b5');
    // Shadow horned head
    put(9, 6, 14, 18, '#08060f');
    put(8, 4, 3, 5, '#1d142e');
    put(21, 4, 3, 5, '#1d142e');
    // Five burning pixel eyes
    put(14, 10, 4, 3, '#ffcf56'); put(15, 10, 2, 3, '#000');
    put(10, 14, 4, 2, '#ff2442'); put(18, 14, 4, 2, '#ff2442');
    put(11, 18, 3, 2, '#2cf4ff'); put(18, 18, 3, 2, '#2cf4ff');
    if (talkOpen) put(12, 21, 8, 3, '#ff2442');
    put(5, 24, 22, 8, '#140b21');
    put(9, 25, 2, 6, '#ff2442');
    put(21, 25, 2, 6, '#ff2442');
  } else {
    // THE LISTENER — Cluster of blinking glowing pixel eyes in the dark!
    const eyes = [
      [13, 10, 6, 3, '#ffcf56'],
      [7, 15, 5, 2, '#2cf4ff'],
      [20, 15, 5, 2, '#2cf4ff'],
      [10, 20, 4, 2, '#ff2ebd'],
      [18, 20, 4, 2, '#ff2ebd'],
    ];
    eyes.forEach(([x, y, ew, eh, col], i) => {
      const open = Math.sin(t * 1.4 + i * 1.5) > -0.9;
      put(x, y, ew, open ? eh : 1, col);
      if (open) put(x + Math.floor(ew / 2), y, 1, eh, '#000000');
    });
  }
}

// ============================================================================
// OVERWORLD ANIMATED PIXEL SPRITES (Crisp 3-Frame Walk Cycles + Lantern Glow!)
// ============================================================================
export function renderDetailedOverworldSprite(ctx, ent, sprite, time, isMoving = false) {
  ctx.save();
  ctx.translate(ent.x, ent.y);

  // Ground shadow
  const isBig = sprite === 'warden' || sprite === 'duchess' || sprite === 'sovereign';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.beginPath();
  ctx.ellipse(0, 8, isBig ? 30 : 16, isBig ? 10 : 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const walkFrame = isMoving ? Math.floor(time * 8) % 4 : 0;
  const flipX = ent.facing === 'left';

  if (sprite === 'rowan') {
    const grid = walkFrame === 1 ? ROWAN_STEP1 : walkFrame === 3 ? ROWAN_STEP2 : ROWAN_IDLE;
    const c = bakePixelGrid(`rowan_${walkFrame}`, grid, P);
    drawPixelCanvas(ctx, c, 0, 8, 2.75, flipX);
  } else if (sprite === 'marlowe') {
    const grid = walkFrame === 1 ? MARLOWE_STEP1 : walkFrame === 3 ? MARLOWE_STEP2 : MARLOWE_IDLE;
    const c = bakePixelGrid(`marlowe_${walkFrame}`, grid, P);
    drawPixelCanvas(ctx, c, 0, 8, 2.85, flipX);

    // Warm flickering pixel-lantern glow halo
    const lx = flipX ? -24 : 24;
    const ly = -12;
    const flick = 0.88 + 0.12 * Math.sin(time * 7);
    const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36 * flick);
    lg.addColorStop(0, 'rgba(255, 224, 115, 0.48)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 36 * flick, 0, Math.PI * 2);
    ctx.fill();
  } else if (sprite === 'vex') {
    const bob = Math.round(Math.sin(time * 3.5) * 2);
    const c = bakePixelGrid('vex_idle', VEX_IDLE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.8, false);
  } else if (sprite === 'gideon') {
    const c = bakePixelGrid('gideon_idle', GIDEON_IDLE, P);
    drawPixelCanvas(ctx, c, 0, 8, 2.8, false);
  } else if (sprite === 'snare_maw') {
    const bob = Math.round(Math.sin(time * 6) * 2);
    const c = bakePixelGrid('snaremaw_idle', SNAREMAW_IDLE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.8, false);
  } else if (sprite === 'warden') {
    const bob = Math.round(Math.sin(time * 2.5) * 3);
    const c = bakePixelGrid('warden_boss', WARDEN_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.2, false);
    // Orbiting pixel playing cards!
    for (let i = 0; i < 3; i++) {
      const a = time * 2.2 + (i / 3) * Math.PI * 2;
      const cx = Math.cos(a) * 42;
      const cy = -44 + Math.sin(a) * 12;
      ctx.fillStyle = '#f5f4ee';
      ctx.fillRect(Math.round(cx - 4), Math.round(cy - 6), 8, 12);
      ctx.fillStyle = i % 2 === 0 ? '#ff2442' : '#ffcf56';
      ctx.fillRect(Math.round(cx - 2), Math.round(cy - 2), 4, 4);
    }
  } else if (sprite === 'duchess') {
    const bob = Math.round(Math.sin(time * 2.8) * 3);
    const c = bakePixelGrid('duchess_boss', DUCHESS_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.3, false);
  } else if (sprite === 'sovereign') {
    const bob = Math.round(Math.sin(time * 2.2) * 4);
    const c = bakePixelGrid('sovereign_boss', SOVEREIGN_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.8, false);
  } else {
    // The Listener — floating blinking pixel eyes
    ctx.translate(0, Math.round(Math.sin(time * 2.2) * 4 - 28));
    [[-12, -4, '#2cf4ff'], [12, -4, '#2cf4ff'], [0, -14, '#ffcf56'], [-6, 8, '#ff2ebd'], [6, 8, '#ff2ebd']].forEach(([x, y, col], i) => {
      const open = Math.sin(time * 1.4 + i * 1.6) > -0.9;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.fillRect(x - 4, y - 2, 8, open ? 4 : 1);
      ctx.shadowBlur = 0;
      if (open) {
        ctx.fillStyle = '#000';
        ctx.fillRect(x - 1, y - 2, 2, 4);
      }
    });
  }

  ctx.restore();
}

// ============================================================================
// BATTLE BOSS PIXEL SPRITES (Large Crisp Undertale / Deltarune Boss Art!)
// ============================================================================
export function renderPixelBattleBoss(ctx, spriteKey, ex, ey, h, time, flash, injured, mercy) {
  const map = {
    warden:    { key: 'warden_boss',    grid: WARDEN_SPRITE,    baseScale: 5.8 },
    duchess:   { key: 'duchess_boss',   grid: DUCHESS_SPRITE,   baseScale: 6.2 },
    sovereign: { key: 'sovereign_boss', grid: SOVEREIGN_SPRITE, baseScale: 6.6 },
    snare_maw: { key: 'snaremaw_idle',  grid: SNAREMAW_IDLE,    baseScale: 6.4 },
  };
  const cfg = map[spriteKey] || map.warden;
  const pxCanvas = bakePixelGrid(cfg.key, cfg.grid, P);

  // Scale cleanly to viewport height so bosses look epic on iPad/desktop and never clip on 390px phones
  const heightFactor = Math.min(1.15, Math.max(0.55, h / 720));
  const scale = cfg.baseScale * heightFactor;
  const wDraw = Math.round(pxCanvas.width * scale);
  const hDraw = Math.round(pxCanvas.height * scale);

  const breathY = Math.sin(time * 2.6) * 5;
  const swayX = Math.sin(time * 1.4) * 3;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(ex + swayX), Math.round(ey + breathY));

  ctx.shadowColor =
    flash > 0
      ? '#ff2442'
      : mercy >= 100
      ? '#ffcf56'
      : injured
      ? 'rgba(255, 36, 66, 0.7)'
      : spriteKey === 'duchess'
      ? 'rgba(255, 46, 189, 0.55)'
      : 'rgba(158, 91, 255, 0.5)';
  ctx.shadowBlur = flash > 0 ? 32 : 20;

  if (flash > 0) {
    ctx.filter = 'brightness(2.4)';
  }
  ctx.drawImage(pxCanvas, Math.round(-wDraw * 0.5), Math.round(-hDraw * 0.5), wDraw, hDraw);
  ctx.filter = 'none';
  ctx.shadowBlur = 0;

  // Orbiting glowing pixel playing cards for Boss I (Hollow Warden)!
  if (spriteKey === 'warden') {
    const orbitR = wDraw * 0.62;
    for (let i = 0; i < 5; i++) {
      const ang = time * 2.0 + (i / 5) * Math.PI * 2;
      const cx = Math.cos(ang) * orbitR;
      const cy = 6 + Math.sin(ang) * (hDraw * 0.16);
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      ctx.rotate(ang + 0.4);
      ctx.fillStyle = '#f5f4ee';
      ctx.strokeStyle = i % 2 === 0 ? '#ff2442' : '#ffcf56';
      ctx.lineWidth = 2;
      ctx.fillRect(-8, -12, 16, 24);
      ctx.strokeRect(-8, -12, 16, 24);
      ctx.fillStyle = i % 2 === 0 ? '#ff2442' : '#121521';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    }
  }

  ctx.restore();
}

// ============================================================================
// ENVIRONMENT PIXEL PROPS (Trees & Bioluminescent Mushrooms!)
// ============================================================================
export function renderPixelTree(ctx, x, y, scale = 1, rimColor = null) {
  const c = bakePixelGrid('env_pixel_tree', PIXEL_TREE, P);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.82)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 46 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (rimColor) {
    ctx.shadowColor = rimColor;
    ctx.shadowBlur = 12;
  }
  const flip = Math.round(x) % 2 === 0;
  drawPixelCanvas(ctx, c, x, y + 14 * scale, 5.2 * scale, flip);
  ctx.restore();
}

export function renderPixelMushrooms(ctx, x, y, scale = 1, color = '#2cf4ff', time = 0) {
  const c = bakePixelGrid('env_pixel_mushrooms', PIXEL_MUSHROOMS, P);
  const glow = 0.74 + 0.26 * Math.sin(time * 2.5 + x * 0.05);

  ctx.save();
  const rad = ctx.createRadialGradient(x, y - 8, 4, x, y - 8, 60 * scale);
  rad.addColorStop(0, color);
  rad.addColorStop(0.55, 'rgba(158, 91, 255, 0.14)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.34 * glow;
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(x, y - 8, 60 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.shadowColor = color;
  ctx.shadowBlur = 12 * glow;
  const flip = Math.round(x) % 2 === 0;
  drawPixelCanvas(ctx, c, x, y + 8 * scale, 2.9 * scale, flip);
  ctx.restore();
}
