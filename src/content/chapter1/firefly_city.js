// ============================================================================
// WOODLANDS — CHAPTER II & CHAPTER III: FIREFLY CITY + LIVY'S MANSION
//   • Lush Forest-Green Woodland Background (NOT black!)
//   • The Rickety Toll Bridge (Grumblegut the Bridge Troll!)
//   • HUGE Firefly City (2100×1560):
//       - Dedicated Potions, Guns & Swords Shop (Glimmer's!)
//       - Dedicated Motor Car Shop (Buy & Drive fast pixel cars!)
//       - 5 Walkable Old-Timey Houses + Police Precinct
//       - Befriend Citizens (Kirby / Super Mario RPG Squad Allies!)
//       - Shoot & Explode Anybody + Exact Friend Freakout Reactions + Police!
//   • CHAPTER III MANDATORY QUEST — LIVY'S MANSION BEHIND THE TREES:
//       - Recommended by Flick or Granny Wick -> unlocks secret path behind
//         the north-east trees of Firefly City -> Livy's Mansion -> Livy
//         joins your crew permanently!
// ============================================================================

import { audio } from '../../engine/audio.js';
import { shop } from '../../engine/shop.js';
import { modals } from '../../engine/ui_modals.js';

/**
 * Helper for recruiting a Firefly City citizen into Rowan's Kirby/Mario-RPG Squad!
 */
async function recruitFriend({ friend, store, dialogue, world }) {
  if (store.hasFriend(friend.id)) {
    await dialogue.say([{ text: `${friend.name} is already riding in your squad!` }]);
    return;
  }
  const ok = store.addFriend(friend);
  if (!ok) {
    await dialogue.say([
      {
        text: `Your squad is already at maximum size (4 recruited friends + Marlowe)!`,
      },
    ]);
    return;
  }
  audio.playSaveChime();
  world.updateHUD();
  modals.showSaveToast(`★ ${friend.name.toUpperCase()} JOINED YOUR SQUAD!`);
  await dialogue.say([
    {
      speaker: friend.name.toUpperCase(),
      portrait: friend.portrait,
      mood: 'neutral',
      voice: friend.voice || 'firefly',
      text: friend.joinLine || `Hell yeah! Count me in—I’ll follow right behind you and fight alongside you in every battle!`,
    },
    {
      text: `{gold}${friend.name} joined your fighting crew!{/} (They now follow behind you and attack AT THE SAME TIME as you in battles!)`,
    },
  ]);
}

/**
 * Helper for attacking or shooting a Firefly City citizen!
 * If Rowan owns a Gun, shooting them IMMEDIATELY blows their whole body up!
 */
async function handleCitizenViolence({
  mode, // 'shoot' | 'fight'
  npcId,
  displayName,
  sprite,
  enemyKey = 'firefly_citizen',
  goldReward = 24,
  wantedDelta = 1,
  x,
  y,
  roomId,
  store,
  dialogue,
  world,
  startBattle,
}) {
  if (mode === 'shoot') {
    world.explodeTarget({
      npcId,
      name: displayName,
      x,
      y,
      roomId,
      goldDrop: goldReward,
      wantedDelta,
    });
    return;
  }

  world.triggerFlash('#ff2442', 0.28);
  world.triggerShake(7, 0.25);
  audio.playSlashHit(false);

  const res = await startBattle(enemyKey, {
    name: displayName.toUpperCase(),
    sprite,
    goldReward,
  });

  if (res.outcome === 'killed') {
    world.explodeTarget({
      npcId,
      name: displayName,
      x,
      y,
      roomId,
      goldDrop: 0, // Battle already awarded gold
      wantedDelta,
    });
  }
}

