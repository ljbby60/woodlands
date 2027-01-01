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
  // Firefly City Police, Bridge Troll, Old-Timey Wood & Tin
  B: '#3884ff', // Bright police blue
  z: '#173775', // Deep constable navy
  T: '#5e8042', // Mossy troll hide
  J: '#3a5228', // Shadow troll hide
  W: '#7a5233', // Old-timey timber wood
  S: '#8d99b0', // Tin funnel / steel badge
  A: '#d9b98b', // Warm old-timey parchment / bonnet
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
// FIREFLY CITY CREATURES (Stylized Glowing Woodland Folk — NOT Literal Bugs!)
// ============================================================================

// FIREFLY-FOLK RESIDENT (Cute hooded lantern-creature with bobbing glowing tail-orb)
const FIREFLY_FOLK_SPRITE = [
  '.......kGGk.......',
  '......kGyyGk......',
  '.......kggk.......',
  '.....kkggggkk.....',
  '....kgGGGGGGgk....',
  '...kGgoooooogGk...',
  '...kgoGwoowGogk...',
  '...kgoooooooogk...',
  '....kkggyyggkk....',
  '...kvvVVVVVVvvk...',
  '..kvVVvGGGGvVVvk..',
  '..kvVVvGGGGvVVvk..',
  '..k.kvVVVVVVvk.k..',
  '....kvvppppvvk....',
  '.....kbbkkbbk.....',
  '.....kkk..kkk.....',
];

// GLIMMER — FIREFLY CITY SHOPKEEPER (Spectacled dapper lantern-creature in vest & apron)
const FIREFLY_SHOP_SPRITE = [
  '.......kCCk.......',
  '......kCwwCk......',
  '.....kkbbbbkk.....',
  '....kbuuuuuubk....',
  '...kbGoooooooGbk..',
  '...koCCwoowCCok...',
  '...koooGyyGoook...',
  '....kkggggggkk....',
  '...kWWgGGGGgWWk...',
  '..kWWkAAAAAAkWWk..',
  '..kWWkAAGGAAkWWk..',
  '..k..kAAAAAAk..k..',
  '....kbbbbbbbbk....',
  '.....kbbkkbbk.....',
  '.....kkk..kkk.....',
];

// CRAZY STREET LOCAL — TIN-HAT BARNABY / MAGS (Crooked tin funnel hat + wild mismatched eyes!)
const FIREFLY_CRAZY_SPRITE = [
  '........kk........',
  '.......kSSk.......',
  '......kSwwSk......',
  '.....kSSSSSSk.....',
  '....kSSmmmmSSk....',
  '...kkooooooookk...',
  '...koMMwoowCCok...',
  '...koooRwwRoook...',
  '....kkMMggCCkk....',
  '...kddmRRRRmddk...',
  '..kddmddGGddmddk..',
  '..k.kddmmmmddk.k..',
  '....kbbk..kbbk....',
  '....kkk....kkk....',
];

// HOMELESS STREET LOCAL — OLD CINDER / RAGS (Hunched patched blanket coat + dim lantern tail)
const FIREFLY_HOMELESS_SPRITE = [
  '..................',
  '.....kkttttkk.....',
  '....kttbbbbttk....',
  '...ktboooooobtk...',
  '...kboGwoowGobk...',
  '...kboooooooobk...',
  '..kkbbbbttbbbbkk..',
  '.kbbtWWbbbbEEtbbk.',
  '.kbbtbbWbbWbbtbbk.',
  '.kbbtbbbbbbbbtbbk.',
  '..k.kbbbbbbbbk.k..',
  '....kbbt..tbbk....',
  '....kkk....kkk....',
];

// BACK-ALLEY SIMMILS DEALER — HAZE (Slouchy green beanie, bloodshot glowing red eyes, crooked grin & glowing Simmils herb!)
const SIMMILS_DEALER_SPRITE = [
  '.....kkEEEEkk.....',
  '....kEELLLLEEk....',
  '...kEEaaaaaaEEk...',
  '...kkooooooookk...',
  '...koRRooooRRok...',
  '...kooowwwwoook...',
  '....kkvvvvvvkk....',
  '...kEEvLLLLvEEk...',
  '..kEEvvaaaavvEEk..',
  '..kLkvvvvvvvvkLk..',
  '..k.kEEaaaaEEk.k..',
  '....kddk..kddk....',
  '....kbbk..kbbk....',
  '....kkk....kkk....',
];

// GRANNY WICK / OLD-TIMEY RESIDENT (Ruffled old-timey bonnet + warm lantern shawl)
const FIREFLY_ELDER_SPRITE = [
  '.....kkAAAAkk.....',
  '...kkAAwwwwAAkk...',
  '..kAAwoooooowAAk..',
  '..kAwoGwoowGowAk..',
  '...kAooooooooAk...',
  '....kkGGGGGGkk....',
  '...keeeGGGGeeek...',
  '..keMMeAAAAeMMek..',
  '..keeeAAAAAAeeek..',
  '....keeeeeeeeek...',
  '....kbbk..kbbk....',
  '....kkk....kkk....',
];

// FIREFLY CITY POLICE OFFICER (Constable bobby helmet w/ flashing red/blue beacon + brass badge + baton)
const FIREFLY_COP_SPRITE = [
  '.......kRBk.......',
  '......kRwwBk......',
  '.....kkzzzzkk.....',
  '....kzBBBBBBzk....',
  '...kzzBBBBBBzzk...',
  '...kzoooooooozk...',
  '...kzoCwoowCozk...',
  '....kkoooooook....',
  '...kzzBGGGGbzzk...',
  '..kzzBBzGGzBBzzk..',
  '.kCCkzzBBBBzzkSSk.',
  '.kCCkzzBBBBzzkSSk.',
  '..kk.kzzzzzzk.kk..',
  '.....kzzkkzzk.....',
  '.....kkk..kkk.....',
];

// GRUMBLEGUT THE BRIDGE TROLL (Hulking mossy horned pixel troll w/ huge tusks & spiked timber club!)
const BRIDGE_TROLL_SPRITE = [
  '....kk......kk....',
  '...kwwk....kwwk...',
  '...knnk.kk.knnk...',
  '..kkTTkTTTTkTTkk..',
  '.kTTTTJTTTTJTTTTk.',
  '.kTTkRRkTTkRRkTTk.',
  '.kTTTTTTTTTTTTTTk.',
  '.kTTkwwkkkkwwkTTk.',
  '..kTTwwwwwwwwTTk..',
  '.kkJJTTTTTTTTJJkk.',
  'kWkkJbbbbbbbbJkkTk',
  'kWWkJbuGGGGubJkTTk',
  'kWWkJbbbbbbbbJkTTk',
  'kWWkJJTTTTTTJJkTTk',
  'kWkkJJJTTTTJJJkkTk',
  '.kk.kJJJkkJJJk.kk.',
  '....kJJk..kJJk....',
  '....kbbk..kbbk....',
  '....kkkk..kkkk....',
];

// LIVY (Chapter 3 Mandatory Crew Member — Edgy Mansion Fighter w/ Crimson Bandana, Gold-Tipped Hair & Emerald Jacket!)
const LIVY_IDLE = [
  '.....kkkkkk.......',
  '...kkRRRRRRkk.....',
  '..kRRhhhhhhGGk....',
  '..khhhhiiihhGk....',
  '..khhiiMiMiihk....',
  '..khiiiiiiiihk....',
  '...kkRRRRRRkk.....',
  '..kEEkRRRRkEEk....',
  '.kEELkddddkLEEk...',
  '.kEEkddGGddkEEk...',
  '.kinkddddddknik...',
  '..kkddddddddkk....',
  '...kddddddddk.....',
  '...kddk..kddk.....',
  '...kbbk..kbbk.....',
  '...kkkk..kkkk.....',
];

const LIVY_STEP1 = [
  '.....kkkkkk.......',
  '...kkRRRRRRkk.....',
  '..kRRhhhhhhGGk....',
  '..khhhhiiihhGk....',
  '..khhiiMiMiihk....',
  '..khiiiiiiiihk....',
  '...kkRRRRRRkk.....',
  '..kEEkRRRRkEEk....',
  '.kEELkddddkLEEk...',
  '.kEEkddGGddkEEk...',
  '.kinkddddddknik...',
  '..kkddddddddkk....',
  '..kdddk..kddk.....',
  '..kbbk....kbbk....',
  '..kkkk....kkkk....',
  '..................',
];

const LIVY_STEP2 = [
  '.....kkkkkk.......',
  '...kkRRRRRRkk.....',
  '..kRRhhhhhhGGk....',
  '..khhhhiiihhGk....',
  '..khhiiMiMiihk....',
  '..khiiiiiiiihk....',
  '...kkRRRRRRkk.....',
  '..kEEkRRRRkEEk....',
  '.kEELkddddkLEEk...',
  '.kEEkddGGddkEEk...',
  '.kinkddddddknik...',
  '..kkddddddddkk....',
  '....kddkkdddk.....',
  '...kbbk..kbbk.....',
  '...kkkk..kkkk.....',
  '..................',
];

// CH2 BOSS I: IRONCLAD WATCHMAN (Heavy brass-armored Lantern Spire sentinel w/ cyan visor & halberd)
const WATCHMAN_SPRITE = [
  '.........kkkkkk.........',
  '.......kkSSSSSSkk.......',
  '......kSSmmGGmmSSk......',
  '.....kSSmddddddmSSk.....',
  '.....kSmdCCCCCCdmSk.....',
  '.....kSmdCwwwwCdmSk.....',
  '......kSSddddddSSk......',
  '....kkkGGSSSSSSGGkkk....',
  '...kSSmGGmSSSSmGGmSSk...',
  '..kSSmdmSSGGGGSSmdmSSk..',
  '..kSmdmSSSGGGGSSSmmdSk.k',
  '..kSmk.kSSSSSSSSk.kmSkCk',
  '...kk..kSSmmmmSSk..kkCCk',
  '.......kSSmGGmSSk....kSk',
  '......kSSmddddmSSk...kSk',
  '......kSSmdkkdmSSk...kSk',
  '......kSSmk..kmSSk...kSk',
  '......kddmk..kmddk...kSk',
  '.....kSSSk....kSSSk..kkk',
  '.....kkkkk....kkkkk.....',
];

// CH2 FINAL BOSS: THE GILDED MAYOR (Tall golden mask, velvet crimson cape, lantern staff & crown!)
const GILDED_MAYOR_SPRITE = [
  '........kG.kGGk.Gk........',
  '........kGGGGGGGGk........',
  '.......kkggGGGGggkk.......',
  '......kggGGGGGGGGggk......',
  '......kgGGkoookoGGgk......',
  '......kgGkRRokRRkGgk......',
  '......kgGGGGGGGGGGgk......',
  '.......kggGkkkkGggk.......',
  '.....kkkrrGGGGGGrrkkk.....',
  '...kkRRRRrrrrrrrrRRRRkk...',
  '..kRRxxRRrGGGGGGrrRRxxRk..',
  '.kRRxxRRrrGGGGGGrrrRRxxRk.',
  '.kRxxRRrkkppppppkkrRRxxRk.',
  '.kRxRRr.kppGGGGppk.rRRxRk.',
  '.kRxRr..kppGyyGppk..rRxRk.',
  '..krr...kppGGGGppk...rrk..',
  '........kppppppppk........',
  '.......kpppk..kpppk.......',
  '.......kbbk....kbbk.......',
  '.......kkkk....kkkk.......',
];

// CH3 FINAL BOSS: THE ROOT QUEEN (Towering emerald-thorn sovereign w/ 5 glowing eyes & magenta crown!)
const ROOT_QUEEN_SPRITE = [
  '..kE....kM....kGGk....Mk....Ek..',
  '...kEL..kML..kGGGGk..LMk..LEk...',
  '....kEELkMLLkGMMMMGkLLMkLEEk....',
  '.....kkEEkkkkMMMMMMkkkkEEkk.....',
  '.......kkEEkkooooookkEEkk.......',
  '......kEEkkoooRRooookkEEk.......',
  '.....kEEkkoLLooooLLookkEEk......',
  '.....kEkkooGGooooGGookkkEk......',
  '....kEEkkooooRwwRoooookkEEk.....',
  '....kEkkEEkkoooooookkEEkkEk.....',
  '...kEEkEELLkkGGGGkkLLEEkEEk.....',
  '..kEELkEELkEEMMMMEEkLEEkLEEk....',
  '..kELkEELkEEEMRRMEEEkLEEkLEk....',
  '.kELk.kEkEEEMRRRRMEEEkEk.kLEk...',
  '.kEk..kEkEEEMRRRRMEEEkEk..kEk...',
  '..k...kEkEEEEMMMMEEEEkEk...k....',
  '.....kEEkEEEEkkkkEEEEkEEk.......',
  '....kEEkEEEk......kEEEkEEk......',
  '....kEkEEk..........kEEkEk......',
  '....kkkEkk..........kkEkkk......',
];

