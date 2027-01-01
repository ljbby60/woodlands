// ============================================================================
// WOODLANDS — CHAPTER V: ECLIPSE CITY (NEON ASTRAL CASINO & SHATTERED CLOCKTOWER!)
//   • Zone 15: Eclipse City — Floating Neon Astral Casino Metropolis (2000x1520)
//   • Walkable Interiors & Side Missions BEFORE the Boss:
//       - The Golden Roulette Casino (Playable Slot Machine + Rigged Bank Heist!)
//       - The Clockwork Black Market (Endgame Astral Blade +30 ATK & Elixirs!)
//       - The Memory Archive Gallery (Stolen Clockwork Heart + Truth of the Sun!)
//       - Big Ribba's Neon Alley Arm-Wrestling Power-Up (+26 -> +34 ATK!)
//   • Zone 16: The Shattered Clocktower Summit:
//       - CINEMATIC: Lord Chronos hijacks Livy's mind -> Corrupted Livy slashes Marlowe -> Big Ribba protects Rowan!
//       - BOSS I: CORRUPTED LIVY -> Break the curse & AWAKEN LIVY (+28 ATK Starlight Twin-Blades!)
//       - FINAL BOSS: LORD CHRONOS — THE CLOCKWORK ARCHITECT -> Shatters the Sky into Chapter VI!
// ============================================================================

import { audio } from '../../engine/audio.js?v=20270101v16';
import { modals } from '../../engine/ui_modals.js';

