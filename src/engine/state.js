// ============================================================================
// WOODLANDS — Global State, Settings & LocalStorage Save Slot Manager
// ============================================================================

const SETTINGS_KEY = 'woodlands_settings_v1';
const SAVES_KEY = 'woodlands_saves_v1';

export const DEFAULT_SETTINGS = {
  musicVolume: 0.8,
  sfxVolume: 0.85,
  textSpeed: 'normal', // slow | normal | fast | instant
  touchMode: 'auto',   // auto | always | off
  touchSize: 1.0,      // 0.75 - 1.35
  touchOpacity: 0.72,  // 0.25 - 1.0
};

export const TEXT_SPEED_CPS = {
  slow: 26,
  normal: 48,
  fast: 86,
  instant: 9999,
};

export function createFreshGameState() {
  return {
    chapter: 1,
    roomId: 'thicket_awakening',
    player: {
      name: 'ROWAN',
      x: 340,
      y: 440,
      facing: 'down',
      hp: 30,
      maxHp: 30,
      atk: 8,
      def: 2,
      lv: 1,
      xp: 0,
      gold: 45,
      weapon: 'Cracked Pocketknife',
      armor: 'Torn Jacket',
    },
    companion: {
      joined: false,
      name: 'MARLOWE',
      hp: 26,
      maxHp: 26,
    },
    inventory: [
      { id: 'crushed_glowcap', qty: 2 },
      { id: 'stained_bandage', qty: 1 },
    ],
    hasGun: false,
    gunName: null,
    ownedCar: null,      // { id, name, speedMult, color }
    inCar: false,
    partyFriends: [],    // Up to 4 recruited friends who follow & fight alongside Rowan!
    wantedLevel: 0,      // 0..5 Police wanted stars in Firefly City
    killedNpcs: {},      // { [npcId]: { roomId, x, y, name } }
    flags: {
      introCutsceneSeen: false,
      marloweJoined: false,
      metVex: false,
      foundHiddenDen: false,
      metListener: false,
      snareMawCleared: false,
      snareMawOutcome: null, // 'spared' | 'killed'
      wardenCleared: false,
      wardenOutcome: null,   // 'spared' | 'killed'
      clearingCutsceneSeen: false,
      duchessCleared: false,
      duchessOutcome: null,  // 'spared' | 'killed'
      sovereignDefeated: false,
      sovereignOutcome: null,// 'spared' | 'killed'
      wardenDefeated: false,
      chapter1Complete: false,
      profanityResponseChoice: null,
      bridgeTrollCleared: false,
      bridgeTrollOutcome: null, // 'paid' | 'spared' | 'killed'
      visitedFireflyCity: false,
      helpedCinder: false,
      robbedShop: false,
      ch2IntroSeen: false,
      ch2GuideIntroSeen: false,
      livyRecommended: false,
      livyJoined: false,
    },
    journal: [
      'Woke up face-down in a pitch-black forest. No sky. No stars. Only glowing moss and a smear of blood on my sleeve.',
    ],
    playTimeSeconds: 0,
    lastSavedAt: null,
  };
}

class StateStore {
  constructor() {
    this.settings = this.loadSettings();
    this.game = createFreshGameState();
    this.owner = {
      unlocked: false,
      godMode: false,
    };
    this.applySettingsToCSS();
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
    this.applySettingsToCSS();
  }

  applySettingsToCSS() {
    const root = document.documentElement;
    root.style.setProperty('--touch-scale', String(this.settings.touchSize));
    root.style.setProperty('--touch-opacity', String(this.settings.touchOpacity));
  }

  resetForNewGame() {
    this.game = createFreshGameState();
  }

  addItem(itemId, qty = 1) {
    const existing = this.game.inventory.find((i) => i.id === itemId);
    if (existing) {
      existing.qty += qty;
    } else {
      this.game.inventory.push({ id: itemId, qty });
    }
  }

  consumeItem(itemId) {
    const idx = this.game.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return false;
    this.game.inventory[idx].qty -= 1;
    if (this.game.inventory[idx].qty <= 0) {
      this.game.inventory.splice(idx, 1);
    }
    return true;
  }

  addJournal(entry) {
    if (!this.game.journal.includes(entry)) {
      this.game.journal.push(entry);
    }
  }

  getAllSaves() {
    try {
      const raw = localStorage.getItem(SAVES_KEY);
      if (!raw) return [null, null, null];
      const parsed = JSON.parse(raw);
      return [parsed[0] || null, parsed[1] || null, parsed[2] || null];
    } catch {
      return [null, null, null];
    }
  }

