// ============================================================================
// WOODLANDS — FIREFLY CITY EXPANSION
//   • The Rickety Toll Bridge (Grumblegut the Bridge Troll!)
//   • HUGE Firefly City (2100×1560 forest metropolis with old-timey houses,
//     glowing Firefly-folk creatures, crazy locals, homeless camps, & Police!)
//   • 5 Fully Enterable Old-Timey Interiors:
//       1. Glimmer's Curios & Blades (Dedicated Shop!)
//       2. Granny Wick's Cottage
//       3. Hollis's Clock Parlor
//       4. The Crooked Boarding House
//       5. Firefly City Police Precinct
// ============================================================================

import { audio } from '../../engine/audio.js';
import { shop } from '../../engine/shop.js';
import { modals } from '../../engine/ui_modals.js';

/**
 * Shared helper for killable Firefly City NPCs:
 * Lets the player talk normally, do special actions (give Gold / shop), OR choose
 * "⚔ ATTACK / KILL" — which starts combat, leaves a permanent bloodstain on kill,
 * raises Wanted Stars, and sends the Firefly City Police after you!
 */
async function handleKillableAttack({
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
  world.triggerFlash('#ff2442', 0.28);
  world.triggerShake(7, 0.25);
  audio.playSlashHit(false);

  const res = await startBattle(enemyKey, {
    name: displayName.toUpperCase(),
    sprite,
    goldReward,
  });

  if (res.outcome === 'killed') {
    store.markNpcKilled(npcId, { roomId, x, y, name: displayName });
    const stars = store.addWanted(wantedDelta);
    world.particles.spawnBloodBurst(x, y, 32, 220, true);
    audio.playPoliceSiren();
    world.triggerPoliceAlert();
    world.updateHUD();
    modals.showSaveToast(`★ WANTED ${'★'.repeat(stars)} — POLICE ALERTED!`);

    await dialogue.say([
      {
        text: `{red}${displayName} collapses in a bright crimson pool.{/} Distant brass whistles echo down the cobblestone streets—{cyan}FIREFLY CITY POLICE{/} are moving in!`,
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'shocked',
        voice: 'marlowe',
        text: stars >= 3
          ? 'Holy shit, Rowan! The whole goddamn Precinct is locking down the square! Run or fight!'
          : 'You actually killed them... Shit, here come the Lantern Watch cops! Run inside a house or pay ’em off!',
      },
    ]);
  }
}

export const FIREFLY_ROOMS = {
  // ==========================================================================
  // ZONE 7: THE RICKETY TOLL BRIDGE (Guarded by Grumblegut the Bridge Troll!)
  // ==========================================================================
  firefly_bridge: {
    id: 'firefly_bridge',
    name: 'THE RICKETY TOLL BRIDGE',
    width: 1120,
    height: 680,
    musicMood: 'glade',
    ambientTint: { r: 16, g: 30, b: 44 },
    sporePalette: ['#ffcf56', '#2cf4ff', '#63e6a8'],
    paths: [
      { x: 30, y: 280, w: 1060, h: 120, r: 28, color: 'rgba(22, 26, 36, 0.78)', edgeColor: 'rgba(255, 207, 86, 0.22)' },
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
      { x: 310, y: 140, scale: 1.15, rimColor: 'rgba(255, 207, 86, 0.35)' },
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
              text: 'HOOOOLD IT! Nobody crosses MY bridge into {gold}Firefly City{/} without coughing up the toll!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Oh great, a literal bridge troll. Look, big guy, half these planks are held together by moss and prayers.',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'angry',
              voice: 'troll',
              text: `Shut your skinny hat-wearing ass up! Toll is {gold}15 GOLD{/}. Pay up, or I’ll paint these rails {red}red{/}!`,
              choices: [
                { label: `Pay 15 G Toll (You have ${gold} G)`, value: 'pay' },
                { label: '⚔ Refuse & Fight Troll!', value: 'fight' },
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
                  text: 'HEH! Real coin! Pleasure doing business, tiny humans. Go spend the rest at {cyan}Glimmer’s Shop{/}—and don’t piss off the Firefly cops!',
                },
              ]);
            } else {
              await dialogue.say([
                {
                  speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
                  portrait: 'bridge_troll',
                  mood: 'angry',
                  voice: 'troll',
                  text: 'BROKE?! Then we settle this with clubs!!',
                },
              ]);
              const res = await startBattle('bridge_troll');
              if (res.outcome === 'killed' || res.outcome === 'spared') {
                store.game.flags.bridgeTrollCleared = true;
                store.game.flags.bridgeTrollOutcome = res.outcome;
                if (res.outcome === 'killed') {
                  store.markNpcKilled('bridge_troll', { roomId: 'firefly_bridge', x: 560, y: 340, name: 'Grumblegut' });
                }
              }
            }
          } else if (choice === 'fight') {
            const res = await startBattle('bridge_troll');
            if (res.outcome === 'killed' || res.outcome === 'spared') {
              store.game.flags.bridgeTrollCleared = true;
              store.game.flags.bridgeTrollOutcome = res.outcome;
              if (res.outcome === 'killed') {
                store.markNpcKilled('bridge_troll', { roomId: 'firefly_bridge', x: 560, y: 340, name: 'Grumblegut' });
              }
            }
          }
        },
      },
      {
        // If paid or spared, Grumblegut steps aside on the north rail and chats (still attackable!)
        id: 'bridge_troll_aside',
        sprite: 'bridge_troll',
        x: 560,
        y: 266,
        prompt: 'TALK TO GRUMBLEGUT',
        condition: (st) => st.game.flags.bridgeTrollCleared && !st.isNpcKilled('bridge_troll'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'neutral',
              voice: 'troll',
              text: 'Bridge is open, kid! Firefly City’s straight east—just watch out for Tin-Hat Barnaby and the trigger-happy Police.',
              choices: [
                { label: 'Thanks, Big Guy', value: 'ok' },
                { label: '⚔ ATTACK GRUMBLEGUT', value: 'attack' },
              ],
            },
          ]);
          if (ch === 'attack') {
            const res = await startBattle('bridge_troll');
            if (res.outcome === 'killed') {
              store.markNpcKilled('bridge_troll', { roomId: 'firefly_bridge', x: 560, y: 266, name: 'Grumblegut' });
              world.particles.spawnBloodBurst(560, 266, 36, 230, true);
            }
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 1120, h: 195 },
      { x: 0, y: 485, w: 1120, h: 195 },
      // Riverbanks block walking off the bridge
      { x: 440, y: 0, w: 230, h: 286 },
      { x: 440, y: 394, w: 230, h: 290 },
      // Bridge Troll blocks crossing east until cleared!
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
  // ZONE 8: FIREFLY CITY — CHAPTER II OLD-TIMEY FOREST METROPOLIS (2100 x 1560!)
  // ==========================================================================
  firefly_city: {
    id: 'firefly_city',
    name: 'CH II — FIREFLY CITY',
    width: 2100,
    height: 1560,
    isCity: true,
    floorStyle: 'cobble',
    musicMood: 'firefly',
    ambientTint: { r: 30, g: 24, b: 14 },
    sporePalette: ['#ffcf56', '#fff2a6', '#2cf4ff', '#ff9b42'],
    paths: [
      // Main East-West Cobblestone Boulevard
      { x: 40, y: 710, w: 2020, h: 150, r: 24, color: 'rgba(36, 32, 34, 0.85)', edgeColor: 'rgba(255, 207, 86, 0.28)' },
      // Central North-South Grand Street
      { x: 960, y: 340, w: 180, h: 1080, r: 24, color: 'rgba(36, 32, 34, 0.85)', edgeColor: 'rgba(255, 207, 86, 0.28)' },
      // North Market Row (Shop -> Precinct -> Clockmaker)
      { x: 260, y: 410, w: 1580, h: 120, r: 24, color: 'rgba(30, 28, 34, 0.8)', edgeColor: 'rgba(44, 244, 255, 0.2)' },
      // South Cottage Lane (Granny's Cottage -> Alley -> Boarding House)
      { x: 300, y: 1210, w: 1500, h: 125, r: 24, color: 'rgba(30, 26, 30, 0.8)', edgeColor: 'rgba(255, 160, 70, 0.2)' },
      // West Connector Alley
      { x: 410, y: 420, w: 115, h: 860, r: 20, color: 'rgba(28, 26, 32, 0.78)' },
      // East Connector Alley
      { x: 1590, y: 420, w: 115, h: 860, r: 20, color: 'rgba(28, 26, 32, 0.78)' },
    ],
    ruinCircles: [
      // Central Firefly Lantern Plaza Circle
      { x: 1050, y: 785, rx: 145, ry: 95, color: 'rgba(255, 207, 86, 0.55)' },
    ],
    bloodTrails: [
      // Gritty back-alley warning near the boarding house
      { x: 1840, y: 1015, rx: 16, ry: 7, rot: -0.25, bright: true, drops: [[14, -6, 3]] },
    ],
    // 5 WALKABLE OLD-TIMEY TIMBER HOUSES & STOREFRONTS!
    houses: [
      {
        id: 'shop_building',
        x: 455,
        y: 420,
        w: 255,
        h: 158,
        roofColor: '#1f2d45',
        wallColor: '#33261e',
        trimColor: '#69462d',
        accentColor: '#2cf4ff',
        sign: '◈ GLIMMER’S POTIONS & SWORDS',
      },
      {
        id: 'precinct_building',
        x: 1050,
        y: 380,
        w: 265,
        h: 168,
        roofColor: '#182442',
        wallColor: '#252936',
        trimColor: '#3e4a66',
        accentColor: '#3884ff',
        sign: '★ FIREFLY POLICE',
        isPolice: true,
      },
      {
        id: 'clockmaker_building',
        x: 1645,
        y: 420,
        w: 235,
        h: 154,
        roofColor: '#2c1c3b',
        wallColor: '#302520',
        trimColor: '#5c3c28',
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
        wallColor: '#362822',
        trimColor: '#66432e',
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
        wallColor: '#2a221f',
        trimColor: '#4f3526',
        accentColor: '#ff7b47',
        sign: 'CROOKED INN',
      },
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
      { x: 1350, y: 425 },
    ],
    burnBarrels: [
      { x: 725, y: 1030 },
      { x: 1835, y: 960 },
      { x: 235, y: 1070 },
    ],
    trees: [
      { x: 115, y: 180, scale: 1.35 },
      { x: 245, y: 155, scale: 1.25 },
      { x: 760, y: 145, scale: 1.25, rimColor: 'rgba(255, 207, 86, 0.35)' },
      { x: 1345, y: 145, scale: 1.25, rimColor: 'rgba(255, 207, 86, 0.35)' },
      { x: 1945, y: 185, scale: 1.35 },
      { x: 110, y: 520, scale: 1.3 },
      { x: 1980, y: 560, scale: 1.3 },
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
        flavor: 'Hundreds of warm amber streetlamps flicker through the forest canopy around Firefly Plaza. {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      // --- LANTERN-GUIDE FLICK (YOUR OFFICIAL CHAPTER II CITY GUIDE!) ---
      {
        id: 'ff_flick',
        sprite: 'firefly_folk',
        x: 265,
        y: 785,
        prompt: 'TALK TO FLICK (GUIDE)',
        condition: (st) => !st.isNpcKilled('ff_flick'),
        onInteract: async ({ store, dialogue, world, runCutscene, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'FLICK (CITY GUIDE)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Need another tour of {gold}Firefly City{/}, pal? I know every shop, old cottage, homeless barrel, and shortcut in town!',
              choices: [
                { label: 'Show me around Firefly City again!', value: 'tour' },
                { label: 'Where do I buy Potions & Swords?', value: 'shop_dir' },
                { label: 'I’m good, thanks Flick', value: 'ok' },
                { label: '⚔ ATTACK FLICK', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'tour') {
            await runCutscene('ch2_guide_welcome');
          } else if (ch === 'shop_dir') {
            await dialogue.say([
              {
                speaker: 'FLICK (CITY GUIDE)',
                portrait: 'firefly_folk',
                mood: 'neutral',
                voice: 'firefly',
                text: 'Walk east a little, then head straight {cyan}NORTH{/} up the West Connector Alley! Look for the glowing cyan sign: {cyan}◈ GLIMMER’S POTIONS & SWORDS{/}—walk right through the front door!',
              },
            ]);
          } else if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_flick',
              displayName: 'Flick the City Guide',
              sprite: 'firefly_folk',
              goldReward: 25,
              x: 265,
              y: 785,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },

      // --- LITTLE GLOWING FIREFLY-FOLK CREATURES ---
      {
        id: 'ff_pip',
        sprite: 'firefly_folk',
        x: 920,
        y: 805,
        prompt: 'TALK TO PIP',
        condition: (st) => !st.isNpcKilled('ff_pip'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'PIP (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Whoa, tall outsiders! Welcome to {gold}Firefly City{/}! If you need weapons or meat pies, head up to {cyan}Glimmer’s Shop{/} northwest of the square!',
            },
            {
              speaker: 'PIP (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'And hey—everyone leaves their doors unlocked here! Just don’t go murdering folks unless you want the {cyan}Police{/} crawling up your ass.',
              choices: [
                { label: 'Good to know, Pip', value: 'ok' },
                { label: '⚔ ATTACK PIP', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_pip',
              displayName: 'Pip',
              sprite: 'firefly_folk',
              goldReward: 22,
              x: 920,
              y: 805,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
      {
        id: 'ff_luma',
        sprite: 'firefly_folk',
        x: 1185,
        y: 775,
        prompt: 'TALK TO LUMA',
        condition: (st) => !st.isNpcKilled('ff_luma'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'LUMA (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Our ancestors built these old timber houses before the sky went pitch black. Our tail-lanterns are the only reason the dark hasn’t eaten this valley yet!',
              choices: [
                { label: 'This city is awesome', value: 'ok' },
                { label: '⚔ ATTACK LUMA', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_luma',
              displayName: 'Luma',
              sprite: 'firefly_folk',
              goldReward: 25,
              x: 1185,
              y: 775,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
      {
        id: 'ff_bram',
        sprite: 'firefly_folk',
        x: 590,
        y: 525,
        prompt: 'TALK TO BRAM',
        condition: (st) => !st.isNpcKilled('ff_bram'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'BRAM THE LAMPLIGHTER',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Glimmer’s selling an {cyan}Obsidian Cleaver{/} right inside that blue-trimmed shopfront! Saved my life twice when Snare-Maws wandered past the bridge.',
              choices: [
                { label: 'I’ll check out the shop', value: 'ok' },
                { label: '⚔ ATTACK BRAM', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_bram',
              displayName: 'Bram',
              sprite: 'firefly_folk',
              goldReward: 24,
              x: 590,
              y: 525,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },

      // --- CRAZY STREET PERSON ---
      {
        id: 'ff_barnaby',
        sprite: 'firefly_crazy',
        x: 1475,
        y: 780,
        prompt: 'TALK TO TIN-HAT BARNABY',
        condition: (st) => !st.isNpcKilled('ff_barnaby'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'TIN-HAT BARNABY',
              portrait: 'firefly_crazy',
              mood: 'angry',
              voice: 'crazy',
              text: 'DON’T LOOK AT THE STREETLAMPS!! THE MAYOR PUT TINY SCREAMING BEES INSIDE THE BULBS TO RECORD OUR TAX FRAUD!!',
            },
            {
              speaker: 'TIN-HAT BARNABY',
              portrait: 'firefly_crazy',
              mood: 'neutral',
              voice: 'crazy',
              text: 'I wear this rusted tin funnel so the giant eyeball in the sky can’t read my goddamn dreams! YOU WANT A PIECE OF ME, FED?!',
              choices: [
                { label: 'Sure thing, Barnaby...', value: 'ok' },
                { label: '⚔ ATTACK BARNABY', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_barnaby',
              displayName: 'Tin-Hat Barnaby',
              sprite: 'firefly_crazy',
              enemyKey: 'firefly_crazy',
              goldReward: 30,
              x: 1475,
              y: 780,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },

      // --- HOMELESS STREET DWELLERS (WARMING BY BURN BARRELS!) ---
      {
        id: 'ff_cinder',
        sprite: 'firefly_homeless',
        x: 685,
        y: 1038,
        prompt: 'TALK TO OLD CINDER',
        condition: (st) => !st.isNpcKilled('ff_cinder'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'OLD CINDER',
              portrait: 'firefly_homeless',
              mood: 'neutral',
              voice: 'homeless',
              text: store.game.flags.helpedCinder
                ? 'Bless you, kid. Stay warm out there—and remember that loose floorboard inside {gold}Hollis’s Clock Parlor{/}.'
                : 'Spare {gold}5 Gold{/} for an old bastard whose lantern went dim ten winters ago? I sleep by this trash barrel so the frost don’t chew my toes off.',
              choices: [
                ...(!store.game.flags.helpedCinder
                  ? [{ label: 'Give 5 G to Old Cinder', value: 'give' }]
                  : []),
                { label: 'Leave Him Be', value: 'ok' },
                { label: '⚔ ATTACK OLD CINDER', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'give') {
            if ((store.game.player.gold || 0) >= 5) {
              store.addGold(-5);
              store.game.flags.helpedCinder = true;
              audio.playCoin();
              world.updateHUD();
              await dialogue.say([
                {
                  speaker: 'OLD CINDER',
                  portrait: 'firefly_homeless',
                  mood: 'neutral',
                  voice: 'homeless',
                  text: 'Damn... you actually gave a shit. Listen close: old man Hollis stashes {gold}35 Gold{/} under a loose plank on the right side of his {gold}Clock Parlor{/}. Tell him Cinder didn’t tell ya!',
                },
              ]);
              store.addJournal('Old Cinder tipped me off about 35 Gold hidden under a loose plank in Hollis’s Clock Parlor.');
            } else {
              await dialogue.say([
                {
                  speaker: 'OLD CINDER',
                  portrait: 'firefly_homeless',
                  mood: 'neutral',
                  voice: 'homeless',
                  text: 'Heh, you’re broker than me, kid. Pull up a crate by the barrel anytime.',
                },
              ]);
            }
          } else if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_cinder',
              displayName: 'Old Cinder',
              sprite: 'firefly_homeless',
              goldReward: 12,
              x: 685,
              y: 1038,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
      {
        id: 'ff_scamp',
        sprite: 'firefly_homeless',
        x: 1795,
        y: 968,
        prompt: 'TALK TO ALLEY SCAMP',
        condition: (st) => !st.isNpcKilled('ff_scamp'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'ALLEY SCAMP',
              portrait: 'firefly_homeless',
              mood: 'neutral',
              voice: 'homeless',
              text: 'Shhh... don’t go into the {gold}Crooked Inn{/} upstairs unless you like Mags screaming at the radiator. And whatever you do, don’t kill anyone in front of Officer Spark.',
              choices: [
                { label: 'Keep Moving', value: 'ok' },
                { label: '⚔ ATTACK SCAMP', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_scamp',
              displayName: 'Alley Scamp',
              sprite: 'firefly_homeless',
              goldReward: 15,
              x: 1795,
              y: 968,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },

      // --- PATROLLING FIREFLY CITY POLICE CONSTABLES ---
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
              text: store.game.wantedLevel > 0
                ? `HALT! You have ${store.game.wantedLevel} ★ on your head! Drop your weapon or we take you down right here!`
                : 'Keep your hands where I can see ’em, outlander. Firefly City stays peaceful because the Lantern Watch cracks skulls on anyone who starts trouble.',
              choices: [
                { label: 'Just Passing Through', value: 'ok' },
                { label: '⚔ ATTACK POLICE OFFICER', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_cop_west',
              displayName: 'Officer Spark',
              sprite: 'firefly_cop',
              enemyKey: 'firefly_cop',
              goldReward: 42,
              wantedDelta: 2,
              x: 845,
              y: 525,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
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
              text: 'If you’ve got a bounty, march straight up to the {cyan}Police Precinct{/} and pay your fine—unless you wanna meet Chief Brass’s riot batons.',
              choices: [
                { label: 'Understood, Officer', value: 'ok' },
                { label: '⚔ ATTACK CONSTABLE', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_cop_east',
              displayName: 'Constable Bolt',
              sprite: 'firefly_cop',
              enemyKey: 'firefly_cop',
              goldReward: 42,
              wantedDelta: 2,
              x: 1255,
              y: 1090,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
    ],
    colliders: [
      // Outer forest perimeter (leaving west entrance open)
      { x: 0, y: 0, w: 2100, h: 175 },
      { x: 0, y: 1410, w: 2100, h: 150 },
      { x: 0, y: 0, w: 85, h: 705 },
      { x: 0, y: 865, w: 85, h: 695 },
      { x: 2010, y: 0, w: 90, h: 1560 },
      // House collision footprints (leave the center front-door doorway open so you can walk RIGHT IN!)
      // 1. Glimmer's Shop (center 455, y=420, w=240)
      { x: 335, y: 270, w: 94, h: 148 },
      { x: 481, y: 270, w: 94, h: 148 },
      { x: 425, y: 270, w: 60, h: 105 },
      // 2. Firefly Police Precinct (center 1050, y=380, w=265)
      { x: 917, y: 220, w: 106, h: 158 },
      { x: 1077, y: 220, w: 106, h: 158 },
      { x: 1020, y: 220, w: 60, h: 112 },
      // 3. Hollis's Clock Parlor (center 1645, y=420, w=235)
      { x: 1527, y: 272, w: 92, h: 146 },
      { x: 1671, y: 272, w: 92, h: 146 },
      { x: 1615, y: 272, w: 60, h: 104 },
      // 4. Granny Wick's Cottage (center 485, y=1215, w=230)
      { x: 370, y: 1072, w: 90, h: 141 },
      { x: 510, y: 1072, w: 90, h: 141 },
      { x: 455, y: 1072, w: 60, h: 100 },
      // 5. Crooked Boarding House (center 1625, y=1215, w=245)
      { x: 1502, y: 1066, w: 98, h: 147 },
      { x: 1650, y: 1066, w: 98, h: 147 },
      { x: 1595, y: 1066, w: 60, h: 104 },
    ],
    portals: [
      // Back west to Toll Bridge
      {
        x: 16,
        y: 715,
        w: 58,
        h: 145,
        toRoom: 'firefly_bridge',
        toX: 985,
        toY: 340,
        color: '#2cf4ff',
        label: '◀ TOLL BRIDGE',
      },
      // Walkable Front Doors into EVERY Old-Timey House!
      {
        x: 428,
        y: 382,
        w: 54,
        h: 48,
        toRoom: 'firefly_shop',
        toX: 380,
        toY: 465,
        color: '#2cf4ff',
        label: '▲ ENTER SHOP',
      },
      {
        x: 1022,
        y: 342,
        w: 56,
        h: 48,
        toRoom: 'house_precinct',
        toX: 410,
        toY: 468,
        color: '#3884ff',
        label: '▲ POLICE',
      },
      {
        x: 1618,
        y: 382,
        w: 54,
        h: 48,
        toRoom: 'house_clockmaker',
        toX: 380,
        toY: 455,
        color: '#ffcf56',
        label: '▲ ENTER',
      },
      {
        x: 458,
        y: 1178,
        w: 54,
        h: 46,
        toRoom: 'house_granny',
        toX: 370,
        toY: 455,
        color: '#ffcf56',
        label: '▲ ENTER',
      },
      {
        x: 1598,
        y: 1178,
        w: 54,
        h: 46,
        toRoom: 'house_boarding',
        toX: 390,
        toY: 470,
        color: '#ff7b47',
        label: '▲ ENTER',
      },
    ],
    onEnter: ({ store, runCutscene }) => {
      store.game.chapter = 2;
      if (!store.game.flags.visitedFireflyCity) {
        store.game.flags.visitedFireflyCity = true;
      }
      if (!store.game.flags.ch2GuideIntroSeen) {
        runCutscene('ch2_guide_welcome');
      }
    },
  },

  // ==========================================================================
  // INTERIOR 1: GLIMMER'S POTIONS & SWORDS (DEDICATED CHAPTER II SHOP!)
  // ==========================================================================
  firefly_shop: {
    id: 'firefly_shop',
    name: 'GLIMMER’S POTIONS & SWORDS',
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
        prompt: 'SHOP — POTIONS & SWORDS',
        condition: (st) => !st.isNpcKilled('ff_glimmer'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GLIMMER (SHOPKEEPER)',
              portrait: 'firefly_shop',
              mood: 'neutral',
              voice: 'shopkeeper',
              text: 'Welcome to {cyan}Glimmer’s Potions & Swords{/}! Got bubbling {red}Health Potions{/}, razor {cyan}Obsidian & Neon Swords{/}, armor—and if the cops are after you, I can make fines disappear for a fee!',
              choices: [
                { label: '◈ BUY POTIONS & SWORDS (OPEN SHOP)', value: 'shop' },
                { label: 'Ask About Firefly City', value: 'lore' },
                { label: '⚔ ROB & ATTACK GLIMMER', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'shop') {
            shop.open({ onClose: () => world.updateHUD() });
          } else if (ch === 'lore') {
            await dialogue.say([
              {
                speaker: 'GLIMMER (SHOPKEEPER)',
                portrait: 'firefly_shop',
                mood: 'neutral',
                voice: 'shopkeeper',
                text: 'Whole town used to trade with the surface before the Canopy Sovereign choked out the sky. Now we survive on mushroom cider, stolen blades, and stubbornness.',
              },
            ]);
          } else if (ch === 'kill') {
            store.game.flags.robbedShop = true;
            await handleKillableAttack({
              npcId: 'ff_glimmer',
              displayName: 'Glimmer the Shopkeeper',
              sprite: 'firefly_shop',
              goldReward: 65,
              wantedDelta: 2,
              x: 380,
              y: 205,
              roomId: 'firefly_shop',
              store,
              dialogue,
              world,
              startBattle,
            });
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
      {
        x: 380,
        y: 255,
        prompt: 'LOOT EMPTY REGISTER',
        condition: (st) => st.isNpcKilled('ff_glimmer'),
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: 'The brass register stands open and smeared with {red}bright crimson{/}. Nobody’s left to ring you up.',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 },
      { x: 0, y: 0, w: 75, h: 560 },
      { x: 685, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 325, h: 55 },
      { x: 435, y: 505, w: 325, h: 55 },
      // Shop counter
      { x: 265, y: 215, w: 230, h: 36 },
    ],
    portals: [
      {
        x: 330,
        y: 502,
        w: 100,
        h: 50,
        toRoom: 'firefly_city',
        toX: 455,
        toY: 455,
        color: '#ffcf56',
        label: '▼ FIREFLY CITY',
      },
    ],
  },

  // ==========================================================================
  // INTERIOR 2: GRANNY WICK'S COTTAGE (Walk Right Into Her House!)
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
              text: 'Oh! Come right in, dears—wipe your bloody boots on the rug! I’ve got hot mushroom stew simmering if you’re hurt.',
              choices: [
                { label: 'Eat Hot Stew (Heal Full HP)', value: 'heal' },
                { label: 'Thanks, Granny', value: 'ok' },
                { label: '⚔ ATTACK GRANNY WICK', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'heal') {
            store.game.player.hp = store.game.player.maxHp;
            audio.playHeal();
            world.updateHUD();
            await dialogue.say([
              {
                text: 'You ladle down a steaming bowl of Granny Wick’s stew. {gold}HP fully restored!{/}',
              },
            ]);
          } else if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_granny',
              displayName: 'Granny Wick',
              sprite: 'firefly_elder',
              goldReward: 26,
              wantedDelta: 2,
              x: 385,
              y: 250,
              roomId: 'house_granny',
              store,
              dialogue,
              world,
              startBattle,
            });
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
            await dialogue.say([
              {
                text: 'You pocket {gold}12 Gold{/} tucked beneath a knitted doily. Marlowe rolls their eyes: "Classy."',
              },
            ]);
          } else {
            await dialogue.say([{ text: 'Just an empty cookie tin smelling of cinnamon.' }]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 740, h: 135 },
      { x: 0, y: 0, w: 75, h: 540 },
      { x: 665, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 315, h: 55 },
      { x: 425, y: 485, w: 315, h: 55 },
    ],
    portals: [
      {
        x: 320,
        y: 485,
        w: 100,
        h: 50,
        toRoom: 'firefly_city',
        toX: 485,
        toY: 1252,
        color: '#ffcf56',
        label: '▼ FIREFLY CITY',
      },
    ],
  },

  // ==========================================================================
  // INTERIOR 3: HOLLIS'S CLOCK PARLOR (Hidden 35 G Floorboard Stash!)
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
        prompt: 'TALK TO CLOCKMAKER HOLLIS',
        condition: (st) => !st.isNpcKilled('ff_hollis'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'CLOCKMAKER HOLLIS',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Tick... tock... every single clock in Firefly City stopped at {gold}11:47 PM{/} the night the darkness rolled in. Only the chimes keep us sane.',
              choices: [
                { label: 'Creepy... see ya', value: 'ok' },
                { label: '⚔ ATTACK HOLLIS', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_hollis',
              displayName: 'Clockmaker Hollis',
              sprite: 'firefly_folk',
              goldReward: 32,
              x: 390,
              y: 255,
              roomId: 'house_clockmaker',
              store,
              dialogue,
              world,
              startBattle,
            });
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
            await dialogue.say([
              {
                text: 'You pry up a creaking cedar plank—hidden inside is a dusty pouch containing {gold}35 GOLD{/}!',
              },
            ]);
          } else {
            await dialogue.say([{ text: 'Just sawdust and rusted watch gears now.' }]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 },
      { x: 0, y: 0, w: 75, h: 540 },
      { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 },
      { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      {
        x: 330,
        y: 485,
        w: 100,
        h: 50,
        toRoom: 'firefly_city',
        toX: 1645,
        toY: 455,
        color: '#ffcf56',
        label: '▼ FIREFLY CITY',
      },
    ],
  },

  // ==========================================================================
  // INTERIOR 4: THE CROOKED BOARDING HOUSE (Crazy Mags & Homeless Rags!)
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
    bloodTrails: [
      { x: 560, y: 210, rx: 18, ry: 7, rot: 0.15, bright: false },
    ],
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
              text: 'HEHEHE!! YOU WALKED RIGHT INTO MY HOUSE WITHOUT KNOCKING?! THE WALLPAPER TOLD ME YOU WERE COMING! IT SMELLS LIKE COPPER AND BAD DECISIONS!',
              choices: [
                { label: 'Slowly Back Away', value: 'ok' },
                { label: '⚔ ATTACK MAGS', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_mags',
              displayName: 'Cackling Mags',
              sprite: 'firefly_crazy',
              enemyKey: 'firefly_crazy',
              goldReward: 28,
              x: 245,
              y: 310,
              roomId: 'house_boarding',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
      {
        id: 'ff_rags',
        sprite: 'firefly_homeless',
        x: 475,
        y: 245,
        prompt: 'TALK TO RAGS',
        condition: (st) => !st.isNpcKilled('ff_rags'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'RAGS',
              portrait: 'firefly_homeless',
              mood: 'neutral',
              voice: 'homeless',
              text: 'Two copper a night for a mattress full of moss-fleas. Still beats freezing out by the toll bridge with that loud-ass troll.',
              choices: [
                { label: 'Stay Safe', value: 'ok' },
                { label: '⚔ ATTACK RAGS', value: 'kill' },
              ],
            },
          ]);
          if (ch === 'kill') {
            await handleKillableAttack({
              npcId: 'ff_rags',
              displayName: 'Rags',
              sprite: 'firefly_homeless',
              goldReward: 16,
              x: 475,
              y: 245,
              roomId: 'house_boarding',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 780, h: 135 },
      { x: 0, y: 0, w: 75, h: 560 },
      { x: 705, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 335, h: 55 },
      { x: 445, y: 505, w: 335, h: 55 },
    ],
    portals: [
      {
        x: 340,
        y: 502,
        w: 100,
        h: 50,
        toRoom: 'firefly_city',
        toX: 1625,
        toY: 1252,
        color: '#ff7b47',
        label: '▼ FIREFLY CITY',
      },
    ],
  },

  // ==========================================================================
  // INTERIOR 5: FIREFLY CITY POLICE PRECINCT (Pay Bounty or Fight Chief Brass!)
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
                ? `You’ve got some serious nerve walking right into my Precinct with {red}${stars} WANTED STARS{/}! Pay your {gold}${fine} G{/} bounty right now, or we settle this in blood!`
                : 'Welcome to the Firefly Precinct. Stay out of trouble, don’t butcher my citizens, and we won’t have a problem.',
              choices: [
                ...(stars > 0 ? [{ label: `Pay ${fine} G Bounty (Clear Police)`, value: 'pay' }] : []),
                { label: 'Leave Quietly', value: 'ok' },
                { label: '⚔ FIGHT CHIEF CAPTAIN BRASS!', value: 'fight' },
              ],
            },
          ]);

          if (ch === 'pay') {
            if ((store.game.player.gold || 0) >= fine) {
              store.addGold(-fine);
              store.game.wantedLevel = 0;
              audio.playCoin();
              world.updateHUD();
              modals.showSaveToast('★ ALL CHARGES DROPPED');
              await dialogue.say([
                {
                  speaker: 'CHIEF CAPTAIN BRASS',
                  portrait: 'firefly_cop',
                  mood: 'neutral',
                  voice: 'cop',
                  text: 'Bounty paid. Calling off all patrol units. Pull that shit again and the price doubles.',
                },
              ]);
            } else {
              await dialogue.say([
                {
                  speaker: 'CHIEF CAPTAIN BRASS',
                  portrait: 'firefly_cop',
                  mood: 'angry',
                  voice: 'cop',
                  text: 'Not enough Gold?! Then you’re leaving in cuffs OR a body bag!!',
                },
              ]);
              const res = await startBattle('firefly_chief');
              if (res.outcome === 'killed') {
                store.markNpcKilled('ff_chief', { roomId: 'house_precinct', x: 410, y: 222, name: 'Chief Captain Brass' });
                store.addWanted(2);
                world.updateHUD();
              }
            }
          } else if (ch === 'fight') {
            await handleKillableAttack({
              npcId: 'ff_chief',
              displayName: 'Chief Captain Brass',
              sprite: 'firefly_chief',
              enemyKey: 'firefly_chief',
              goldReward: 85,
              wantedDelta: 3,
              x: 410,
              y: 222,
              roomId: 'house_precinct',
              store,
              dialogue,
              world,
              startBattle,
            });
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 820, h: 140 },
      { x: 0, y: 0, w: 75, h: 560 },
      { x: 745, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 355, h: 55 },
      { x: 465, y: 505, w: 355, h: 55 },
      { x: 295, y: 230, w: 230, h: 36 },
    ],
    portals: [
      {
        x: 360,
        y: 502,
        w: 100,
        h: 50,
        toRoom: 'firefly_city',
        toX: 1050,
        toY: 420,
        color: '#3884ff',
        label: '▼ FIREFLY CITY',
      },
    ],
  },
};