// CH3 MINI-BOSS 1: THE BRIAR EXECUTIONER (Armored crimson-thorn juggernaut w/ burning eye slit & greataxe)
const BRIAR_EXECUTIONER_SPRITE = [
  '.....kR..........Rk.....',
  '....kRRk..kkkk..kRRk....',
  '....kRRkkddddddkkRRk....',
  '.....kddddddddddddk.....',
  '....kddooooooooooddk....',
  '....kdoRRRRwwRRRRodk....',
  '.....kddoooooooooodk....',
  '...kkkRRddddddddRRkkk...',
  '..kRRddmddRRRRddmddRRk..',
  '.kRRddmmddRRRRddmmddRRk.',
  '.kRddk.kddmmmmddk.kddRk.',
  '.kRdk..kddddddddk..kRRRk',
  '..kk...kddRRRRddk..kRwwk',
  '.......kddddddddk..kRRRk',
  '......kdddk..kdddk..kdk.',
  '......kddk....kddk..kdk.',
  '.....kbbk......kbbk.kkk.',
  '.....kkkk......kkkk.....',
];

// CH3 MINI-BOSS 2: THE ABYSSAL COLOSSUS (Towering horned shadow-titan w/ 3 glowing violet/cyan eyes)
const ABYSSAL_COLOSSUS_SPRITE = [
  '..kV................Vk..',
  '..kVVk...kkkkkk...kVVk..',
  '...kVVkkkooooookkkVVk...',
  '....kkooooVVooookkkk....',
  '....koCCooooCCooook.....',
  '....koooooVVooooook.....',
  '....kooooRwwRoooook.....',
  '..kkkpppooooooookppkkk..',
  '.kpppVVpddCCCCddpVVpppk.',
  'kpppVVppdCwwwwCdppVVpppk',
  'kppVVpppdCCCCCCdpppVVppk',
  'kppk.kppddddddddppk.kppk',
  '.kk..kpppVVVVVVpppk..kk.',
  '.....kppppppppppppk.....',
  '.....kppppk..kppppk.....',
  '....kppppk....kppppk....',
  '....kdddk......kdddk....',
  '....kkkk........kkkk....',
];

// CH4 ROYAL FROG KING (KING RIBBERT IV — Tall emerald frog monarch w/ jeweled gold crown & velvet crimson cape!)
const FROG_KING_SPRITE = [
  '.....kG.kGGk.Gk.....',
  '.....kGGGGGGGGk.....',
  '....kkTTLLLLTTkk....',
  '...kTTwGGTTGGwTTk...',
  '...kTTkwwTTwwkTTk...',
  '...kTTTTTTTTTTTTk...',
  '...kTTkLLLLLLkTTk...',
  '....kkRRRRRRRRkk....',
  '..kkRRwGGGGGGwRRkk..',
  '.kRRRwwGwwwwGwwRRRk.',
  '.kRRRwwGGGGGGwwRRRk.',
  '.kRRkwkRRGGRRkwkRRk.',
  '..kk..kRRRRRRk..kk..',
  '.....kTTk..kTTk.....',
  '....kGGk....kGGk....',
  '....kkk......kkk....',
];

// CH4 ROYAL FROG NOBLE (Wealthy Frog Duchess/Duke w/ gold tiara/monocle & royal violet-gold robes!)
const FROG_NOBLE_SPRITE = [
  '......kG.GG.Gk......',
  '.....kGGGGGGGGk.....',
  '....kTTLLLLLLTTk....',
  '...kTTkwGTTGwKTTk...',
  '...kTTTTTTTTTTTTk...',
  '....kTTkLLLLkTTk....',
  '....kkvvvvvvvvkk....',
  '...kvvvGGGGGGvvvk...',
  '..kvvvvGwwwwGvvvvk..',
  '..kvvvvGGGGGGvvvvk..',
  '...k..kvvvvvvk..k...',
  '.....kTTk..kTTk.....',
  '.....kGGk..kGGk.....',
  '.....kkk....kkk.....',
];

// CH4 ROYAL FROG KNIGHT / GUARD (Gold-trimmed royal helm, emerald frog cheeks & gleaming spear!)
const FROG_GUARD_SPRITE = [
  '......kkGGGGkk......',
  '.....kGGSSSSGGk.....',
  '....kTTLLLLLLTTk....',
  '...kTTkwGTTGwKTTk...',
  '...kTTTTTTTTTTTTk...',
  '....kkGGGGGGGGkk....',
  '...kSSGGBBBBGGSSk.k.',
  '..kSSkBBBBBBBBkSSkGk',
  '..kSSkBBGGGGbbkSSkGk',
  '...kk.kBBBBBBk.kk.k.',
  '.....kTTk..kTTk...k.',
  '.....kGGk..kGGk...k.',
  '.....kkk....kkk..kkk',
];

// CH4 ROYAL FROG APOTHECARY (LORD HOPPER — Velvet top hat, golden monocle & sparkling potion vial!)
const FROG_MERCHANT_SPRITE = [
  '.....kkvvvvvvkk.....',
  '.....kvvvvvvvvk.....',
  '....kGGGGGGGGGGk....',
  '...kTTLLLLLLLLTTk...',
  '...kTTkwCTTGGkTTk...',
  '...kTTTTTTTTTTTTk...',
  '....kkGGGGGGGGkk....',
  '...kvvGwwwwwwGvvkk..',
  '..kvvvGvvGGvvGvvCCk.',
  '..kvvvGvvvvvvGvvCCk.',
  '...kk.kvvvvvvk..kk..',
  '.....kTTk..kTTk.....',
  '.....kkk....kkk.....',
];

// CH4 BOSS: THE NULL KNIGHT (Anti-God Void-Eater — Shattered dark halo, white cross visor & void-cleaver!)
const NULL_KNIGHT_SPRITE = [
  '....kR...kkkk...Rk......',
  '...kRRk.kkoook.kRRk.....',
  '....kkoooooooooookk.....',
  '....kooowwwwwwoook......',
  '....koooowwwoooook......',
  '....koooRRwRRooook......',
  '.....kkooooooookk.......',
  '..kkkRddddddddddRkkk....',
  '.kRRddooodRRdoooddRRk...',
  'kRRddoooodRRdooooddRRk..',
  'kRddk.kddRRRRddk.kddRk.k',
  'kRdk..kddddddddk..kdkkRk',
  '.kk...kddooodddk...kkRRk',
  '......kddddddddk....kwwk',
  '.....kdddk..kdddk...kRRk',
  '.....kddk....kddk...kdk.',
  '....kbbk......kbbk..kdk.',
  '....kkkk......kkkk..kkk.',
];

// CH4 FROG GANG THUG (Street-tough Lilypad Syndicate frog w/ red bandana, shades & gold chain!)
const FROG_GANG_SPRITE = [
  '.....kkRRRRRRkk.....',
  '....kRRRRRRRRRRk....',
  '...kTTkkkkkkkkTTk...',
  '...kTTkddkkddkTTk...',
  '...kTTTTTTTTTTTTk...',
  '....kTTkLLLLkTTk....',
  '...kkddddddddddkk...',
  '..kddkddGGGGddkddk..',
  '..kTTkddkGGkddkTTk..',
  '...kk.kddddddk.kk...',
  '.....kTTk..kTTk.....',
  '....kddk....kddk....',
  '....kkk......kkk....',
];

// CH4 TITAN BULLFROG: BIG RIBBA (EVEN BIGGER THAN GRUMBLEGUT! Colossal muscular bullfrog w/ shades, red bandana & huge gold chain!)
const BIG_RIBBA_SPRITE = [
  '......kkkRRRRRRkkk......',
  '....kkRRRRRRRRRRRRkk....',
  '...kTTLLkkkkkkkkLLTTk...',
  '..kTTkkddddkkddddkkTTk..',
  '..kTTkddwwdkkdwwddkTTk..',
  '..kTTTTTTTTTTTTTTTTTTk..',
  '..kTTTLLkkkkkkkkLLTTTk..',
  '...kTTTLLLLLLLLLLTTTk...',
  '..kkTTTGGGGGGGGGGTTTkk..',
  '.kTTTTkGGLLLLLLGGkTTTTk.',
  'kTTTTTkGLLLLLLLLGkTTTTTk',
  'kTTTTTkGGLLGGLLGGkTTTTTk',
  'kTTLLTk.kGGGGGk..kTLLTTk',
  '.kTTTTk.kTTTTTTk.kTTTTk.',
  '..kkkk.kTTTTTTTTk.kkkk..',
  '......kTTTkkkkTTTk......',
  '.....kTTTk....kTTTk.....',
  '....kTTTTk....kTTTTk....',
  '...kTTLLTk....kTLLTTk...',
  '...kkkkkk......kkkkkk...',
];

// CH5 ECLIPSE CASINO DEALER / CLOCKWORK CITIZEN (Neon tuxedo, golden visor & glowing bowtie!)
const CASINO_DEALER_SPRITE = [
  '.....kkvvvvvvkk.....',
  '....kvvGGGGGGvvk....',
  '....kvCCCCCCCCvk....',
  '....kddddddddddk....',
  '....kddCCddCCddk....',
  '.....kddddddddk.....',
  '....kkwwRRRRwwkk....',
  '...kddwGGGGGGwddk...',
  '..kdddkddddddkdddk..',
  '..kdddkddGGddkdddk..',
  '...kk.kddddddk.kk...',
  '.....kddk..kddk.....',
  '.....kkk....kkk.....',
];

// CH5 BOSS I: CORRUPTED LIVY (Hijacked by Lord Chronos — Blazing violet-crimson eyes & twin eclipse blades!)
const CORRUPTED_LIVY_SPRITE = [
  '....kM...kkkk...Mk....',
  '...kMMk.kRRRRk.kMMk...',
  '....kkRRRRRRRRRRkk....',
  '....kRRkddddddkRRk....',
  '....kRRdMMddMMdRRk....',
  '....kRRddddddddRRk....',
  '..kR.kkvvvvvvvvkk.Rk..',
  '.kRRk.kvvvGGvvvk.kRRk.',
  'kRRwk.kvvRRRRvvk.kwRRk',
  'kRwk..kvvvvvvvvk..kwRk',
  '.kk...kvvvMMvvvk...kk.',
  '......kddk..kddk......',
  '.....kRRk....kRRk.....',
  '.....kkk......kkk.....',
];

// CH5 FINAL BOSS: LORD CHRONOS — THE CLOCKWORK ARCHITECT (Giant floating golden clock-face head & crimson coat!)
const LORD_CHRONOS_SPRITE = [
  '.....kkGGGGGGGGkk.....',
  '...kkGGwwwwwwwwGGkk...',
  '..kGGwwwkwwwwkwwwGGk..',
  '..kGGwwwkwwwwkwwwGGk..',
  '..kGGwwwwkkkkwwwwGGk..',
  '..kGGwwwwwwwkkwwwGGk..',
  '...kkGGwwwwwwwwGGkk...',
  '.....kkGGGGGGGGkk.....',
  '..kkkRRvvvvvvvvRRkkk..',
  '.kRRRvvGGwwwwGGvvRRRk.',
  'kRRRvvvGvvGGvvGvvvRRRk',
  'kRRkkvvGGGGGGGGvvkkRRk',
  '.kk..kvvvvvvvvvvk..kk.',
  '.....kvvvk..kvvvk.....',
  '....kGGkk....kkGGk....',
  '....kkkk......kkkk....',
];

// CH6 OPTIONAL BOSS: THE ECLIPSE SERAPH (Radiant 6-winged golden-crimson celestial guardian!)
const ECLIPSE_SERAPH_SPRITE = [
  '......kkGGGGGGkk......',
  '....kkGGwwwwwwGGkk....',
  '..kGGk..kGGGGk..kGGk..',
  '.kGwwk.kGGwwGGk.kwwGk.',
  'kGwwwk.kGwRRwGk.kwwwGk',
  'kGwwkk.kGGGGGGk.kkwwGk',
  '.kGGk.kkRRRRRRkk.kGGk.',
  '..kk.kRRGwwwwGRRk.kk..',
  '....kRRRGGGGGGGRRk....',
  '...kGRRkRRRRRRkRRGk...',
  '...kGwk.kRRRRk.kwGk...',
  '....kk..kGkkGk..kk....',
  '.......kGk..kGk.......',
  '.......kk....kk.......',
];