export const FIREFLY_ROOMS = {
  // ==========================================================================
  // ZONE 7: THE RICKETY TOLL BRIDGE (Lush Forest-Green Chasm + Bridge Troll!)
  // ==========================================================================
  firefly_bridge: {
    id: 'firefly_bridge',
    name: 'CH II — RICKETY TOLL BRIDGE',
    width: 1120,
    height: 680,
    floorStyle: 'forest_city',
    musicMood: 'glade',
    ambientTint: { r: 24, g: 68, b: 42 },
    sporePalette: ['#ffcf56', '#63e6a8', '#2cf4ff'],
    paths: [
      { x: 30, y: 280, w: 1060, h: 120, r: 28, color: 'rgba(46, 42, 46, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.35)' },
    ],
    rivers: [
      {
        x: 440,
        y: 0,
        w: 230,
        h: 680,
        bridge: { x: 425, y: 286, w: 260, h: 108 },
      },
    ],
    bloodTrails: [
      { x: 405, y: 315, rx: 14, ry: 6, rot: 0.2, bright: true },
    ],
    trees: [
      { x: 130, y: 150, scale: 1.2 },
      { x: 310, y: 140, scale: 1.15, rimColor: 'rgba(99, 230, 168, 0.4)' },
      { x: 810, y: 145, scale: 1.2, rimColor: 'rgba(255, 207, 86, 0.45)' },
      { x: 980, y: 165, scale: 1.25 },
      { x: 140, y: 560, scale: 1.2 },
      { x: 320, y: 580, scale: 1.1 },
      { x: 800, y: 575, scale: 1.15 },
      { x: 970, y: 550, scale: 1.2 },
    ],
    mushrooms: [
      { x: 250, y: 260, color: '#ffcf56', scale: 1.1 },
      { x: 365, y: 420, color: '#2cf4ff', scale: 1.05 },
      { x: 755, y: 265, color: '#ffcf56', scale: 1.2 },
      { x: 870, y: 430, color: '#ff2ebd', scale: 1.1 },
    ],
    streetLamps: [
      { x: 405, y: 270 },
      { x: 705, y: 270 },
      { x: 940, y: 270 },
    ],
    npcs: [
      {
        id: 'bridge_troll',
        sprite: 'bridge_troll',
        x: 560,
        y: 340,
        prompt: 'TALK TO BRIDGE TROLL',
        condition: (st) => !st.game.flags.bridgeTrollCleared && !st.isNpcKilled('bridge_troll'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const gold = store.game.player.gold || 0;
          const choice = await dialogue.say([
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'angry',
              voice: 'troll',
              text: 'HOOOOLD IT! Nobody crosses MY bridge into {gold}Firefly City{/} without coughing up {gold}15 GOLD{/}!',
              choices: [
                { label: `Pay 15 G Toll (You have ${gold} G)`, value: 'pay' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT GRUMBLEGUT (BLOW UP!)', value: 'shoot' }] : []),
                { label: '⚔ Fight Bridge Troll!', value: 'fight' },
                { label: 'Step Back', value: 'leave' },
              ],
            },
          ]);

          if (choice === 'pay') {
            if ((store.game.player.gold || 0) >= 15) {
              store.addGold(-15);
              store.game.flags.bridgeTrollCleared = true;
              store.game.flags.bridgeTrollOutcome = 'paid';
              audio.playCoin();
              world.updateHUD();
              await dialogue.say([
                {
                  speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
                  portrait: 'bridge_troll',
                  mood: 'neutral',
                  voice: 'troll',
                  text: 'HEH! Real coin! Bridge is yours—and hey, if you ever need heavy muscle in your fighting crew, talk to me again!',
                },
              ]);
            } else {
              const res = await startBattle('bridge_troll');
              if (res.outcome === 'killed' || res.outcome === 'spared') {
                store.game.flags.bridgeTrollCleared = true;
                store.game.flags.bridgeTrollOutcome = res.outcome;
                if (res.outcome === 'killed') store.markNpcKilled('bridge_troll', { roomId: 'firefly_bridge', x: 560, y: 340, name: 'Grumblegut' });
              }
            }
          } else if (choice === 'shoot') {
            world.explodeTarget({ npcId: 'bridge_troll', name: 'Grumblegut', x: 560, y: 340, roomId: 'firefly_bridge', goldDrop: 40, wantedDelta: 1 });
          } else if (choice === 'fight') {
            const res = await startBattle('bridge_troll');
            if (res.outcome === 'killed' || res.outcome === 'spared') {
              store.game.flags.bridgeTrollCleared = true;
              store.game.flags.bridgeTrollOutcome = res.outcome;
              if (res.outcome === 'killed') store.markNpcKilled('bridge_troll', { roomId: 'firefly_bridge', x: 560, y: 340, name: 'Grumblegut' });
            }
          }
        },
      },
      {
        id: 'bridge_troll_aside',
        sprite: 'bridge_troll',
        x: 560,
        y: 266,
        prompt: 'TALK TO GRUMBLEGUT',
        condition: (st) => st.game.flags.bridgeTrollCleared && !st.isNpcKilled('bridge_troll') && !st.hasFriend('bridge_troll'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'neutral',
              voice: 'troll',
              text: 'Bridge is wide open! Wanna recruit a giant club-swinging troll into your squad?',
              choices: [
                { label: '★ BEFRIEND GRUMBLEGUT (ADD TO SQUAD!)', value: 'friend' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT GRUMBLEGUT (BLOW UP!)', value: 'shoot' }] : []),
                { label: 'See ya, Big Guy', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'friend') {
            await recruitFriend({
              friend: {
                id: 'bridge_troll',
                name: 'Grumblegut',
                sprite: 'bridge_troll',
                portrait: 'bridge_troll',
                voice: 'troll',
                atk: 13,
                moveName: 'Timber Club Smash',
                color: '#63e6a8',
                joinLine: 'WOOHOO!! NOBODY MESSES WITH MY NEW CREW! LET’S SMASH SOME FACES TOGETHER!',
              },
              store,
              dialogue,
              world,
            });
          } else if (ch === 'shoot') {
            world.explodeTarget({ npcId: 'bridge_troll', name: 'Grumblegut', x: 560, y: 266, roomId: 'firefly_bridge', goldDrop: 40, wantedDelta: 1 });
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 1120, h: 195 },
      { x: 0, y: 485, w: 1120, h: 195 },
      { x: 440, y: 0, w: 230, h: 286 },
      { x: 440, y: 394, w: 230, h: 290 },
      { x: 530, y: 280, w: 65, h: 120, condition: (st) => !st.game.flags.bridgeTrollCleared },
    ],
    portals: [
      {
        x: 14,
        y: 282,
        w: 58,
        h: 116,
        toRoom: 'hollow_shrine',
        toX: 460,
        toY: 320,
        color: '#9e5bff',
        label: '◀ CH I ARCHWAY',
      },
      {
        x: 1048,
        y: 282,
        w: 58,
        h: 116,
        toRoom: 'firefly_city',
        toX: 165,
        toY: 785,
        color: '#ffcf56',
        label: '▶ FIREFLY CITY',
      },
    ],
  },

  // ==========================================================================
  // ZONE 8: FIREFLY CITY — HUGE FOREST-GREEN OLD-TIMEY METROPOLIS (2100x1560!)
  // ==========================================================================
  firefly_city: {
    id: 'firefly_city',
    name: 'CH II — FIREFLY CITY',
    width: 2100,
    height: 1560,
    isCity: true,
    floorStyle: 'forest_city',
    musicMood: 'firefly',
    ambientTint: { r: 22, g: 72, b: 40 },
    sporePalette: ['#ffcf56', '#fff2a6', '#63e6a8', '#2cf4ff'],
    paths: [
      // Main East-West Cobblestone Boulevard
      { x: 40, y: 710, w: 2020, h: 150, r: 24, color: 'rgba(46, 42, 46, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.35)' },
      // Central North-South Grand Street
      { x: 960, y: 340, w: 180, h: 1080, r: 24, color: 'rgba(46, 42, 46, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.35)' },
      // North Market Row (Potions/Guns/Swords Shop -> Police -> Car Shop -> Clockmaker)
      { x: 260, y: 410, w: 1580, h: 120, r: 24, color: 'rgba(42, 39, 44, 0.9)', edgeColor: 'rgba(44, 244, 255, 0.28)' },
      // South Cottage Lane
      { x: 300, y: 1210, w: 1500, h: 125, r: 24, color: 'rgba(42, 38, 42, 0.9)', edgeColor: 'rgba(255, 160, 70, 0.28)' },
      // West & East Connector Alleys
      { x: 410, y: 420, w: 115, h: 860, r: 20, color: 'rgba(38, 36, 42, 0.88)' },
      { x: 1590, y: 420, w: 115, h: 860, r: 20, color: 'rgba(38, 36, 42, 0.88)' },
    ],
    ruinCircles: [
      { x: 1050, y: 785, rx: 145, ry: 95, color: 'rgba(255, 207, 86, 0.65)' },
    ],
    bloodTrails: [
      { x: 1840, y: 1015, rx: 16, ry: 7, rot: -0.25, bright: true, drops: [[14, -6, 3]] },
    ],
    // 6 OLD-TIMEY BUILDINGS INCLUDING POTIONS/GUNS/SWORDS SHOP & MOTOR CAR SHOP!
    houses: [
      {
        id: 'shop_building',
        x: 455,
        y: 420,
        w: 265,
        h: 158,
        roofColor: '#1f2d45',
        wallColor: '#3d2e24',
        trimColor: '#754e32',
        accentColor: '#2cf4ff',
        sign: '◈ POTIONS, GUNS & SWORDS',
      },
      {
        id: 'precinct_building',
        x: 1050,
        y: 380,
        w: 265,
        h: 168,
        roofColor: '#182442',
        wallColor: '#2d3242',
        trimColor: '#4a5878',
        accentColor: '#3884ff',
        sign: '★ FIREFLY POLICE',
        isPolice: true,
      },
      {
        id: 'car_shop_building',
        x: 1385,
        y: 420,
        w: 225,
        h: 152,
        roofColor: '#4a1b24',
        wallColor: '#3b2c22',
        trimColor: '#704b33',
        accentColor: '#ffcf56',
        sign: '🚗 MOTOR CAR SHOP',
      },
      {
        id: 'clockmaker_building',
        x: 1705,
        y: 420,
        w: 225,
        h: 154,
        roofColor: '#2c1c3b',
        wallColor: '#362a23',
        trimColor: '#66432e',
        accentColor: '#ffcf56',
        sign: 'HOLLIS CLOCKS',
      },
      {
        id: 'granny_building',
        x: 485,
        y: 1215,
        w: 230,
        h: 148,
        roofColor: '#3d1b2c',
        wallColor: '#3c2e26',
        trimColor: '#704b33',
        accentColor: '#ffcf56',
        sign: 'WICK COTTAGE',
      },
      {
        id: 'boarding_building',
        x: 1625,
        y: 1215,
        w: 245,
        h: 155,
        roofColor: '#211c26',
        wallColor: '#332824',
        trimColor: '#5c3e2c',
        accentColor: '#ff7b47',
        sign: 'CROOKED INN',
      },
    ],
    // Parked display pixel cars right outside the Motor Car Shop!
    parkedCars: [
      { x: 1315, y: 455, facing: 'right', car: { id: 'woodland_jalopy', color: '#e63946' } },
      { x: 1455, y: 455, facing: 'left', car: { id: 'firefly_roadster', color: '#ffcf56' } },
    ],
    streetLamps: [
      { x: 280, y: 695 },
      { x: 640, y: 695 },
      { x: 890, y: 695 },
      { x: 1210, y: 695 },
      { x: 1460, y: 695 },
      { x: 1820, y: 695 },
      { x: 890, y: 920 },
      { x: 1210, y: 920 },
      { x: 640, y: 1210 },
      { x: 1420, y: 1210 },
      { x: 750, y: 425 },
      { x: 1235, y: 425 },
    ],
    burnBarrels: [
      { x: 725, y: 1030 },
      { x: 1835, y: 960 },
      { x: 235, y: 1070 },
    ],
    trees: [
      { x: 115, y: 180, scale: 1.35 },
      { x: 245, y: 155, scale: 1.25 },
      { x: 760, y: 145, scale: 1.25, rimColor: 'rgba(99, 230, 168, 0.45)' },
      { x: 1260, y: 145, scale: 1.25, rimColor: 'rgba(99, 230, 168, 0.45)' },
      { x: 1940, y: 170, scale: 1.35, rimColor: 'rgba(255, 46, 189, 0.45)' },
      { x: 110, y: 520, scale: 1.3 },
      { x: 1975, y: 560, scale: 1.3 },
      { x: 115, y: 1040, scale: 1.3 },
      { x: 1975, y: 1080, scale: 1.3 },
      { x: 165, y: 1465, scale: 1.35 },
      { x: 840, y: 1485, scale: 1.25 },
      { x: 1265, y: 1485, scale: 1.25 },
      { x: 1920, y: 1460, scale: 1.35 },
    ],
    mushrooms: [
      { x: 210, y: 650, color: '#ffcf56', scale: 1.2 },
      { x: 840, y: 640, color: '#2cf4ff', scale: 1.1 },
      { x: 1270, y: 640, color: '#ff2ebd', scale: 1.1 },
      { x: 840, y: 940, color: '#ffcf56', scale: 1.15 },
      { x: 1270, y: 940, color: '#2cf4ff', scale: 1.15 },
      { x: 1875, y: 660, color: '#ffcf56', scale: 1.2 },
    ],
    saveLanterns: [
      {
        x: 1050,
        y: 785,
        isSave: true,
        prompt: 'PLAZA SAVE LANTERN',
        flavor: 'Warm emerald breezes drift past Firefly Plaza. {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      // --- LANTERN-GUIDE FLICK (Tour Guide + Chapter 3 LIVY Recommender!) ---
      {
        id: 'ff_flick',
        sprite: 'firefly_folk',
        x: 265,
        y: 785,
        prompt: 'TALK TO FLICK (GUIDE)',
        condition: (st) => !st.isNpcKilled('ff_flick') && !st.hasFriend('ff_flick'),
        onInteract: async ({ store, dialogue, world, runCutscene, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'FLICK (CITY GUIDE)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: store.game.flags.livyRecommended
                ? 'Remember—the hidden gap behind the {magenta}north-east trees{/} leads straight to {gold}LIVY’S MANSION{/}! Go recruit her for Chapter III!'
                : 'Welcome to {gold}Firefly City{/}! Need a tour, a car, a gun, or ready to hear who you {red}MUST{/} recruit for {gold}Chapter III{/}?',
              choices: [
                ...(!store.game.flags.livyRecommended
                  ? [{ label: '★ Ask About Chapter III (Who Should We Find?)', value: 'livy_tip' }]
                  : []),
                { label: '★ BEFRIEND FLICK (ADD TO SQUAD!)', value: 'friend' },
                { label: 'Replay Guided City Tour', value: 'tour' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT FLICK (BLOW UP!)', value: 'shoot' }] : []),
                { label: 'Later, Flick', value: 'ok' },
              ],
            },
          ]);

          if (ch === 'livy_tip') {
            store.game.flags.livyRecommended = true;
            store.game.chapter = 3;
            audio.playSaveChime();
            modals.showSaveToast('★ CHAPTER III QUEST: FIND LIVY BEHIND THE TREES!');
            await dialogue.say([
              {
                speaker: 'FLICK (CITY GUIDE)',
                portrait: 'firefly_folk',
                mood: 'shocked',
                voice: 'firefly',
                text: 'Listen close—before you face whatever’s coming in {gold}CHAPTER III{/}, there’s ONE person you {red}HAVE{/} to find: {magenta}LIVY{/}!',
              },
              {
                speaker: 'FLICK (CITY GUIDE)',
                portrait: 'firefly_folk',
                mood: 'neutral',
                voice: 'firefly',
                text: 'She lives right here in Firefly City, tucked away inside a {gold}secret mansion behind the trees{/} on the {cyan}far NORTH-EAST edge{/} past Hollis’s Clock Parlor! Nobody finds it without a tip—I just cleared the trail behind the trees for you. Go get her!',
              },
            ]);
            store.addJournal('CHAPTER III MANDATORY QUEST: Flick recommended finding LIVY—hidden in a mansion behind the north-east trees of Firefly City!');
          } else if (ch === 'friend') {
            await recruitFriend({
              friend: {
                id: 'ff_flick',
                name: 'Flick',
                sprite: 'firefly_folk',
                portrait: 'firefly_folk',
                voice: 'firefly',
                atk: 9,
                moveName: 'Tour-Bell Flashbang',
                color: '#2cf4ff',
                joinLine: 'AWESOME! Official City Guide joining the crew—let’s kick some ass together!',
              },
              store,
              dialogue,
              world,
            });
          } else if (ch === 'tour') {
            await runCutscene('ch2_guide_welcome');
          } else if (ch === 'shoot') {
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_flick', displayName: 'Flick', sprite: 'firefly_folk', x: 265, y: 785, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- GEARHEAD GUS: DEDICATED MOTOR CAR SHOP DEALER! ---
      {
        id: 'ff_gus_cars',
        sprite: 'firefly_shop',
        x: 1385,
        y: 460,
        prompt: 'CAR SHOP — BUY CARS!',
        condition: (st) => !st.isNpcKilled('ff_gus_cars'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const g = store.game.player.gold || 0;
          const ch = await dialogue.say([
            {
              speaker: 'GEARHEAD GUS (CAR SHOP)',
              portrait: 'firefly_shop',
              mood: 'neutral',
              voice: 'shopkeeper',
              text: `Tired of walking across this huge forest city?! Welcome to {gold}GUS’S MOTOR CAR SHOP{/}! Buy a ride and tap {cyan}[🚗 DRIVE / E]{/} anytime to tear up the streets! (You have {gold}${g} G{/})`,
              choices: [
                { label: '🚗 Buy Old-Timey Jalopy (40 G — 2.15x Speed)', value: 'jalopy' },
                { label: '🏎 Buy Golden Firefly Turbo Coupe (90 G — 2.75x!)', value: 'turbo' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT GUS (BLOW UP!)', value: 'shoot' }] : []),
                { label: 'Just Looking', value: 'ok' },
              ],
            },
          ]);

          if (ch === 'jalopy') {
            if ((store.game.player.gold || 0) >= 40) {
              store.addGold(-40);
              store.game.ownedCar = { id: 'woodland_jalopy', name: 'Old-Timey Woodland Jalopy', speedMult: 2.15, color: '#e63946' };
              store.game.inCar = true;
              audio.playCoin();
              audio.playCarHorn();
              world.updateHUD();
              modals.showSaveToast('🚗 BOUGHT WOODLAND JALOPY! TAP [🚗 DRIVE / E]');
            } else {
              await dialogue.say([{ speaker: 'GEARHEAD GUS', portrait: 'firefly_shop', voice: 'shopkeeper', text: 'Need 40 G for the Jalopy, pal!' }]);
            }
          } else if (ch === 'turbo') {
            if ((store.game.player.gold || 0) >= 90) {
              store.addGold(-90);
              store.game.ownedCar = { id: 'firefly_roadster', name: 'Golden Firefly Turbo Coupe', speedMult: 2.75, color: '#ffcf56' };
              store.game.inCar = true;
              audio.playCoin();
              audio.playCarHorn();
              world.updateHUD();
              modals.showSaveToast('🏎 BOUGHT FIREFLY TURBO COUPE!');
            } else {
              await dialogue.say([{ speaker: 'GEARHEAD GUS', portrait: 'firefly_shop', voice: 'shopkeeper', text: 'Need 90 G for the Turbo Coupe, speedster!' }]);
            }
          } else if (ch === 'shoot') {
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_gus_cars', displayName: 'Gearhead Gus', sprite: 'firefly_shop', goldReward: 45, wantedDelta: 2, x: 1385, y: 460, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- PIP (RECRUITABLE FIREFLY-FOLK!) ---
      {
        id: 'ff_pip',
        sprite: 'firefly_folk',
        x: 920,
        y: 805,
        prompt: 'TALK TO PIP',
        condition: (st) => !st.isNpcKilled('ff_pip') && !st.hasFriend('ff_pip'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'PIP (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Whoa, newcomers! Glimmer’s got {red}Guns{/}, {cyan}Potions & Swords{/} up northwest—and Gus sells fast {gold}Cars{/} by the Police Precinct! Wanna team up?',
              choices: [
                { label: '★ BEFRIEND PIP (ADD TO SQUAD!)', value: 'friend' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT PIP (BLOW UP!)', value: 'shoot' }] : []),
                { label: '⚔ Attack Pip', value: 'fight' },
                { label: 'See ya, Pip', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'friend') {
            await recruitFriend({
              friend: { id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 8, moveName: 'Firefly Spark Burst', color: '#ffcf56', joinLine: 'YAY!! I’m officially in your crew! I’ll zap enemies right beside you!' },
              store, dialogue, world,
            });
          } else if (ch === 'shoot' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_pip', displayName: 'Pip', sprite: 'firefly_folk', goldReward: 24, x: 920, y: 805, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- LUMA (RECRUITABLE FIREFLY-FOLK!) ---
      {
        id: 'ff_luma',
        sprite: 'firefly_folk',
        x: 1185,
        y: 775,
        prompt: 'TALK TO LUMA',
        condition: (st) => !st.isNpcKilled('ff_luma') && !st.hasFriend('ff_luma'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'LUMA (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'I love our green forest city! Have you heard the rumors about {magenta}Livy{/} living in a hidden mansion behind the north-east trees? Ask {cyan}Flick{/} about her!',
              choices: [
                { label: '★ BEFRIEND LUMA (ADD TO SQUAD!)', value: 'friend' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT LUMA (BLOW UP!)', value: 'shoot' }] : []),
                { label: '⚔ Attack Luma', value: 'fight' },
                { label: 'Nice chatting', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'friend') {
            await recruitFriend({
              friend: { id: 'ff_luma', name: 'Luma', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 9, moveName: 'Golden Lantern Beam', color: '#ffcf56', joinLine: 'Ooh, an adventure! Lead the way—I’ve got your back!' },
              store, dialogue, world,
            });
          } else if (ch === 'shoot' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_luma', displayName: 'Luma', sprite: 'firefly_folk', goldReward: 25, x: 1185, y: 775, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- TIN-HAT BARNABY (CRAZY RECRUITABLE LOCAL!) ---
      {
        id: 'ff_barnaby',
        sprite: 'firefly_crazy',
        x: 1475,
        y: 780,
        prompt: 'TALK TO TIN-HAT BARNABY',
        condition: (st) => !st.isNpcKilled('ff_barnaby') && !st.hasFriend('ff_barnaby'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'TIN-HAT BARNABY',
              portrait: 'firefly_crazy',
              mood: 'angry',
              voice: 'crazy',
              text: 'THE STREETLAMPS ARE RECORDING OUR TAX FRAUD!! MY TIN FUNNEL MAKES ME INVINCIBLE!! WANNA START A CULT OR FIGHT ME?!',
              choices: [
                { label: '★ BEFRIEND BARNABY (ADD TO SQUAD!)', value: 'friend' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT BARNABY (BLOW UP!)', value: 'shoot' }] : []),
                { label: '⚔ Attack Barnaby', value: 'fight' },
                { label: 'Sure thing, Barnaby...', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'friend') {
            await recruitFriend({
              friend: { id: 'ff_barnaby', name: 'Barnaby', sprite: 'firefly_crazy', portrait: 'firefly_crazy', voice: 'crazy', atk: 11, moveName: 'Tin-Funnel Tornado', color: '#ff2ebd', joinLine: 'HEHEHE!! FINALLY A SQUAD THAT RESPECTS THE TIN-WAVELENGTH!!' },
              store, dialogue, world,
            });
          } else if (ch === 'shoot' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_barnaby', displayName: 'Tin-Hat Barnaby', sprite: 'firefly_crazy', enemyKey: 'firefly_crazy', goldReward: 30, x: 1475, y: 780, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- OLD CINDER (HOMELESS RECRUITABLE LOCAL!) ---
      {
        id: 'ff_cinder',
        sprite: 'firefly_homeless',
        x: 685,
        y: 1038,
        prompt: 'TALK TO OLD CINDER',
        condition: (st) => !st.isNpcKilled('ff_cinder') && !st.hasFriend('ff_cinder'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'OLD CINDER',
              portrait: 'firefly_homeless',
              mood: 'neutral',
              voice: 'homeless',
              text: store.game.flags.helpedCinder
                ? 'Bless you, kid. Need a gritty old street brawler in your squad?'
                : 'Spare {gold}5 Gold{/} for an old bastard sleeping by a trash barrel?',
              choices: [
                ...(!store.game.flags.helpedCinder ? [{ label: 'Give 5 G to Old Cinder', value: 'give' }] : []),
                { label: '★ BEFRIEND OLD CINDER (ADD TO SQUAD!)', value: 'friend' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT OLD CINDER (BLOW UP!)', value: 'shoot' }] : []),
                { label: 'Leave Him Be', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'give' && (store.game.player.gold || 0) >= 5) {
            store.addGold(-5);
            store.game.flags.helpedCinder = true;
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([{ speaker: 'OLD CINDER', portrait: 'firefly_homeless', voice: 'homeless', text: 'Damn, thanks! Hollis hides {gold}35 G{/} under a loose plank inside his Clock Parlor!' }]);
          } else if (ch === 'friend') {
            await recruitFriend({
              friend: { id: 'ff_cinder', name: 'Old Cinder', sprite: 'firefly_homeless', portrait: 'firefly_homeless', voice: 'homeless', atk: 10, moveName: 'Burning Coal Uppercut', color: '#ff7b47', joinLine: 'Heh... ain’t nobody wanted an old alley rat on their team in years. I’ll fight like hell for ya!' },
              store, dialogue, world,
            });
          } else if (ch === 'shoot') {
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_cinder', displayName: 'Old Cinder', sprite: 'firefly_homeless', goldReward: 15, x: 685, y: 1038, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- PATROLLING FIREFLY CITY POLICE ---
      {
        id: 'ff_cop_west',
        sprite: 'firefly_cop',
        x: 845,
        y: 525,
        prompt: 'TALK TO OFFICER SPARK',
        condition: (st) => !st.isNpcKilled('ff_cop_west'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'OFFICER SPARK (POLICE)',
              portrait: 'firefly_cop',
              mood: 'neutral',
              voice: 'cop',
              text: 'Keep your gun holstered in Firefly City unless you want every constable in town hunting you down.',
              choices: [
                { label: 'Just Passing Through', value: 'ok' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT OFFICER SPARK!', value: 'shoot' }] : []),
                { label: '⚔ Attack Police Officer', value: 'fight' },
              ],
            },
          ]);
          if (ch === 'shoot' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_cop_west', displayName: 'Officer Spark', sprite: 'firefly_cop', enemyKey: 'firefly_cop', goldReward: 42, wantedDelta: 2, x: 845, y: 525, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },
      {
        id: 'ff_cop_east',
        sprite: 'firefly_cop',
        x: 1255,
        y: 1090,
        prompt: 'TALK TO CONSTABLE BOLT',
        condition: (st) => !st.isNpcKilled('ff_cop_east'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'CONSTABLE BOLT (POLICE)',
              portrait: 'firefly_cop',
              mood: 'neutral',
              voice: 'cop',
              text: 'Got a bounty? Pay it at the {cyan}Police Precinct{/}—or test your luck against Chief Brass.',
              choices: [
                { label: 'Understood', value: 'ok' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT CONSTABLE BOLT!', value: 'shoot' }] : []),
                { label: '⚔ Attack Constable', value: 'fight' },
              ],
            },
          ]);
          if (ch === 'shoot' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_cop_east', displayName: 'Constable Bolt', sprite: 'firefly_cop', enemyKey: 'firefly_cop', goldReward: 42, wantedDelta: 2, x: 1255, y: 1090, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 1860, h: 175 },
      // North-east tree wall blocks hidden mansion path UNTIL someone recommends Livy!
      { x: 1860, y: 0, w: 240, h: 175, condition: (st) => !st.game.flags.livyRecommended },
      { x: 0, y: 1410, w: 2100, h: 150 },
      { x: 0, y: 0, w: 85, h: 705 },
      { x: 0, y: 865, w: 85, h: 695 },
      { x: 2010, y: 310, w: 90, h: 1250 },
      { x: 2010, y: 0, w: 90, h: 310, condition: (st) => !st.game.flags.livyRecommended },
      // House footprints with open walkable front doors!
      { x: 325, y: 270, w: 100, h: 148 }, { x: 485, y: 270, w: 100, h: 148 }, { x: 425, y: 270, w: 60, h: 105 },
      { x: 917, y: 220, w: 106, h: 158 }, { x: 1077, y: 220, w: 106, h: 158 }, { x: 1020, y: 220, w: 60, h: 112 },
      { x: 1275, y: 274, w: 220, h: 142 },
      { x: 1592, y: 272, w: 84, h: 146 }, { x: 1734, y: 272, w: 84, h: 146 }, { x: 1676, y: 272, w: 58, h: 104 },
      { x: 370, y: 1072, w: 90, h: 141 }, { x: 510, y: 1072, w: 90, h: 141 }, { x: 455, y: 1072, w: 60, h: 100 },
      { x: 1502, y: 1066, w: 98, h: 147 }, { x: 1650, y: 1066, w: 98, h: 147 }, { x: 1595, y: 1066, w: 60, h: 104 },
    ],
    portals: [
      { x: 16, y: 715, w: 58, h: 145, toRoom: 'firefly_bridge', toX: 985, toY: 340, color: '#2cf4ff', label: '◀ TOLL BRIDGE' },
      { x: 428, y: 382, w: 54, h: 48, toRoom: 'firefly_shop', toX: 380, toY: 465, color: '#2cf4ff', label: '▲ SHOP' },
      { x: 1022, y: 342, w: 56, h: 48, toRoom: 'house_precinct', toX: 410, toY: 468, color: '#3884ff', label: '▲ POLICE' },
      { x: 1678, y: 382, w: 54, h: 48, toRoom: 'house_clockmaker', toX: 380, toY: 455, color: '#ffcf56', label: '▲ ENTER' },
      { x: 458, y: 1178, w: 54, h: 46, toRoom: 'house_granny', toX: 370, toY: 455, color: '#ffcf56', label: '▲ ENTER' },
      { x: 1598, y: 1178, w: 54, h: 46, toRoom: 'house_boarding', toX: 390, toY: 470, color: '#ff7b47', label: '▲ ENTER' },
      // SECRET CHAPTER III TRAIL BEHIND THE TREES -> LIVY'S MANSION (ONLY APPEARS AFTER RECOMMENDATION!)
      {
        x: 1875,
        y: 165,
        w: 120,
        h: 115,
        toRoom: 'livy_mansion_grounds',
        toX: 460,
        toY: 605,
        color: '#ff2ebd',
        label: '★ BEHIND TREES: LIVY’S MANSION',
        condition: (st) => st.game.flags.livyRecommended,
      },
    ],
    onEnter: ({ store, runCutscene }) => {
      if (store.game.chapter < 2) store.game.chapter = 2;
      store.game.flags.visitedFireflyCity = true;
      if (!store.game.flags.ch2GuideIntroSeen) {
        runCutscene('ch2_guide_welcome');
      }
    },
  },

  // ==========================================================================
  // INTERIOR 1: GLIMMER'S POTIONS, GUNS & SWORDS SHOP
  // ==========================================================================
  firefly_shop: {
    id: 'firefly_shop',
    name: 'GLIMMER’S POTIONS, GUNS & SWORDS',
    width: 760,
    height: 560,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 28, g: 22, b: 14 },
    sporePalette: ['#ffcf56', '#2cf4ff'],
    props: [
      { kind: 'shop_counter', x: 380, y: 235 },
      { kind: 'shop_shelf', x: 185, y: 150 },
      { kind: 'shop_shelf', x: 575, y: 150 },
      { kind: 'hearth', x: 130, y: 315 },
    ],
    npcs: [
      {
        id: 'ff_glimmer',
        sprite: 'firefly_shop',
        x: 380,
        y: 205,
        prompt: 'SHOP — GUNS, POTIONS & SWORDS',
        condition: (st) => !st.isNpcKilled('ff_glimmer'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GLIMMER (SHOPKEEPER)',
              portrait: 'firefly_shop',
              mood: 'neutral',
              voice: 'shopkeeper',
              text: 'Welcome to {cyan}Glimmer’s{/}! Got loaded {red}Guns{/} (blows people right up outside!), bubbling {red}Potions{/}, forged {cyan}Swords{/}, and armor!',
              choices: [
                { label: '◈ BUY GUNS, POTIONS & SWORDS', value: 'shop' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT GLIMMER (BLOW UP!)', value: 'shoot' }] : []),
                { label: 'Leave', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'shop') {
            shop.open({ onClose: () => world.updateHUD() });
          } else if (ch === 'shoot') {
            store.game.flags.robbedShop = true;
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_glimmer', displayName: 'Glimmer', sprite: 'firefly_shop', goldReward: 65, wantedDelta: 2, x: 380, y: 205, roomId: 'firefly_shop', store, dialogue, world, startBattle });
          }
        },
      },
    ],
    interactables: [
      {
        x: 380,
        y: 255,
        prompt: 'OPEN SHOP COUNTER',
        condition: (st) => !st.isNpcKilled('ff_glimmer'),
        onInteract: async ({ world }) => {
          shop.open({ onClose: () => world.updateHUD() });
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 }, { x: 0, y: 0, w: 75, h: 560 }, { x: 685, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 325, h: 55 }, { x: 435, y: 505, w: 325, h: 55 }, { x: 265, y: 215, w: 230, h: 36 },
    ],
    portals: [
      { x: 330, y: 502, w: 100, h: 50, toRoom: 'firefly_city', toX: 455, toY: 455, color: '#ffcf56', label: '▼ FIREFLY CITY' },
    ],
  },

  // ==========================================================================
  // INTERIOR 2: GRANNY WICK'S COTTAGE (Also Recommends LIVY for Chapter III!)
  // ==========================================================================
  house_granny: {
    id: 'house_granny',
    name: 'GRANNY WICK’S COTTAGE',
    width: 740,
    height: 540,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 34, g: 22, b: 14 },
    sporePalette: ['#ffcf56', '#ff8c42'],
    props: [
      { kind: 'hearth', x: 370, y: 155 },
      { kind: 'wood_table', x: 540, y: 270 },
      { kind: 'old_bed', x: 170, y: 240 },
    ],
    npcs: [
      {
        id: 'ff_granny',
        sprite: 'firefly_elder',
        x: 385,
        y: 250,
        prompt: 'TALK TO GRANNY WICK',
        condition: (st) => !st.isNpcKilled('ff_granny'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GRANNY WICK',
              portrait: 'firefly_elder',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Come right in, dears! Want hot mushroom stew—or want me to tell you where my granddaughter’s old friend {magenta}LIVY{/} lives behind the trees?',
              choices: [
                { label: 'Eat Hot Stew (Full HP)', value: 'heal' },
                ...(!store.game.flags.livyRecommended ? [{ label: '★ Ask Where Livy Lives (Unlock Ch III!)', value: 'livy_tip' }] : []),
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT GRANNY WICK!', value: 'shoot' }] : []),
                { label: 'Thanks, Granny', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'heal') {
            store.game.player.hp = store.game.player.maxHp;
            audio.playHeal();
            world.updateHUD();
            await dialogue.say([{ text: 'Warm stew fills your belly. {gold}HP fully restored!{/}' }]);
          } else if (ch === 'livy_tip') {
            store.game.flags.livyRecommended = true;
            store.game.chapter = 3;
            audio.playSaveChime();
            modals.showSaveToast('★ SECRET PATH TO LIVY’S MANSION UNLOCKED!');
            await dialogue.say([
              {
                speaker: 'GRANNY WICK',
                portrait: 'firefly_elder',
                voice: 'firefly',
                text: 'You MUST recruit {magenta}LIVY{/} before Chapter III gets ugly! Slip behind the trees in the {cyan}far NORTH-EAST corner{/} of Firefly City—you’ll find her hidden mansion right behind the pines!',
              },
            ]);
          } else if (ch === 'shoot') {
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_granny', displayName: 'Granny Wick', sprite: 'firefly_elder', goldReward: 26, wantedDelta: 2, x: 385, y: 250, roomId: 'house_granny', store, dialogue, world, startBattle });
          }
        },
      },
    ],
    interactables: [
      {
        x: 540,
        y: 275,
        prompt: 'CHECK TABLE DRAWER',
        onInteract: async ({ store, dialogue, world }) => {
          if (!store.game.flags.lootedGranny) {
            store.game.flags.lootedGranny = true;
            store.addGold(12);
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([{ text: 'Found {gold}12 Gold{/} tucked beneath a knitted doily!' }]);
          } else {
            await dialogue.say([{ text: 'Just an empty cookie tin.' }]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 740, h: 135 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 665, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 315, h: 55 }, { x: 425, y: 485, w: 315, h: 55 },
    ],
    portals: [
      { x: 320, y: 485, w: 100, h: 50, toRoom: 'firefly_city', toX: 485, toY: 1252, color: '#ffcf56', label: '▼ FIREFLY CITY' },
    ],
  },

  // ==========================================================================
  // INTERIOR 3: HOLLIS'S CLOCK PARLOR
  // ==========================================================================
  house_clockmaker: {
    id: 'house_clockmaker',
    name: 'HOLLIS’S CLOCK PARLOR',
    width: 760,
    height: 540,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 24, g: 20, b: 36 },
    sporePalette: ['#ffcf56', '#9e5bff'],
    props: [
      { kind: 'grandfather_clock', x: 200, y: 165 },
      { kind: 'grandfather_clock', x: 380, y: 165 },
      { kind: 'grandfather_clock', x: 560, y: 165 },
      { kind: 'wood_table', x: 240, y: 310 },
    ],
    npcs: [
      {
        id: 'ff_hollis',
        sprite: 'firefly_folk',
        x: 390,
        y: 255,
        prompt: 'TALK TO HOLLIS',
        condition: (st) => !st.isNpcKilled('ff_hollis'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'CLOCKMAKER HOLLIS',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Tick... tock... every clock in Firefly City froze at {gold}11:47 PM{/}.',
              choices: [
                { label: 'Spooky...', value: 'ok' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT HOLLIS!', value: 'shoot' }] : []),
              ],
            },
          ]);
          if (ch === 'shoot') {
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_hollis', displayName: 'Clockmaker Hollis', sprite: 'firefly_folk', goldReward: 32, x: 390, y: 255, roomId: 'house_clockmaker', store, dialogue, world, startBattle });
          }
        },
      },
    ],
    interactables: [
      {
        x: 615,
        y: 350,
        prompt: 'LOOSE FLOORBOARD',
        onInteract: async ({ store, dialogue, world }) => {
          if (!store.game.flags.lootedClockStash) {
            store.game.flags.lootedClockStash = true;
            store.addGold(35);
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([{ text: 'You pry up a loose cedar plank and find {gold}35 GOLD{/}!' }]);
          } else {
            await dialogue.say([{ text: 'Just sawdust and old watch gears.' }]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'firefly_city', toX: 1705, toY: 455, color: '#ffcf56', label: '▼ FIREFLY CITY' },
    ],
  },

  // ==========================================================================
  // INTERIOR 4: THE CROOKED BOARDING HOUSE
  // ==========================================================================
  house_boarding: {
    id: 'house_boarding',
    name: 'THE CROOKED BOARDING HOUSE',
    width: 780,
    height: 560,
    floorStyle: 'wood',
    musicMood: 'thicket',
    ambientTint: { r: 22, g: 16, b: 24 },
    sporePalette: ['#ff7b47', '#ff2ebd'],
    bloodTrails: [{ x: 560, y: 210, rx: 18, ry: 7, rot: 0.15, bright: false }],
    props: [
      { kind: 'old_bed', x: 180, y: 225 },
      { kind: 'old_bed', x: 590, y: 315 },
      { kind: 'hearth', x: 390, y: 150 },
    ],
    npcs: [
      {
        id: 'ff_mags',
        sprite: 'firefly_crazy',
        x: 245,
        y: 310,
        prompt: 'TALK TO CACKLING MAGS',
        condition: (st) => !st.isNpcKilled('ff_mags'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'CACKLING MAGS',
              portrait: 'firefly_crazy',
              mood: 'angry',
              voice: 'crazy',
              text: 'HEHEHE!! THE WALLPAPER TOLD ME YOU WERE COMING WITHOUT KNOCKING!!',
              choices: [
                { label: 'Slowly Back Away', value: 'ok' },
                ...(store.game.hasGun ? [{ label: '🔫 SHOOT MAGS!', value: 'shoot' }] : []),
              ],
            },
          ]);
          if (ch === 'shoot') {
            await handleCitizenViolence({ mode: 'shoot', npcId: 'ff_mags', displayName: 'Cackling Mags', sprite: 'firefly_crazy', goldReward: 28, x: 245, y: 310, roomId: 'house_boarding', store, dialogue, world, startBattle });
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 780, h: 135 }, { x: 0, y: 0, w: 75, h: 560 }, { x: 705, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 335, h: 55 }, { x: 445, y: 505, w: 335, h: 55 },
    ],
    portals: [
      { x: 340, y: 502, w: 100, h: 50, toRoom: 'firefly_city', toX: 1625, toY: 1252, color: '#ff7b47', label: '▼ FIREFLY CITY' },
    ],
  },

  // ==========================================================================
  // INTERIOR 5: FIREFLY CITY POLICE PRECINCT
  // ==========================================================================
  house_precinct: {
    id: 'house_precinct',
    name: 'FIREFLY CITY POLICE PRECINCT',
    width: 820,
    height: 560,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 12, g: 20, b: 42 },
    sporePalette: ['#3884ff', '#ff2442', '#ffcf56'],
    props: [
      { kind: 'jail_cell', x: 185, y: 185 },
      { kind: 'jail_cell', x: 635, y: 185 },
      { kind: 'shop_counter', x: 410, y: 255 },
    ],
    npcs: [
      {
        id: 'ff_chief',
        sprite: 'firefly_cop',
        x: 410,
        y: 222,
        prompt: 'TALK TO CHIEF BRASS',
        condition: (st) => !st.isNpcKilled('ff_chief'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const stars = store.game.wantedLevel || 0;
          const fine = stars * 20;
          const ch = await dialogue.say([
            {
              speaker: 'CHIEF CAPTAIN BRASS',
              portrait: 'firefly_cop',
              mood: stars > 0 ? 'angry' : 'neutral',
              voice: 'cop',
              text: stars > 0
                ? `You walked into my Precinct with {red}${stars} WANTED STARS{/}! Pay {gold}${fine} G{/} right now or fight me!`
                : 'Welcome to the Firefly Precinct. Keep your gun holstered and we won’t have a problem.',
              choices: [
                ...(stars > 0 ? [{ label: `Pay ${fine} G Bounty (Clear Police)`, value: 'pay' }] : []),
                { label: '⚔ FIGHT CHIEF CAPTAIN BRASS!', value: 'fight' },
                { label: 'Leave Quietly', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'pay' && (store.game.player.gold || 0) >= fine) {
            store.addGold(-fine);
            store.game.wantedLevel = 0;
            audio.playCoin();
            world.updateHUD();
            modals.showSaveToast('★ ALL CHARGES DROPPED');
          } else if (ch === 'fight') {
            const res = await startBattle('firefly_chief');
            if (res.outcome === 'killed') {
              world.explodeTarget({ npcId: 'ff_chief', name: 'Chief Captain Brass', x: 410, y: 222, roomId: 'house_precinct', goldDrop: 0, wantedDelta: 3 });
            }
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 820, h: 140 }, { x: 0, y: 0, w: 75, h: 560 }, { x: 745, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 355, h: 55 }, { x: 465, y: 505, w: 355, h: 55 }, { x: 295, y: 230, w: 230, h: 36 },
    ],
    portals: [
      { x: 360, y: 502, w: 100, h: 50, toRoom: 'firefly_city', toX: 1050, toY: 420, color: '#3884ff', label: '▼ FIREFLY CITY' },
    ],
  },

  // ==========================================================================
  // CHAPTER III SECRET AREA: BEHIND THE TREES — LIVY'S MANSION GROUNDS!
  // (Only unlocked after getting the recommendation from Flick or Granny Wick!)
  // ==========================================================================
  livy_mansion_grounds: {
    id: 'livy_mansion_grounds',
    name: 'CH III — LIVY’S MANSION (BEHIND TREES)',
    width: 920,
    height: 700,
    floorStyle: 'forest_city',
    musicMood: 'canopy',
    ambientTint: { r: 18, g: 58, b: 36 },
    sporePalette: ['#ff2ebd', '#ffcf56', '#63e6a8'],
    paths: [
      { x: 380, y: 310, w: 160, h: 350, r: 24, color: 'rgba(48, 42, 48, 0.92)', edgeColor: 'rgba(255, 46, 189, 0.35)' },
    ],
    houses: [
      {
        id: 'livy_mansion',
        x: 460,
        y: 355,
        w: 360,
        h: 225,
        roofColor: '#2d1238',
        wallColor: '#36272b',
        trimColor: '#754e32',
        accentColor: '#ff2ebd',
        sign: '★ LIVY’S HIDDEN MANSION',
      },
    ],
    streetLamps: [
      { x: 350, y: 410 },
      { x: 570, y: 410 },
    ],
    trees: [
      { x: 115, y: 180, scale: 1.4 },
      { x: 220, y: 240, scale: 1.3 },
      { x: 700, y: 240, scale: 1.3 },
      { x: 805, y: 180, scale: 1.4 },
      { x: 140, y: 510, scale: 1.35 },
      { x: 780, y: 510, scale: 1.35 },
    ],
    mushrooms: [
      { x: 280, y: 455, color: '#ff2ebd', scale: 1.25 },
      { x: 640, y: 455, color: '#ffcf56', scale: 1.25 },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 145 },
      { x: 0, y: 0, w: 85, h: 700 },
      { x: 835, y: 0, w: 85, h: 700 },
      { x: 0, y: 635, w: 380, h: 65 },
      { x: 540, y: 635, w: 380, h: 65 },
      // Mansion footprint leaving grand front doorway open!
      { x: 280, y: 145, w: 150, h: 205 },
      { x: 490, y: 145, w: 150, h: 205 },
      { x: 430, y: 145, w: 60, h: 155 },
    ],
    portals: [
      {
        x: 432,
        y: 315,
        w: 56,
        h: 50,
        toRoom: 'livy_mansion_interior',
        toX: 420,
        toY: 485,
        color: '#ff2ebd',
        label: '▲ ENTER LIVY’S MANSION',
      },
      {
        x: 385,
        y: 635,
        w: 150,
        h: 55,
        toRoom: 'firefly_city',
        toX: 1840,
        toY: 285,
        color: '#63e6a8',
        label: '▼ FIREFLY CITY',
      },
    ],
  },

  // ==========================================================================
  // CHAPTER III MANDATORY RECRUITMENT: INSIDE LIVY'S MANSION!
  // ==========================================================================
  livy_mansion_interior: {
    id: 'livy_mansion_interior',
    name: 'CH III — LIVY’S MANSION HALL',
    width: 840,
    height: 580,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 34, g: 18, b: 36 },
    sporePalette: ['#ff2ebd', '#ffcf56', '#ff2442'],
    props: [
      { kind: 'hearth', x: 420, y: 150 },
      { kind: 'grandfather_clock', x: 170, y: 170 },
      { kind: 'grandfather_clock', x: 670, y: 170 },
      { kind: 'wood_table', x: 215, y: 315 },
      { kind: 'old_bed', x: 630, y: 290 },
    ],
    npcs: [
      {
        id: 'ff_livy',
        sprite: 'livy',
        x: 420,
        y: 255,
        prompt: 'TALK TO LIVY (CH III)',
        condition: (st) => !st.game.flags.livyJoined && !st.hasFriend('ff_livy'),
        onInteract: async ({ store, dialogue, world }) => {
          store.game.chapter = 3;
          await dialogue.say([
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'neutral',
              voice: 'rowan',
              text: '...Well damn. Somebody actually found my mansion behind the trees. Who sent you—Flick or Granny Wick?',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'They said you’re the baddest fighter in the whole valley and that we’re dead meat in Chapter III without you.',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'neutral',
              voice: 'rowan',
              text: 'Heh. Damn right they did. Pack your potions, load your guns, and clear a spot in your crew—I’m rolling with you guys from here on out!',
            },
          ]);

          store.game.flags.livyJoined = true;
          // Ensure Livy ALWAYS fits in the crew even if 4 friends were already recruited!
          if ((store.game.partyFriends || []).length >= 4 && !store.hasFriend('ff_livy')) {
            store.game.partyFriends.pop();
          }
          await recruitFriend({
            friend: {
              id: 'ff_livy',
              name: 'Livy',
              sprite: 'livy',
              portrait: 'livy',
              voice: 'rowan',
              atk: 14,
              moveName: 'Twin-Blade Crimson Rush',
              color: '#ff2442',
              joinLine: 'Try not to blow up TOO many innocent bystanders without warning me first. Let’s roll!',
            },
            store,
            dialogue,
            world,
          });
          store.addJournal('CHAPTER III: Found Livy in her hidden mansion behind the trees of Firefly City! She permanently joined my crew.');
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 840, h: 135 }, { x: 0, y: 0, w: 75, h: 580 }, { x: 765, y: 0, w: 75, h: 580 },
      { x: 0, y: 520, w: 365, h: 60 }, { x: 475, y: 520, w: 365, h: 60 },
    ],
    portals: [
      {
        x: 370,
        y: 520,
        w: 100,
        h: 50,
        toRoom: 'livy_mansion_grounds',
        toX: 460,
        toY: 390,
        color: '#ff2ebd',
        label: '▼ MANSION GROUNDS',
      },
    ],
  },
};
