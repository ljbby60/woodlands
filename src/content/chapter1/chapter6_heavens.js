// ============================================================================
// WOODLANDS — CHAPTER VI: THE SHATTERED HEAVENS & THE ECLIPSE GOD-THRONE!
//   • GRAND FINALE OF WOODLANDS!
//   • Your fallen Chapter IV companion (Pip OR Grumblegut) descends from Heaven
//     as a glowing ANGELIC SPIRIT WARRIOR (+30 ATK) and rejoins your crew!
//   • Zone 17: The Shattered Heavens (2100x1580 Cosmic Floating Sky Archipelago!)
//   • 3 Explorable Pre-Finale Islands & Side Missions (Don't go straight to boss!):
//       1. Island of the First Lantern (Unseal Marlowe's Almighty Sunfire + Sunbreaker God-Blade +38 ATK!)
//       2. The Reunion Overlook (Final Golden Campfire with EVERY ally + 2x Golden Angel Feathers!)
//       3. The Sun-Forge Armory (Optional Eclipse Seraph Boss + Aegis of the Dawn +18 Max HP, +12 DEF!)
//   • Zone 18: The Eclipse God-Throne — Final Battle vs THE ECLIPSE GOD ->
//     TRUE ENDING SUNRISE CINEMATIC!
// ============================================================================

import { audio } from '../../engine/audio.js?v=20270101v15';
import { modals } from '../../engine/ui_modals.js';

export function ensureAngelicAllyJoined(store) {
  if (store.hasFriend('ff_angel_ally')) return;
  const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'pip';
  store.game.flags.ch6AngelRejoined = true;
  store.addFriend(
    fallen === 'troll'
      ? {
          id: 'ff_angel_ally',
          name: 'Angel Grumblegut',
          sprite: 'angel_troll',
          portrait: 'angel_troll',
          voice: 'troll',
          atk: 30,
          moveName: 'Heavenly Titan Hammer',
          color: '#fff4b5',
        }
      : {
          id: 'ff_angel_ally',
          name: 'Angel Pip',
          sprite: 'angel_pip',
          portrait: 'angel_pip',
          voice: 'firefly',
          atk: 30,
          moveName: 'Seraphim Starlight Nova',
          color: '#fff4b5',
        }
  );
}