// CH6 GRAND FINALE FINAL BOSS: THE ECLIPSE GOD — DEVOURER OF THE SUN!
const ECLIPSE_GOD_SPRITE = [
  '.....kkGGGGGGGGGGkk.....',
  '...kkGGooooooooooGGkk...',
  '..kGGooGGGGGGGGGGooGGk..',
  '.kGGoGGkkkkkkkkkkGGoGGk.',
  'kGGoGkkkooooooooookGoGGk',
  'kGGoGkoooRRRRRRoooGGoGGk',
  'kGGoGkooRRwwwwRRooGGoGGk',
  'kGGoGkoooRRRRRRoooGGoGGk',
  '.kGGoGGkkkkkkkkkkGGoGGk.',
  '..kGGooGGGGGGGGGGooGGk..',
  '...kkRRRRvvvvvvRRRRkk...',
  '.kkRRRRvvGGGGGGvvRRRRkk.',
  'kRRRvvvGGvvvvvvGGvvvRRRk',
  'kRRk.kvvvGGGGGGvvvk.kRRk',
  '.kk..kvvvvRRRRvvvvk..kk.',
  '.....kvvvvk..kvvvvk.....',
  '....kGGkkk....kkkGGk....',
  '....kkkk........kkkk....',
];

// CH6 ANGELIC SPIRIT RETURN: ANGEL PIP & ANGEL GRUMBLEGUT (Radiant Golden Halo & Wings!)
const ANGEL_PIP_SPRITE = [
  '.....kkGGGGGGkk.....',
  '......kwwwwwwk......',
  '..kwwk.kGGGGk.kwwk..',
  '.kwwwkkGwwwwGkkwwwk.',
  '.kwwwkGwkwwkwGkwwwk.',
  '..kwwkGGwwwwGGkwwk..',
  '...kk.kkGGGGkk.kk...',
  '.....kGGwwwwGGk.....',
  '....kGGwGGGGwGGk....',
  '.....kGGwwwwGGk.....',
  '......kGG..GGk......',
  '......kkk..kkk......',
];

