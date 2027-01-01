// ============================================================================
// WOODLANDS — Secret Owner Account & QA Control Panel
// Triggered via barely-visible secret button at top of Title Screen.
// Passcode: WOODLANDS
// ============================================================================

import { audio } from './audio.js?v=20270101v15';
import { store } from './state.js';
import { modals } from './ui_modals.js';

const OWNER_PASSCODE = '1';

export class OwnerAccountController {
  constructor(callbacks) {
    // callbacks: { warpToRoom, playCutscene, launchBoss, skipToEnding, replayIntro }
    this.cb = callbacks;

    this.secretBtn = document.getElementById('btn-secret-owner');
    this.hudOwnerBtn = document.getElementById('btn-hud-owner');

    this.passModal = document.getElementById('owner-pass-modal');
    this.passInput = document.getElementById('owner-pass-input');
    this.passError = document.getElementById('owner-pass-error');

    this.panelModal = document.getElementById('owner-panel-modal');
    this.panelBody = document.getElementById('owner-console-body');

    this._bindEvents();
  }

  isOpen() {
    return (
      !this.passModal.classList.contains('hidden') ||
      !this.panelModal.classList.contains('hidden')
    );
  }

  _bindEvents() {
    if (this.secretBtn) {
      this.secretBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.playUiMove();
        if (store.owner.unlocked) {
          this.openPanel();
        } else {
          this.openPasscodeModal();
        }
      });
    }

    if (this.hudOwnerBtn) {
      this.hudOwnerBtn.addEventListener('click', () => {
        if (!store.owner.unlocked) return;
        audio.playUiConfirm();
        this.openPanel();
      });
    }

    const closePass = () => {
      audio.playUiCancel();
      this.passModal.classList.add('hidden');
    };
    document.getElementById('btn-close-owner-pass').addEventListener('click', closePass);
    document.getElementById('btn-owner-pass-cancel').addEventListener('click', closePass);

    const tryUnlock = () => {
      const entered = (this.passInput.value || '').trim().toUpperCase();
      if (entered === OWNER_PASSCODE) {
        store.owner.unlocked = true;
        audio.playSaveChime();
        this.passModal.classList.add('hidden');
        this.passError.classList.add('hidden');
        if (this.hudOwnerBtn) this.hudOwnerBtn.classList.remove('hidden');
        if (this.cb.onOwnerUnlocked) this.cb.onOwnerUnlocked();
        modals.showSaveToast('★ OWNER ACCOUNT UNLOCKED — ALL CHAPTERS OPEN');
        this.openPanel();
      } else {
        audio.playUiCancel();
        this.passError.classList.remove('hidden');
        this.passInput.select();
      }
    };

    document.getElementById('btn-owner-pass-submit').addEventListener('click', tryUnlock);
    this.passInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') tryUnlock();
      else if (e.key === 'Escape') closePass();
    });

    const closePanel = () => {
      audio.playUiCancel();
      this.panelModal.classList.add('hidden');
    };
    document.getElementById('btn-close-owner-panel').addEventListener('click', closePanel);
    document.getElementById('btn-owner-panel-done').addEventListener('click', closePanel);
  }

  openPasscodeModal() {
    this.passInput.value = '';
    this.passError.classList.add('hidden');
    this.passModal.classList.remove('hidden');
    setTimeout(() => this.passInput.focus(), 60);
  }

  openPanel() {
    this._renderPanel();
    this.panelModal.classList.remove('hidden');
  }

  closePanel() {
    this.panelModal.classList.add('hidden');
  }

  _renderPanel() {
    this.panelBody.innerHTML = '';

    const addSection = (title, buttons) => {
      const sec = document.createElement('div');
      sec.className = 'owner-section';
      sec.innerHTML = `<h3>${title}</h3>`;
      const grid = document.createElement('div');
      grid.className = 'owner-grid';
      buttons.forEach((cfg) => {
        const b = document.createElement('button');
        b.className = `owner-action-btn${cfg.extraClass ? ' ' + cfg.extraClass : ''}`;
        b.textContent = cfg.label;
        b.addEventListener('click', () => {
          audio.playUiConfirm();
          cfg.onClick();
        });
        grid.appendChild(b);
      });
      sec.appendChild(grid);
      this.panelBody.appendChild(sec);
    };

    // 1. QUICK QA TOOLS & INSTANT ENDING SKIPS
    addSection('QUICK QA CONTROLS & SKIP TO ENDING', [
      {
        label: store.owner.godMode ? '★ GOD MODE: ON (INVINCIBLE)' : 'GOD MODE: OFF',
        extraClass: store.owner.godMode ? 'active-toggle' : '',
        onClick: () => {
          store.owner.godMode = !store.owner.godMode;
          this._renderPanel();
          modals.showSaveToast(store.owner.godMode ? '★ GOD MODE ENABLED' : 'GOD MODE OFF');
        },
      },
      {
        label: 'MAX HEAL + ELDER WAND + 500 G',
        onClick: () => {
          store.game.player.hp = store.game.player.maxHp;
          store.game.companion.joined = true;
          store.addItem('elder_wand', 1);
          store.game.wandEquipped = true;
          store.game.wandName = 'Supernova Elder Wand';
          store.addGold(500);
          store.addItem('lantern_elixir', 3);
          store.addItem('crimson_potion', 3);
          modals.showSaveToast('🪄 ELDER WAND (IN INVENTORY) + 500 G UNLOCKED!');
        },
      },
      {
        label: 'RECRUIT PIP + LIVY + GRUMBLEGUT (FULL CH III SQUAD)',
        onClick: () => {
          store.game.chapter = 3;
          store.markPreviousChapterBossesCleared(3);
          store.game.companion.joined = true;
          store.game.flags.livyRecommended = true;
          store.game.flags.livyJoined = true;
          store.game.flags.trollJoined = true;
          store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
          store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
          store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
          modals.showSaveToast('★ PIP + LIVY + GRUMBLEGUT JOINED YOUR CREW!');
        },
      },
      {
        label: 'CLEAR POLICE WANTED STARS',
        onClick: () => {
          store.game.wantedLevel = 0;
          modals.showSaveToast('★ WANTED LEVEL CLEARED');
        },
      },
      {
        label: 'SKIP TO CH I ENDING (SPARED)',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          this.cb.skipToEnding('spared');
        },
      },
      {
        label: 'SKIP TO CH I ENDING (KILLED)',
        extraClass: 'boss-btn',
        onClick: () => {
          this.closePanel();
          this.cb.skipToEnding('killed');
        },
      },
      {
        label: 'REPLAY AAA STUDIO INTRO',
        onClick: () => {
          this.closePanel();
          this.cb.replayIntro();
        },
      },
    ]);

    // 2. CHAPTER II & III — FIREFLY CITY, LIVY, SUNKEN CITADEL & RIFT
    addSection('CHAPTER II & III — FIREFLY CITY, CITADEL & RIFT', [
      {
        label: '★ PLAY CH II CINEMATIC INTRO (WALK-IN + TOUR)',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.startChapter2) this.cb.startChapter2();
        },
      },
      {
        label: '★ PLAY CH III CINEMATIC INTRO (STORM + LIVY)',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.startChapter3) this.cb.startChapter3();
        },
      },
      {
        label: '★ PLAY: MARLOWE STABBED + "OH SHIT... I FORGOT."',
        extraClass: 'boss-btn',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch3_marlowe_death');
        },
      },
      {
        label: '★ PLAY: MARLOWE GOD-BLESSED GAMEPLAY FLASHBACK',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch3_marlowe_flashback');
        },
      },
      { label: 'WARP: Firefly City (Green Forest Plaza)', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); store.markPreviousChapterBossesCleared(2); this.closePanel(); this.cb.warpToRoom('firefly_city', 1050, 785); } },
      { label: 'WARP: Glimmer’s Potions, Wands & Swords', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); this.closePanel(); this.cb.warpToRoom('firefly_shop', 380, 360); } },
      { label: 'WARP: Rickety Bridge (Befriend Bridge Troll)', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 3); store.markPreviousChapterBossesCleared(3); this.closePanel(); this.cb.warpToRoom('firefly_bridge', 350, 340); } },
      { label: 'WARP: Ch II Lantern Spire (Mayor Boss)', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); this.closePanel(); this.cb.warpToRoom('lantern_spire', 200, 380); } },
      {
        label: 'CH III: Warp to Livy’s Hidden Mansion',
        extraClass: 'active-toggle',
        onClick: () => {
          store.game.chapter = 3;
          store.markPreviousChapterBossesCleared(3);
          store.game.flags.livyRecommended = true;
          this.closePanel();
          this.cb.warpToRoom('livy_mansion_grounds', 460, 560);
        },
      },
      {
        label: 'CH III: Warp to THE SUNKEN CITADEL (Big Zone!)',
        extraClass: 'active-toggle',
        onClick: () => {
          store.game.chapter = 3;
          store.markPreviousChapterBossesCleared(3);
          store.game.flags.livyRecommended = true;
          store.game.flags.livyJoined = true;
          store.game.flags.trollJoined = true;
          store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
          store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
          store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
          this.closePanel();
          this.cb.warpToRoom('ch3_sunken_citadel', 840, 1120);
        },
      },
      {
        label: 'CH III: Warp to Emerald Rift (Root Queen)',
        extraClass: 'boss-btn',
        onClick: () => {
          store.game.chapter = 3;
          store.markPreviousChapterBossesCleared(3);
          store.game.flags.livyRecommended = true;
          store.game.flags.livyJoined = true;
          store.game.flags.trollJoined = true;
          this.closePanel();
          this.cb.warpToRoom('ch3_emerald_rift', 460, 560);
        },
      },
    ]);

    // 2B. CHAPTER IV — THE FALLEN & THE ROYAL FROG KINGDOM
    addSection('CHAPTER IV — THE FALLEN & ROYAL FROG KINGDOM', [
      {
        label: '★ START CHAPTER IV (ASHEN THRESHOLD TRAGEDY)',
        extraClass: 'boss-btn',
        onClick: () => {
          this.closePanel();
          if (this.cb.startChapter4) this.cb.startChapter4();
        },
      },
      {
        label: '★ PLAY: CH IV TRAGEDY (POWERS FAIL + GOD’S LIGHT)',
        extraClass: 'boss-btn',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch4_tragedy');
        },
      },
      {
        label: '★ PLAY: PIP ASCENDS TO HEAVEN',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch4_ascension_pip');
        },
      },
      {
        label: '★ PLAY: GRUMBLEGUT ASCENDS TO HEAVEN',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch4_ascension_troll');
        },
      },
      {
        label: '👑 WARP: ROYAL FROG KINGDOM (OUTER GATE & CASTLES)',
        extraClass: 'active-toggle',
        onClick: () => {
          store.game.chapter = 4;
          store.markPreviousChapterBossesCleared(4);
          store.game.flags.ch4TragedySeen = true;
          if (!store.game.flags.ch4SavedAlly) {
            store.game.flags.ch4SavedAlly = 'troll';
            store.game.flags.ch4FallenAlly = 'pip';
          }
          this.closePanel();
          this.cb.warpToRoom('ch4_frog_kingdom', 1200, 1005);
        },
      },
      {
        label: '🧪 WARP: GILDED APOTHECARY CASTLE (9,999 G POTION)',
        onClick: () => {
          store.game.chapter = 4;
          store.markPreviousChapterBossesCleared(4);
          this.closePanel();
          this.cb.warpToRoom('frog_royal_apothecary', 380, 380);
        },
      },
      {
        label: '👑 WARP: KING RIBBERT’S IMPERIAL THRONE ROOM',
        onClick: () => {
          store.game.chapter = 4;
          store.markPreviousChapterBossesCleared(4);
          store.game.flags.ch4CastleGateUnlocked = true;
          store.game.flags.ch4PalaceSearched = true;
          this.closePanel();
          this.cb.warpToRoom('frog_palace_hall', 560, 565);
        },
      },
      {
        label: '🪙 WARP: ROYAL GOLDEN SEWERS (111,000+ G FARM!)',
        extraClass: 'active-toggle',
        onClick: () => {
          store.game.chapter = 4;
          store.markPreviousChapterBossesCleared(4);
          store.game.flags.ch4TragedySeen = true;
          store.game.flags.ch4SewerUnlocked = true;
          this.closePanel();
          this.cb.warpToRoom('frog_golden_sewers', 195, 470);
        },
      },
      {
        label: '🐸 WARP: EAST EXIT (FROG GANG + BIG RIBBA JOIN!)',
        extraClass: 'boss-btn',
        onClick: () => {
          store.game.chapter = 4;
          store.markPreviousChapterBossesCleared(4);
          store.game.flags.ch4TragedySeen = true;
          store.game.flags.ch4RoyalBlessing = true;
          if (!store.game.flags.ch4SavedAlly) {
            store.game.flags.ch4SavedAlly = 'troll';
            store.game.flags.ch4FallenAlly = 'pip';
          }
          if (!store.hasFriend('ff_livy')) {
            store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
          }
          if (store.game.flags.ch4SavedAlly === 'troll' && !store.hasFriend('ff_troll')) {
            store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
          }
          this.closePanel();
          this.cb.warpToRoom('ch4_frog_kingdom', 2195, 1050);
        },
      },
      {
        label: '⚔ FIGHT: THE NULL KNIGHT (CH IV BOSS)',
        extraClass: 'boss-btn',
        onClick: () => {
          this.closePanel();
          this.cb.launchBoss('null_knight');
        },
      },
    ]);

    // 2C. CHAPTER V — ECLIPSE CITY (NEON CASINO & SHATTERED CLOCKTOWER!)
    addSection('CHAPTER V — ECLIPSE CITY (CASINO & LIVY TWIST)', [
      {
        label: '🎰 START CHAPTER V: ECLIPSE CITY (FULL SQUAD)',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.startChapter5) this.cb.startChapter5();
        },
      },
      {
        label: '🎬 PLAY: CORRUPTED LIVY BETRAYAL CINEMATIC',
        extraClass: 'boss-btn',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch5_livy_twist');
        },
      },
      { label: '🎰 WARP: Golden Roulette Casino (Slots + Heist)', onClick: () => { store.game.chapter = 5; store.markPreviousChapterBossesCleared(5); this.closePanel(); this.cb.warpToRoom('ch5_casino_floor', 460, 440); } },
      { label: '💎 WARP: Memory Archive Gallery (Sun Truth)', onClick: () => { store.game.chapter = 5; store.markPreviousChapterBossesCleared(5); this.closePanel(); this.cb.warpToRoom('ch5_memory_vault', 460, 440); } },
      { label: '⚔ WARP: Clockwork Black Market', onClick: () => { store.game.chapter = 5; store.markPreviousChapterBossesCleared(5); this.closePanel(); this.cb.warpToRoom('ch5_black_market', 380, 380); } },
      { label: '⏰ WARP: Clocktower Summit (Livy Twist + Chronos)', extraClass: 'boss-btn', onClick: () => { store.game.chapter = 5; store.markPreviousChapterBossesCleared(5); store.game.flags.ch5KeyCasino = true; store.game.flags.ch5KeyMemory = true; this.closePanel(); this.cb.warpToRoom('ch5_clocktower_summit', 460, 490); } },
    ]);

    // 2D. CHAPTER VI — THE SHATTERED HEAVENS & GRAND FINALE!
    addSection('CHAPTER VI — SHATTERED HEAVENS (GRAND FINALE!)', [
      {
        label: '☀️ START CHAPTER VI (HEAVEN SHATTERS + ANGEL RETURN!)',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.startChapter6) this.cb.startChapter6();
        },
      },
      {
        label: '👼 PLAY: ANGELIC RETURN CINEMATIC',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch6_heavens_shatter');
        },
      },
      {
        label: '👑 PLAY: FULL GRAND FINALE (SUNLIT REALMS -> GOD CASTLE -> THRONE -> CREDITS!)',
        extraClass: 'active-toggle',
        onClick: () => {
          this.closePanel();
          if (this.cb.playCinematic) this.cb.playCinematic('ch6_grand_finale');
        },
      },
      { label: '✨ WARP: Shattered Heavens Hub', onClick: () => { store.game.chapter = 6; store.markPreviousChapterBossesCleared(6); this.closePanel(); this.cb.warpToRoom('ch6_shattered_heavens', 1050, 920); } },
      { label: '☀️ WARP: Island of First Lantern (Unseal Marlowe)', onClick: () => { store.game.chapter = 6; store.markPreviousChapterBossesCleared(6); this.closePanel(); this.cb.warpToRoom('ch6_first_lantern_shrine', 620, 350); } },
      { label: '🔥 WARP: Final Campfire Reunion (All Friends!)', onClick: () => { store.game.chapter = 6; store.markPreviousChapterBossesCleared(6); this.closePanel(); this.cb.warpToRoom('ch6_reunion_sanctuary', 320, 350); } },
      { label: '🛡 WARP: Sun-Forge Armory (Eclipse Seraph Boss)', onClick: () => { store.game.chapter = 6; store.markPreviousChapterBossesCleared(6); this.closePanel(); this.cb.warpToRoom('ch6_sun_forge', 310, 350); } },
      { label: '👑 WARP: Eclipse God-Throne (FINAL BOSS!)', extraClass: 'boss-btn', onClick: () => { store.game.chapter = 6; store.markPreviousChapterBossesCleared(6); this.closePanel(); this.cb.warpToRoom('ch6_eclipse_throne', 460, 520); } },
    ]);

    // 3. WARP TO CHAPTER I ZONES
    addSection('WARP TO CHAPTER I ZONES', [
      { label: '1. Pitch-Black Thicket', onClick: () => { this.closePanel(); this.cb.warpToRoom('thicket_awakening', 440, 420); } },
      { label: '2. Neon Canopy (Boss I Gate)', onClick: () => { this.closePanel(); this.cb.warpToRoom('neon_canopy', 465, 420); } },
      { label: '3. Whispering Glade (River)', onClick: () => { this.closePanel(); this.cb.warpToRoom('whispering_glade', 560, 365); } },
      { label: '4. Hidden Root Den (Secret)', onClick: () => { this.closePanel(); this.cb.warpToRoom('hidden_root_den', 400, 440); } },
      { label: '5. Crimson Clearing (Boss II)', onClick: () => { this.closePanel(); this.cb.warpToRoom('blood_clearing', 470, 500); } },
      { label: '6. Hollow Shrine (Final Boss)', onClick: () => { this.closePanel(); this.cb.warpToRoom('hollow_shrine', 460, 540); } },
    ]);

    // 4. PLAY ANY STORY CUTSCENE DIRECTLY
    addSection('PLAY CHAPTER I CUTSCENES', [
      { label: 'Cutscene 1: Awakening & Marlowe', onClick: () => { this.closePanel(); this.cb.playCutscene('thicket_awakening', 'opening_awakening'); } },
      { label: 'Cutscene 2: Hollow Warden (Cards)', onClick: () => { this.closePanel(); this.cb.playCutscene('neon_canopy', 'warden_gate_intro'); } },
      { label: 'Cutscene 3: Crimson Clearing Camp', onClick: () => { this.closePanel(); this.cb.playCutscene('blood_clearing', 'clearing_discovery'); } },
      { label: 'Cutscene 4: Briar Duchess Boss Intro', onClick: () => { this.closePanel(); this.cb.playCutscene('blood_clearing', 'duchess_boss_intro'); } },
      { label: 'Cutscene 5: Final Boss Sovereign Intro', onClick: () => { this.closePanel(); this.cb.playCutscene('hollow_shrine', 'sovereign_boss_intro'); } },
    ]);

    // 5. FIGHT ANY BOSS DIRECTLY (With Live Skip Buttons Inside Battle!)
    addSection('FIGHT ANY BOSS (LIVE SKIP AVAILABLE IN BATTLE)', [
      { label: 'Ch I Mini-Boss: Snare-Maw', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('snare_maw'); } },
      { label: 'Ch I Boss I: Hollow Warden (Cards)', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('hollow_warden'); } },
      { label: 'Ch I Boss II: Briar Duchess', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('briar_duchess'); } },
      { label: 'Ch I FINAL: Canopy Sovereign', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('canopy_sovereign'); } },
      { label: 'Ch II Mini-Boss: Grumblegut Troll', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('bridge_troll'); } },
      { label: 'Ch II Boss I: Ironclad Watchman', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('ironclad_watchman'); } },
      { label: 'Ch II FINAL: The Gilded Mayor', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('gilded_mayor'); } },
      { label: 'Ch II Police Boss: Chief Brass', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('firefly_chief'); } },
      { label: 'Ch III FINAL: The Root Queen', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('root_queen'); } },
      { label: 'Ch V Boss I: Corrupted Livy', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('corrupted_livy'); } },
      { label: 'Ch V FINAL: Lord Chronos', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('lord_chronos'); } },
      { label: 'Ch VI Optional: Eclipse Seraph', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('eclipse_seraph'); } },
      { label: 'Ch VI FINAL BOSS: THE ECLIPSE GOD', extraClass: 'boss-btn', onClick: () => { this.closePanel(); this.cb.launchBoss('eclipse_god'); } },
    ]);
  }
}
