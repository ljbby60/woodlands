// ============================================================================
// WOODLANDS — Global State, Settings & LocalStorage Save Slot Manager
// ============================================================================

const SETTINGS_KEY = 'woodlands_settings_v1';
const SAVES_KEY = 'woodlands_saves_v1';
const UNLOCKS_KEY = 'woodlands_unlocks_v1';

export const DEFAULT_SETTINGS = {
  musicVolume: 0.8,
  sfxVolume: 0.85,
  textSpeed: 'normal', // slow | normal | fast | instant
  touchMode: 'auto',   // auto | always | off
  touchSize: 1.0,      // 0.75 - 1.35
  touchOpacity: 0.72,  // 0.25 - 1.0
  contentMode: 'adult', // 'adult' | 'kids' (NEVER affects save progress!)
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
    wandEquipped: false, // Activated from Inventory (MENU -> ITEMS) so HUD stays clean on mobile!
    wandName: null,
    partyFriends: [],    // Max 1 Firefly-folk friend (Pip!) in Ch2 + Livy & Grumblegut in Ch3!
    wantedLevel: 0,      // 0..5 Police wanted stars in Firefly City
    killedNpcs: {},      // { [npcId]: { roomId, x, y, name } }
    flags: {
      introCutsceneSeen: false,
      marloweJoined: false,
      metVex: false,
      foundHiddenDen: false,
      metListener: false,
      snareMawCleared: false,
      snareMawOutcome: null,
      wardenCleared: false,
      wardenOutcome: null,
      clearingCutsceneSeen: false,
      duchessCleared: false,
      duchessOutcome: null,
      sovereignDefeated: false,
      sovereignOutcome: null,
      wardenDefeated: false,
      chapter1Complete: false,
      profanityResponseChoice: null,
      bridgeTrollCleared: false,
      bridgeTrollOutcome: null,
      visitedFireflyCity: false,
      helpedCinder: false,
      metHaze: false,
      hazeJokeIdx: 0,
      robbedShop: false,
      ch2IntroSeen: false,
      ch2GuideIntroSeen: false,
      watchmanCleared: false,
      mayorDefeated: false,
      chapter2Complete: false,
      ch3IntroSeen: false,
      livyRecommended: false,
      livyJoined: false,
      trollJoined: false,
      marloweAmbushSeen: false,
      marloweGodAwakened: false,
      citadelMiniboss1Erased: false,
      citadelMiniboss2Erased: false,
      rootQueenDefeated: false,
      chapter3Complete: false,
      ch4TragedySeen: false,
      ch4SavedAlly: null,       // 'troll' | 'pip'
      ch4FallenAlly: null,      // 'pip' | 'troll'
      ch4CastleGateUnlocked: false, // Outer Castle Gate password ("Livy") before the Royal Guards
      ch4PalaceSearched: false, // Mandatory Royal Guard security search outside Frog King's Mega-Castle
      ch4RoyalBlessing: false,
      ch4SewerUnlocked: false,  // Unlocked by talking to Plumber Lord Croakwell in Frog Kingdom!
      ch4SewerCoins1: false,
      ch4SewerCoins2: false,
      ch4SewerCoins3: false,
      ch4SewerCoins4: false,
      ch4SewerCoins5: false,
      ch4SewerCoins6: false,
      ch4SewerVaultOpened: false,
      ch4TiaraQuestStarted: false,
      ch4TiaraFound: false,
      ch4TiaraReturned: false,
      ch4KnightDrillDone: false,
      ch4FrogGangCleared: false, // Mandatory Frog Gang ambush on first attempt to leave Frog Kingdom!
      bigRibbaJoined: false,     // Colossal Titan Bullfrog (even bigger than Grumblegut!) joins crew!
      ch4NullKnightDefeated: false,
      chapter4Complete: false,
      lootedFrogGardens: false,
      // Chapter V — Eclipse City: Neon Astral Casino & Shattered Clocktower
      ch5IntroSeen: false,
      ch5KeyMemory: false,
      ch5KeyCasino: false,
      ch5CasinoHeistDone: false,
      ch5ClockHeartStarted: false,
      ch5ClockHeartFound: false,
      ch5ClockHeartReturned: false,
      ch5RibbaUpgraded: false,
      ch5LivyTwistSeen: false,
      ch5LivyFreed: false,
      ch5ChronosDefeated: false,
      chapter5Complete: false,
      // Chapter VI — The Shattered Heavens & Eclipse God-Throne
      ch6IntroSeen: false,
      ch6AngelRejoined: false,
      ch6MarloweUnsealed: false,
      ch6ReunionVisited: false,
      ch6SeraphDefeated: false,
      ch6EclipseGodDefeated: false,
      chapter6Complete: false,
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

  hasWand(specificId = null) {
    const inv = this.game.inventory || [];
    if (specificId) return inv.some((i) => i.id === specificId && i.qty > 0);
    return inv.some((i) => (i.id === 'crimson_wand' || i.id === 'elder_wand') && i.qty > 0);
  }

  getUnlockedChapters() {
    try {
      const raw = localStorage.getItem(UNLOCKS_KEY);
      if (!raw) return { ch1: true, ch2: false, ch3: false, ch4: false };
      return { ch1: true, ch2: false, ch3: false, ch4: false, ...JSON.parse(raw) };
    } catch {
      return { ch1: true, ch2: false, ch3: false, ch4: false };
    }
  }

  isChapterUnlocked(chNum) {
    if (chNum <= 1) return true;
    if (this.owner && this.owner.unlocked) return true;
    const u = this.getUnlockedChapters();
    if (chNum === 2) return Boolean(u.ch2 || this.game.flags?.chapter1Complete || this.game.chapter >= 2);
    if (chNum === 3) return Boolean(u.ch3 || this.game.flags?.chapter2Complete || this.game.chapter >= 3);
    if (chNum === 4) return Boolean(u.ch4 || this.game.flags?.chapter3Complete || this.game.chapter >= 4);
    return false;
  }

  unlockChapter(chNum) {
    const u = this.getUnlockedChapters();
    if (chNum >= 2) u.ch2 = true;
    if (chNum >= 3) u.ch3 = true;
    if (chNum >= 4) u.ch4 = true;
    try {
      localStorage.setItem(UNLOCKS_KEY, JSON.stringify(u));
    } catch {
      // Ignore storage errors
    }
  }

  markPreviousChapterBossesCleared(chapterNum) {
    const f = this.game.flags;
    if (chapterNum >= 2) {
      f.introCutsceneSeen = true;
      f.marloweJoined = true;
      f.snareMawCleared = true;
      f.wardenCleared = true;
      f.wardenDefeated = true;
      f.clearingCutsceneSeen = true;
      f.duchessCleared = true;
      f.sovereignDefeated = true;
      f.chapter1Complete = true;
      this.game.companion.joined = true;
    }
    if (chapterNum >= 3) {
      f.bridgeTrollCleared = true;
      f.ch2GuideIntroSeen = true;
      f.watchmanCleared = true;
      f.mayorDefeated = true;
      f.chapter2Complete = true;
    }
    if (chapterNum >= 4) {
      f.livyRecommended = true;
      f.livyJoined = true;
      f.trollJoined = true;
      f.marloweAmbushSeen = true;
      f.marloweGodAwakened = true;
      f.citadelMiniboss1Erased = true;
      f.citadelMiniboss2Erased = true;
      f.rootQueenDefeated = true;
      f.chapter3Complete = true;
    }
    if (chapterNum >= 5) {
      f.ch4TragedySeen = true;
      f.ch4CastleGateUnlocked = true;
      f.ch4PalaceSearched = true;
      f.ch4RoyalBlessing = true;
      f.ch4FrogGangCleared = true;
      f.bigRibbaJoined = true;
      f.ch4NullKnightDefeated = true;
      f.chapter4Complete = true;
    }
    if (chapterNum >= 6) {
      f.ch5IntroSeen = true;
      f.ch5KeyMemory = true;
      f.ch5KeyCasino = true;
      f.ch5LivyTwistSeen = true;
      f.ch5LivyFreed = true;
      f.ch5ChronosDefeated = true;
      f.chapter5Complete = true;
    }
  }

  addFriend(friend) {
    if (!Array.isArray(this.game.partyFriends)) this.game.partyFriends = [];
    if (this.game.partyFriends.some((f) => f.id === friend.id)) return false;
    // Strict rule: ONLY 1 Firefly-folk friend (Pip!) allowed in Chapter 2.
    // Chapters 3-6 unlock LIVY, GRUMBLEGUT, BIG RIBBA, and your ANGELIC SPIRIT FRIEND in exclusive slots!
    const isStorySpecial =
      friend.id === 'ff_livy' ||
      friend.id === 'ff_troll' ||
      friend.id === 'ff_big_ribba' ||
      friend.id === 'ff_angel_ally';
    if (!isStorySpecial) {
      const regularCount = this.game.partyFriends.filter(
        (f) =>
          f.id !== 'ff_livy' &&
          f.id !== 'ff_troll' &&
          f.id !== 'ff_big_ribba' &&
          f.id !== 'ff_angel_ally'
      ).length;
      if (regularCount >= 1) return false;
    }
    this.game.partyFriends.push(friend);
    return true;
  }

  removeFriend(friendId) {
    if (!Array.isArray(this.game.partyFriends)) return false;
    const before = this.game.partyFriends.length;
    this.game.partyFriends = this.game.partyFriends.filter((f) => f.id !== friendId);
    return this.game.partyFriends.length < before;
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
      wandEquipped: Boolean(data.wandEquipped),
      wandName: data.wandName || null,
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