const ANGEL_TROLL_SPRITE = [
  '.....kkkGGGGGGkkk.....',
  '....kGGwwwwwwwwGGk....',
  '.kwwk.kkGGGGGGkk.kwwk.',
  'kwwwkkGGwwGGwwGGkkwwwk',
  'kwwwkGGkwwGGwwkGGkwwwk',
  '.kwwkGGGGwwwwGGGGkwwk.',
  '..kk.kGGwwwwwwGGk.kk..',
  '...kkGGwwGGGGwwGGkk...',
  '..kGGGwwGGGGGGwwGGGk..',
  '..kGGkGGwwwwwwGGkGGk..',
  '...kk.kGGGGGGGGk.kk...',
  '.....kGGk....kGGk.....',
  '....kwwk......kwwk....',
  '....kkk........kkk....',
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
  } else if (who === 'firefly_folk' || who === 'firefly_elder') {
    // Stylized little glowing Firefly-folk woodland creature (NOT a literal bug!)
    const isElder = who === 'firefly_elder';
    // Bobbing warm lantern tuft on top
    put(14, 2, 4, 3, '#ffcf56');
    put(15, 3, 2, 1, '#fff4b5');
    put(15, 5, 2, 2, '#d4962a');
    // Hood or old-timey bonnet
    put(7, 7, 18, 15, isElder ? '#d9b98b' : '#d4962a');
    put(9, 8, 14, 13, isElder ? '#f5f4ee' : '#ffcf56');
    put(10, 10, 12, 11, '#121521'); // Cozy shadowed face
    // Big cute expressive glowing amber eyes
    if (blink) {
      put(11, 13, 3, 3, '#ffcf56'); put(12, 13, 1, 1, '#fff4b5');
      put(18, 13, 3, 3, '#ffcf56'); put(19, 13, 1, 1, '#fff4b5');
    } else {
      put(11, 14, 3, 1, '#ffcf56'); put(18, 14, 3, 1, '#ffcf56');
    }
    put(14, 18, 4, talkOpen ? 2 : 1, '#ffcf56');
    put(6, 22, 20, 10, isElder ? '#a81475' : '#342254');
    put(11, 23, 10, 6, isElder ? '#d9b98b' : '#ffcf56');
  } else if (who === 'firefly_shop') {
    // GLIMMER — Spectacled dapper Firefly-folk shopkeeper
    put(14, 2, 4, 3, '#2cf4ff');
    put(15, 3, 2, 1, '#ffffff');
    put(8, 6, 16, 4, '#594032'); // Merchant cap
    put(7, 9, 18, 2, '#3b2b22');
    put(9, 11, 14, 11, '#121521');
    // Glowing cyan brass spectacles!
    put(10, 13, 5, 4, '#2cf4ff'); put(11, 14, 3, 2, '#081824'); put(12, 14, 1, 1, '#ffffff');
    put(17, 13, 5, 4, '#2cf4ff'); put(18, 14, 3, 2, '#081824'); put(19, 14, 1, 1, '#ffffff');
    put(15, 14, 2, 1, '#ffcf56');
    // Big merchant grin
    put(13, 19, 6, talkOpen ? 2 : 1, '#ffcf56');
    // Vest & apron
    put(5, 22, 22, 10, '#7a5233');
    put(10, 23, 12, 9, '#d9b98b');
    put(14, 25, 4, 3, '#ffcf56');
  } else if (who === 'firefly_crazy') {
    // TIN-HAT BARNABY / MAGS — Unhinged crooked tin funnel hat + wild mismatched spiral eyes!
    put(14, 1, 4, 3, '#8d99b0');
    put(12, 4, 8, 3, '#b8c4db');
    put(9, 7, 14, 4, '#8d99b0');
    put(7, 10, 18, 2, '#5a657a');
    put(9, 12, 14, 10, '#121521');
    // Wild mismatched eyes (one huge magenta, one tiny cyan)
    put(10, 13, 5, 5, '#ff2ebd'); put(12, 15, 1, 1, '#000000');
    put(18, 15, 3, 3, '#2cf4ff'); put(19, 16, 1, 1, '#000000');
    // Manic crooked grin
    put(11, 19, 10, talkOpen ? 3 : 2, '#ff2442');
    put(12, 19, 2, 1, '#ffffff'); put(16, 19, 2, 1, '#ffffff'); put(19, 20, 1, 1, '#ffffff');
    // Ragged mismatched coat
    put(5, 22, 22, 10, '#1d2336');
    put(10, 23, 12, 3, '#ff2442');
  } else if (who === 'firefly_homeless') {
    // OLD CINDER / RAGS — Weary patched hood + tired warm amber eyes
    put(7, 7, 18, 15, '#3b2b22');
    put(9, 9, 14, 12, '#121521');
    // Tired heavy-lidded amber eyes
    put(11, 15, 3, 1, '#ffcf56');
    put(18, 15, 3, 1, '#ffcf56');
    put(11, 14, 3, 1, '#594032');
    put(18, 14, 3, 1, '#594032');
    put(13, 19, 6, talkOpen ? 2 : 1, '#c4b8a8');
    // Patched tattered blanket coat
    put(4, 22, 24, 10, '#3b2b22');
    put(7, 24, 5, 4, '#7a5233');
    put(18, 25, 6, 4, '#36614d');
  } else if (who === 'simmils_dealer') {
    // HAZE — High & crazy back-alley Simmils dealer with bright bloodshot RED eyes & smoke wisps!
    // Animated drifting emerald-violet smoke curls
    const sShift = Math.round(Math.sin(t * 2.4) * 1.5);
    put(3 + sShift, 6, 3, 2, 'rgba(99, 230, 168, 0.45)');
    put(25 - sShift, 4, 4, 2, 'rgba(158, 91, 255, 0.45)');
    put(26 + sShift, 9, 3, 2, 'rgba(99, 230, 168, 0.38)');
    // Slouchy moss-green beanie
    put(7, 3, 18, 7, '#203d31');
    put(9, 4, 14, 4, '#36614d');
    put(7, 8, 18, 2, '#63e6a8'); // Neon green beanie stripe
    // Messy hair & pale face
    put(8, 10, 16, 12, '#d6cfc2');
    put(8, 10, 16, 2, '#131622');
    put(7, 10, 2, 7, '#131622');
    put(23, 10, 2, 7, '#131622');
    // BIG BLOODSHOT RED EYES (heavy droopy lids + pink-red whites + burning crimson irises!)
    put(10, 13, 5, 1, '#5e4646'); // Heavy stoner upper lid left
    put(17, 13, 5, 1, '#5e4646'); // Heavy stoner upper lid right
    put(10, 14, 5, 3, '#ff9aa8'); // Bloodshot pinkish-red sclera
    put(17, 14, 5, 3, '#ff9aa8');
    put(11, 14, 3, 2, '#ff2442'); // Bright glowing red irises!
    put(18, 14, 3, 2, '#ff2442');
    put(12, 15, 1, 1, '#4a0410'); // Pupils
    put(19, 15, 1, 1, '#4a0410');
    // Crooked wide crazy grin
    put(11, 19, 10, talkOpen ? 3 : 2, '#121521');
    put(12, 19, 8, 1, '#f5f4ee');
    if (talkOpen) put(13, 21, 6, 1, '#ff2442');
    // Oversized patched hoodie + glowing Simmils emblem
    put(4, 22, 24, 10, '#203d31');
    put(8, 22, 16, 10, '#342254');
    put(14, 25, 4, 4, '#63e6a8');
    put(15, 24, 2, 1, '#63e6a8');
  } else if (who === 'firefly_cop') {
    // FIREFLY CITY POLICE — Constable bobby helmet with flashing red/blue beacon!
    const flashBlue = Math.floor(t * 7) % 2 === 0;
    put(13, 2, 6, 3, flashBlue ? '#3884ff' : '#ff2442');
    put(15, 3, 2, 1, '#ffffff');
    put(8, 5, 16, 7, '#173775');
    put(6, 10, 20, 2, '#3884ff');
    put(14, 7, 4, 3, '#ffcf56'); // Helmet badge
    put(9, 12, 14, 10, '#121521');
    // Stern glowing cyan eyes
    put(11, 14, 4, 2, '#2cf4ff');
    put(17, 14, 4, 2, '#2cf4ff');
    put(13, 19, 6, talkOpen ? 2 : 1, '#ffffff');
    // Constable uniform + golden badge
    put(5, 22, 22, 10, '#173775');
    put(7, 22, 18, 10, '#224ea6');
    put(19, 25, 4, 4, '#ffcf56');
  } else if (who === 'bridge_troll') {
    // GRUMBLEGUT THE BRIDGE TROLL — Big mossy horned face, red eyes, giant ivory tusks!
    put(5, 2, 4, 7, '#e4ddd1'); put(6, 3, 2, 5, '#c4b8a8');
    put(23, 2, 4, 7, '#e4ddd1'); put(24, 3, 2, 5, '#c4b8a8');
    put(7, 7, 18, 17, '#5e8042');
    put(9, 8, 14, 4, '#3a5228'); // Heavy brow
    // Angry crimson glowing eyes
    put(10, 12, 4, 3, '#ff2442'); put(11, 13, 2, 1, '#ffcf56');
    put(18, 12, 4, 3, '#ff2442'); put(19, 13, 2, 1, '#ffcf56');
    // Wide grumpy mouth + huge upward tusks!
    put(9, 18, 14, talkOpen ? 4 : 3, '#121521');
    put(10, 16, 3, 5, '#f5f4ee');
    put(19, 16, 3, 5, '#f5f4ee');
    put(5, 24, 22, 8, '#3b2b22');
    put(13, 25, 6, 4, '#ffcf56');
  } else if (who === 'livy') {
    // LIVY — Chapter 3 Mandatory Crew Member (Crimson bandana, dark-and-gold hair, magenta eyes, emerald jacket!)
    put(7, 4, 18, 5, '#ff2442'); // Crimson bandana
    put(23, 6, 4, 3, '#b80f2a'); // Bandana knot
    put(6, 8, 20, 14, '#131622'); // Styled dark hair
    put(21, 9, 4, 10, '#ffcf56'); // Gold hair streak
    put(9, 10, 14, 12, '#e4ddd1'); // Face
    put(9, 9, 14, 3, '#131622'); // Bangs
    // Expressive magenta eyes
    if (blink) {
      put(11, 14, 3, 3, '#121521'); put(12, 14, 2, 2, '#ff2ebd'); put(12, 14, 1, 1, '#ffffff');
      put(18, 14, 3, 3, '#121521'); put(18, 14, 2, 2, '#ff2ebd'); put(18, 14, 1, 1, '#ffffff');
    } else {
      put(11, 15, 3, 1, '#121521'); put(18, 15, 3, 1, '#121521');
    }
    // Confident smirk / mouth
    put(13, 19, 6, talkOpen ? 2 : 1, '#b80f2a');
    // Emerald & dark jacket + crimson scarf collar
    put(5, 22, 22, 10, '#203d31');
    put(8, 22, 16, 4, '#ff2442');
    put(11, 25, 10, 7, '#1d2336');
    put(14, 26, 4, 3, '#ffcf56');
  } else if (who === 'watchman') {
    // IRONCLAD WATCHMAN — Heavy brass/steel knight visor with glowing cyan eye slit
    put(7, 4, 18, 18, '#6e7a91');
    put(9, 6, 14, 14, '#8d99b0');
    put(11, 4, 10, 3, '#ffcf56');
    put(9, 12, 14, 4, '#121521');
    put(10, 13, 12, 2, '#2cf4ff');
    put(13, 13, 6, 1, '#ffffff');
    put(5, 22, 22, 10, '#495366');
    put(9, 23, 14, 4, '#ffcf56');
  } else if (who === 'gilded_mayor') {
    // THE GILDED MAYOR — Golden crown & mask with glowing crimson eyes and velvet cape
    put(8, 2, 3, 5, '#ffcf56'); put(14, 1, 4, 6, '#ffcf56'); put(21, 2, 3, 5, '#ffcf56');
    put(8, 6, 16, 16, '#d4962a');
    put(10, 7, 12, 14, '#ffcf56');
    put(11, 12, 4, 3, '#121521'); put(12, 13, 2, 1, '#ff2442');
    put(17, 12, 4, 3, '#121521'); put(18, 13, 2, 1, '#ff2442');
    put(12, 18, 8, talkOpen ? 3 : 1, '#121521');
    put(4, 22, 24, 10, '#b80f2a');
    put(10, 22, 12, 10, '#342254');
    put(14, 24, 4, 4, '#ffcf56');
  } else if (who === 'root_queen') {
    // THE ROOT QUEEN — Emerald thorn crown, obsidian veil, 5 glowing eyes
    put(6, 2, 3, 7, '#63e6a8'); put(14, 1, 4, 7, '#ff2ebd'); put(23, 2, 3, 7, '#63e6a8');
    put(8, 7, 16, 16, '#0b1410');
    put(14, 10, 4, 3, '#ff2442');
    put(10, 14, 3, 2, '#63e6a8'); put(19, 14, 3, 2, '#63e6a8');
    put(11, 18, 3, 2, '#ffcf56'); put(18, 18, 3, 2, '#ffcf56');
    if (talkOpen) put(13, 20, 6, 2, '#ff2ebd');
    put(4, 23, 24, 9, '#203d31');
    put(11, 23, 10, 9, '#a81475');
  } else if (who === 'briar_executioner') {
    // BRIAR EXECUTIONER — Horned crimson-thorn helmet + burning red visor!
    put(5, 3, 4, 8, '#ff2442'); put(23, 3, 4, 8, '#ff2442');
    put(8, 6, 16, 17, '#1d2336');
    put(10, 7, 12, 14, '#2d3752');
    put(9, 13, 14, 4, '#08070f');
    put(10, 14, 12, 2, '#ff2442');
    put(14, 14, 4, 1, '#fff4b5');
    put(4, 23, 24, 9, '#1d2336');
    put(8, 23, 16, 4, '#b80f2a');
  } else if (who === 'abyssal_colossus') {
    // ABYSSAL COLOSSUS — Violet horned shadow titan + 3 glowing eyes!
    put(4, 2, 4, 9, '#9e5bff'); put(24, 2, 4, 9, '#9e5bff');
    put(8, 6, 16, 17, '#120d1f');
    put(14, 9, 4, 3, '#9e5bff');
    put(10, 14, 4, 3, '#2cf4ff'); put(18, 14, 4, 3, '#2cf4ff');
    put(12, 19, 8, talkOpen ? 3 : 2, '#ff2442');
    put(4, 23, 24, 9, '#221538');
    put(12, 24, 8, 6, '#2cf4ff');
  } else if (who === 'frog_king' || who === 'frog_noble' || who === 'frog_guard' || who === 'frog_merchant') {
    // ROYAL FROG KINGDOM — Friendly, rich, regal emerald frog nobility!
    const isKing = who === 'frog_king';
    const isMerch = who === 'frog_merchant';
    const isGuard = who === 'frog_guard';
    // Crown / Top hat / Helm
    if (isMerch) {
      put(8, 1, 16, 7, '#342254');
      put(6, 7, 20, 2, '#ffcf56');
    } else if (isGuard) {
      put(7, 3, 18, 6, '#8d99b0');
      put(13, 1, 6, 4, '#ffcf56');
    } else {
      put(8, 2, 3, 6, '#ffcf56'); put(14, 1, 4, 7, '#ffcf56'); put(21, 2, 3, 6, '#ffcf56');
      put(8, 6, 16, 3, '#d4962a');
      if (isKing) put(15, 4, 2, 2, '#ff2442');
    }
    // Wide friendly emerald frog face & puffy cheeks
    put(6, 9, 20, 13, '#4c9e59');
    put(8, 11, 16, 10, '#63e6a8');
    put(9, 17, 14, 5, '#e8f5c8'); // Soft pale frog chin
    // Big cheerful frog eyes on top!
    put(8, 8, 6, 5, '#f5f4ee'); put(18, 8, 6, 5, '#f5f4ee');
    put(10, 9, 3, 3, '#121521'); put(19, 9, 3, 3, '#121521');
    put(11, 9, 1, 1, '#ffffff'); put(20, 9, 1, 1, '#ffffff');
    // Fancy golden monocle for Lord Hopper!
    if (isMerch) {
      put(17, 7, 8, 1, '#ffcf56'); put(17, 13, 8, 1, '#ffcf56');
      put(17, 8, 1, 5, '#ffcf56'); put(24, 8, 1, 5, '#ffcf56');
    }
    // Warm polite smile!
    put(11, 18, 10, talkOpen ? 2 : 1, '#1c3b24');
    // Royal velvet cape / doublet + gold medallions
    put(4, 22, 24, 10, isKing ? '#b80f2a' : isGuard ? '#173775' : '#342254');
    put(11, 22, 10, 10, '#ffcf56');
    put(13, 24, 6, 5, '#fff4b5');
  } else if (who === 'null_knight') {
    // THE NULL KNIGHT — Shattered black anti-god halo, obsidian visor & burning white-red cross eye!
    put(6, 2, 4, 6, '#ff2442'); put(22, 2, 4, 6, '#ff2442');
    put(9, 5, 14, 18, '#07080f');
    put(10, 6, 12, 16, '#141724');
    put(11, 12, 10, 3, '#ffffff');
    put(15, 9, 2, 9, '#ff2442');
    put(4, 23, 24, 9, '#0d101a');
    put(10, 24, 12, 6, '#b80f2a');
  } else if (who === 'big_ribba') {
    // BIG RIBBA — Colossal muscular Titan Bullfrog w/ crimson bandana, dark shades & huge gold chain!
    put(3, 1, 26, 6, '#c91438');
    put(5, 2, 22, 2, '#ff2442');
    put(27, 4, 4, 5, '#c91438');
    put(2, 7, 28, 16, '#2bb86e');
    put(1, 13, 30, 8, '#38d984');
    put(6, 17, 20, 6, '#b8f5c8');
    put(4, 9, 10, 5, '#0b0e18');
    put(18, 9, 10, 5, '#0b0e18');
    put(14, 10, 4, 2, '#ffcf56');
    put(6, 10, 3, 1, '#2cf4ff');
    put(20, 10, 3, 1, '#2cf4ff');
    put(8, 17, 16, talkOpen ? 4 : 2, '#121521');
    if (talkOpen) put(10, 19, 12, 2, '#ff6b81');
    put(0, 23, 32, 9, '#229c5b');
    put(7, 23, 18, 9, '#b8f5c8');
    put(7, 24, 18, 3, '#ffcf56');
    put(12, 27, 8, 4, '#ffcf56');
    put(14, 28, 4, 2, '#ff2442');
  } else if (who === 'frog_gang') {
    // FROG GANG CROOK — Cocky Lilypad Syndicate street frog w/ red bandana & dark shades!
    put(6, 2, 20, 6, '#b80f2a');
    put(25, 5, 4, 4, '#b80f2a');
    put(5, 8, 22, 14, '#38a85e');
    put(7, 10, 8, 4, '#0c0f1a');
    put(17, 10, 8, 4, '#0c0f1a');
    put(15, 11, 2, 2, '#ffcf56');
    put(9, 11, 2, 1, '#ffcf56');
    put(19, 11, 2, 1, '#ffcf56');
    put(10, 17, 12, talkOpen ? 3 : 2, '#121521');
    put(4, 22, 24, 10, '#1c2030');
    put(10, 23, 12, 3, '#ffcf56');
  } else if (who === 'corrupted_livy') {
    // CORRUPTED LIVY — Eclipse-hijacked violet-crimson eyes & cracked neon halo!
    put(6, 1, 20, 3, '#ff2ebd');
    put(6, 4, 20, 18, '#1a1026');
    put(8, 7, 16, 14, '#e0cfd6');
    put(9, 12, 5, 3, '#ff2442'); put(18, 12, 5, 3, '#ff2442');
    put(11, 13, 2, 1, '#ff2ebd'); put(20, 13, 2, 1, '#ff2ebd');
    put(11, 18, 10, talkOpen ? 3 : 1, '#120818');
    put(4, 22, 24, 10, '#2e0d24');
    put(10, 23, 12, 4, '#ff2442');
  } else if (who === 'lord_chronos') {
    // LORD CHRONOS — Giant glowing golden clock face with spinning crimson hands!
    put(5, 3, 22, 22, '#ffcf56');
    put(7, 5, 18, 18, '#fff7e0');
    put(15, 7, 2, 8, '#121521');
    put(15, 13, 7, 2, '#ff2442');
    put(14, 12, 4, 4, '#d4962a');
    put(4, 24, 24, 8, '#36133b');
    put(10, 24, 12, 8, '#b80f2a');
  } else if (who === 'eclipse_seraph') {
    // ECLIPSE SERAPH — Radiant golden winged visor!
    put(2, 4, 7, 16, '#fff4b5'); put(23, 4, 7, 16, '#fff4b5');
    put(9, 4, 14, 18, '#ffcf56');
    put(11, 11, 10, 4, '#ff2442');
    put(14, 12, 4, 2, '#ffffff');
    put(5, 22, 22, 10, '#b80f2a');
  } else if (who === 'eclipse_god') {
    // THE ECLIPSE GOD — Pitch-black sun disc ringed in blinding gold & burning crimson eye!
    put(4, 2, 24, 24, '#ffcf56');
    put(6, 4, 20, 20, '#07040d');
    put(9, 11, 14, 6, '#ff2442');
    put(13, 12, 6, 4, '#ffffff');
    put(15, 13, 2, 2, '#000000');
    put(2, 24, 28, 8, '#26082e');
    put(10, 25, 12, 6, '#ffcf56');
  } else if (who === 'casino_dealer') {
    put(7, 3, 18, 6, '#361b4d');
    put(6, 8, 20, 4, '#2cf4ff');
    put(8, 12, 16, 10, '#1c2236');
    put(12, 17, 8, talkOpen ? 2 : 1, '#ffcf56');
    put(4, 22, 24, 10, '#141724');
    put(13, 23, 6, 3, '#ff2442');
  } else if (who === 'angel_pip' || who === 'angel_troll') {
    // ANGELIC RETURNED FRIEND — Glowing golden halo, white wings & warm joyful eyes!
    put(8, 1, 16, 3, '#ffcf56');
    put(1, 10, 7, 12, '#fff8d4'); put(24, 10, 7, 12, '#fff8d4');
    put(8, 6, 16, 16, who === 'angel_troll' ? '#8ce69e' : '#ffcf56');
    put(10, 8, 12, 12, '#fff8d4');
    put(11, 11, 3, 3, '#121521'); put(18, 11, 3, 3, '#121521');
    put(12, 17, 8, talkOpen ? 3 : 2, '#ffcf56');
    put(5, 22, 22, 10, '#fff4b5');
    put(11, 23, 10, 6, '#ffcf56');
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
  const isTitan = sprite === 'big_ribba';
  const isBig =
    sprite === 'warden' ||
    sprite === 'duchess' ||
    sprite === 'sovereign' ||
    sprite === 'watchman' ||
    sprite === 'gilded_mayor' ||
    sprite === 'root_queen' ||
    sprite === 'briar_executioner' ||
    sprite === 'abyssal_colossus' ||
    sprite === 'null_knight' ||
    sprite === 'bridge_troll' ||
    sprite === 'frog_king';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    isTitan ? 12 : 8,
    isTitan ? 46 : isBig ? 30 : 16,
    isTitan ? 15 : isBig ? 10 : 6,
    0,
    0,
    Math.PI * 2
  );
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
  } else if (sprite === 'watchman') {
    const bob = Math.round(Math.sin(time * 2.4) * 2);
    const c = bakePixelGrid('watchman_boss', WATCHMAN_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.4, flipX);
  } else if (sprite === 'gilded_mayor') {
    const bob = Math.round(Math.sin(time * 2.6) * 3);
    const c = bakePixelGrid('gilded_mayor_boss', GILDED_MAYOR_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.5, flipX);
  } else if (sprite === 'root_queen') {
    const bob = Math.round(Math.sin(time * 2.2) * 4);
    const c = bakePixelGrid('root_queen_boss', ROOT_QUEEN_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.8, false);
  } else if (sprite === 'briar_executioner') {
    const bob = Math.round(Math.sin(time * 2.5) * 3);
    const aura = ctx.createRadialGradient(0, -34, 4, 0, -34, 52);
    aura.addColorStop(0, 'rgba(255, 36, 66, 0.42)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -34, 52, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('briar_executioner_boss', BRIAR_EXECUTIONER_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.7, flipX);
  } else if (sprite === 'abyssal_colossus') {
    const bob = Math.round(Math.sin(time * 2.0) * 4);
    const aura = ctx.createRadialGradient(0, -38, 4, 0, -38, 58);
    aura.addColorStop(0, 'rgba(158, 91, 255, 0.46)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -38, 58, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('abyssal_colossus_boss', ABYSSAL_COLOSSUS_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.9, flipX);
  } else if (sprite === 'firefly_folk' || sprite === 'firefly_elder') {
    const bob = Math.round(Math.sin(time * 3.8 + ent.x * 0.05) * 2);
    const grid = sprite === 'firefly_elder' ? FIREFLY_ELDER_SPRITE : FIREFLY_FOLK_SPRITE;
    const c = bakePixelGrid(sprite, grid, P);
    // Warm firefly lantern glow aura around these little woodland creatures
    const glow = ctx.createRadialGradient(0, -24, 3, 0, -24, 36);
    glow.addColorStop(0, 'rgba(255, 215, 95, 0.42)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -24, 36, 0, Math.PI * 2);
    ctx.fill();
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.55, flipX);
  } else if (sprite === 'firefly_shop') {
    const bob = Math.round(Math.sin(time * 3.2) * 1.5);
    const c = bakePixelGrid('firefly_shop', FIREFLY_SHOP_SPRITE, P);
    const glow = ctx.createRadialGradient(0, -26, 3, 0, -26, 40);
    glow.addColorStop(0, 'rgba(44, 244, 255, 0.36)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -26, 40, 0, Math.PI * 2);
    ctx.fill();
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.7, flipX);
  } else if (sprite === 'firefly_crazy') {
    const jitterX = Math.round(Math.sin(time * 17 + ent.x) * 1.4);
    const bob = Math.round(Math.abs(Math.sin(time * 7)) * -3);
    const c = bakePixelGrid('firefly_crazy', FIREFLY_CRAZY_SPRITE, P);
    drawPixelCanvas(ctx, c, jitterX, 8 + bob, 2.65, flipX);
  } else if (sprite === 'firefly_homeless') {
    const bob = Math.round(Math.sin(time * 1.8) * 1);
    const c = bakePixelGrid('firefly_homeless', FIREFLY_HOMELESS_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.65, flipX);
  } else if (sprite === 'simmils_dealer') {
    // HAZE — Chill-but-crazy back-alley Simmils dealer w/ floating mythical green/violet smoke puffs!
    const swayX = Math.round(Math.sin(time * 2.1) * 1.8);
    const bob = Math.round(Math.sin(time * 3.1) * 1.5);
    const hazeGlow = ctx.createRadialGradient(0, -24, 3, 0, -24, 38);
    hazeGlow.addColorStop(0, 'rgba(99, 230, 168, 0.34)');
    hazeGlow.addColorStop(0.6, 'rgba(158, 91, 255, 0.16)');
    hazeGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hazeGlow;
    ctx.beginPath();
    ctx.arc(0, -24, 38, 0, Math.PI * 2);
    ctx.fill();

    // Floating smoke clouds drifting lazily above his head
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.45 + i * 0.33) % 1;
      const sx = Math.sin(time * 2.2 + i * 2.1) * 8 + (i - 1) * 5;
      const sy = -36 - p * 26;
      const r = 4 + p * 6;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(99, 230, 168, ${(1 - p) * 0.38})`
        : `rgba(180, 128, 255, ${(1 - p) * 0.34})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const c = bakePixelGrid('simmils_dealer', SIMMILS_DEALER_SPRITE, P);
    drawPixelCanvas(ctx, c, swayX, 8 + bob, 2.7, flipX);
  } else if (sprite === 'firefly_cop') {
    const bob = isMoving ? Math.round(Math.abs(Math.sin(time * 12)) * -3) : 0;
    const c = bakePixelGrid('firefly_cop', FIREFLY_COP_SPRITE, P);
    // Flashing red/blue constable siren beacon halo!
    const isBlue = Math.floor(time * 8 + (ent.x || 0) * 0.05) % 2 === 0;
    const siren = ctx.createRadialGradient(0, -38, 2, 0, -38, 34);
    siren.addColorStop(0, isBlue ? 'rgba(56, 132, 255, 0.62)' : 'rgba(255, 36, 66, 0.62)');
    siren.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = siren;
    ctx.beginPath();
    ctx.arc(0, -38, 34, 0, Math.PI * 2);
    ctx.fill();
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.75, flipX);
  } else if (sprite === 'bridge_troll') {
    const bob = Math.round(Math.sin(time * 2.2) * 2);
    const c = bakePixelGrid('bridge_troll', BRIDGE_TROLL_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 12 + bob, 3.6, flipX);
  } else if (sprite === 'livy') {
    const grid = walkFrame === 1 ? LIVY_STEP1 : walkFrame === 3 ? LIVY_STEP2 : LIVY_IDLE;
    const c = bakePixelGrid(`livy_${walkFrame}`, grid, P);
    drawPixelCanvas(ctx, c, 0, 8, 2.8, flipX);
  } else if (sprite === 'frog_king') {
    const bob = Math.round(Math.sin(time * 2.4) * 2);
    const glow = ctx.createRadialGradient(0, -30, 4, 0, -30, 52);
    glow.addColorStop(0, 'rgba(255, 207, 86, 0.45)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -30, 52, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('frog_king', FROG_KING_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.4, flipX);
  } else if (sprite === 'frog_noble') {
    const bob = Math.round(Math.abs(Math.sin(time * 3.1 + (ent.x || 0) * 0.03)) * -2.5);
    const c = bakePixelGrid('frog_noble', FROG_NOBLE_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.75, flipX);
  } else if (sprite === 'frog_guard') {
    const bob = Math.round(Math.sin(time * 2.8 + (ent.x || 0) * 0.04) * 1.5);
    const c = bakePixelGrid('frog_guard', FROG_GUARD_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.85, flipX);
  } else if (sprite === 'frog_merchant') {
    const bob = Math.round(Math.sin(time * 3.0) * 1.8);
    const glow = ctx.createRadialGradient(0, -24, 3, 0, -24, 38);
    glow.addColorStop(0, 'rgba(255, 207, 86, 0.36)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -24, 38, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('frog_merchant', FROG_MERCHANT_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.85, flipX);
  } else if (sprite === 'frog_gang') {
    const bob = Math.round(Math.abs(Math.sin(time * 4.4 + (ent.x || 0) * 0.04)) * -2.5);
    const c = bakePixelGrid('frog_gang', FROG_GANG_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.85, flipX);
  } else if (sprite === 'big_ribba') {
    // BIG RIBBA — COLOSSAL TITAN BULLFROG! Scale 4.8 (EVEN BIGGER & WIDER THAN GRUMBLEGUT!)
    const bob = isMoving
      ? Math.round(Math.abs(Math.sin(time * 7.5)) * -5)
      : Math.round(Math.sin(time * 2.1) * 2.5);
    const aura = ctx.createRadialGradient(0, -48, 6, 0, -48, 76);
    aura.addColorStop(0, 'rgba(99, 230, 168, 0.36)');
    aura.addColorStop(0.55, 'rgba(255, 207, 86, 0.18)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -48, 76, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('big_ribba', BIG_RIBBA_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 14 + bob, 4.8, flipX);
  } else if (sprite === 'null_knight') {
    const bob = Math.round(Math.sin(time * 2.2) * 3.5);
    const aura = ctx.createRadialGradient(0, -36, 4, 0, -36, 62);
    aura.addColorStop(0, 'rgba(255, 36, 66, 0.45)');
    aura.addColorStop(0.55, 'rgba(18, 10, 28, 0.35)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -36, 62, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('null_knight_boss', NULL_KNIGHT_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.8, flipX);
  } else if (sprite === 'casino_dealer') {
    const bob = Math.round(Math.sin(time * 3.2 + (ent.x || 0) * 0.04) * 1.5);
    const c = bakePixelGrid('casino_dealer', CASINO_DEALER_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 8 + bob, 2.8, flipX);
  } else if (sprite === 'corrupted_livy') {
    const bob = Math.round(Math.sin(time * 4.5) * 2.5);
    const aura = ctx.createRadialGradient(0, -30, 4, 0, -30, 52);
    aura.addColorStop(0, 'rgba(255, 46, 189, 0.5)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -30, 52, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('corrupted_livy', CORRUPTED_LIVY_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, 3.3, flipX);
  } else if (sprite === 'lord_chronos') {
    const bob = Math.round(Math.sin(time * 2.4) * 4);
    const aura = ctx.createRadialGradient(0, -42, 6, 0, -42, 68);
    aura.addColorStop(0, 'rgba(255, 207, 86, 0.55)');
    aura.addColorStop(0.6, 'rgba(158, 91, 255, 0.25)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -42, 68, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('lord_chronos_boss', LORD_CHRONOS_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 12 + bob, 3.9, flipX);
  } else if (sprite === 'eclipse_seraph') {
    const bob = Math.round(Math.sin(time * 3.0) * 5);
    const aura = ctx.createRadialGradient(0, -42, 6, 0, -42, 66);
    aura.addColorStop(0, 'rgba(255, 224, 120, 0.58)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -42, 66, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('eclipse_seraph_boss', ECLIPSE_SERAPH_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 12 + bob, 3.9, flipX);
  } else if (sprite === 'eclipse_god') {
    const bob = Math.round(Math.sin(time * 1.9) * 6);
    const aura = ctx.createRadialGradient(0, -56, 10, 0, -56, 98);
    aura.addColorStop(0, 'rgba(255, 36, 66, 0.62)');
    aura.addColorStop(0.45, 'rgba(255, 207, 86, 0.36)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -56, 98, 0, Math.PI * 2);
    ctx.fill();
    const c = bakePixelGrid('eclipse_god_boss', ECLIPSE_GOD_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 14 + bob, 4.7, false);
  } else if (sprite === 'angel_pip' || sprite === 'angel_troll') {
    const bob = Math.round(Math.sin(time * 3.4) * 5) - 6;
    const aura = ctx.createRadialGradient(0, -32, 4, 0, -32, 54);
    aura.addColorStop(0, 'rgba(255, 244, 181, 0.65)');
    aura.addColorStop(0.6, 'rgba(255, 207, 86, 0.24)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -32, 54, 0, Math.PI * 2);
    ctx.fill();
    const isTroll = sprite === 'angel_troll';
    const c = bakePixelGrid(sprite, isTroll ? ANGEL_TROLL_SPRITE : ANGEL_PIP_SPRITE, P);
    drawPixelCanvas(ctx, c, 0, 10 + bob, isTroll ? 3.5 : 2.8, flipX);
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
    warden:           { key: 'warden_boss',        grid: WARDEN_SPRITE,           baseScale: 5.8 },
    duchess:          { key: 'duchess_boss',       grid: DUCHESS_SPRITE,          baseScale: 6.2 },
    sovereign:        { key: 'sovereign_boss',     grid: SOVEREIGN_SPRITE,        baseScale: 6.6 },
    watchman:         { key: 'watchman_boss',      grid: WATCHMAN_SPRITE,         baseScale: 6.8 },
    gilded_mayor:     { key: 'gilded_mayor_boss',  grid: GILDED_MAYOR_SPRITE,     baseScale: 7.0 },
    root_queen:       { key: 'root_queen_boss',    grid: ROOT_QUEEN_SPRITE,       baseScale: 6.6 },
    null_knight:      { key: 'null_knight_boss',   grid: NULL_KNIGHT_SPRITE,      baseScale: 7.0 },
    corrupted_livy:   { key: 'corrupted_livy',     grid: CORRUPTED_LIVY_SPRITE,   baseScale: 7.4 },
    lord_chronos:     { key: 'lord_chronos_boss',  grid: LORD_CHRONOS_SPRITE,     baseScale: 7.2 },
    eclipse_seraph:   { key: 'eclipse_seraph_boss',grid: ECLIPSE_SERAPH_SPRITE,   baseScale: 7.4 },
    eclipse_god:      { key: 'eclipse_god_boss',   grid: ECLIPSE_GOD_SPRITE,      baseScale: 7.6 },
    snare_maw:        { key: 'snaremaw_idle',      grid: SNAREMAW_IDLE,           baseScale: 6.4 },
    bridge_troll:     { key: 'bridge_troll',       grid: BRIDGE_TROLL_SPRITE,     baseScale: 7.4 },
    firefly_folk:     { key: 'firefly_folk',       grid: FIREFLY_FOLK_SPRITE,     baseScale: 7.8 },
    firefly_elder:    { key: 'firefly_elder',      grid: FIREFLY_ELDER_SPRITE,    baseScale: 7.8 },
    firefly_shop:     { key: 'firefly_shop',       grid: FIREFLY_SHOP_SPRITE,     baseScale: 7.8 },
    firefly_crazy:    { key: 'firefly_crazy',      grid: FIREFLY_CRAZY_SPRITE,    baseScale: 8.0 },
    firefly_homeless: { key: 'firefly_homeless',   grid: FIREFLY_HOMELESS_SPRITE, baseScale: 7.8 },
    simmils_dealer:   { key: 'simmils_dealer',     grid: SIMMILS_DEALER_SPRITE,   baseScale: 8.0 },
    firefly_cop:      { key: 'firefly_cop',        grid: FIREFLY_COP_SPRITE,      baseScale: 8.2 },
    firefly_chief:    { key: 'firefly_cop',        grid: FIREFLY_COP_SPRITE,      baseScale: 9.2 },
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

  const isCop = spriteKey === 'firefly_cop' || spriteKey === 'firefly_chief';
  const copFlash = Math.floor(time * 8) % 2 === 0 ? 'rgba(56, 132, 255, 0.72)' : 'rgba(255, 36, 66, 0.72)';

  ctx.shadowColor =
    flash > 0
      ? '#ff2442'
      : mercy >= 100
      ? '#ffcf56'
      : isCop
      ? copFlash
      : injured
      ? 'rgba(255, 36, 66, 0.7)'
      : spriteKey === 'duchess' || spriteKey === 'root_queen'
      ? 'rgba(255, 46, 189, 0.58)'
      : spriteKey === 'gilded_mayor'
      ? 'rgba(255, 207, 86, 0.62)'
      : spriteKey === 'watchman'
      ? 'rgba(44, 244, 255, 0.58)'
      : spriteKey === 'bridge_troll'
      ? 'rgba(99, 230, 168, 0.5)'
      : 'rgba(158, 91, 255, 0.5)';
  ctx.shadowBlur = flash > 0 ? 32 : 22;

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
// ENVIRONMENT PIXEL PROPS (Trees, Mushrooms, Old-Timey Houses, Lamps, Barrels!)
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

/**
 * Renders an old-timey timber-framed Tudor woodland house or shopfront (crisp indie-RPG pixel look!)
 * house: { x, y, w, h, roofColor, wallColor, trimColor, sign, accentColor, isPolice }
 */
export function renderOldTimeyHouse(ctx, house, time = 0) {
  const w = house.w || 220;
  const h = house.h || 145;
  const x = house.x;
  const y = house.y; // bottom-center footprint anchor
  const left = Math.round(x - w * 0.5);
  const top = Math.round(y - h);
  const wallTop = top + Math.round(h * 0.42);
  const wallH = y - wallTop;
  const roofCol = house.roofColor || '#261836';
  const wallCol = house.wallColor || '#2d2420';
  const trimCol = house.trimColor || '#5c3d28';
  const glowCol = house.accentColor || '#ffcf56';
  const flick = 0.88 + 0.12 * Math.sin(time * 4.2 + x * 0.03);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Ground drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.fillRect(left - 10, y - 8, w + 20, 22);

  // Stone chimney + pixel smoke puffs
  const chimX = left + Math.round(w * 0.76);
  ctx.fillStyle = '#252836';
  ctx.strokeStyle = '#06070c';
  ctx.lineWidth = 3;
  ctx.fillRect(chimX, top - 16, 22, 42);
  ctx.strokeRect(chimX, top - 16, 22, 42);
  for (let i = 0; i < 3; i++) {
    const p = ((time * 0.4 + i * 0.33) % 1);
    ctx.fillStyle = `rgba(180, 195, 220, ${(1 - p) * 0.25})`;
    const sx = chimX + 8 + Math.sin(time * 2 + i) * 6;
    const sy = top - 22 - p * 36;
    ctx.fillRect(Math.round(sx), Math.round(sy), 10 + p * 8, 8 + p * 6);
  }

  // Timber & plaster main wall
  ctx.fillStyle = wallCol;
  ctx.fillRect(left + 6, wallTop, w - 12, wallH);
  // Stone foundation base
  ctx.fillStyle = '#1b1d29';
  ctx.fillRect(left + 4, y - 16, w - 8, 16);

  // Old-timey Tudor dark timber crossbeams
  ctx.fillStyle = trimCol;
  ctx.fillRect(left + 6, wallTop, 8, wallH);
  ctx.fillRect(left + w - 14, wallTop, 8, wallH);
  ctx.fillRect(left + 6, wallTop + 2, w - 12, 7);
  ctx.fillRect(left + 6, y - 20, w - 12, 5);
  // Vertical beam dividers
  ctx.fillRect(Math.round(x - w * 0.22), wallTop, 5, wallH - 16);
  ctx.fillRect(Math.round(x + w * 0.22), wallTop, 5, wallH - 16);

  // Steep pitched old-timey shingle roof
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(left - 14, wallTop + 6);
  ctx.lineTo(x, top - 8);
  ctx.lineTo(left + w + 14, wallTop + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#06070c';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Shingle stripe lines on roof
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let row = 1; row <= 3; row++) {
    const frac = row / 4;
    const ry = top + (wallTop - top) * frac;
    const halfSpan = (w * 0.5 + 10) * frac;
    ctx.beginPath();
    ctx.moveTo(x - halfSpan, ry);
    ctx.lineTo(x + halfSpan, ry);
    ctx.stroke();
  }

  // Roof ridge trim
  ctx.strokeStyle = glowCol;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left - 12, wallTop + 5);
  ctx.lineTo(x, top - 7);
  ctx.lineTo(left + w + 12, wallTop + 5);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Warm glowing multi-pane old-timey windows (left & right of front door)
  const winW = 30;
  const winH = 26;
  const winY = wallTop + 22;
  [left + 22, left + w - 22 - winW].forEach((wx) => {
    ctx.fillStyle = '#06070c';
    ctx.fillRect(wx - 3, winY - 3, winW + 6, winH + 6);
    ctx.fillStyle = house.isPolice ? '#3884ff' : glowCol;
    ctx.shadowColor = house.isPolice ? '#3884ff' : glowCol;
    ctx.shadowBlur = 16 * flick;
    ctx.fillRect(wx, winY, winW, winH);
    ctx.shadowBlur = 0;
    // Mullion crossbars
    ctx.fillStyle = '#241a15';
    ctx.fillRect(wx + Math.floor(winW * 0.5) - 1, winY, 3, winH);
    ctx.fillRect(wx, winY + Math.floor(winH * 0.5) - 1, winW, 3);
    // Wooden windowsill
    ctx.fillStyle = trimCol;
    ctx.fillRect(wx - 5, winY + winH + 1, winW + 10, 5);
  });

  // Glowing walkable old-timey arched front door!
  const doorW = 38;
  const doorH = 48;
  const doorX = Math.round(x - doorW * 0.5);
  const doorY = y - doorH;
  // Warm welcome light spilling onto the street
  const spill = ctx.createRadialGradient(x, y + 4, 4, x, y + 4, 46 * flick);
  spill.addColorStop(0, house.isPolice ? 'rgba(56, 132, 255, 0.36)' : 'rgba(255, 207, 86, 0.36)');
  spill.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.arc(x, y + 4, 46 * flick, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#140d0a';
  ctx.fillRect(doorX - 4, doorY - 4, doorW + 8, doorH + 4);
  ctx.fillStyle = '#523421';
  ctx.fillRect(doorX, doorY, doorW, doorH);
  // Door plank lines + brass doorknob + transom window
  ctx.fillStyle = '#2e1c11';
  ctx.fillRect(doorX + 12, doorY, 2, doorH);
  ctx.fillRect(doorX + 24, doorY, 2, doorH);
  ctx.fillStyle = glowCol;
  ctx.fillRect(doorX + 8, doorY + 6, doorW - 16, 10);
  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(doorX + doorW - 9, doorY + 26, 4, 4);

  // Police flashing siren bar on roof if police station
  if (house.isPolice) {
    const blue = Math.floor(time * 7) % 2 === 0;
    ctx.fillStyle = blue ? '#3884ff' : '#ff2442';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 22;
    ctx.fillRect(Math.round(x - 12), top - 16, 24, 8);
    ctx.shadowBlur = 0;
  }

  // Hanging old-timey wooden signboard
  if (house.sign) {
    ctx.font = '700 11px "JetBrains Mono", monospace';
    const tw = Math.max(76, ctx.measureText(house.sign).width + 20);
    const sx = Math.round(x - tw * 0.5);
    const sy = wallTop - 16;
    ctx.fillStyle = '#140f0c';
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 2;
    ctx.fillRect(sx, sy, tw, 22);
    ctx.strokeRect(sx, sy, tw, 22);
    ctx.fillStyle = glowCol;
    ctx.textAlign = 'center';
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = 8;
    ctx.fillText(house.sign, x, sy + 15);
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

export function renderStreetLamp(ctx, x, y, time = 0) {
  const flick = 0.88 + 0.12 * Math.sin(time * 5.2 + x * 0.08);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Warm golden streetlamp pool
  const g = ctx.createRadialGradient(0, -54, 4, 0, -54, 96 * flick);
  g.addColorStop(0, 'rgba(255, 214, 102, 0.45)');
  g.addColorStop(0.5, 'rgba(255, 168, 56, 0.14)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -54, 96 * flick, 0, Math.PI * 2);
  ctx.fill();

  // Iron post
  ctx.fillStyle = '#1d212e';
  ctx.fillRect(-7, -2, 14, 8);
  ctx.fillRect(-3, -64, 6, 64);
  ctx.fillRect(-10, -56, 20, 4);

  // Old-timey glass lantern housing
  ctx.fillStyle = '#0c0d14';
  ctx.fillRect(-9, -76, 18, 18);
  ctx.fillStyle = '#ffcf56';
  ctx.shadowColor = '#ffcf56';
  ctx.shadowBlur = 16 * flick;
  ctx.fillRect(-6, -73, 12, 12);
  ctx.fillStyle = '#fff8d4';
  ctx.fillRect(-3, -70, 6, 6);
  ctx.shadowBlur = 0;
  // Cap
  ctx.fillStyle = '#252938';
  ctx.fillRect(-11, -79, 22, 4);
  ctx.fillRect(-5, -83, 10, 4);
  ctx.restore();
}

export function renderBurnBarrel(ctx, x, y, time = 0) {
  const flick = 0.8 + 0.2 * Math.sin(time * 13 + x);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Warm orange-red street fire glow
  const g = ctx.createRadialGradient(0, -24, 4, 0, -24, 72 * flick);
  g.addColorStop(0, 'rgba(255, 120, 38, 0.52)');
  g.addColorStop(0.5, 'rgba(255, 42, 66, 0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -24, 72 * flick, 0, Math.PI * 2);
  ctx.fill();

  // Rusted metal barrel
  ctx.fillStyle = '#2c2220';
  ctx.strokeStyle = '#06070c';
  ctx.lineWidth = 2;
  ctx.fillRect(-13, -28, 26, 30);
  ctx.strokeRect(-13, -28, 26, 30);
  ctx.fillStyle = '#473632';
  ctx.fillRect(-13, -20, 26, 3);
  ctx.fillRect(-13, -9, 26, 3);

  // Pixel flames leaping out
  const h1 = Math.round(12 + Math.sin(time * 16) * 4);
  const h2 = Math.round(10 + Math.cos(time * 19) * 4);
  ctx.fillStyle = '#ff3b24';
  ctx.fillRect(-9, -28 - h1, 8, h1);
  ctx.fillRect(1, -28 - h2, 8, h2);
  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(-5, -28 - Math.round(h1 * 0.7), 10, Math.round(h1 * 0.7));
  ctx.fillStyle = '#fff8d4';
  ctx.fillRect(-2, -33, 4, 5);
  ctx.restore();
}

/**
 * Renders a crisp pixel-art antique woodland car or golden roadster for driving around Firefly City!
 */
export function renderPixelCar(ctx, x, y, facing, car, time = 0, isMoving = false) {
  const color = (car && car.color) || '#e63946';
  const isTurbo = car && car.id === 'firefly_roadster';
  const bounce = isMoving ? Math.round(Math.sin(time * 24) * 1.5) : 0;
  const horizontal = facing === 'left' || facing === 'right';
  const dir = facing === 'left' ? -1 : 1;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y + bounce));

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 12, horizontal ? 38 : 24, horizontal ? 12 : 16, 0, 0, Math.PI * 2);
  ctx.fill();

  if (horizontal) {
    ctx.scale(dir, 1);

    // Glowing headlight cone ahead!
    const beam = ctx.createRadialGradient(34, -4, 4, 88, -4, 72);
    beam.addColorStop(0, isTurbo ? 'rgba(44, 244, 255, 0.55)' : 'rgba(255, 224, 120, 0.45)');
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(32, -12);
    ctx.lineTo(118, -32);
    ctx.lineTo(118, 22);
    ctx.lineTo(32, 4);
    ctx.closePath();
    ctx.fill();

    // Exhaust smoke puffs while moving
    if (isMoving) {
      for (let i = 0; i < 2; i++) {
        const p = (time * 3 + i * 0.5) % 1;
        ctx.fillStyle = `rgba(210, 225, 240, ${(1 - p) * 0.4})`;
        ctx.fillRect(Math.round(-40 - p * 26), Math.round(2 - p * 10), 8, 8);
      }
    }

    // Chassis outline & painted old-timey body
    ctx.fillStyle = '#07090e';
    ctx.fillRect(-36, -16, 72, 24);
    ctx.fillStyle = color;
    ctx.fillRect(-33, -13, 66, 18);
    // Hood & brass trim stripe
    ctx.fillStyle = isTurbo ? '#2cf4ff' : '#ffcf56';
    ctx.fillRect(-33, -5, 66, 4);
    // Windshield & Rowan's hooded head inside!
    ctx.fillStyle = '#121a2a';
    ctx.fillRect(-16, -28, 28, 15);
    ctx.fillStyle = '#7ce8ff';
    ctx.fillRect(6, -26, 5, 11);
    // Rowan peeking out the open convertible top
    ctx.fillStyle = '#1d2336';
    ctx.fillRect(-10, -29, 12, 11);
    ctx.fillStyle = '#2cf4ff';
    ctx.fillRect(-10, -19, 12, 3);
    // Headlight bulb
    ctx.fillStyle = isTurbo ? '#2cf4ff' : '#fff4b5';
    ctx.fillRect(30, -11, 5, 7);
    // Tires
    const tread = isMoving && Math.floor(time * 16) % 2 === 0 ? '#555c6e' : '#2a2f3d';
    [-20, 20].forEach((wx) => {
      ctx.fillStyle = '#07090e';
      ctx.fillRect(wx - 9, 2, 18, 14);
      ctx.fillStyle = tread;
      ctx.fillRect(wx - 5, 5, 10, 8);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(wx - 2, 7, 4, 4);
    });
  } else {
    // Front / Rear view (facing down or up)
    const isUp = facing === 'up';
    // Headlight beam
    const by = isUp ? -26 : 14;
    const bdir = isUp ? -1 : 1;
    const beam = ctx.createRadialGradient(0, by + bdir * 38, 6, 0, by + bdir * 52, 62);
    beam.addColorStop(0, isTurbo ? 'rgba(44, 244, 255, 0.48)' : 'rgba(255, 224, 120, 0.42)');
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(0, by + bdir * 40, 56, 0, Math.PI * 2);
    ctx.fill();

    // Tires
    ctx.fillStyle = '#07090e';
    ctx.fillRect(-26, -16, 8, 28);
    ctx.fillRect(18, -16, 8, 28);
    // Car body
    ctx.fillStyle = '#07090e';
    ctx.fillRect(-22, -26, 44, 40);
    ctx.fillStyle = color;
    ctx.fillRect(-19, -23, 38, 34);
    // Windshield & Rowan inside
    ctx.fillStyle = '#121a2a';
    ctx.fillRect(-14, -18, 28, 14);
    ctx.fillStyle = '#1d2336';
    ctx.fillRect(-6, -17, 12, 10);
    ctx.fillStyle = '#2cf4ff';
    ctx.fillRect(-6, -8, 12, 3);
    // Headlights / Taillights
    ctx.fillStyle = isUp ? '#ff2442' : (isTurbo ? '#2cf4ff' : '#fff4b5');
    ctx.fillRect(-17, isUp ? 5 : 4, 7, 5);
    ctx.fillRect(10, isUp ? 5 : 4, 7, 5);
  }

  ctx.restore();
}

// ============================================================================
// ROYAL FROG KINGDOM — GIANT CASTLES, UNREALISTICALLY HUGE FROG KING PALACE,
// FANCY GOLDEN THRONE & MARBLE PILLARS!
// ============================================================================

/**
 * Renders either a HUGE giant stone-and-gold castle (for every Frog Kingdom building!)
 * OR an UNREALISTICALLY HUGE multi-tier imperial mega-castle for King Ribbert IV!
 */
export function renderRoyalCastle(ctx, house, time = 0) {
  const isMega = Boolean(house.isMegaPalace);
  const w = house.w || (isMega ? 780 : 370);
  const h = house.h || (isMega ? 430 : 265);
  const x = house.x;
  const y = house.y; // bottom-center anchor
  const left = Math.round(x - w * 0.5);
  const top = Math.round(y - h);
  const roofCol = house.roofColor || (isMega ? '#1e3570' : '#2a2254');
  const stoneMain = house.wallColor || '#dcd5c7';
  const stoneShade = '#b4aa9a';
  const gold = '#ffcf56';
  const goldDeep = '#b8821d';
  const accent = house.accentColor || '#ffcf56';
  const bannerCol = house.bannerColor || (isMega ? '#c91438' : '#2e5eb8');
  const flick = 0.88 + 0.12 * Math.sin(time * 4.5 + x * 0.02);

  const drawSpireTower = (tx, baseY, tw, th, coneH, flagColor) => {
    const tLeft = Math.round(tx - tw * 0.5);
    const tTop = Math.round(baseY - th);

    // Marble tower body + subtle cylindrical shading
    ctx.fillStyle = stoneMain;
    ctx.fillRect(tLeft, tTop, tw, th);
    ctx.fillStyle = stoneShade;
    ctx.fillRect(tLeft, tTop, Math.round(tw * 0.22), th);
    ctx.fillRect(tLeft + Math.round(tw * 0.82), tTop, Math.round(tw * 0.18), th);
    ctx.strokeStyle = '#121521';
    ctx.lineWidth = 3;
    ctx.strokeRect(tLeft, tTop, tw, th);

    // Golden tower trim bands
    ctx.fillStyle = gold;
    ctx.fillRect(tLeft - 3, tTop + 4, tw + 6, 6);
    ctx.fillRect(tLeft - 2, baseY - 22, tw + 4, 5);

    // Battlement crown ledge under spire roof
    const merlons = Math.max(3, Math.floor(tw / 16));
    const mw = tw / merlons;
    for (let i = 0; i < merlons; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = stoneMain;
        ctx.fillRect(Math.round(tLeft + i * mw), tTop - 10, Math.ceil(mw), 10);
        ctx.strokeRect(Math.round(tLeft + i * mw), tTop - 10, Math.ceil(mw), 10);
      }
    }

    // Tall glowing arched slit window on tower
    const ww = Math.max(12, Math.round(tw * 0.3));
    const wh = Math.max(24, Math.round(th * 0.22));
    ctx.fillStyle = '#0e111a';
    ctx.fillRect(Math.round(tx - ww * 0.5 - 2), Math.round(tTop + th * 0.26 - 2), ww + 4, wh + 4);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12 * flick;
    ctx.fillRect(Math.round(tx - ww * 0.5), Math.round(tTop + th * 0.26), ww, wh);
    ctx.shadowBlur = 0;

    // Conical royal spire roof
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(tLeft - 10, tTop - 6);
    ctx.lineTo(tx, tTop - coneH);
    ctx.lineTo(tLeft + tw + 10, tTop - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0c0e16';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Gold rib trim along cone
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, tTop - coneH + 4);
    ctx.lineTo(tx, tTop - 8);
    ctx.stroke();

    // Golden finial flagpole + animated fluttering silk royal banner!
    const poleTop = tTop - coneH - 24;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx, tTop - coneH);
    ctx.lineTo(tx, poleTop);
    ctx.stroke();
    const wave = Math.sin(time * 5.2 + tx * 0.04) * 5;
    ctx.fillStyle = flagColor;
    ctx.beginPath();
    ctx.moveTo(tx + 1, poleTop + 2);
    ctx.quadraticCurveTo(tx + 16, poleTop + 5 + wave, tx + 32, poleTop + 9 - wave * 0.5);
    ctx.lineTo(tx + 24, poleTop + 15);
    ctx.lineTo(tx + 1, poleTop + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.fillRect(tx - 3, poleTop - 3, 6, 6);
  };

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Massive royal shadow footprint
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(left - 18, y - 10, w + 36, 26);

  if (isMega) {
    // =========================================================================
    // KING RIBBERT IV'S UNREALISTICALLY HUGE 3-TIER IMPERIAL MEGA-CASTLE!
    // =========================================================================
    // Back Tier — Colossal upper cathedral citadel rising sky-high!
    const upperW = Math.round(w * 0.58);
    const upperH = Math.round(h * 0.62);
    const upperLeft = Math.round(x - upperW * 0.5);
    const upperTop = Math.round(y - h * 0.78);
    ctx.fillStyle = '#c8c0b2';
    ctx.fillRect(upperLeft, upperTop, upperW, upperH);
    ctx.strokeStyle = '#0c0e16';
    ctx.lineWidth = 4;
    ctx.strokeRect(upperLeft, upperTop, upperW, upperH);

    // 2 Inner Imperial Spires + Giant Central Golden-Domed Cathedral Spire!
    drawSpireTower(x - upperW * 0.44, y - h * 0.36, 74, Math.round(h * 0.56), 95, '#ffcf56');
    drawSpireTower(x + upperW * 0.44, y - h * 0.36, 74, Math.round(h * 0.56), 95, '#ffcf56');

    // Colossal Central Imperial Spire + GIANT GLOWING GOLDEN CROWN EMBLEM!
    drawSpireTower(x, y - h * 0.46, 128, Math.round(h * 0.54), 135, '#ff2442');

    // Glowing Giant Golden Crown floating right on the Central Imperial Spire!
    const crownY = y - h * 0.94;
    ctx.save();
    ctx.fillStyle = gold;
    ctx.shadowColor = gold;
    ctx.shadowBlur = 24 * flick;
    ctx.beginPath();
    ctx.moveTo(x - 42, crownY + 22);
    ctx.lineTo(x - 48, crownY - 12);
    ctx.lineTo(x - 20, crownY + 4);
    ctx.lineTo(x, crownY - 24);
    ctx.lineTo(x + 20, crownY + 4);
    ctx.lineTo(x + 48, crownY - 12);
    ctx.lineTo(x + 42, crownY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4708';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Ruby & Emerald jewels on the giant crown
    ctx.fillStyle = '#ff2442';
    ctx.fillRect(x - 6, crownY + 4, 12, 10);
    ctx.fillStyle = '#63e6a8';
    ctx.fillRect(x - 28, crownY + 6, 8, 8);
    ctx.fillRect(x + 20, crownY + 6, 8, 8);
    ctx.restore();
  }

  // Main Grand Marble Castle Keep Wall
  const keepH = isMega ? Math.round(h * 0.52) : Math.round(h * 0.62);
  const keepTop = y - keepH;
  const keepW = isMega ? Math.round(w * 0.86) : Math.round(w * 0.78);
  const keepLeft = Math.round(x - keepW * 0.5);

  ctx.fillStyle = stoneMain;
  ctx.fillRect(keepLeft, keepTop, keepW, keepH);
  // Subtle masonry brick courses
  ctx.strokeStyle = 'rgba(70, 62, 54, 0.22)';
  ctx.lineWidth = 2;
  for (let ry = keepTop + 24; ry < y - 16; ry += 24) {
    ctx.beginPath();
    ctx.moveTo(keepLeft, ry);
    ctx.lineTo(keepLeft + keepW, ry);
    ctx.stroke();
  }
  // Marble base plinth + gilded trim
  ctx.fillStyle = stoneShade;
  ctx.fillRect(keepLeft - 6, y - 22, keepW + 12, 22);
  ctx.fillStyle = gold;
  ctx.fillRect(keepLeft - 6, y - 26, keepW + 12, 6);
  ctx.fillRect(keepLeft - 6, keepTop + 4, keepW + 12, 7);
  ctx.strokeStyle = '#121521';
  ctx.lineWidth = 4;
  ctx.strokeRect(keepLeft, keepTop, keepW, keepH);

  // Crenellated Castle Battlements along entire parapet!
  const merlonStep = 26;
  for (let mx = keepLeft + 6; mx < keepLeft + keepW - 18; mx += merlonStep) {
    ctx.fillStyle = stoneMain;
    ctx.fillRect(mx, keepTop - 14, 16, 14);
    ctx.fillStyle = gold;
    ctx.fillRect(mx, keepTop - 14, 16, 4);
    ctx.strokeStyle = '#121521';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, keepTop - 14, 16, 14);
  }

  // Flanking Towering Turrets (4 extra flanking turrets on Mega-Palace, 2 giant turrets on every normal Frog Castle!)
  if (isMega) {
    drawSpireTower(left + 52, y, 86, Math.round(h * 0.68), 90, bannerCol);
    drawSpireTower(left + w - 52, y, 86, Math.round(h * 0.68), 90, bannerCol);
    drawSpireTower(x - keepW * 0.27, y - 6, 70, Math.round(h * 0.64), 80, '#2cf4ff');
    drawSpireTower(x + keepW * 0.27, y - 6, 70, Math.round(h * 0.64), 80, '#2cf4ff');
  } else {
    drawSpireTower(left + 44, y, 74, Math.round(h * 0.78), 76, bannerCol);
    drawSpireTower(left + w - 44, y, 74, Math.round(h * 0.78), 76, bannerCol);
    // Central castle roof turret crown
    drawSpireTower(x, keepTop + 10, 80, Math.round(h * 0.26), 68, gold);
  }

  // Grand Hanging Royal Silk Banners along front wall
  const bannerOffsets = isMega ? [-185, -105, 105, 185] : [-86, 86];
  bannerOffsets.forEach((ox) => {
    const bx = Math.round(x + ox);
    const by = keepTop + 26;
    ctx.fillStyle = bannerCol;
    ctx.beginPath();
    ctx.moveTo(bx - 16, by);
    ctx.lineTo(bx + 16, by);
    ctx.lineTo(bx + 16, by + 56);
    ctx.lineTo(bx, by + 72);
    ctx.lineTo(bx - 16, by + 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Tiny golden frog crown crest on each banner
    ctx.fillStyle = gold;
    ctx.fillRect(bx - 7, by + 20, 14, 10);
    ctx.fillRect(bx - 7, by + 16, 4, 4);
    ctx.fillRect(bx - 2, by + 14, 4, 6);
    ctx.fillRect(bx + 3, by + 16, 4, 4);
  });

  // Glowing Stained-Glass Cathedral Windows
  const winOffsets = isMega ? [-245, -145, 145, 245] : [-48, 48];
  winOffsets.forEach((ox) => {
    const wx = Math.round(x + ox);
    const wy = keepTop + (isMega ? 54 : 42);
    ctx.fillStyle = '#0c0e16';
    ctx.beginPath();
    ctx.arc(wx, wy, 17, Math.PI, 0);
    ctx.lineTo(wx + 17, wy + 34);
    ctx.lineTo(wx - 17, wy + 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 14 * flick;
    ctx.beginPath();
    ctx.arc(wx, wy + 2, 13, Math.PI, 0);
    ctx.lineTo(wx + 13, wy + 30);
    ctx.lineTo(wx - 13, wy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Gold stained-glass mullions
    ctx.fillStyle = goldDeep;
    ctx.fillRect(wx - 1, wy - 11, 3, 41);
    ctx.fillRect(wx - 13, wy + 12, 26, 3);
  });

  // Mega-Palace Radiant Stained-Glass Rose Window above the Main Gate!
  if (isMega) {
    const rx = x;
    const ry = keepTop + 56;
    ctx.save();
    ctx.fillStyle = '#0c0e16';
    ctx.beginPath();
    ctx.arc(rx, ry, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf56';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 22 * flick;
    ctx.beginPath();
    ctx.arc(rx, ry, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2cf4ff';
    ctx.beginPath();
    ctx.arc(rx, ry, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff2442';
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // MASSIVE ARCHED GOLDEN DOUBLE CASTLE GATES + Warm Welcome Light Spill!
  const doorW = isMega ? 104 : 62;
  const doorH = isMega ? 92 : 66;
  const doorX = Math.round(x - doorW * 0.5);
  const doorY = y - doorH;

  // Royal Marble Steps & Red Carpet Entry Runner!
  ctx.fillStyle = '#c8c0b2';
  ctx.fillRect(doorX - 18, y - 6, doorW + 36, 14);
  ctx.fillStyle = '#b80f2a';
  ctx.fillRect(doorX + 6, y - 4, doorW - 12, 20);
  ctx.fillStyle = gold;
  ctx.fillRect(doorX + 6, y - 4, 4, 20);
  ctx.fillRect(doorX + doorW - 10, y - 4, 4, 20);

  const spill = ctx.createRadialGradient(x, y + 6, 6, x, y + 6, (isMega ? 115 : 68) * flick);
  spill.addColorStop(0, 'rgba(255, 220, 110, 0.48)');
  spill.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.arc(x, y + 6, (isMega ? 115 : 68) * flick, 0, Math.PI * 2);
  ctx.fill();

  // Arched dark iron/gold gate frame
  ctx.fillStyle = '#12101a';
  ctx.beginPath();
  ctx.arc(x, doorY + doorW * 0.35, doorW * 0.5 + 7, Math.PI, 0);
  ctx.lineTo(doorX + doorW + 7, y);
  ctx.lineTo(doorX - 7, y);
  ctx.closePath();
  ctx.fill();

  // Rich royal crimson-and-gold double castle doors!
  ctx.fillStyle = isMega ? '#6e1026' : '#4a291a';
  ctx.beginPath();
  ctx.arc(x, doorY + doorW * 0.35, doorW * 0.5, Math.PI, 0);
  ctx.lineTo(doorX + doorW, y);
  ctx.lineTo(doorX, y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, doorY);
  ctx.lineTo(x, y);
  ctx.stroke();

  // Golden knockers & glowing portal sheen
  ctx.fillStyle = gold;
  ctx.fillRect(x - 14, y - 34, 7, 7);
  ctx.fillRect(x + 7, y - 34, 7, 7);

  // Ornate Golden Royal Signboard
  if (house.sign) {
    ctx.font = isMega ? '700 14px "JetBrains Mono", monospace' : '700 11px "JetBrains Mono", monospace';
    const tw = Math.max(110, ctx.measureText(house.sign).width + 28);
    const sh = isMega ? 28 : 23;
    const sx = Math.round(x - tw * 0.5);
    const sy = keepTop - 32;
    ctx.fillStyle = '#120f1c';
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.fillRect(sx, sy, tw, sh);
    ctx.strokeRect(sx, sy, tw, sh);
    ctx.fillStyle = gold;
    ctx.textAlign = 'center';
    ctx.shadowColor = gold;
    ctx.shadowBlur = 10;
    ctx.fillText(house.sign, x, sy + sh * 0.68);
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

/**
 * Renders King Ribbert IV's MAGNIFICENT FANCY GOLDEN & VELVET ROYAL THRONE!
 */
export function renderRoyalThrone(ctx, x, y, time = 0) {
  const flick = 0.9 + 0.1 * Math.sin(time * 3.5);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Warm radiant chandelier halo behind the royal throne
  const halo = ctx.createRadialGradient(0, -56, 10, 0, -56, 140 * flick);
  halo.addColorStop(0, 'rgba(255, 224, 120, 0.52)');
  halo.addColorStop(0.55, 'rgba(255, 180, 50, 0.18)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -56, 140 * flick, 0, Math.PI * 2);
  ctx.fill();

  // Elevated 3-Tier White-and-Gold Marble Dais + Plush Red Carpet Runner
  const tiers = [
    { w: 240, h: 22, y: 18 },
    { w: 204, h: 20, y: 2 },
    { w: 168, h: 18, y: -12 },
  ];
  tiers.forEach((tr) => {
    ctx.fillStyle = '#e8e0d0';
    ctx.strokeStyle = '#9c7822';
    ctx.lineWidth = 2;
    ctx.fillRect(-tr.w * 0.5, tr.y, tr.w, tr.h);
    ctx.strokeRect(-tr.w * 0.5, tr.y, tr.w, tr.h);
    // Gold step trim
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(-tr.w * 0.5, tr.y, tr.w, 4);
    // Red velvet carpet over center of steps
    ctx.fillStyle = '#a80f2c';
    ctx.fillRect(-46, tr.y, 92, tr.h);
    ctx.fillStyle = '#ffcf56';
    ctx.fillRect(-46, tr.y, 4, tr.h);
    ctx.fillRect(42, tr.y, 4, tr.h);
  });

  // Tall Royal Crimson Velvet Canopy Curtain behind the Throne
  ctx.fillStyle = '#6e0b22';
  ctx.fillRect(-66, -138, 132, 128);
  ctx.strokeStyle = '#ffcf56';
  ctx.lineWidth = 4;
  ctx.strokeRect(-66, -138, 132, 128);

  // Solid Gold Ornate Throne Backrest
  ctx.fillStyle = '#d4962a';
  ctx.fillRect(-48, -118, 96, 108);
  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(-44, -114, 88, 100);
  // Plush Jeweled Crimson Velvet Cushion Back
  ctx.fillStyle = '#b80f2a';
  ctx.fillRect(-34, -102, 68, 76);
  // Golden diamond-tufting dots on velvet back
  ctx.fillStyle = '#ffcf56';
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      ctx.fillRect(col * 18 - 2, -90 + row * 22, 4, 4);
    }
  }

  // Towering Golden Frog-Crown Finial Crest at Top of Throne!
  ctx.fillStyle = '#ffcf56';
  ctx.shadowColor = '#ffcf56';
  ctx.shadowBlur = 16 * flick;
  ctx.beginPath();
  ctx.moveTo(-36, -116);
  ctx.lineTo(-42, -142);
  ctx.lineTo(-16, -126);
  ctx.lineTo(0, -154);
  ctx.lineTo(16, -126);
  ctx.lineTo(42, -142);
  ctx.lineTo(36, -116);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#6e4908';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ruby & Emerald jewels inlaid in throne crown!
  ctx.fillStyle = '#ff2442';
  ctx.fillRect(-6, -132, 12, 10);
  ctx.fillStyle = '#63e6a8';
  ctx.fillRect(-26, -128, 7, 7);
  ctx.fillRect(19, -128, 7, 7);

  // Wide Velvet Seat & Sculpted Golden Armrests!
  ctx.fillStyle = '#c41436';
  ctx.fillRect(-44, -28, 88, 20);
  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(-56, -48, 16, 42);
  ctx.fillRect(40, -48, 16, 42);
  ctx.fillStyle = '#fff4b5';
  ctx.fillRect(-58, -54, 20, 8);
  ctx.fillRect(38, -54, 20, 8);

  ctx.restore();
}

/**
 * Renders a tall fluted cream-and-gold royal marble pillar with a glowing golden flame bowl!
 */
export function renderRoyalPillar(ctx, x, y, time = 0) {
  const flick = 0.85 + 0.15 * Math.sin(time * 9 + x);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base pedestal
  ctx.fillStyle = '#cfc5b4';
  ctx.fillRect(-20, -10, 40, 16);
  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(-22, -13, 44, 5);

  // Fluted marble column shaft
  ctx.fillStyle = '#efe8da';
  ctx.fillRect(-14, -104, 28, 92);
  ctx.fillStyle = '#cdc3b2';
  ctx.fillRect(-10, -104, 4, 92);
  ctx.fillRect(0, -104, 4, 92);
  ctx.fillRect(8, -104, 4, 92);

  // Golden Corinthian capital & glowing brazier bowl
  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(-22, -114, 44, 12);
  ctx.fillStyle = '#d4962a';
  ctx.fillRect(-16, -124, 32, 10);

  // Warm golden royal flame
  const g = ctx.createRadialGradient(0, -132, 3, 0, -132, 54 * flick);
  g.addColorStop(0, 'rgba(255, 224, 115, 0.62)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -132, 54 * flick, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffcf56';
  ctx.fillRect(-8, -138, 16, 14);
  ctx.fillStyle = '#fff8d4';
  ctx.fillRect(-4, -142, 8, 12);
  ctx.restore();
}



