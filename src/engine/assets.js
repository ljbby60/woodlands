// ============================================================================
// WOODLANDS — High-Resolution Illustrated Art Asset Loader & Cache
// Preloads painted portraits, full-body RPG character sprites, bosses, and
// dark-fantasy woodland environment props.
// ============================================================================

const VERSION = '20261231art1';

const MANIFEST = {
  // Dialogue Bust Portraits
  portrait_rowan:     './assets/art/portrait_rowan.png',
  portrait_marlowe:   './assets/art/portrait_marlowe.png',
  portrait_vex:       './assets/art/portrait_vex.png',
  portrait_gideon:    './assets/art/portrait_gideon.png',
  portrait_warden:    './assets/art/portrait_warden.png',
  portrait_duchess:   './assets/art/portrait_duchess.png',
  portrait_sovereign: './assets/art/portrait_sovereign.png',

  // Full-Body Overworld & Battle Characters / Bosses
  sprite_rowan:       './assets/art/sprite_rowan.png',
  sprite_marlowe:     './assets/art/sprite_marlowe.png',
  sprite_vex:         './assets/art/sprite_vex.png',
  sprite_gideon:      './assets/art/sprite_gideon.png',
  boss_warden:        './assets/art/boss_warden.png',
  boss_duchess:       './assets/art/boss_duchess.png',
  boss_sovereign:     './assets/art/boss_sovereign.png',
  enemy_snaremaw:     './assets/art/enemy_snaremaw.png',

  // Environment Props
  env_tree:           './assets/art/env_tree.png',
  env_mushrooms:      './assets/art/env_mushrooms.png',
  env_archway:        './assets/logo.png',
};

class AssetRegistry {
  constructor() {
    this.images = {};
    this.ready = {};
    this._preloadAll();
  }

  _preloadAll() {
    for (const [key, url] of Object.entries(MANIFEST)) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.ready[key] = true;
      };
      img.src = `${url}?v=${VERSION}`;
      this.images[key] = img;
    }
  }

  get(key) {
    if (this.ready[key] && this.images[key] && this.images[key].naturalWidth > 0) {
      return this.images[key];
    }
    return null;
  }
}

export const assets = new AssetRegistry();