  getAutoSave() {
    try {
      const raw = localStorage.getItem('woodlands_autosave_v1');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  hasAnySave() {
    return Boolean(this.getAutoSave()) || this.getAllSaves().some(Boolean);
  }

  getMostRecentSave() {
    const candidates = [];
    const auto = this.getAutoSave();
    if (auto) candidates.push({ source: 'auto', slot: -1, entry: auto });
    this.getAllSaves().forEach((entry, idx) => {
      if (entry) candidates.push({ source: 'slot', slot: idx, entry });
    });
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
      const ta = new Date(a.entry.savedAt || 0).getTime();
      const tb = new Date(b.entry.savedAt || 0).getTime();
      return tb - ta;
    });
    return candidates[0];
  }

  _buildSaveRecord(slot, zoneName) {
    const snapshot = JSON.parse(JSON.stringify(this.game));
    snapshot.lastSavedAt = new Date().toISOString();
    return {
      slot,
      zoneName,
      chapter: snapshot.chapter,
      lv: snapshot.player.lv,
      hp: snapshot.player.hp,
      maxHp: snapshot.player.maxHp,
      playTimeSeconds: Math.floor(snapshot.playTimeSeconds),
      savedAt: snapshot.lastSavedAt,
      data: snapshot,
    };
  }

  addGold(amount) {
    this.game.player.gold = Math.max(0, (this.game.player.gold || 0) + amount);
    return this.game.player.gold;
  }

  isNpcKilled(npcId) {
    return Boolean(this.game.killedNpcs && this.game.killedNpcs[npcId]);
  }

  markNpcKilled(npcId, info = {}) {
    if (!this.game.killedNpcs) this.game.killedNpcs = {};
    this.game.killedNpcs[npcId] = {
      roomId: info.roomId || this.game.roomId,
      x: info.x ?? this.game.player.x,
      y: info.y ?? this.game.player.y,
      name: info.name || npcId,
    };
  }

  addWanted(amount = 1) {
    this.game.wantedLevel = Math.max(0, Math.min(5, (this.game.wantedLevel || 0) + amount));
    return this.game.wantedLevel;
  }

  addFriend(friend) {
    if (!Array.isArray(this.game.partyFriends)) this.game.partyFriends = [];
    if (this.game.partyFriends.some((f) => f.id === friend.id)) return false;
    if (this.game.partyFriends.length >= 4) return false;
    this.game.partyFriends.push(friend);
    return true;
  }

  hasFriend(friendId) {
    return Array.isArray(this.game.partyFriends) && this.game.partyFriends.some((f) => f.id === friendId);
  }

  _applyLoadedSnapshot(data) {
    const fresh = createFreshGameState();
    this.game = {
      ...fresh,
      ...data,
      player: { ...fresh.player, ...(data.player || {}) },
      companion: { ...fresh.companion, ...(data.companion || {}) },
      flags: { ...fresh.flags, ...(data.flags || {}) },
      killedNpcs: { ...(data.killedNpcs || {}) },
      partyFriends: Array.isArray(data.partyFriends) ? [...data.partyFriends] : [],
      wantedLevel: typeof data.wantedLevel === 'number' ? data.wantedLevel : 0,
      hasGun: Boolean(data.hasGun),
      gunName: data.gunName || null,
      ownedCar: data.ownedCar || null,
      inCar: false,
    };
  }

  saveAuto(zoneName = 'THE WOODLANDS') {
    const record = this._buildSaveRecord('auto', zoneName);
    try {
      localStorage.setItem('woodlands_autosave_v1', JSON.stringify(record));
      return true;
    } catch {
      return false;
    }
  }

  loadAutoSave() {
    const entry = this.getAutoSave();
    if (!entry || !entry.data) return false;
    this._applyLoadedSnapshot(entry.data);
    return true;
  }

  deleteAutoSave() {
    try {
      localStorage.removeItem('woodlands_autosave_v1');
    } catch {
      // Ignore
    }
  }

  saveToSlot(slotIndex, zoneName = 'THE WOODLANDS') {
    const saves = this.getAllSaves();
    const record = this._buildSaveRecord(slotIndex, zoneName);
    saves[slotIndex] = record;
    try {
      localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
      // Also mirror into auto-save so Continue always picks up the latest point
      localStorage.setItem('woodlands_autosave_v1', JSON.stringify({ ...record, slot: 'auto' }));
      return true;
    } catch {
      return false;
    }
  }

  loadFromSlot(slotIndex) {
    const saves = this.getAllSaves();
    const entry = saves[slotIndex];
    if (!entry || !entry.data) return false;
    this._applyLoadedSnapshot(entry.data);
    return true;
  }

  loadMostRecent() {
    const recent = this.getMostRecentSave();
    if (!recent || !recent.entry?.data) return false;
    this._applyLoadedSnapshot(recent.entry.data);
    return true;
  }

  deleteSlot(slotIndex) {
    const saves = this.getAllSaves();
    saves[slotIndex] = null;
    try {
      localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
    } catch {
      // Ignore
    }
  }
}

export const store = new StateStore();

export function formatPlayTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