export const CHAPTER5_ROOMS = {
  // ==========================================================================
  // ZONE 15: ECLIPSE CITY — FLOATING NEON ASTRAL CASINO METROPOLIS!
  // ==========================================================================
  ch5_eclipse_city: {
    id: 'ch5_eclipse_city',
    name: 'CH V — ECLIPSE CITY (ASTRAL CASINO)',
    width: 2000,
    height: 1520,
    floorStyle: 'eclipse_city',
    musicMood: 'firefly',
    ambientTint: { r: 34, g: 12, b: 56 },
    sporePalette: ['#ff2ebd', '#ffcf56', '#2cf4ff'],
    paths: [
      // Grand Neon-Gold Center Boulevard (South Arrival -> Clocktower Summit Gate!)
      { x: 900, y: 120, w: 200, h: 1340, r: 22, color: 'rgba(28, 15, 50, 0.95)', edgeColor: 'rgba(255, 207, 86, 0.8)' },
      // East-West Casino Strip (West Casino <-> Neon Plaza <-> East Memory Archive)
      { x: 180, y: 690, w: 1640, h: 150, r: 22, color: 'rgba(26, 14, 46, 0.95)', edgeColor: 'rgba(255, 46, 189, 0.78)' },
      // South Black Market Terrace
      { x: 340, y: 1120, w: 1320, h: 120, r: 20, color: 'rgba(24, 14, 44, 0.94)', edgeColor: 'rgba(44, 244, 255, 0.72)' },
      // Connectors
      { x: 430, y: 690, w: 115, h: 520, r: 16, color: 'rgba(24, 14, 44, 0.94)', edgeColor: 'rgba(255, 46, 189, 0.5)' },
      { x: 1455, y: 690, w: 115, h: 520, r: 16, color: 'rgba(24, 14, 44, 0.94)', edgeColor: 'rgba(44, 244, 255, 0.5)' },
    ],
    ruinCircles: [
      { x: 1000, y: 765, rx: 145, ry: 95, color: 'rgba(255, 46, 189, 0.85)' },
    ],
    houses: [
      {
        id: 'ch5_casino_building',
        x: 470,
        y: 675,
        w: 360,
        h: 255,
        isCastle: true,
        roofColor: '#590d3c',
        wallColor: '#26173d',
        bannerColor: '#ff2ebd',
        accentColor: '#ffcf56',
        sign: '🎰 THE GOLDEN ROULETTE CASINO',
      },
      {
        id: 'ch5_memory_building',
        x: 1530,
        y: 675,
        w: 360,
        h: 255,
        isCastle: true,
        roofColor: '#122b59',
        wallColor: '#1c233d',
        bannerColor: '#2cf4ff',
        accentColor: '#2cf4ff',
        sign: '💎 THE MEMORY ARCHIVE GALLERY',
      },
      {
        id: 'ch5_market_building',
        x: 490,
        y: 1110,
        w: 340,
        h: 245,
        isCastle: true,
        roofColor: '#361354',
        wallColor: '#1f1633',
        bannerColor: '#ff2442',
        accentColor: '#ff2ebd',
        sign: '⚔ CLOCKWORK BLACK MARKET',
      },
    ],
    props: [
      { kind: 'royal_outer_gate', x: 1000, y: 240, isOpen: false, condition: (st) => !(st.game.flags.ch5KeyCasino && st.game.flags.ch5KeyMemory) },
      { kind: 'royal_outer_gate', x: 1000, y: 240, isOpen: true, condition: (st) => Boolean(st.game.flags.ch5KeyCasino && st.game.flags.ch5KeyMemory) },
      { kind: 'slot_machine', x: 765, y: 695 },
      { kind: 'memory_crystal', x: 1235, y: 695 },
    ],
    streetLamps: [
      { x: 870, y: 515 }, { x: 1130, y: 515 },
      { x: 870, y: 950 }, { x: 1130, y: 950 },
      { x: 870, y: 1295 }, { x: 1130, y: 1295 },
    ],
    saveLanterns: [
      {
        x: 1000,
        y: 765,
        isSave: true,
        prompt: 'ECLIPSE PLAZA SAVE LANTERN',
        flavor: 'Floating neon towers and spinning golden gears hum above the clouds. Collect BOTH Eclipse Key-Shards (Casino + Memory Archive) to unlock the Clocktower Summit! {gold}(HP restored.){/}',
      },
    ],
    interactables: [
      {
        x: 1000,
        y: 255,
        prompt: 'CLOCKTOWER SUMMIT GATE (NEEDS 2 KEY-SHARDS)',
        condition: (st) => !(st.game.flags.ch5KeyCasino && st.game.flags.ch5KeyMemory),
        onInteract: async ({ store, dialogue }) => {
          const gotCasino = Boolean(store.game.flags.ch5KeyCasino);
          const gotMem = Boolean(store.game.flags.ch5KeyMemory);
          await dialogue.say([
            {
              speaker: 'CLOCKTOWER SEALED GATE',
              mood: 'neutral',
              voice: 'narrator',
              text: `The colossal golden gate to {gold}Lord Chronos’s Clocktower Summit{/} requires {cyan}2 ECLIPSE KEY-SHARDS{/}! Progress: Casino Shard (${gotCasino ? '✓ GOT IT' : '✖ Inside Golden Roulette Casino'}) · Memory Shard (${gotMem ? '✓ GOT IT' : '✖ Inside Memory Archive Gallery'}).`,
            },
          ]);
        },
      },
    ],
    npcs: [
      {
        id: 'ch5_guide_vesper',
        sprite: 'casino_dealer',
        x: 1120,
        y: 1230,
        prompt: 'TALK TO STARLIGHT CONCIERGE',
        onInteract: async ({ store, dialogue }) => {
          const got = (store.game.flags.ch5KeyCasino ? 1 : 0) + (store.game.flags.ch5KeyMemory ? 1 : 0);
          await dialogue.say([
            {
              speaker: 'CONCIERGE NOVA (ECLIPSE CITY)',
              portrait: 'casino_dealer',
              mood: 'neutral',
              voice: 'vex',
              text: 'Welcome ABOVE the pitch-black clouds to {magenta}ECLIPSE CITY{/}!! Built by {gold}Lord Chronos{/} himself—neon casinos, black-market blades, and memories frozen in glass!',
            },
            {
              speaker: 'CONCIERGE NOVA (ECLIPSE CITY)',
              portrait: 'casino_dealer',
              mood: 'neutral',
              voice: 'vex',
              text: `Want to reach Chronos at the north Clocktower Summit? You need {cyan}2 Eclipse Key-Shards{/} (${got}/2 collected): one from the {gold}Golden Roulette Casino{/} (west) and one from the {cyan}Memory Archive Gallery{/} (east)! And check out the side missions first—you’ll need the power!`,
            },
          ]);
        },
      },
      {
        // OPTIONAL SIDE MISSION 5B: TICK-TOCK TILDA'S STOLEN CLOCKWORK HEART!
        id: 'ch5_tilda',
        sprite: 'casino_dealer',
        x: 1320,
        y: 785,
        prompt: 'TALK TO TICK-TOCK TILDA (SIDE MISSION)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch5ClockHeartReturned) {
            await dialogue.say([
              {
                speaker: 'TICK-TOCK TILDA',
                portrait: 'casino_dealer',
                mood: 'neutral',
                voice: 'firefly',
                text: 'My Clockwork Heart is ticking like pure gold again! Go wreck Lord Chronos for locking the whole city in endless midnight!',
              },
            ]);
          } else if (store.game.flags.ch5ClockHeartFound) {
            store.game.flags.ch5ClockHeartReturned = true;
            store.addGold(20000);
            store.game.player.maxHp += 10;
            store.game.player.hp = store.game.player.maxHp;
            store.addItem('starlight_elixir', 2);
            audio.playSaveChime();
            audio.playCoin();
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('⏰ CLOCKWORK HEART RETURNED! (+20,000 G, +10 MAX HP, 2x ELIXIRS!)');
            await dialogue.say([
              {
                speaker: 'TICK-TOCK TILDA',
                portrait: 'casino_dealer',
                mood: 'neutral',
                voice: 'firefly',
                text: 'YOU FOUND MY {cyan}STOLEN CLOCKWORK HEART{/} inside the Memory Archive?! Thank you!! Take {gold}20,000 Gold{/}, {cyan}+10 MAX HP{/}, and {gold}2x Starlight Void-Elixirs{/}!!',
              },
            ]);
            store.addJournal('OPTIONAL CH V MISSION COMPLETE: Returned Tick-Tock Tilda’s Clockwork Heart (+20,000 G, +10 Max HP, 2x Starlight Elixirs)!');
          } else {
            store.game.flags.ch5ClockHeartStarted = true;
            await dialogue.say([
              {
                speaker: 'TICK-TOCK TILDA',
                portrait: 'casino_dealer',
                mood: 'shocked',
                voice: 'firefly',
                text: 'Psst! Optional side gig! Lord Chronos’s drones confiscated my glowing {cyan}Clockwork Heart{/} and locked it inside the {gold}Memory Archive Gallery{/} just east of here!',
              },
              {
                speaker: 'TICK-TOCK TILDA',
                portrait: 'casino_dealer',
                mood: 'neutral',
                voice: 'firefly',
                text: 'Grab it while you’re inside and I’ll pay you {gold}20,000 Gold, +10 MAX HP & 2x Starlight Elixirs{/}!',
              },
            ]);
          }
        },
      },
      {
        // OPTIONAL SIDE MISSION 5C: BIG RIBBA'S UNDERGROUND ARM-WRESTLING CHAMPIONSHIP!
        id: 'ch5_ironjaw',
        sprite: 'watchman',
        x: 1510,
        y: 1185,
        prompt: 'IRONJAW’S ARM-WRESTLING CHALLENGE (BIG RIBBA POWER-UP!)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch5RibbaUpgraded) {
            await dialogue.say([
              {
                speaker: 'IRONJAW (SHATTERED CHAMPION)',
                portrait: 'watchman',
                mood: 'shocked',
                voice: 'troll',
                text: '...Please tell that giant green bullfrog to stay ten feet away from my steel arm. He bent titanium like a wet noodle.',
              },
            ]);
            return;
          }
          const pick = await dialogue.say([
            {
              speaker: 'IRONJAW (ECLIPSE ARM-WRESTLING CHAMP)',
              portrait: 'watchman',
              mood: 'angry',
              voice: 'troll',
              text: 'BWAHAHA! Undefeated 400-0 in Eclipse City! Think anybody in your tiny squad can beat ME in an arm-wrestle for {gold}15,000 Gold{/}?!',
              choices: [
                { label: '🐸 Send BIG RIBBA to arm-wrestle Ironjaw!', value: 'ribba' },
                { label: 'Skip for now', value: 'skip' },
              ],
            },
          ]);
          if (pick === 'ribba') {
            if (!store.hasFriend('ff_big_ribba')) {
              store.addFriend({ id: 'ff_big_ribba', name: 'Big Ribba', sprite: 'big_ribba', portrait: 'big_ribba', voice: 'troll', atk: 26, moveName: 'Colossal Bullfrog Body-Slam', color: '#63e6a8' });
            }
            world.triggerShake(22, 0.65);
            world.triggerFlash('#63e6a8', 0.45);
            audio.playSlashHit(true);
            audio.playSaveChime();
            // Permanently upgrade Big Ribba from +26 ATK -> +34 ATK!
            const ribba = (store.game.partyFriends || []).find((f) => f.id === 'ff_big_ribba');
            if (ribba) {
              ribba.atk = 34;
              ribba.moveName = 'SUPER TITAN RIBBA METEOR-SLAM';
            }
            store.game.flags.ch5RibbaUpgraded = true;
            store.addGold(15000);
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('🐸 BIG RIBBA POWER-UP! (+34 ATK SUPER TITAN + 15,000 G!)');
            await dialogue.say([
              {
                speaker: 'BIG RIBBA (SUPER TITAN BULLFROG)',
                portrait: 'big_ribba',
                mood: 'smirk',
                voice: 'troll',
                text: '*CRUNCH!!* Hahaha—was that supposed to be heavy?! Just snapped a neon table in half with one webbed pinky!!',
              },
              {
                speaker: 'IRONJAW (DEFEATED)',
                portrait: 'watchman',
                mood: 'shocked',
                voice: 'troll',
                text: 'MY TITANIUM ARM!! TAKE THE {gold}15,000 GOLD{/} AND GET THAT MONSTER FROG OUT OF MY ALLEY!!',
              },
              {
                text: '{gold}BIG RIBBA leveled up to SUPER TITAN BIG RIBBA (+34 ATK in battles!) + 15,000 Gold earned!{/}',
              },
            ]);
            store.addJournal('OPTIONAL CH V MISSION COMPLETE: Big Ribba crushed Ironjaw in arm-wrestling (+34 ATK Super Titan upgrade + 15,000 G)!');
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 900, h: 165 },
      { x: 1100, y: 0, w: 900, h: 165 },
      { x: 0, y: 1450, w: 900, h: 70 },
      { x: 1100, y: 1450, w: 900, h: 70 },
      { x: 0, y: 0, w: 155, h: 1520 },
      { x: 1845, y: 0, w: 155, h: 1520 },
      // Sealed Clocktower Summit Gate until BOTH Key-Shards are collected!
      { x: 900, y: 215, w: 200, h: 36, condition: (st) => !(st.game.flags.ch5KeyCasino && st.game.flags.ch5KeyMemory) },
      // Casino Castle Footprint (x: 290..650, y: 420..675)
      { x: 290, y: 420, w: 148, h: 250 }, { x: 502, y: 420, w: 148, h: 250 }, { x: 438, y: 420, w: 64, h: 195 },
      // Memory Archive Castle Footprint (x: 1350..1710, y: 420..675)
      { x: 1350, y: 420, w: 148, h: 250 }, { x: 1562, y: 420, w: 148, h: 250 }, { x: 1498, y: 420, w: 64, h: 195 },
      // Black Market Castle Footprint (x: 320..660, y: 865..1110)
      { x: 320, y: 865, w: 138, h: 240 }, { x: 522, y: 865, w: 138, h: 240 }, { x: 458, y: 865, w: 64, h: 185 },
    ],
    portals: [
      { x: 915, y: 1445, w: 170, h: 55, toRoom: 'ch4_null_sanctum', toX: 460, toY: 190, color: '#ffcf56', label: '▼ BACK TO CH IV SANCTUM' },
      { x: 438, y: 635, w: 64, h: 48, toRoom: 'ch5_casino_floor', toX: 460, toY: 515, color: '#ff2ebd', label: '▲ GOLDEN ROULETTE CASINO' },
      { x: 1498, y: 635, w: 64, h: 48, toRoom: 'ch5_memory_vault', toX: 460, toY: 515, color: '#2cf4ff', label: '▲ MEMORY ARCHIVE GALLERY' },
      { x: 458, y: 1070, w: 64, h: 48, toRoom: 'ch5_black_market', toX: 380, toY: 465, color: '#ff2442', label: '▲ CLOCKWORK BLACK MARKET' },
      {
        x: 915,
        y: 118,
        w: 170,
        h: 58,
        toRoom: 'ch5_clocktower_summit',
        toX: 460,
        toY: 605,
        color: '#ffcf56',
        label: '▲ SHATTERED CLOCKTOWER SUMMIT (CH V BOSS)',
        condition: (st) => Boolean(st.game.flags.ch5KeyCasino && st.game.flags.ch5KeyMemory),
      },
    ],
  },

  // ==========================================================================
  // CH V INTERIOR 1: THE GOLDEN ROULETTE CASINO (PLAYABLE SLOTS + KEY SHARD #1!)
  // ==========================================================================
  ch5_casino_floor: {
    id: 'ch5_casino_floor',
    name: 'THE GOLDEN ROULETTE CASINO',
    width: 920,
    height: 600,
    floorStyle: 'royal_palace',
    musicMood: 'firefly',
    ambientTint: { r: 42, g: 14, b: 56 },
    sporePalette: ['#ffcf56', '#ff2ebd', '#2cf4ff'],
    props: [
      { kind: 'slot_machine', x: 215, y: 265 },
      { kind: 'slot_machine', x: 315, y: 265 },
      { kind: 'slot_machine', x: 605, y: 265 },
      { kind: 'slot_machine', x: 705, y: 265 },
      { kind: 'royal_pillar', x: 145, y: 425 },
      { kind: 'royal_pillar', x: 775, y: 425 },
    ],
    interactables: [
      {
        x: 265,
        y: 285,
        prompt: 'PLAY ECLIPSE SLOT MACHINE (BET 500 G)',
        onInteract: async ({ store, dialogue, world }) => {
          const pick = await dialogue.say([
            {
              speaker: 'GOLDEN ASTRAL SLOT MACHINE',
              mood: 'neutral',
              voice: 'narrator',
              text: `Neon reels buzz wildly! (Your pouch: {gold}${store.game.player.gold || 0} G{/}) Pull the lever for {gold}500 G{/}—match 3 Golden Crowns to win {cyan}10,000 G{/}!`,
              choices: [
                { label: '🎰 PULL LEVER (500 G)', value: 'spin' },
                { label: 'Walk away', value: 'leave' },
              ],
            },
          ]);
          if (pick !== 'spin') return;
          if ((store.game.player.gold || 0) < 500) {
            await dialogue.say([{ text: 'Need at least {gold}500 G{/} to spin! (Hit the Royal Frog Sewers or talk to Lucky Lou!)' }]);
            return;
          }
          store.addGold(-500);
          const roll = Math.random();
          if (roll < 0.42) {
            store.addGold(10000);
            audio.playSaveChime();
            audio.playCoin();
            world.triggerFlash('#ffcf56', 0.4);
            world.updateHUD();
            modals.showSaveToast('🎰 JACKPOT!! 👑👑👑 +10,000 GOLD!!');
            await dialogue.say([{ text: '*DING DING DING!!* 👑 👑 👑 TRIPLE GOLDEN CROWNS!! Coins flood the floor—{gold}+10,000 GOLD{/}!!' }]);
          } else if (roll < 0.78) {
            store.addGold(1800);
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([{ text: '*CHING!* ✦ ✦ ✦ TRIPLE STARLIGHT!! Nice win—{cyan}+1,800 GOLD{/}!' }]);
          } else {
            audio.playUiCancel();
            world.updateHUD();
            await dialogue.say([{ text: '*bzzzt* 🍒 💣 🍒 — Close! The machine laughs in neon pink. Try again!' }]);
          }
        },
      },
    ],
    npcs: [
      {
        // OPTIONAL SIDE MISSION 5A: LUCKY LOU'S RIGGED CASINO HEIST!
        id: 'ch5_lucky_lou',
        sprite: 'firefly_crazy',
        x: 655,
        y: 325,
        prompt: 'TALK TO LUCKY LOU (RIGGED CASINO MISSION)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch5CasinoHeistDone) {
            await dialogue.say([
              {
                speaker: 'LUCKY LOU',
                portrait: 'firefly_crazy',
                mood: 'smirk',
                voice: 'vex',
                text: 'HAHAHA! We cleaned out the rigged VIP bank AND boosted your attack with those Loaded Astral Dice!',
              },
            ]);
            return;
          }
          const pick = await dialogue.say([
            {
              speaker: 'LUCKY LOU',
              portrait: 'firefly_crazy',
              mood: 'neutral',
              voice: 'vex',
              text: 'Psst! Optional mission! That VIP slot machine on the right is RIGGED by Lord Chronos’s cronies! Help me flip its hidden magnet switch and we split {gold}35,000 Gold{/} + {cyan}Loaded Astral Dice (+6 ATK){/}!',
              choices: [
                { label: '🎲 Expose the Rigged Magnet (+35,000 G & +6 ATK!)', value: 'heist' },
                { label: 'Pass for now', value: 'skip' },
              ],
            },
          ]);
          if (pick === 'heist') {
            store.game.flags.ch5CasinoHeistDone = true;
            store.addGold(35000);
            store.game.player.atk += 6;
            audio.playSaveChime();
            audio.playCoin();
            world.triggerFlash('#ff2ebd', 0.35);
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('🎲 CASINO BANK BROKEN! (+35,000 G & +6 ATK!)');
            await dialogue.say([
              {
                speaker: 'LUCKY LOU',
                portrait: 'firefly_crazy',
                mood: 'smirk',
                voice: 'vex',
                text: '*KRR-CLACK!!* JACKPOT OVERFLOW!! Thirty-five thousand shiny gold chips AND my lucky {cyan}Loaded Astral Dice (+6 ATK){/}—all yours!!',
              },
            ]);
            store.addJournal('OPTIONAL CH V MISSION COMPLETE: Exposed the rigged Eclipse Casino VIP machine with Lucky Lou (+35,000 G, +6 ATK)!');
          }
        },
      },
      {
        // STORY KEY-SHARD #1 HOLDER: CASINO BOSS VESPER!
        id: 'ch5_boss_vesper',
        sprite: 'casino_dealer',
        x: 460,
        y: 235,
        prompt: 'SPEAK TO PIT BOSS VESPER (KEY-SHARD #1)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch5KeyCasino) {
            await dialogue.say([
              {
                speaker: 'PIT BOSS VESPER',
                portrait: 'casino_dealer',
                mood: 'neutral',
                voice: 'vex',
                text: 'You already won the {gold}Casino Eclipse Key-Shard{/}! Grab the second Key-Shard from the {cyan}Memory Archive Gallery{/} to unlock Lord Chronos’s Clocktower!',
              },
            ]);
            return;
          }
          await dialogue.say([
            {
              speaker: 'PIT BOSS VESPER',
              portrait: 'casino_dealer',
              mood: 'smirk',
              voice: 'vex',
              text: 'Looking for {gold}Eclipse Key-Shard #1{/} to climb Chronos’s Clocktower? Tell you what—I hate working for that arrogant clock-head anyway. Beat me at ONE high-stakes question and it’s yours!',
            },
            {
              speaker: 'PIT BOSS VESPER',
              portrait: 'casino_dealer',
              mood: 'neutral',
              voice: 'vex',
              text: 'Wait—before I even deal the cards... is that {cyan}BIG RIBBA{/} standing behind you?! The legendary bullfrog who tossed the Lilypad Syndicate into orbit?!',
            },
            {
              speaker: 'BIG RIBBA',
              portrait: 'big_ribba',
              mood: 'smirk',
              voice: 'troll',
              text: 'Hand over the shiny shard nicely, tuxedo-boy. Or I flip the roulette table.',
            },
            {
              speaker: 'PIT BOSS VESPER',
              portrait: 'casino_dealer',
              mood: 'shocked',
              voice: 'vex',
              text: 'DONE! SOLD! TAKE THE {gold}CASINO ECLIPSE KEY-SHARD{/} FREE OF CHARGE!! Just don’t break my chandeliers!!',
            },
          ]);
          store.game.flags.ch5KeyCasino = true;
          audio.playSaveChime();
          world.triggerFlash('#ffcf56', 0.4);
          world.autoSave(false);
          modals.showSaveToast('🔑 ECLIPSE KEY-SHARD #1 (CASINO) OBTAINED!');
          store.addJournal('CHAPTER V: Claimed Eclipse Key-Shard #1 from Pit Boss Vesper at The Golden Roulette Casino!');
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 155 }, { x: 0, y: 0, w: 75, h: 600 }, { x: 845, y: 0, w: 75, h: 600 },
      { x: 0, y: 545, w: 405, h: 55 }, { x: 515, y: 545, w: 405, h: 55 },
    ],
    portals: [
      { x: 410, y: 542, w: 100, h: 52, toRoom: 'ch5_eclipse_city', toX: 470, toY: 725, color: '#ff2ebd', label: '▼ ECLIPSE CITY' },
    ],
  },

  // ==========================================================================
  // CH V INTERIOR 2: THE MEMORY ARCHIVE GALLERY (TRUTH OF THE SUN + KEY SHARD #2!)
  // ==========================================================================
  ch5_memory_vault: {
    id: 'ch5_memory_vault',
    name: 'THE MEMORY ARCHIVE GALLERY',
    width: 920,
    height: 600,
    floorStyle: 'eclipse_city',
    musicMood: 'shrine',
    ambientTint: { r: 16, g: 24, b: 56 },
    sporePalette: ['#2cf4ff', '#ffcf56', '#9e5bff'],
    paths: [
      { x: 85, y: 145, w: 750, h: 400, r: 22, color: 'rgba(18, 20, 46, 0.96)', edgeColor: 'rgba(44, 244, 255, 0.78)' },
    ],
    props: [
      { kind: 'memory_crystal', x: 240, y: 270 },
      { kind: 'memory_crystal', x: 680, y: 270 },
      { kind: 'memory_crystal', x: 460, y: 235 },
      { kind: 'emerald_tiara', x: 715, y: 420, condition: (st) => !st.game.flags.ch5ClockHeartFound },
    ],
    interactables: [
      {
        x: 240,
        y: 275,
        prompt: 'INSPECT MEMORY CRYSTAL (100 YEARS AGO)',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'FROZEN MEMORY #001',
              mood: 'neutral',
              voice: 'narrator',
              text: 'A hologram flashes: Golden sunlight once warmed the Woodlands. Then a gilded clockmaker—{gold}Lord Chronos{/}—signed a dark contract with {red}THE ECLIPSE GOD{/}, selling the Sun itself in exchange for eternal power over Eclipse City.',
            },
          ]);
        },
      },
      {
        x: 680,
        y: 275,
        prompt: 'INSPECT MEMORY CRYSTAL (LIVY’S SECRET!)',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'FROZEN MEMORY #047',
              mood: 'neutral',
              voice: 'narrator',
              text: 'A chilling whisper echoes: {magenta}"Twin crimson blades forged from an Eclipse shard... whoever wields them can be puppeted by the Architect’s snap..."{/}',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'shocked',
              voice: 'rowan',
              text: '...Wait—what?! I found my twin blades buried under my mansion! That can’t be true... right?!',
            },
          ]);
        },
      },
      {
        x: 715,
        y: 420,
        prompt: 'TAKE STOLEN CLOCKWORK HEART (SIDE MISSION)',
        condition: (st) => !st.game.flags.ch5ClockHeartFound,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch5ClockHeartFound = true;
          audio.playCoin();
          world.triggerFlash('#2cf4ff', 0.3);
          world.autoSave(false);
          modals.showSaveToast('⏰ RECOVERED TILDA’S CLOCKWORK HEART!');
          await dialogue.say([
            {
              text: 'You recovered {cyan}Tick-Tock Tilda’s Stolen Clockwork Heart{/}! Return it to her in Eclipse City plaza for {gold}20,000 G, +10 MAX HP & 2x Starlight Elixirs{/}!',
            },
          ]);
        },
      },
      {
        x: 460,
        y: 245,
        prompt: 'CLAIM MEMORY ECLIPSE KEY-SHARD (#2)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch5KeyMemory) {
            await dialogue.say([{ text: 'You already claimed {cyan}Eclipse Key-Shard #2{/} from the central Memory Core!' }]);
            return;
          }
          store.game.flags.ch5KeyMemory = true;
          audio.playSaveChime();
          world.triggerFlash('#2cf4ff', 0.45);
          world.autoSave(false);
          modals.showSaveToast('🔑 ECLIPSE KEY-SHARD #2 (MEMORY ARCHIVE) OBTAINED!');
          await dialogue.say([
            {
              speaker: 'CENTRAL MEMORY CORE',
              mood: 'neutral',
              voice: 'narrator',
              text: 'The crystal shatters into pure starlight! You claimed {cyan}ECLIPSE KEY-SHARD #2{/}!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: store.game.flags.ch5KeyCasino
                ? 'That’s BOTH Key-Shards!! The north gate to {gold}Lord Chronos’s Shattered Clocktower Summit{/} is wide open—let’s finish this bastard!'
                : 'One down! Grab the other Key-Shard from {magenta}The Golden Roulette Casino{/} on the west side of Eclipse City!',
            },
          ]);
          store.addJournal('CHAPTER V: Discovered Chronos sold the Sun 100 years ago and claimed Eclipse Key-Shard #2 from the Memory Archive!');
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 150 }, { x: 0, y: 0, w: 85, h: 600 }, { x: 835, y: 0, w: 85, h: 600 },
      { x: 0, y: 540, w: 405, h: 60 }, { x: 515, y: 540, w: 405, h: 60 },
    ],
    portals: [
      { x: 410, y: 538, w: 100, h: 52, toRoom: 'ch5_eclipse_city', toX: 1530, toY: 725, color: '#2cf4ff', label: '▼ ECLIPSE CITY' },
    ],
  },

  // ==========================================================================
  // CH V INTERIOR 3: CLOCKWORK BLACK MARKET (ENDGAME WEAPONS & ELIXIRS!)
  // ==========================================================================
  ch5_black_market: {
    id: 'ch5_black_market',
    name: 'THE CLOCKWORK BLACK MARKET',
    width: 760,
    height: 540,
    floorStyle: 'eclipse_city',
    musicMood: 'interior',
    ambientTint: { r: 38, g: 10, b: 36 },
    sporePalette: ['#ff2ebd', '#ff2442', '#ffcf56'],
    paths: [
      { x: 80, y: 140, w: 600, h: 350, r: 18, color: 'rgba(26, 12, 36, 0.96)', edgeColor: 'rgba(255, 36, 66, 0.75)' },
    ],
    props: [
      { kind: 'shop_counter', x: 380, y: 245 },
      { kind: 'shop_shelf', x: 205, y: 180 },
      { kind: 'shop_shelf', x: 555, y: 180 },
    ],
    npcs: [
      {
        id: 'ch5_black_market_dealer',
        sprite: 'casino_dealer',
        x: 380,
        y: 212,
        prompt: 'SHOP — CLOCKWORK BLACK MARKET',
        onInteract: async ({ store, dialogue, world }) => {
          const gold = store.game.player.gold || 0;
          const pick = await dialogue.say([
            {
              speaker: 'ZERO (BLACK MARKET SMUGGLER)',
              portrait: 'casino_dealer',
              mood: 'smirk',
              voice: 'vex',
              text: `Need illegal anti-god firepower before climbing Chronos’s Clocktower? (Your Gold: {gold}${gold} G{/})`,
              choices: [
                { label: '⚔ Astral Plasma Blade (+30 ATK) — 18,000 G', value: 'astral_blade|18000|Astral Plasma Blade' },
                { label: '🧪 Starlight Void-Elixir (+85 HP) — 4,500 G', value: 'starlight_elixir|4500|Starlight Void-Elixir' },
                { label: '🛡 Cosmic Chrono-Charm (+8 DEF) — 12,000 G', value: 'chrono_charm|12000|Cosmic Chrono-Charm' },
                { label: 'Leave', value: 'leave' },
              ],
            },
          ]);
          if (!pick || pick === 'leave') return;
          const [id, pStr, label] = pick.split('|');
          const price = parseInt(pStr, 10);
          if ((store.game.player.gold || 0) < price) {
            await dialogue.say([
              {
                speaker: 'ZERO (BLACK MARKET SMUGGLER)',
                portrait: 'casino_dealer',
                mood: 'neutral',
                voice: 'vex',
                text: `Short on coin! Go break Lucky Lou’s rigged slot bank or hit the Royal Frog Sewers—you’ll be swimming in gold!`,
              },
            ]);
            return;
          }
          store.addGold(-price);
          if (id === 'astral_blade') {
            store.game.player.weapon = label;
            store.game.player.atk += 30;
          } else if (id === 'chrono_charm') {
            store.game.player.armor = label;
            store.game.player.def += 8;
          } else {
            store.addItem(id, 1);
          }
          audio.playCoin();
          world.updateHUD();
          modals.showSaveToast(`⚔ BOUGHT ${label.toUpperCase()}!`);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 145 }, { x: 0, y: 0, w: 80, h: 540 }, { x: 680, y: 0, w: 80, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 }, { x: 265, y: 225, w: 230, h: 36 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'ch5_eclipse_city', toX: 490, toY: 1165, color: '#ff2442', label: '▼ ECLIPSE CITY' },
    ],
  },

  // ==========================================================================
  // ZONE 16: THE SHATTERED CLOCKTOWER SUMMIT (LIVY BETRAYAL TWIST + LORD CHRONOS!)
  // ==========================================================================
  ch5_clocktower_summit: {
    id: 'ch5_clocktower_summit',
    name: 'CH V — SHATTERED CLOCKTOWER SUMMIT',
    width: 920,
    height: 700,
    floorStyle: 'eclipse_city',
    musicMood: 'shrine',
    ambientTint: { r: 44, g: 12, b: 48 },
    sporePalette: ['#ffcf56', '#ff2ebd', '#ff2442'],
    paths: [
      { x: 350, y: 120, w: 220, h: 530, r: 28, color: 'rgba(28, 14, 48, 0.96)', edgeColor: 'rgba(255, 207, 86, 0.85)' },
      { x: 220, y: 120, w: 480, h: 250, r: 36, color: 'rgba(34, 16, 56, 0.96)', edgeColor: 'rgba(255, 46, 189, 0.85)' },
    ],
    ruinCircles: [
      { x: 460, y: 245, rx: 165, ry: 105, color: 'rgba(255, 207, 86, 0.85)' },
    ],
    saveLanterns: [
      {
        x: 315,
        y: 535,
        isSave: true,
        prompt: 'CLOCKTOWER SAVE LANTERN',
        flavor: 'Giant golden clock hands tick backward overhead. Save before confronting Lord Chronos! {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'ch5_boss_chronos',
        sprite: 'lord_chronos',
        x: 460,
        y: 235,
        prompt: 'CONFRONT LORD CHRONOS (CH V CLIMAX!)',
        condition: (st) => !st.game.flags.ch5ChronosDefeated,
        onInteract: async ({ store, dialogue, world, startBattle, playCinematic, endChapter }) => {
          // STEP 1: CRAZY PLOT TWIST — LORD CHRONOS HIJACKS LIVY'S MIND!
          if (!store.game.flags.ch5LivyFreed) {
            if (!store.game.flags.ch5LivyTwistSeen) {
              store.game.flags.ch5LivyTwistSeen = true;
              if (playCinematic) {
                await playCinematic('ch5_livy_twist');
              }
            }

            await dialogue.say([
              {
                speaker: 'CORRUPTED LIVY',
                portrait: 'corrupted_livy',
                mood: 'angry',
                voice: 'rowan',
                text: 'THE CLOCKTOWER... OWNS MY BLADES... ROWAN, RUN—NO!! {red}I WILL CUT YOU ALL DOWN!!{/}',
              },
              {
                speaker: 'BIG RIBBA',
                portrait: 'big_ribba',
                mood: 'angry',
                voice: 'troll',
                text: 'Don’t sweat it, little boss—Big Ribba’s got your back! Let’s knock that purple mind-control right outta her head!!',
              },
            ]);

            const livyRes = await startBattle('corrupted_livy');
            if (livyRes.outcome !== 'killed' && livyRes.outcome !== 'spared') return;

            store.game.flags.ch5LivyFreed = true;
            // Upgrade Livy to AWAKENED STARLIGHT LIVY (+28 ATK!)
            const livyFriend = (store.game.partyFriends || []).find((f) => f.id === 'ff_livy');
            if (livyFriend) {
              livyFriend.atk = 28;
              livyFriend.moveName = 'Awakened Starlight Twin-Slash';
              livyFriend.color = '#ffcf56';
            }
            store.game.player.hp = store.game.player.maxHp;
            audio.playSaveChime();
            world.triggerFlash('#ffcf56', 0.45);
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('✨ LIVY FREED & AWAKENED! (+28 ATK STARLIGHT TWIN-BLADES!)');

            await dialogue.say([
              {
                speaker: 'LIVY (AWAKENED)',
                portrait: 'livy',
                mood: 'shocked',
                voice: 'rowan',
                text: '*gasp*... Marlowe!! Rowan!! Big Ribba!! Oh god, I’m so sorry—he took over my whole body...!',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: 'Relax, kid—I literally can’t die unless someone hits me in the head, remember? Now look at your blades—they’re glowing pure {gold}STARLIGHT{/}!',
              },
              {
                speaker: 'LIVY (AWAKENED)',
                portrait: 'livy',
                mood: 'angry',
                voice: 'rowan',
                text: 'CHRONOS!! YOU JUST MADE THE BIGGEST MISTAKE OF YOUR CENTURY!! EVERYBODY—FINISH THIS CLOCK-FACED BASTARD!!',
              },
            ]);
          }

          // STEP 2: CHAPTER V FINAL BOSS — LORD CHRONOS!
          const res = await startBattle('lord_chronos');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.ch5ChronosDefeated = true;
            store.game.flags.chapter5Complete = true;
            store.unlockChapter(6);
            audio.playSaveChime();
            world.triggerShake(18, 0.7);
            world.triggerFlash('#ffcf56', 0.55);
            world.autoSave(false);
            store.addJournal('CHAPTER V COMPLETE: Freed & awakened Livy (+28 ATK) and shattered Lord Chronos atop the Clocktower—cracking open THE SHATTERED HEAVENS (Chapter VI)!');

            await dialogue.say([
              {
                speaker: 'LORD CHRONOS (SHATTERED)',
                portrait: 'lord_chronos',
                mood: 'shocked',
                voice: 'sovereign',
                text: '...Impossible... you broke the Great Clock... LOOK UP AT THE SKY!! THE HEAVENS ARE TEARING OPEN—AND {red}THE ECLIPSE GOD{/} IS AWAKE!!',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'shocked',
                voice: 'marlowe',
                text: 'WAIT A SECOND... LOOK AT THAT GOLDEN LIGHT POURING OUT OF HEAVEN!! ROWAN—STEP INTO THE NORTHERN RIFT FOR {gold}CHAPTER VI{/}!!',
              },
            ]);

            if (endChapter) {
              endChapter({
                chapter: 5,
                title: 'END OF CHAPTER V — THE CLOCK SHATTERS',
                body: 'You broke Lord Chronos’s mind-control over Livy, awakened her Starlight Twin-Blades, and shattered the Great Clock—tearing open the path to Chapter VI: THE SHATTERED HEAVENS!',
              });
            }
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 380, h: 120 },
      { x: 540, y: 0, w: 380, h: 120 },
      { x: 0, y: 0, w: 120, h: 700 },
      { x: 800, y: 0, w: 120, h: 700 },
      { x: 0, y: 640, w: 365, h: 60 },
      { x: 555, y: 640, w: 365, h: 60 },
    ],
    portals: [
      { x: 370, y: 640, w: 180, h: 52, toRoom: 'ch5_eclipse_city', toX: 1000, toY: 280, color: '#ff2ebd', label: '▼ ECLIPSE CITY' },
      {
        x: 385,
        y: 35,
        w: 150,
        h: 65,
        toRoom: 'ch6_shattered_heavens',
        toX: 1050,
        toY: 1385,
        color: '#ffcf56',
        label: '▲ ENTER CHAPTER VI: SHATTERED HEAVENS',
        condition: (st) => Boolean(st.game.flags.ch5ChronosDefeated),
      },
    ],
  },
};