export const CHAPTER6_ROOMS = {
  // ==========================================================================
  // ZONE 17: THE SHATTERED HEAVENS (FLOATING COSMIC SKY ARCHIPELAGO HUB!)
  // ==========================================================================
  ch6_shattered_heavens: {
    id: 'ch6_shattered_heavens',
    name: 'CH VI — THE SHATTERED HEAVENS',
    width: 2100,
    height: 1580,
    floorStyle: 'shattered_heavens',
    musicMood: 'title',
    ambientTint: { r: 46, g: 22, b: 64 },
    sporePalette: ['#fff4b5', '#ffcf56', '#ff2ebd', '#2cf4ff'],
    paths: [
      // Central Starlight Sanctuary Island
      { x: 840, y: 650, w: 420, h: 300, r: 40, color: 'rgba(38, 22, 62, 0.96)', edgeColor: '#ffcf56', glowColor: '#ffcf56' },
      // South Arrival Starlight Bridge
      { x: 960, y: 920, w: 180, h: 580, r: 22, color: 'rgba(44, 24, 72, 0.95)', edgeColor: '#ffcf56', glowColor: '#ffcf56' },
      // North Ascent Bridge -> Eclipse God-Throne!
      { x: 960, y: 120, w: 180, h: 560, r: 22, color: 'rgba(54, 18, 56, 0.95)', edgeColor: '#ff2442', glowColor: '#ff2442' },
      // West Starlight Bridge -> Island of the First Lantern (Marlowe's Origin!)
      { x: 110, y: 735, w: 760, h: 130, r: 20, color: 'rgba(36, 26, 68, 0.95)', edgeColor: '#2cf4ff', glowColor: '#2cf4ff' },
      // East Starlight Bridge -> Sun-Forge Armory (Optional Eclipse Seraph Boss!)
      { x: 1230, y: 735, w: 760, h: 130, r: 20, color: 'rgba(56, 24, 46, 0.95)', edgeColor: '#ffcf56', glowColor: '#ffcf56' },
      // South-East Reunion Overlook Island Bridge
      { x: 1120, y: 1130, w: 580, h: 120, r: 20, color: 'rgba(46, 28, 66, 0.95)', edgeColor: '#63e6a8', glowColor: '#63e6a8' },
    ],
    ruinCircles: [
      { x: 1050, y: 800, rx: 165, ry: 105, color: 'rgba(255, 244, 181, 0.9)' },
    ],
    props: [
      { kind: 'royal_pillar', x: 905, y: 695 },
      { kind: 'royal_pillar', x: 1195, y: 695 },
      { kind: 'royal_pillar', x: 905, y: 905 },
      { kind: 'royal_pillar', x: 1195, y: 905 },
      { kind: 'celestial_campfire', x: 1050, y: 765 },
    ],
    saveLanterns: [
      {
        x: 1050,
        y: 865,
        isSave: true,
        prompt: 'HEAVEN’S THRESHOLD SAVE LANTERN',
        flavor: 'Explore the 3 Starlight Islands (West: First Lantern · East: Sun-Forge · SE: Campfire Reunion) before ascending north to the Eclipse God-Throne! {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'ch6_angel_welcomer',
        sprite: 'angel_pip',
        x: 1050,
        y: 1245,
        prompt: 'REUNITE WITH YOUR ANGELIC FRIEND!',
        condition: (st) => !st.game.flags.ch6AngelRejoined,
        onInteract: async ({ store, dialogue, world }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          const portrait = store.game.flags.ch4FallenAlly === 'troll' ? 'angel_troll' : 'angel_pip';
          const voice = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'firefly';
          await dialogue.say([
            {
              speaker: `ANGEL ${fallen.toUpperCase()}`,
              portrait,
              mood: 'neutral',
              voice,
              text: `Hey, Rowan... Marlowe... Livy... WHOA, and who’s the giant awesome bullfrog?! Heaven cracked wide open when you broke Chronos’s clock, so they gave me a one-day angel pass to fight beside you one last time!!`,
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'shocked',
              voice: 'marlowe',
              text: `...Damn it, I swore I wasn’t gonna cry. Welcome back to the squad, {gold}${fallen}{/}!!`,
            },
          ]);
          ensureAngelicAllyJoined(store);
          audio.playSaveChime();
          world.triggerFlash('#fff4b5', 0.5);
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast(`👼 ANGEL ${fallen.toUpperCase()} REJOINED YOUR SQUAD! (+30 ATK!)`);
          store.addJournal(`CHAPTER VI MIRACLE: Angel ${fallen} descended from Heaven with golden wings and rejoined our squad (+30 ATK) for the Grand Finale!`);
        },
      },
      {
        id: 'ch6_guide_envoy',
        sprite: 'frog_guard',
        x: 920,
        y: 800,
        prompt: 'TALK TO SIR RIBBINGTON (ROYAL ESCORT)',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR RIBBINGTON (ASTRAL VANGUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'King Ribbert IV sent us up the Starlight Rift to cheer you on, ribbit!! Don’t rush straight north to {red}The Eclipse God{/} yet—explore all 3 floating islands first:',
            },
            {
              speaker: 'SIR RIBBINGTON (ASTRAL VANGUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: '◀ {cyan}WEST{/}: Island of the First Lantern (unseal Marlowe’s Sunfire & forge the {gold}+38 ATK Sunbreaker Blade{/})! ▶ {gold}EAST{/}: Sun-Forge Armory (challenge the Eclipse Seraph for {cyan}+18 Max HP & +12 DEF{/})! ↘ {magenta}SOUTH-EAST{/}: Final Campfire Reunion!',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 960, h: 110 },
      { x: 1140, y: 0, w: 960, h: 110 },
      { x: 0, y: 1500, w: 960, h: 80 },
      { x: 1140, y: 1500, w: 960, h: 80 },
      { x: 0, y: 0, w: 95, h: 730 },
      { x: 0, y: 870, w: 95, h: 710 },
      { x: 2005, y: 0, w: 95, h: 730 },
      { x: 2005, y: 870, w: 95, h: 710 },
    ],
    portals: [
      { x: 965, y: 1475, w: 170, h: 55, toRoom: 'ch5_clocktower_summit', toX: 460, toY: 135, color: '#ff2ebd', label: '▼ CLOCKTOWER SUMMIT (CH V)' },
      { x: 105, y: 740, w: 60, h: 120, toRoom: 'ch6_first_lantern_shrine', toX: 835, toY: 350, color: '#2cf4ff', label: '◀ ISLAND OF THE FIRST LANTERN' },
      { x: 1935, y: 740, w: 60, h: 120, toRoom: 'ch6_sun_forge', toX: 145, toY: 350, color: '#ffcf56', label: '▶ SUN-FORGE ARMORY (OPTIONAL BOSS)' },
      { x: 1625, y: 1135, w: 65, h: 110, toRoom: 'ch6_reunion_sanctuary', toX: 150, toY: 350, color: '#63e6a8', label: '▶ FINAL CAMPFIRE REUNION' },
      {
        x: 965,
        y: 125,
        w: 170,
        h: 62,
        toRoom: 'ch6_eclipse_throne',
        toX: 460,
        toY: 615,
        color: '#ff2442',
        label: '▲ THE ECLIPSE GOD-THRONE (FINAL BOSS)',
      },
    ],
  },

  // ==========================================================================
  // CH VI ISLAND 1: ISLAND OF THE FIRST LANTERN (UNSEAL MARLOWE + SUNBREAKER BLADE!)
  // ==========================================================================
  ch6_first_lantern_shrine: {
    id: 'ch6_first_lantern_shrine',
    name: 'CH VI — ISLAND OF THE FIRST LANTERN',
    width: 960,
    height: 660,
    floorStyle: 'shattered_heavens',
    musicMood: 'glade',
    ambientTint: { r: 22, g: 38, b: 64 },
    sporePalette: ['#fff4b5', '#2cf4ff', '#ffcf56'],
    paths: [
      { x: 120, y: 150, w: 760, h: 380, r: 34, color: 'rgba(26, 28, 62, 0.96)', edgeColor: '#2cf4ff', glowColor: '#2cf4ff' },
    ],
    ruinCircles: [
      { x: 420, y: 340, rx: 140, ry: 90, color: 'rgba(255, 224, 120, 0.92)' },
    ],
    props: [
      { kind: 'archway', x: 420, y: 275 },
      { kind: 'royal_pillar', x: 230, y: 260 },
      { kind: 'royal_pillar', x: 610, y: 260 },
    ],
    interactables: [
      {
        x: 420,
        y: 340,
        prompt: 'COMMUNE WITH THE FIRST SUN (UNSEAL MARLOWE + SUNBREAKER BLADE!)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch6MarloweUnsealed) {
            store.game.player.hp = store.game.player.maxHp;
            audio.playHeal();
            world.updateHUD();
            await dialogue.say([
              {
                speaker: 'VOICE OF THE FIRST SUN',
                mood: 'neutral',
                voice: 'narrator',
                text: 'The Sunbreaker God-Blade burns bright in Rowan’s hand, and Marlowe’s Sunfire is fully unsealed! Go shatter the Eclipse God! {gold}(HP restored.){/}',
              },
            ]);
            return;
          }
          await dialogue.say([
            {
              speaker: 'VOICE OF THE FIRST SUN',
              mood: 'neutral',
              voice: 'narrator',
              text: 'Welcome back, {gold}Marlowe{/}—my faithful Lantern-Bearer. A hundred years ago, when the Eclipse God swallowed the Sun, I placed the last spark of daylight inside YOUR brass lantern so you could guide one brave soul to the summit.',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'shocked',
              voice: 'marlowe',
              text: '...Wait—so THAT’S why I couldn’t die... and why I found Rowan face-down in the Pitch-Black Thicket in Chapter I?! Every single step—Firefly City, Livy, Grumblegut, Pip, the Frog Kingdom, Big Ribba—led right here!!',
            },
            {
              speaker: 'VOICE OF THE FIRST SUN',
              mood: 'neutral',
              voice: 'narrator',
              text: 'Receive my final gift: {gold}MARLOWE’S ALMIGHTY SUNFIRE UNSEALED{/}, and for Rowan—the legendary {cyan}SUNBREAKER GOD-BLADE (+38 ATK){/}!!',
            },
          ]);
          store.game.flags.ch6MarloweUnsealed = true;
          store.game.player.weapon = 'Sunbreaker God-Blade';
          store.game.player.atk += 38;
          store.game.player.maxHp += 12;
          store.game.player.hp = store.game.player.maxHp;
          audio.playSaveChime();
          audio.playHeal();
          world.triggerFlash('#fff4b5', 0.55);
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('☀️ SUNBREAKER GOD-BLADE (+38 ATK) & MARLOWE UNSEALED!');
          store.addJournal('CH VI ISLAND 1 COMPLETE: Unsealed Marlowe’s First Lantern Sunfire and claimed the Sunbreaker God-Blade (+38 ATK, +12 Max HP)!');
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 960, h: 150 }, { x: 0, y: 530, w: 960, h: 130 },
      { x: 0, y: 0, w: 120, h: 660 }, { x: 880, y: 0, w: 80, h: 285 }, { x: 880, y: 415, w: 80, h: 245 },
    ],
    portals: [
      { x: 880, y: 290, w: 62, h: 120, toRoom: 'ch6_shattered_heavens', toX: 210, toY: 800, color: '#ffcf56', label: '▶ SHATTERED HEAVENS' },
    ],
  },

  // ==========================================================================
  // CH VI ISLAND 2: THE REUNION OVERLOOK (FINAL GOLDEN CAMPFIRE WITH ALL FRIENDS!)
  // ==========================================================================
  ch6_reunion_sanctuary: {
    id: 'ch6_reunion_sanctuary',
    name: 'CH VI — FINAL CAMPFIRE REUNION',
    width: 960,
    height: 660,
    hideFollowers: true,
    floorStyle: 'shattered_heavens',
    musicMood: 'title',
    ambientTint: { r: 44, g: 28, b: 42 },
    sporePalette: ['#ffcf56', '#fff4b5', '#63e6a8'],
    paths: [
      { x: 100, y: 150, w: 760, h: 380, r: 36, color: 'rgba(36, 22, 54, 0.96)', edgeColor: '#63e6a8', glowColor: '#63e6a8' },
    ],
    props: [
      { kind: 'celestial_campfire', x: 500, y: 350 },
    ],
    npcs: [
      {
        id: 'ch6_camp_angel',
        sprite: 'angel_pip',
        getSprite: (st) => (st.game.flags.ch4FallenAlly === 'troll' ? 'angel_troll' : 'angel_pip'),
        x: 500,
        y: 265,
        prompt: 'TALK TO YOUR ANGELIC FRIEND (FINAL GIFT!)',
        onInteract: async ({ store, dialogue, world }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          const portrait = store.game.flags.ch4FallenAlly === 'troll' ? 'angel_troll' : 'angel_pip';
          const voice = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'firefly';
          ensureAngelicAllyJoined(store);
          if (!store.game.flags.ch6ReunionVisited) {
            store.game.flags.ch6ReunionVisited = true;
            store.addItem('angels_feather', 2);
            store.game.player.hp = store.game.player.maxHp;
            audio.playSaveChime();
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('🪶 RECEIVED 2x GOLDEN ANGEL FEATHERS (+150 HP EACH!)');
          }
          await dialogue.say([
            {
              speaker: `ANGEL ${fallen.toUpperCase()}`,
              portrait,
              mood: 'neutral',
              voice,
              text: `Sitting around one last campfire with everybody before we beat the Eclipse God... honestly, I wouldn’t trade this crew for anything in Heaven or Earth. Keep these {gold}2 Golden Angel Feathers (+150 HP){/} safe, Rowan!`,
            },
          ]);
        },
      },
      {
        id: 'ch6_camp_ribba',
        sprite: 'big_ribba',
        x: 375,
        y: 355,
        prompt: 'TALK TO BIG RIBBA BY THE FIRE',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'BIG RIBBA',
              portrait: 'big_ribba',
              mood: 'smirk',
              voice: 'troll',
              text: 'Man, two chapters ago I was shaking down frogs on the highway with Slick Toady. Now I’m about to body-slam a literal Sun-Eating God with an angel and a bridge troll. Best career change of my life, little boss!',
            },
          ]);
        },
      },
      {
        id: 'ch6_camp_livy',
        sprite: 'livy',
        x: 625,
        y: 355,
        prompt: 'TALK TO AWAKENED LIVY',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'LIVY (AWAKENED)',
              portrait: 'livy',
              mood: 'neutral',
              voice: 'rowan',
              text: 'Thank you for not giving up on me atop the Clocktower, Rowan. When we walk into that Eclipse God-Throne... I’ve got your flank all the way to sunrise.',
            },
          ]);
        },
      },
      {
        id: 'ch6_camp_haze',
        sprite: 'simmils_dealer',
        x: 695,
        y: 255,
        prompt: 'TALK TO HAZE (WAIT—HOW IS HE IN HEAVEN?!)',
        onInteract: async ({ store, dialogue, world }) => {
          store.addItem('simmils', 1);
          audio.playHeal();
          world.updateHUD();
          await dialogue.say([
            {
              speaker: 'HAZE (COSMIC SIMMILS DEALER)',
              portrait: 'simmils_dealer',
              mood: 'neutral',
              voice: 'vex',
              text: 'Yo!! Don’t ask how I climbed up to the Shattered Heavens, bro—I followed the glowing trees and here I am! Take a free cosmic {cyan}Bag of Simmils (+36 HP){/} before you fight God—it’s legal up here too, man!!',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 960, h: 150 }, { x: 0, y: 530, w: 960, h: 130 },
      { x: 860, y: 0, w: 100, h: 660 }, { x: 0, y: 0, w: 100, h: 285 }, { x: 0, y: 415, w: 100, h: 245 },
    ],
    portals: [
      { x: 85, y: 290, w: 62, h: 120, toRoom: 'ch6_shattered_heavens', toX: 1560, toY: 1190, color: '#63e6a8', label: '◀ SHATTERED HEAVENS' },
    ],
  },

  // ==========================================================================
  // CH VI ISLAND 3: THE SUN-FORGE ARMORY (OPTIONAL ECLIPSE SERAPH BOSS!)
  // ==========================================================================
  ch6_sun_forge: {
    id: 'ch6_sun_forge',
    name: 'CH VI — THE SUN-FORGE ARMORY',
    width: 960,
    height: 660,
    floorStyle: 'shattered_heavens',
    musicMood: 'shrine',
    ambientTint: { r: 52, g: 24, b: 22 },
    sporePalette: ['#ffcf56', '#ff2442', '#fff4b5'],
    paths: [
      { x: 100, y: 150, w: 760, h: 380, r: 34, color: 'rgba(42, 18, 34, 0.96)', edgeColor: '#ffcf56', glowColor: '#ffcf56' },
    ],
    props: [
      { kind: 'sun_anvil', x: 540, y: 310 },
      { kind: 'royal_pillar', x: 350, y: 240 },
      { kind: 'royal_pillar', x: 730, y: 240 },
    ],
    npcs: [
      {
        id: 'ch6_boss_seraph',
        sprite: 'eclipse_seraph',
        x: 540,
        y: 365,
        prompt: 'CHALLENGE THE ECLIPSE SERAPH (OPTIONAL BOSS — AEGIS OF DAWN!)',
        condition: (st) => !st.game.flags.ch6SeraphDefeated,
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const pick = await dialogue.say([
            {
              speaker: 'THE ECLIPSE SERAPH',
              portrait: 'eclipse_seraph',
              mood: 'neutral',
              voice: 'sovereign',
              text: 'MORTAL CHAMPIONS! Before you face the Eclipse God, do you dare challenge my Six Wings to earn the legendary {gold}AEGIS OF THE DAWN (+18 MAX HP & +12 DEF){/}?',
              choices: [
                { label: '⚔ ACCEPT OPTIONAL SERAPH TRIAL!', value: 'fight' },
                { label: 'Not yet', value: 'leave' },
              ],
            },
          ]);
          if (pick !== 'fight') return;
          const res = await startBattle('eclipse_seraph');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.ch6SeraphDefeated = true;
            store.game.player.armor = 'Aegis of the Dawn';
            store.game.player.maxHp += 18;
            store.game.player.hp = store.game.player.maxHp;
            store.game.player.def += 12;
            audio.playSaveChime();
            world.triggerFlash('#ffcf56', 0.5);
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('🛡 AEGIS OF THE DAWN CLAIMED! (+18 MAX HP, +12 DEF!)');
            await dialogue.say([
              {
                speaker: 'THE ECLIPSE SERAPH',
                portrait: 'eclipse_seraph',
                mood: 'neutral',
                voice: 'sovereign',
                text: 'MAGNIFICENT!! You are truly worthy! Wear the {gold}Aegis of the Dawn (+18 MAX HP, +12 DEF){/} and bring sunrise back to the Woodlands!!',
              },
            ]);
            store.addJournal('OPTIONAL CH VI BOSS CLEARED: Bested The Eclipse Seraph and claimed the Aegis of the Dawn (+18 Max HP, +12 DEF)!');
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 960, h: 150 }, { x: 0, y: 530, w: 960, h: 130 },
      { x: 860, y: 0, w: 100, h: 660 }, { x: 0, y: 0, w: 100, h: 285 }, { x: 0, y: 415, w: 100, h: 245 },
    ],
    portals: [
      { x: 85, y: 290, w: 62, h: 120, toRoom: 'ch6_shattered_heavens', toX: 1890, toY: 800, color: '#ffcf56', label: '◀ SHATTERED HEAVENS' },
    ],
  },

  // ==========================================================================
  // ZONE 18: THE ECLIPSE GOD-THRONE (GRAND FINALE FINAL BOSS OF WOODLANDS!)
  // ==========================================================================
  ch6_eclipse_throne: {
    id: 'ch6_eclipse_throne',
    name: 'CH VI — THE ECLIPSE GOD-THRONE',
    width: 920,
    height: 720,
    floorStyle: 'shattered_heavens',
    musicMood: 'shrine',
    ambientTint: { r: 58, g: 10, b: 28 },
    sporePalette: ['#ff2442', '#ffcf56', '#fff4b5'],
    paths: [
      { x: 350, y: 120, w: 220, h: 550, r: 28, color: 'rgba(34, 10, 32, 0.97)', edgeColor: '#ff2442', glowColor: '#ff2442' },
      { x: 200, y: 110, w: 520, h: 270, r: 42, color: 'rgba(42, 12, 36, 0.97)', edgeColor: '#ffcf56', glowColor: '#ffcf56' },
    ],
    ruinCircles: [
      { x: 460, y: 245, rx: 180, ry: 115, color: 'rgba(255, 36, 66, 0.9)' },
    ],
    props: [
      { kind: 'royal_pillar', x: 240, y: 220 },
      { kind: 'royal_pillar', x: 680, y: 220 },
      { kind: 'royal_pillar', x: 240, y: 360 },
      { kind: 'royal_pillar', x: 680, y: 360 },
    ],
    saveLanterns: [
      {
        x: 315,
        y: 555,
        isSave: true,
        prompt: 'FINAL SAVE LANTERN (BEFORE THE ECLIPSE GOD)',
        flavor: 'Your entire squad stands united at the edge of the sky. This is the final battle of WOODLANDS! {gold}(HP fully restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'ch6_boss_eclipse_god',
        sprite: 'eclipse_god',
        x: 460,
        y: 245,
        prompt: 'FACE THE ECLIPSE GOD (GRAND FINALE FINAL BOSS!)',
        condition: (st) => !st.game.flags.ch6EclipseGodDefeated,
        onInteract: async ({ store, dialogue, world, startBattle, playCinematic, endChapter }) => {
          ensureAngelicAllyJoined(store);
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          const angelPortrait = store.game.flags.ch4FallenAlly === 'troll' ? 'angel_troll' : 'angel_pip';
          const angelVoice = store.game.flags.ch4FallenAlly === 'troll' ? 'troll' : 'firefly';

          await dialogue.say([
            {
              speaker: 'THE ECLIPSE GOD',
              portrait: 'eclipse_god',
              mood: 'angry',
              voice: 'sovereign',
              text: 'AT LAST... THE LITTLE LANTERN-BEARER AND HIS BAND OF MISFITS CLIMB TO MY THRONE. I SWALLOWED YOUR SUN A CENTURY AGO—AND I SHALL SWALLOW YOUR SOULS NOW!!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: 'Not today, you giant cosmic parasite! The First Sun is wide awake—and you’re giving our sky BACK!!',
            },
            {
              speaker: 'BIG RIBBA',
              portrait: 'big_ribba',
              mood: 'smirk',
              voice: 'troll',
              text: 'Never body-slammed a literal God before! Crossin’ that right off the bucket list!!',
            },
            {
              speaker: `ANGEL ${fallen.toUpperCase()}`,
              portrait: angelPortrait,
              mood: 'neutral',
              voice: angelVoice,
              text: 'Rowan! Livy! Marlowe! Big Ribba! Everybody together—FOR THE WOODLANDS!!',
            },
          ]);

          const res = await startBattle('eclipse_god');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.ch6EclipseGodDefeated = true;
            store.game.flags.chapter6Complete = true;
            audio.playSaveChime();
            world.triggerFlash('#fff8d4', 0.8);
            world.autoSave(false);
            store.addJournal('GRAND FINALE COMPLETE: Defeated THE ECLIPSE GOD with the full reunited crew and restored the Golden Sun to the Woodlands forever!');

            if (playCinematic) {
              await playCinematic('ch6_grand_finale', { skipRestore: true });
            }

            if (endChapter) {
              endChapter({
                chapter: 6,
                title: 'WOODLANDS — THE END',
                body: `With the Sun restored across every kingdom, your friends moved on to peaceful lives in sunlit Firefly City—while the world built you the greatest God-Castle ever seen. "I can get used to this."`,
              });
            }
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 115 },
      { x: 0, y: 0, w: 120, h: 720 },
      { x: 800, y: 0, w: 120, h: 720 },
      { x: 0, y: 655, w: 365, h: 65 },
      { x: 555, y: 655, w: 365, h: 65 },
    ],
    portals: [
      { x: 370, y: 655, w: 180, h: 52, toRoom: 'ch6_shattered_heavens', toX: 1050, toY: 225, color: '#ffcf56', label: '▼ SHATTERED HEAVENS' },
    ],
  },
};
