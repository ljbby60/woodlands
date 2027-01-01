// ============================================================================
// WOODLANDS — Secret Owner Account & QA Control Panel
// Triggered via barely-visible secret button at top of Title Screen.
// Passcode: WOODLANDS
// ============================================================================

import { audio } from './audio.js';
import { store } from './state.js';
import { modals } from './ui_modals.js';
import { maintenance } from './maintenance.js?v=20270101v1';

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
        maintenance.setPreviewAsOwner(false);
        maintenance.syncUI();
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

    const addSection = (title, buttons, noteHtml = '') => {
      const sec = document.createElement('div');
      sec.className = 'owner-section';
      sec.innerHTML = `<h3>${title}</h3>`;
      if (noteHtml) {
        const note = document.createElement('p');
        note.style.cssText = 'margin:0 0 8px;font-size:.78rem;line-height:1.45;color:#cbd5e8;';
        note.innerHTML = noteHtml;
        sec.appendChild(note);
      }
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

    // 0. DEVELOPER MAINTENANCE / PAUSE GAME FOR ALL USERS
    const isPaused = maintenance.isPaused();
    const hasGhToken = Boolean(maintenance.getGitHubToken());
    const maintStatusNote = isPaused
      ? '<strong style="color:#ff5c72">STATUS: GAME PAUSED</strong> — Regular players see <em>"THE DEVELOPERS ARE WORKING ON THE GAME."</em> (Owner can still play &amp; test!)'
      : '<strong style="color:#63e6a8">STATUS: GAME ONLINE</strong> — All players can play normally.' +
        (hasGhToken
          ? ' <span style="color:#2cf4ff">(Global 1-Tap GitHub Sync: LINKED)</span>'
          : ' <span style="color:#ffcf56">(Tip: Link a GitHub Token below for 1-tap global pause on every device!)</span>');

    addSection(
      '🛠 DEVELOPER MAINTENANCE — PAUSE GAME FOR ALL USERS',
      [
        {
          label: isPaused
            ? '▶ RESUME GAME (TURN BACK ON FOR PLAYERS)'
            : '⏸ PAUSE GAME FOR ALL USERS (MAINTENANCE MODE)',
          extraClass: isPaused ? 'active-toggle' : 'boss-btn',
          onClick: async () => {
            const nextState = !maintenance.isPaused();
            const res = await maintenance.setPaused(nextState);
            this._renderPanel();
            if (res.globalSynced) {
              modals.showSaveToast(
                nextState
                  ? '⏸ GAME PAUSED GLOBALLY FOR ALL USERS!'
                  : '▶ GAME RESUMED GLOBALLY FOR ALL USERS!'
              );
            } else if (nextState) {
              modals.showSaveToast('⏸ MAINTENANCE MODE ON (LOCAL — LINK GITHUB FOR GLOBAL)');
            } else {
              modals.showSaveToast('▶ GAME RESUMED!');
            }
          },
        },
        {
          label: maintenance.previewingAsOwner
            ? 'EXIT MAINTENANCE PREVIEW'
            : '👁 PREVIEW "DEVELOPERS WORKING" SCREEN',
          onClick: () => {
            if (!maintenance.isPaused()) {
              maintenance.setPaused(true);
            }
            maintenance.setPreviewAsOwner(!maintenance.previewingAsOwner);
            this.closePanel();
          },
        },
        {
          label: hasGhToken
            ? '🔑 GITHUB GLOBAL SYNC: LINKED (CLEAR/UPDATE)'
            : '🔑 LINK GITHUB FOR 1-TAP GLOBAL PAUSE',
          onClick: () => {
            const entered = window.prompt(
              'Optional: Paste a GitHub Personal Access Token (with Contents: Read & Write on ljbby60/woodlands) to let your Owner Pause button turn off the live website for EVERY user worldwide in 1 tap.\n\nLeave blank and tap OK to clear a saved token:',
              maintenance.getGitHubToken()
            );
            if (entered === null) return;
            maintenance.setGitHubToken(entered);
            this._renderPanel();
            modals.showSaveToast(
              entered.trim() ? '🔑 GLOBAL GITHUB PAUSE SYNC LINKED!' : 'GITHUB TOKEN CLEARED'
            );
          },
        },
      ],
      maintStatusNote
    );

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
        label: 'RECRUIT PIP + LIVY (CH III CREW)',
        onClick: () => {
          store.game.chapter = 3;
          store.game.companion.joined = true;
          store.game.flags.livyRecommended = true;
          store.game.flags.livyJoined = true;
          store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
          store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
          modals.showSaveToast('★ PIP + LIVY JOINED YOUR CREW!');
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

    // 2. CHAPTER II & III — FIREFLY CITY, LANTERN SPIRE, LIVY & EMERALD RIFT
    addSection('CHAPTER II & III — FIREFLY CITY, LIVY & RIFT', [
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
      { label: 'WARP: Firefly City (Green Forest Plaza)', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); this.closePanel(); this.cb.warpToRoom('firefly_city', 1050, 785); } },
      { label: 'WARP: Glimmer’s Potions, Wands & Swords', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); this.closePanel(); this.cb.warpToRoom('firefly_shop', 380, 360); } },
      { label: 'WARP: Rickety Bridge (Bridge Troll)', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); this.closePanel(); this.cb.warpToRoom('firefly_bridge', 350, 340); } },
      { label: 'WARP: Ch II Lantern Spire (Mayor Boss)', onClick: () => { store.game.chapter = Math.max(store.game.chapter, 2); this.closePanel(); this.cb.warpToRoom('lantern_spire', 200, 380); } },
      {
        label: 'CH III: Warp to Livy’s Hidden Mansion',
        extraClass: 'active-toggle',
        onClick: () => {
          store.game.chapter = 3;
          store.game.flags.livyRecommended = true;
          this.closePanel();
          this.cb.warpToRoom('livy_mansion_grounds', 460, 560);
        },
      },
      {
        label: 'CH III: Warp to Emerald Rift (Root Queen)',
        extraClass: 'boss-btn',
        onClick: () => {
          store.game.chapter = 3;
          store.game.flags.livyRecommended = true;
          store.game.flags.livyJoined = true;
          this.closePanel();
          this.cb.warpToRoom('ch3_emerald_rift', 460, 560);
        },
      },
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
    ]);
  }
}
