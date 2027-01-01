// ============================================================================
// WOODLANDS — CHAPTER II & CHAPTER III: FIREFLY CITY, LANTERN SPIRE,
//             LIVY'S MANSION (STRICTLY CHAPTER III ONLY!) & EMERALD RIFT
//   • Lush Forest-Green Woodland Background (NOT black!)
//   • The Rickety Toll Bridge (Grumblegut the Bridge Troll!)
//   • HUGE Firefly City (2100×1560):
//       - Glimmer's Potions, Magic Wands & Swords Shop (NO cars, NO guns!)
//       - 5 Walkable Old-Timey Houses + Police Precinct
//       - STRICT 1-FRIEND LIMIT in Chapter II (Guided to befriend PIP!)
//       - Blast & Explode Anybody with your Inventory Magic Wand + Exact 6
//         Friend Freakout Lines + Police Chase!
//   • CHAPTER II STORYLINE FINALE — LANTERN SPIRE (East of Firefly City):
//       - Unlocks after befriending Pip (1 friend) -> Face Boss I (Ironclad
//         Watchman) & Ch II Final Boss (The Gilded Mayor) -> Unlocks Ch III!
//   • CHAPTER III MANDATORY QUEST — LIVY'S MANSION BEHIND THE TREES:
//       - STRICTLY LOCKED UNTIL CHAPTER III (`store.game.chapter >= 3`)!
//       - Recommended in Chapter III by Flick or Granny Wick -> opens secret
//         trail behind the north-east trees -> Livy joins your crew in her
//         exclusive 2nd friend slot!
//   • CHAPTER III FINAL ZONE — THE EMERALD RIFT (Requires Livy!):
//       - Full 4-person crew (Rowan + Marlowe + Pip + Livy) vs THE ROOT QUEEN!
// ============================================================================

import { audio } from '../../engine/audio.js?v=20270101v16';
import { shop } from '../../engine/shop.js';
import { modals } from '../../engine/ui_modals.js';

/**
 * Helper for recruiting a crew ally!
 * Chapter II allows ONLY 1 Firefly-folk friend (guided to PIP!).
 * Chapter III unlocks LIVY as the exclusive mandatory 2nd friend slot!
 */
async function recruitFriend({ friend, store, dialogue, world }) {
  if (store.hasFriend(friend.id)) {
    await dialogue.say([{ text: `${friend.name} is already riding in your crew!` }]);
    return false;
  }
  const ok = store.addFriend(friend);
  if (!ok) {
    const cur = (store.game.partyFriends || []).find((f) => f.id !== 'ff_livy');
    const curName = cur ? cur.name : 'a friend';
    await dialogue.say([
      {
        text: `You already have {gold}${curName}{/} in your 1 Firefly-folk partner slot! (Only 1 friend can join you in Chapter II—your next open slot is reserved for {magenta}Livy{/} in Chapter III!)`,
      },
    ]);
    return false;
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
      text: `{gold}${friend.name} joined your fighting crew!{/} (They follow right behind you and strike AT THE SAME TIME as you in battles!)`,
    },
  ]);
  return true;
}

/**
 * Helper for blasting with your Inventory Magic Wand OR fighting a Firefly City citizen!
 * Blasting with a Magic Wand IMMEDIATELY blows their whole body up!
 */
async function handleCitizenViolence({
  mode, // 'wand' | 'fight'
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
  if (mode === 'wand') {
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
        condition: (st) => st.game.chapter < 3 && !st.game.flags.bridgeTrollCleared && !st.isNpcKilled('bridge_troll'),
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
                ...(store.hasWand() ? [{ label: '🪄 BLAST WITH WAND (EXPLODE!)', value: 'wand' }] : []),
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
                  text: 'HEH! Real coin! Bridge is yours—head east into Firefly City and go find {gold}Pip{/} in the Plaza!',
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
          } else if (choice === 'wand') {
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
        condition: (st) => st.game.chapter < 3 && st.game.flags.bridgeTrollCleared && !st.isNpcKilled('bridge_troll'),
        onInteract: async ({ store, dialogue, world }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'neutral',
              voice: 'troll',
              text: 'Bridge is wide open! Go stock up on {cyan}Potions, Magic Wands & Swords{/} at Glimmer’s and team up with {gold}Pip{/} in Firefly Plaza!',
              choices: [
                ...(store.hasWand() ? [{ label: '🪄 BLAST GRUMBLEGUT (EXPLODE!)', value: 'wand' }] : []),
                { label: 'See ya, Big Guy', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'wand') {
            world.explodeTarget({ npcId: 'bridge_troll', name: 'Grumblegut', x: 560, y: 266, roomId: 'firefly_bridge', goldDrop: 40, wantedDelta: 1 });
          }
        },
      },
      // CHAPTER III MANDATORY RECRUITMENT: BEFRIEND GRUMBLEGUT THE BRIDGE TROLL (INSANELY STRONG TANK!)
      {
        id: 'bridge_troll_ch3_recruit',
        sprite: 'bridge_troll',
        x: 560,
        y: 266,
        prompt: 'BEFRIEND GRUMBLEGUT (CH III TANK!)',
        condition: (st) => st.game.chapter >= 3 && !st.game.flags.trollJoined && !st.hasFriend('ff_troll'),
        onInteract: async ({ store, dialogue, world }) => {
          const wasHurt = store.isNpcKilled('bridge_troll');
          const ch = await dialogue.say([
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'neutral',
              voice: 'troll',
              text: wasHurt
                ? 'HARR!! Thought you blew me to bits back in Chapter II?! Thick moss-troll hide grows right back, kid! And I heard you’re marching into {magenta}THE SUNKEN CITADEL{/}!'
                : 'WHOA—the crazy kids who wrecked Mayor Vane are back! Heard the {magenta}SUNKEN CITADEL{/} north of the Lantern Spire just tore open!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'We’ve got {magenta}Livy{/}, and now we need a powerhouse who can literally carry our squad through the Citadel. What do you say, big guy?',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'neutral',
              voice: 'troll',
              text: 'HEH! Collecting toll coins is boring as hell anyway! Let me swing this spiked timber club for your squad—I’m {gold}INSANELY STRONG{/}, I’ll carry your whole damn team!',
              choices: [
                { label: '★ BEFRIEND GRUMBLEGUT (ADD TO CREW — +20 ATK!)', value: 'recruit' },
                { label: 'Hold on a second', value: 'later' },
              ],
            },
          ]);

          if (ch === 'recruit') {
            store.game.flags.trollJoined = true;
            store.game.flags.bridgeTrollCleared = true;
            await recruitFriend({
              friend: {
                id: 'ff_troll',
                name: 'Grumblegut',
                sprite: 'bridge_troll',
                portrait: 'bridge_troll',
                voice: 'troll',
                atk: 20,
                moveName: 'Titan Timber Smash',
                color: '#63e6a8',
                joinLine: 'BOOYAH!! Grumblegut’s officially on the team! Head east through Firefly City to the {gold}Lantern Spire’s North Gate{/}—let’s crush the {magenta}Sunken Citadel{/}!',
              },
              store,
              dialogue,
              world,
            });
            store.addJournal('CHAPTER III: Backtracked to the Toll Bridge and befriended GRUMBLEGUT THE BRIDGE TROLL (+20 ATK Tank)! The North Gate at Lantern Spire into THE SUNKEN CITADEL is now OPEN!');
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
      // Main East-West Cobblestone Boulevard (leads EAST to Lantern Spire!)
      { x: 40, y: 710, w: 2020, h: 150, r: 24, color: 'rgba(46, 42, 46, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.35)' },
      // Central North-South Grand Street (leads straight SOUTH to the separate South Mission Exit!)
      { x: 960, y: 340, w: 180, h: 1210, r: 24, color: 'rgba(46, 42, 46, 0.92)', edgeColor: 'rgba(99, 230, 168, 0.45)' },
      // North Market Row (Glimmer's Potions/Wands/Swords -> Police -> Hollis Clocks)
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
    props: [
      { kind: 'monolith', x: 1050, y: 885 },
    ],
    // 5 WALKABLE OLD-TIMEY BUILDINGS (No Car Shop!)
    houses: [
      {
        id: 'shop_building',
        x: 455,
        y: 420,
        w: 275,
        h: 158,
        roofColor: '#1f2d45',
        wallColor: '#3d2e24',
        trimColor: '#754e32',
        accentColor: '#2cf4ff',
        sign: '◈ POTIONS, WANDS & SWORDS',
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
        id: 'clockmaker_building',
        x: 1705,
        y: 420,
        w: 235,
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
      { x: 1360, y: 425 },
      { x: 940, y: 1405 },
      { x: 1160, y: 1405 },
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
      { x: 1350, y: 145, scale: 1.25, rimColor: 'rgba(99, 230, 168, 0.45)' },
      { x: 1940, y: 170, scale: 1.35, rimColor: 'rgba(255, 46, 189, 0.45)' },
      { x: 110, y: 520, scale: 1.3 },
      { x: 1975, y: 560, scale: 1.3 },
      { x: 115, y: 1040, scale: 1.3 },
      { x: 310, y: 935, scale: 1.32, rimColor: 'rgba(99, 230, 168, 0.55)' },
      { x: 1975, y: 1080, scale: 1.3 },
      { x: 165, y: 1465, scale: 1.35 },
      { x: 840, y: 1485, scale: 1.25 },
      { x: 1265, y: 1485, scale: 1.25 },
      { x: 1920, y: 1460, scale: 1.35 },
    ],
    mushrooms: [
      { x: 210, y: 650, color: '#ffcf56', scale: 1.2 },
      { x: 280, y: 975, color: '#63e6a8', scale: 1.05 },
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
    interactables: [
      // Clear Plaza Mission Signpost pointing to BOTH separate exits leading to Chapter III!
      {
        x: 1050,
        y: 885,
        prompt: 'NEXT MISSION SIGNPOST (→ CH III)',
        onInteract: async ({ dialogue, world }) => {
          const ch = await dialogue.say([
            {
              text: '{gold}NEXT MISSION — THE LANTERN SPIRE (UNLOCKS CHAPTER III):{/} Leave Firefly City via EITHER the {gold}EAST BOULEVARD GATE{/} (right) OR the {cyan}SOUTH MISSION EXIT{/} (straight down this road!). Defeat the Ironclad Watchman & The Gilded Mayor to unlock Chapter III!',
              choices: [
                { label: '▶ Go straight to the Lantern Spire (Next Mission!)', value: 'go' },
                { label: 'Walk there myself', value: 'stay' },
              ],
            },
          ]);
          if (ch === 'go') {
            world.loadRoom('lantern_spire', 320, 610, true);
          }
        },
      },
    ],
    npcs: [
      // --- LANTERN-GUIDE FLICK (Ch II Main Quest Guide + STRICTLY Ch III Livy Recommender!) ---
      {
        id: 'ff_flick',
        sprite: 'firefly_folk',
        x: 265,
        y: 785,
        prompt: 'TALK TO FLICK (GUIDE)',
        condition: (st) => !st.isNpcKilled('ff_flick'),
        onInteract: async ({ store, dialogue, world, runCutscene, startBattle }) => {
          const isCh3 = store.game.chapter >= 3 || store.game.flags.chapter2Complete;
          const hasPartner = (store.game.partyFriends || []).length > 0;

          let promptText = '';
          if (isCh3) {
            promptText = store.game.flags.livyRecommended
              ? 'The hidden gap behind the {magenta}north-east trees{/} is open! Go find {magenta}LIVY{/} in her hidden mansion—you MUST recruit her before entering the Emerald Rift!'
              : 'You beat Mayor Vane and unlocked {magenta}CHAPTER III{/}!! Before you enter the Emerald Rift north of the Spire, there’s ONE fighter you {red}MUST{/} recruit!';
          } else if (!hasPartner) {
            promptText =
              'Welcome to {gold}Firefly City{/}! Befriend {gold}PIP{/} in Firefly Plaza if you want extra squad firepower—then head out EITHER the {gold}EAST GATE{/} or the {cyan}SOUTH MISSION EXIT{/} straight down from the Plaza to reach the {gold}Lantern Spire{/} (unlocks Chapter III)!';
          } else {
            promptText =
              'Awesome—your crew is ready! Take EITHER the {gold}EAST GATE{/} down Main Boulevard OR the {cyan}SOUTH MISSION EXIT{/} straight south of Firefly Plaza into the {gold}LANTERN SPIRE{/} to defeat The Gilded Mayor and unlock Chapter III!';
          }

          const ch = await dialogue.say([
            {
              speaker: 'FLICK (CITY GUIDE)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: promptText,
              choices: [
                ...(isCh3 && !store.game.flags.livyRecommended
                  ? [{ label: '★ Ask Who We MUST Recruit for Chapter III!', value: 'livy_tip' }]
                  : []),
                { label: 'Replay Guided City Tour', value: 'tour' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST FLICK WITH WAND (EXPLODE!)', value: 'wand' }] : []),
                { label: 'Got it, Flick', value: 'ok' },
              ],
            },
          ]);

          if (ch === 'livy_tip' && isCh3) {
            store.game.chapter = 3;
            store.game.flags.livyRecommended = true;
            audio.playSaveChime();
            modals.showSaveToast('★ CHAPTER III: PATH TO LIVY’S MANSION UNLOCKED!');
            await dialogue.say([
              {
                speaker: 'FLICK (CITY GUIDE)',
                portrait: 'firefly_folk',
                mood: 'shocked',
                voice: 'firefly',
                text: 'Listen close—for {magenta}CHAPTER III{/}, you {red}MUST{/} find {magenta}LIVY{/}! Nobody survives the Root Queen inside the Emerald Rift without her blades.',
              },
              {
                speaker: 'FLICK (CITY GUIDE)',
                portrait: 'firefly_folk',
                mood: 'neutral',
                voice: 'firefly',
                text: 'She lives right here in Firefly City inside a {gold}hidden mansion behind the trees{/} in the {cyan}far NORTH-EAST corner{/} past Hollis’s Clocks! Now that you’re in Chapter III and I’ve vouched for you, the secret trail behind the trees is wide open!',
              },
            ]);
            store.addJournal('CHAPTER III MANDATORY QUEST: Flick recommended finding LIVY—hidden in a mansion behind the north-east trees of Firefly City!');
          } else if (ch === 'tour') {
            await runCutscene('ch2_guide_welcome');
          } else if (ch === 'wand') {
            await handleCitizenViolence({ mode: 'wand', npcId: 'ff_flick', displayName: 'Flick', sprite: 'firefly_folk', x: 265, y: 785, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- PIP (THE RECOMMENDED CHAPTER II CREW PARTNER!) ---
      {
        id: 'ff_pip',
        sprite: 'firefly_folk',
        x: 920,
        y: 805,
        prompt: 'TALK TO PIP (RECRUIT!)',
        condition: (st) => !st.isNpcKilled('ff_pip') && !st.hasFriend('ff_pip'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'PIP (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Hey, you’re the outsiders taking on {red}The Gilded Mayor{/} at the Lantern Spire! Glimmer’s got {magenta}Magic Wands{/}, {cyan}Potions & Swords{/} up northwest—and I know every shortcut into the Spire! Let me join your crew!',
              choices: [
                { label: '★ BEFRIEND PIP (ADD TO CREW!)', value: 'friend' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST PIP WITH WAND (EXPLODE!)', value: 'wand' }] : []),
                { label: '⚔ Attack Pip', value: 'fight' },
                { label: 'Maybe later, Pip', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'friend') {
            const joined = await recruitFriend({
              friend: {
                id: 'ff_pip',
                name: 'Pip',
                sprite: 'firefly_folk',
                portrait: 'firefly_folk',
                voice: 'firefly',
                atk: 10,
                moveName: 'Firefly Spark Burst',
                color: '#ffcf56',
                joinLine: 'YAY!! I’m officially your partner! Let’s head EAST down Main Boulevard to the Lantern Spire and take down Mayor Vane!',
              },
              store,
              dialogue,
              world,
            });
            if (joined) {
              store.addJournal('CHAPTER II: Befriended Pip! The East Gate to the Lantern Spire is now open!');
            }
          } else if (ch === 'wand' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_pip', displayName: 'Pip', sprite: 'firefly_folk', goldReward: 24, x: 920, y: 805, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- LUMA (FIREFLY-FOLK RESIDENT — Hints at Spire in Ch II & Livy ONLY in Ch III!) ---
      {
        id: 'ff_luma',
        sprite: 'firefly_folk',
        x: 1185,
        y: 775,
        prompt: 'TALK TO LUMA',
        condition: (st) => !st.isNpcKilled('ff_luma'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const isCh3 = store.game.chapter >= 3 || store.game.flags.chapter2Complete;
          const ch = await dialogue.say([
            {
              speaker: 'LUMA (FIREFLY-FOLK)',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: isCh3
                ? 'Everyone’s whispering about the {magenta}Emerald Rift{/} opening up north of the Spire! Talk to {cyan}Flick{/} or {gold}Granny Wick{/} so they recommend {magenta}Livy{/} to you!'
                : 'I love our green forest city—except for {red}Mayor Vane{/} hoarding all the light in the east {gold}Lantern Spire{/}. Pip’s been dying to team up with someone brave enough to march in there!',
              choices: [
                { label: 'Good to know', value: 'ok' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST LUMA WITH WAND (EXPLODE!)', value: 'wand' }] : []),
                { label: '⚔ Attack Luma', value: 'fight' },
              ],
            },
          ]);
          if (ch === 'wand' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_luma', displayName: 'Luma', sprite: 'firefly_folk', goldReward: 25, x: 1185, y: 775, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- TIN-HAT BARNABY (CRAZY STREET LOCAL!) ---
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
              text: 'THE STREETLAMPS ARE RECORDING OUR TAX FRAUD!! MY TIN FUNNEL MAKES ME INVINCIBLE!! THE MAYOR HAS LASER BEANS IN HIS HAT!!',
              choices: [
                { label: 'Sure thing, Barnaby...', value: 'ok' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST BARNABY WITH WAND (EXPLODE!)', value: 'wand' }] : []),
                { label: '⚔ Fight Barnaby', value: 'fight' },
              ],
            },
          ]);
          if (ch === 'wand' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_barnaby', displayName: 'Tin-Hat Barnaby', sprite: 'firefly_crazy', enemyKey: 'firefly_crazy', goldReward: 30, x: 1475, y: 780, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- OLD CINDER (HOMELESS STREET LOCAL!) ---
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
                ? 'Bless you, kid. Spend that 35 G from Hollis’s loose plank on a {magenta}Magic Wand{/} or Sword at Glimmer’s!'
                : 'Spare {gold}5 Gold{/} for an old bastard sleeping by a burn barrel? I’ll trade you a juicy city secret!',
              choices: [
                ...(!store.game.flags.helpedCinder ? [{ label: 'Give 5 G to Old Cinder', value: 'give' }] : []),
                ...(store.hasWand() ? [{ label: '🪄 BLAST OLD CINDER (EXPLODE!)', value: 'wand' }] : []),
                { label: 'Leave Him Be', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'give' && (store.game.player.gold || 0) >= 5) {
            store.addGold(-5);
            store.game.flags.helpedCinder = true;
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([{ speaker: 'OLD CINDER', portrait: 'firefly_homeless', voice: 'homeless', text: 'Damn, thanks! Hollis hides {gold}35 G{/} under a loose plank inside his Clock Parlor up northeast!' }]);
          } else if (ch === 'wand') {
            await handleCitizenViolence({ mode: 'wand', npcId: 'ff_cinder', displayName: 'Old Cinder', sprite: 'firefly_homeless', goldReward: 15, x: 685, y: 1038, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },

      // --- HAZE (RED-EYED BACK-ALLEY SIMMILS DEALER CHILLING BY THE TREE!) ---
      {
        id: 'ff_haze',
        sprite: 'simmils_dealer',
        x: 356,
        y: 952,
        prompt: 'TALK TO HAZE (BY THE TREE)',
        condition: (st) => !st.isNpcKilled('ff_haze'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const gold = store.game.player.gold || 0;
          const hasPip = store.hasFriend('ff_pip');
          const hasLivy = store.hasFriend('ff_livy');

          if (!store.game.flags.metHaze) {
            store.game.flags.metHaze = true;
            const introLines = [
              {
                speaker: 'HAZE (BACK-ALLEY DEALER)',
                portrait: 'simmils_dealer',
                mood: 'neutral',
                voice: 'stoner',
                text: 'Pssst... yo. Yo! Over here by the tree, man. Heheheh... you guys look stressed as hell. Wanna buy some {cyan}Simmils{/}?',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'shocked',
                voice: 'marlowe',
                text: 'First of all, your eyes are glowing redder than a goddamn brake light. Second of all... what the hell are {cyan}Simmils{/}?',
              },
            ];
            if (hasPip) {
              introLines.push({
                speaker: 'PIP',
                portrait: 'firefly_folk',
                mood: 'shocked',
                voice: 'firefly',
                text: 'Wait—yeah, what even IS a Simmil?! Sounds like a weird glowing vegetable!',
              });
            }
            if (hasLivy) {
              introLines.push({
                speaker: 'LIVY',
                portrait: 'livy',
                mood: 'smirk',
                voice: 'rowan',
                text: 'Oh boy. Go ahead and tell the rookies what you’re pushing behind the trees, Haze.',
              });
            }
            introLines.push(
              {
                speaker: 'HAZE (BACK-ALLEY DEALER)',
                portrait: 'simmils_dealer',
                mood: 'neutral',
                voice: 'stoner',
                text: 'Maaaan, don’t act brand new! {gold}Simmils{/}—it’s basically {cyan}mythical weed{/}, bro! Grown off the bioluminescent roots right behind the Lantern Spire! One hit and you can hear colors argue about rent!',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: '...You are literally leaning against a tree fifty feet from the Firefly Police Precinct trying to sell us magical back-alley weed.',
              },
              {
                speaker: 'HAZE (BACK-ALLEY DEALER)',
                portrait: 'simmils_dealer',
                mood: 'neutral',
                voice: 'stoner',
                text: 'Ay man, don’t look at me like that—{gold}it’s legal here!{/} Firefly City Ordinance 420-B! Only reason I chill out by this tree is ’cause my landlord said my apartment smells like "an enchanted reggae bonfire."',
              },
              {
                speaker: 'HAZE (BACK-ALLEY DEALER)',
                portrait: 'simmils_dealer',
                mood: 'neutral',
                voice: 'stoner',
                text: 'Relax, bro—eighteen gold a bag, restores {cyan}36 HP{/}, and calms your nerves when giant forest freaks try to eat your face. You want some {gold}Simmils{/} or what?',
              }
            );
            await dialogue.say(introLines);
            store.addJournal('CHAPTER II: Met Haze chilling by a back-alley tree in Firefly City—selling "Simmils" (mythical weed). He swears it’s legal here.');
          }

          const ch = await dialogue.say([
            {
              speaker: 'HAZE (BACK-ALLEY DEALER)',
              portrait: 'simmils_dealer',
              mood: 'neutral',
              voice: 'stoner',
              text: `Heheheh... what’s the move, my guy? Fresh mythical {cyan}Simmils{/} straight off the root—only {gold}18 G{/} a bag! (You have ${gold} G)`,
              choices: [
                { label: `🌿 Buy Bag of Simmils (18 G — +36 HP)`, value: 'buy' },
                { label: '💬 Chat ("Are you okay, dude?")', value: 'joke' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST HAZE WITH WAND (EXPLODE!)', value: 'wand' }] : []),
                { label: '⚔ Fight Haze', value: 'fight' },
                { label: 'Nah, stay chill', value: 'ok' },
              ],
            },
          ]);

          if (ch === 'buy') {
            if ((store.game.player.gold || 0) >= 18) {
              store.addGold(-18);
              store.addItem('simmils', 1);
              audio.playCoin();
              world.updateHUD();
              modals.showSaveToast('🌿 BOUGHT BAG OF SIMMILS! (+36 HP ITEM)');
              await dialogue.say([
                {
                  speaker: 'HAZE (BACK-ALLEY DEALER)',
                  portrait: 'simmils_dealer',
                  mood: 'neutral',
                  voice: 'stoner',
                  text: 'Pleasure doing business, my guy! Ay man, don’t look at me like that—{gold}it’s legal here!{/} Don’t burn through the whole bag in one boss fight... or do, I ain’t your dad. Heheheh...',
                },
              ]);
            } else {
              await dialogue.say([
                {
                  speaker: 'HAZE (BACK-ALLEY DEALER)',
                  portrait: 'simmils_dealer',
                  mood: 'neutral',
                  voice: 'stoner',
                  text: 'Whoa bro, you’re short on {gold}18 G{/}! Even mythical woodland weed ain’t free in this economy—come back when your pockets jingle!',
                },
              ]);
            }
          } else if (ch === 'joke') {
            const jokes = [
              'Bro, I’ve been staring at this tree for three hours and I swear it owes me twelve bucks. Also don’t tell Officer Spark, he already bought half my Tuesday harvest for his night shift.',
              'Ay man, don’t look at me like that—it’s legal here! The Mayor tried to ban Simmils once and the whole city council forgot where the courthouse was for a week.',
              'Wait... did that glowing mushroom just flip me off, or did this batch hit way harder than I thought? Heheheh... definitely the batch.',
              'Everybody’s running around swinging swords and blasting magic wands, and I’m just vibing with my emotional-support pine tree. Tell me who’s really winning at life, man.',
            ];
            const idx = (store.game.flags.hazeJokeIdx || 0) % jokes.length;
            store.game.flags.hazeJokeIdx = idx + 1;
            await dialogue.say([
              {
                speaker: 'HAZE (BACK-ALLEY DEALER)',
                portrait: 'simmils_dealer',
                mood: 'neutral',
                voice: 'stoner',
                text: jokes[idx],
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: '...Honestly? Hard to argue with him. We’re fighting nightmare root-gods and this guy’s living rent-free under a pine tree.',
              },
            ]);
          } else if (ch === 'wand' || ch === 'fight') {
            await handleCitizenViolence({
              mode: ch,
              npcId: 'ff_haze',
              displayName: 'Haze',
              sprite: 'simmils_dealer',
              enemyKey: 'simmils_dealer',
              goldReward: 28,
              x: 356,
              y: 952,
              roomId: 'firefly_city',
              store,
              dialogue,
              world,
              startBattle,
            });
          } else {
            await dialogue.say([
              {
                speaker: 'HAZE (BACK-ALLEY DEALER)',
                portrait: 'simmils_dealer',
                mood: 'neutral',
                voice: 'stoner',
                text: 'Aight, stay chill, stay hydrated, and don’t let the Mayor harsh your vibe, man!',
              },
            ]);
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
              text: 'Keep any {magenta}Magic Wands{/} tucked safely in your inventory unless you want every constable in Firefly City hunting you down.',
              choices: [
                { label: 'Just Passing Through', value: 'ok' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST OFFICER SPARK (EXPLODE!)', value: 'wand' }] : []),
                { label: '⚔ Attack Police Officer', value: 'fight' },
              ],
            },
          ]);
          if (ch === 'wand' || ch === 'fight') {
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
                ...(store.hasWand() ? [{ label: '🪄 BLAST CONSTABLE BOLT (EXPLODE!)', value: 'wand' }] : []),
                { label: '⚔ Attack Constable', value: 'fight' },
              ],
            },
          ]);
          if (ch === 'wand' || ch === 'fight') {
            await handleCitizenViolence({ mode: ch, npcId: 'ff_cop_east', displayName: 'Constable Bolt', sprite: 'firefly_cop', enemyKey: 'firefly_cop', goldReward: 42, wantedDelta: 2, x: 1255, y: 1090, roomId: 'firefly_city', store, dialogue, world, startBattle });
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 1860, h: 175 },
      // North-east tree wall blocks hidden mansion path UNTIL CHAPTER III + recommendation!
      { x: 1860, y: 0, w: 240, h: 175, condition: (st) => !(st.game.chapter >= 3 && st.game.flags.livyRecommended) },
      // South wall splits cleanly around the separate SOUTH MISSION EXIT (x: 965..1135)!
      { x: 0, y: 1410, w: 965, h: 150 },
      { x: 1135, y: 1410, w: 965, h: 150 },
      { x: 0, y: 0, w: 85, h: 705 },
      { x: 0, y: 865, w: 85, h: 695 },
      // East wall leaves Main Boulevard exit ALWAYS open to the Lantern Spire!
      { x: 2010, y: 310, w: 90, h: 395 },
      { x: 2010, y: 865, w: 90, h: 695 },
      { x: 2010, y: 0, w: 90, h: 310, condition: (st) => !(st.game.chapter >= 3 && st.game.flags.livyRecommended) },
      // 5 House footprints with open walkable front doors!
      { x: 320, y: 270, w: 105, h: 148 }, { x: 485, y: 270, w: 105, h: 148 }, { x: 425, y: 270, w: 60, h: 105 },
      { x: 917, y: 220, w: 106, h: 158 }, { x: 1077, y: 220, w: 106, h: 158 }, { x: 1020, y: 220, w: 60, h: 112 },
      { x: 1588, y: 272, w: 88, h: 146 }, { x: 1734, y: 272, w: 88, h: 146 }, { x: 1676, y: 272, w: 58, h: 104 },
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
      // EXIT 1: EAST BOULEVARD GATE -> LANTERN SPIRE (NEXT MISSION LEADING TO CHAPTER III!)
      {
        x: 2022,
        y: 715,
        w: 62,
        h: 145,
        toRoom: 'lantern_spire',
        toX: 120,
        toY: 380,
        color: '#ffcf56',
        label: '▶ EAST GATE: NEXT MISSION → CH III',
      },
      // EXIT 2 (SEPARATE WAY OUT): SOUTH MISSION TRAIL -> LANTERN SPIRE (LEADING TO CHAPTER III!)
      {
        x: 970,
        y: 1465,
        w: 160,
        h: 80,
        toRoom: 'lantern_spire',
        toX: 320,
        toY: 610,
        color: '#63e6a8',
        label: '▼ SOUTH EXIT: NEXT MISSION → CH III',
      },
      // STRICTLY CHAPTER III ONLY: SECRET TRAIL BEHIND THE TREES -> LIVY'S MANSION!
      {
        x: 1875,
        y: 165,
        w: 120,
        h: 115,
        toRoom: 'livy_mansion_grounds',
        toX: 460,
        toY: 605,
        color: '#ff2ebd',
        label: '★ CH III: LIVY’S MANSION',
        condition: (st) => st.game.chapter >= 3 && st.game.flags.livyRecommended,
      },
    ],
    onEnter: ({ store, runCutscene }) => {
      if (store.game.chapter < 2) store.game.chapter = 2;
      store.game.flags.visitedFireflyCity = true;
      if (!store.game.flags.ch2GuideIntroSeen && store.game.chapter === 2) {
        runCutscene('ch2_guide_welcome');
      }
    },
  },

  // ==========================================================================
  // ZONE 9: CHAPTER II STORYLINE FINALE — THE LANTERN SPIRE (Bosses I & II!)
  // ==========================================================================
  lantern_spire: {
    id: 'lantern_spire',
    name: 'CH II — THE LANTERN SPIRE',
    width: 1240,
    height: 760,
    floorStyle: 'forest_city',
    musicMood: 'shrine',
    ambientTint: { r: 28, g: 52, b: 36 },
    sporePalette: ['#ffcf56', '#2cf4ff', '#ff2442'],
    paths: [
      { x: 40, y: 310, w: 1140, h: 140, r: 28, color: 'rgba(42, 38, 48, 0.94)', edgeColor: 'rgba(255, 207, 86, 0.45)' },
      { x: 540, y: 40, w: 160, h: 310, r: 24, color: 'rgba(32, 46, 40, 0.92)', edgeColor: 'rgba(99, 230, 168, 0.45)' },
      // South Mission Trail connecting directly from Firefly City's separate South Exit!
      { x: 245, y: 420, w: 150, h: 320, r: 24, color: 'rgba(42, 38, 48, 0.92)', edgeColor: 'rgba(99, 230, 168, 0.45)' },
    ],
    ruinCircles: [
      { x: 960, y: 380, rx: 140, ry: 95, color: 'rgba(255, 207, 86, 0.72)' },
    ],
    bloodTrails: [
      { x: 515, y: 360, rx: 16, ry: 7, rot: 0.25, bright: true },
    ],
    streetLamps: [
      { x: 320, y: 300 },
      { x: 640, y: 300 },
      { x: 840, y: 290 },
      { x: 1080, y: 290 },
    ],
    trees: [
      { x: 150, y: 150, scale: 1.3 },
      { x: 360, y: 155, scale: 1.25 },
      { x: 880, y: 145, scale: 1.3, rimColor: 'rgba(255, 207, 86, 0.5)' },
      { x: 1100, y: 160, scale: 1.3 },
      { x: 140, y: 610, scale: 1.3 },
      { x: 520, y: 625, scale: 1.25 },
      { x: 920, y: 615, scale: 1.3 },
    ],
    mushrooms: [
      { x: 220, y: 495, color: '#2cf4ff', scale: 1.15 },
      { x: 760, y: 490, color: '#ffcf56', scale: 1.2 },
    ],
    saveLanterns: [
      {
        x: 240,
        y: 335,
        isSave: true,
        prompt: 'SPIRE SAVE LANTERN',
        flavor: 'The Lantern Spire thrums with golden lightning ahead. {gold}(HP fully restored.){/}',
      },
    ],
    interactables: [
      // North Citadel Gate reminder until Chapter III + Livy + Grumblegut join!
      {
        x: 620,
        y: 115,
        prompt: 'SEALED SUNKEN CITADEL GATE',
        condition: (st) => !(st.game.chapter >= 3 && st.game.flags.livyJoined && st.game.flags.trollJoined),
        onInteract: async ({ store, dialogue }) => {
          if (!store.game.flags.chapter2Complete && store.game.chapter < 3) {
            await dialogue.say([
              {
                text: 'A towering emerald seal blocks the northern road. Defeat {gold}THE GILDED MAYOR{/} to the east first to unlock Chapter III!',
              },
            ]);
          } else if (!store.game.flags.livyJoined) {
            await dialogue.say([
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'shocked',
                voice: 'marlowe',
                text: 'The {magenta}Sunken Citadel{/} is wide open—and whatever’s howling inside will shred us unless we recruit {magenta}LIVY{/} first! Head back to Firefly City, ask {cyan}Flick{/} or {gold}Granny Wick{/} for her recommendation, and find her mansion behind the north-east trees!',
              },
            ]);
          } else {
            await dialogue.say([
              {
                speaker: 'LIVY',
                portrait: 'livy',
                mood: 'angry',
                voice: 'rowan',
                text: 'Hold up! Before we march into {magenta}THE SUNKEN CITADEL{/}, we need serious heavy muscle to carry our team! Head back west across Firefly City to the {gold}RICKETY TOLL BRIDGE{/} and {cyan}BEFRIEND GRUMBLEGUT THE BRIDGE TROLL{/}!',
              },
            ]);
          }
        },
      },
    ],
    npcs: [
      // CHAPTER II BOSS I: IRONCLAD WATCHMAN
      {
        id: 'ch2_watchman',
        sprite: 'watchman',
        x: 540,
        y: 380,
        prompt: 'FACE IRONCLAD WATCHMAN (BOSS)',
        condition: (st) => !st.game.flags.watchmanCleared,
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          await dialogue.say([
            {
              speaker: 'IRONCLAD WATCHMAN',
              portrait: 'watchman',
              mood: 'angry',
              voice: 'warden',
              text: 'HALT, TRESPASSERS! By order of {gold}The Gilded Mayor{/}, nobody climbs the Lantern Spire!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Don’t sweat it, Rowan! Attack together—we’ll crack his brass armor clean open!',
            },
          ]);
          const res = await startBattle('ironclad_watchman');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.watchmanCleared = true;
            world.updateHUD();
            await dialogue.say([
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: 'One down! {gold}The Gilded Mayor{/} is waiting straight ahead at the Spire Plaza!',
              },
            ]);
          }
        },
      },

      // CHAPTER II FINAL BOSS: THE GILDED MAYOR!
      {
        id: 'ch2_gilded_mayor',
        sprite: 'gilded_mayor',
        x: 960,
        y: 380,
        prompt: 'FACE THE GILDED MAYOR (CH II BOSS)',
        condition: (st) => !st.game.flags.mayorDefeated,
        onInteract: async ({ store, dialogue, world, startBattle, endChapter }) => {
          await dialogue.say([
            {
              speaker: 'THE GILDED MAYOR',
              portrait: 'gilded_mayor',
              mood: 'angry',
              voice: 'sovereign',
              text: 'SO YOU’RE THE LITTLE PESTS STIRRING UP MY FOREST CITY! I built these golden walls to keep the {magenta}Sunken Citadel & Emerald Rift{/} sealed—and I won’t let some stray outsiders ruin my crown!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: 'You’ve been bleeding Firefly City dry for years, you masked bastard! Rowan—FINISH HIM!',
            },
          ]);

          const res = await startBattle('gilded_mayor');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.mayorDefeated = true;
            store.game.flags.chapter2Complete = true;
            store.game.chapter = 3;
            store.markPreviousChapterBossesCleared(3);
            store.unlockChapter(3);
            audio.playSaveChime();
            store.addJournal('CHAPTER II COMPLETE: Defeated The Gilded Mayor at the Lantern Spire! Unlocked Chapter III!');
            world.autoSave(false);

            await dialogue.say([
              {
                speaker: 'THE GILDED MAYOR',
                portrait: 'gilded_mayor',
                mood: 'shocked',
                voice: 'sovereign',
                text: '...Fools... now that my spire-lock is broken, the {magenta}Sunken Citadel{/} north of here is waking up... if you want to survive {gold}Chapter III{/}, ask Flick about {magenta}Livy{/}...',
              },
            ]);

            if (endChapter) {
              endChapter({
                chapter: 2,
                title: 'END OF CHAPTER II — FIREFLY CITY',
                body: `You and your crew conquered the Lantern Spire and ${
                  res.outcome === 'killed' ? 'shattered' : 'humbled'
                } The Gilded Mayor! Chapter III ("The Shadow Behind the Pines") is now PERMANENTLY UNLOCKED!`,
              });
            }
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 530, h: 215 },
      { x: 710, y: 0, w: 530, h: 215 },
      { x: 530, y: 0, w: 180, h: 120, condition: (st) => !(st.game.chapter >= 3 && st.game.flags.livyJoined && st.game.flags.trollJoined) },
      // South wall splits cleanly around the South Trail back to Firefly City!
      { x: 0, y: 540, w: 240, h: 220 },
      { x: 400, y: 540, w: 840, h: 220 },
      { x: 1170, y: 0, w: 70, h: 760 },
      // Watchman blocks eastern plaza until defeated/spared!
      { x: 525, y: 270, w: 55, h: 220, condition: (st) => !st.game.flags.watchmanCleared },
    ],
    portals: [
      {
        x: 16,
        y: 315,
        w: 58,
        h: 130,
        toRoom: 'firefly_city',
        toX: 1945,
        toY: 785,
        color: '#2cf4ff',
        label: '◀ FIREFLY CITY (EAST GATE)',
      },
      {
        x: 250,
        y: 675,
        w: 140,
        h: 65,
        toRoom: 'firefly_city',
        toX: 1050,
        toY: 1365,
        color: '#63e6a8',
        label: '▼ FIREFLY CITY (SOUTH TRAIL)',
      },
      // CHAPTER III BIG ZONE PORTAL -> THE SUNKEN CITADEL (OPENS AFTER RECRUITING LIVY + GRUMBLEGUT!)
      {
        x: 555,
        y: 18,
        w: 130,
        h: 64,
        toRoom: 'ch3_sunken_citadel',
        toX: 840,
        toY: 1160,
        color: '#63e6a8',
        label: '▲ CH III: THE SUNKEN CITADEL',
        condition: (st) => st.game.chapter >= 3 && st.game.flags.livyJoined && st.game.flags.trollJoined,
      },
    ],
  },

  // ==========================================================================
  // INTERIOR 1: GLIMMER'S POTIONS, MAGIC WANDS & SWORDS SHOP
  // ==========================================================================
  firefly_shop: {
    id: 'firefly_shop',
    name: 'GLIMMER’S POTIONS, WANDS & SWORDS',
    width: 760,
    height: 560,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 28, g: 22, b: 14 },
    sporePalette: ['#ffcf56', '#2cf4ff', '#ff2ebd'],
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
        prompt: 'SHOP — POTIONS, WANDS & SWORDS',
        condition: (st) => !st.isNpcKilled('ff_glimmer'),
        onInteract: async ({ store, dialogue, world, startBattle }) => {
          const ch = await dialogue.say([
            {
              speaker: 'GLIMMER (SHOPKEEPER)',
              portrait: 'firefly_shop',
              mood: 'neutral',
              voice: 'shopkeeper',
              text: 'Welcome to {cyan}Glimmer’s{/}! Stock up on bubbling {red}Potions{/}, explosive {magenta}Magic Wands{/} (stored cleanly inside your Inventory!), forged {cyan}Swords{/}, and armor!',
              choices: [
                { label: '◈ BUY POTIONS, WANDS & SWORDS', value: 'shop' },
                ...(store.hasWand() ? [{ label: '🪄 BLAST GLIMMER WITH WAND (EXPLODE!)', value: 'wand' }] : []),
                { label: 'Leave', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'shop') {
            shop.open({ onClose: () => world.updateHUD() });
          } else if (ch === 'wand') {
            store.game.flags.robbedShop = true;
            await handleCitizenViolence({ mode: 'wand', npcId: 'ff_glimmer', displayName: 'Glimmer', sprite: 'firefly_shop', goldReward: 65, wantedDelta: 2, x: 380, y: 205, roomId: 'firefly_shop', store, dialogue, world, startBattle });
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
  // INTERIOR 2: GRANNY WICK'S COTTAGE (Recommends LIVY STRICTLY in Chapter III!)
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
          const isCh3 = store.game.chapter >= 3 || store.game.flags.chapter2Complete;
          const ch = await dialogue.say([
            {
              speaker: 'GRANNY WICK',
              portrait: 'firefly_elder',
              mood: 'neutral',
              voice: 'firefly',
              text: isCh3
                ? 'You beat Mayor Vane and made it to {magenta}Chapter III{/}! Want hot stew—or ready for me to recommend {magenta}LIVY{/} and show you her hidden mansion behind the trees?'
                : 'Come right in, dears! Want a hot bowl of mushroom stew before you head east to the {gold}Lantern Spire{/}?',
              choices: [
                { label: 'Eat Hot Stew (Full HP)', value: 'heal' },
                ...(isCh3 && !store.game.flags.livyRecommended
                  ? [{ label: '★ Ask Where Livy Lives (Ch III Quest!)', value: 'livy_tip' }]
                  : []),
                ...(store.hasWand() ? [{ label: '🪄 BLAST GRANNY WICK (EXPLODE!)', value: 'wand' }] : []),
                { label: 'Thanks, Granny', value: 'ok' },
              ],
            },
          ]);
          if (ch === 'heal') {
            store.game.player.hp = store.game.player.maxHp;
            audio.playHeal();
            world.updateHUD();
            await dialogue.say([{ text: 'Warm stew fills your belly. {gold}HP fully restored!{/}' }]);
          } else if (ch === 'livy_tip' && isCh3) {
            store.game.chapter = 3;
            store.game.flags.livyRecommended = true;
            audio.playSaveChime();
            modals.showSaveToast('★ SECRET PATH TO LIVY’S MANSION UNLOCKED!');
            await dialogue.say([
              {
                speaker: 'GRANNY WICK',
                portrait: 'firefly_elder',
                voice: 'firefly',
                text: 'You MUST recruit {magenta}LIVY{/} for Chapter III! Slip behind the trees in the {cyan}far NORTH-EAST corner{/} of Firefly City—tell her Granny Wick sent you and her mansion doors will open right up!',
              },
            ]);
            store.addJournal('CHAPTER III MANDATORY QUEST: Granny Wick recommended LIVY—hidden in a mansion behind the north-east trees of Firefly City!');
          } else if (ch === 'wand') {
            await handleCitizenViolence({ mode: 'wand', npcId: 'ff_granny', displayName: 'Granny Wick', sprite: 'firefly_elder', goldReward: 26, wantedDelta: 2, x: 385, y: 250, roomId: 'house_granny', store, dialogue, world, startBattle });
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
                ...(store.hasWand() ? [{ label: '🪄 BLAST HOLLIS (EXPLODE!)', value: 'wand' }] : []),
              ],
            },
          ]);
          if (ch === 'wand') {
            await handleCitizenViolence({ mode: 'wand', npcId: 'ff_hollis', displayName: 'Clockmaker Hollis', sprite: 'firefly_folk', goldReward: 32, x: 390, y: 255, roomId: 'house_clockmaker', store, dialogue, world, startBattle });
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
                ...(store.hasWand() ? [{ label: '🪄 BLAST MAGS (EXPLODE!)', value: 'wand' }] : []),
              ],
            },
          ]);
          if (ch === 'wand') {
            await handleCitizenViolence({ mode: 'wand', npcId: 'ff_mags', displayName: 'Cackling Mags', sprite: 'firefly_crazy', goldReward: 28, x: 245, y: 310, roomId: 'house_boarding', store, dialogue, world, startBattle });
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
                : 'Welcome to the Firefly Precinct. Keep your Magic Wands packed away and we won’t have a problem.',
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
  // (STRICTLY LOCKED UNTIL CHAPTER III! Mansion door won't open in Ch II!)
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
    interactables: [
      // Hard safety lock on Livy's front door if somehow visited before Chapter III!
      {
        x: 460,
        y: 365,
        prompt: 'LOCKED MANSION DOOR (CH III)',
        condition: (st) => st.game.chapter < 3,
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: 'The heavy mahogany doors are bolted shut from inside. {magenta}(You cannot enter Livy’s Mansion until you reach Chapter III!){/}',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 145 },
      { x: 0, y: 0, w: 85, h: 700 },
      { x: 835, y: 0, w: 85, h: 700 },
      { x: 0, y: 635, w: 380, h: 65 },
      { x: 540, y: 635, w: 380, h: 65 },
      // Mansion footprint (door stays sealed if chapter < 3!)
      { x: 280, y: 145, w: 150, h: 205 },
      { x: 490, y: 145, w: 150, h: 205 },
      { x: 430, y: 145, w: 60, h: 155 },
      { x: 430, y: 300, w: 60, h: 55, condition: (st) => st.game.chapter < 3 },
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
        condition: (st) => st.game.chapter >= 3,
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
        condition: (st) => st.game.chapter >= 3 && !st.game.flags.livyJoined && !st.hasFriend('ff_livy'),
        onInteract: async ({ store, dialogue, world }) => {
          store.game.chapter = 3;
          await dialogue.say([
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'neutral',
              voice: 'rowan',
              text: '...Well damn. Somebody actually made it to Chapter III and found my mansion behind the trees. Who sent you—Flick or Granny Wick?',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'They said you’re the baddest fighter in the whole valley and that the {magenta}Root Queen{/} inside the Emerald Rift will shred us without you.',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'neutral',
              voice: 'rowan',
              text: 'Heh. Damn right they did. Hold up though—we’re NOT rushing straight at the Root Queen yet! There’s a massive ruined citadel crawling with monsters between us and her!',
            },
          ]);

          store.game.flags.livyJoined = true;
          await recruitFriend({
            friend: {
              id: 'ff_livy',
              name: 'Livy',
              sprite: 'livy',
              portrait: 'livy',
              voice: 'rowan',
              atk: 15,
              moveName: 'Twin-Blade Crimson Rush',
              color: '#ff2442',
              joinLine: store.game.flags.trollJoined
                ? 'Hell yeah—you already recruited Grumblegut too?! Let’s march north past the Lantern Spire into THE SUNKEN CITADEL!'
                : 'Before we storm THE SUNKEN CITADEL north of the Lantern Spire, we need an insanely strong tank to carry our team! Head back west across Firefly City to the RICKETY TOLL BRIDGE and BEFRIEND GRUMBLEGUT THE BRIDGE TROLL!',
            },
            store,
            dialogue,
            world,
          });
          store.addJournal(
            store.game.flags.trollJoined
              ? 'CHAPTER III: Recruited Livy! Both Livy & Grumblegut are ready—head north of Lantern Spire into THE SUNKEN CITADEL!'
              : 'CHAPTER III: Recruited Livy! Next job: backtrack west across Firefly City to the Rickety Toll Bridge and befriend GRUMBLEGUT THE BRIDGE TROLL!'
          );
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

  // ==========================================================================
  // ZONE 10: CHAPTER III MASSIVE ZONE — THE SUNKEN CITADEL (1680x1260!)
  //   • Huge Ancient Emerald Woodland Ruins BEFORE The Root Queen!
  //   • Beat 1: Vine-Reaper Ambush -> Marlowe Stabbed Through The Heart
  //     (blood hits camera screen + 10s silence + "Oh shit... I forgot.")
  //   • Beat 2: Gameplay-Style God-Blessed Backstory Flashback!
  //   • Beat 3: Two Terrifying Mini-Bosses -> Marlowe steps in:
  //     "I got this." -> "You don't exist." -> THEY DISAPPEAR!
  // ==========================================================================
  ch3_sunken_citadel: {
    id: 'ch3_sunken_citadel',
    name: 'CH III — THE SUNKEN CITADEL',
    width: 1680,
    height: 1260,
    floorStyle: 'forest_city',
    musicMood: 'canopy',
    ambientTint: { r: 16, g: 58, b: 42 },
    sporePalette: ['#63e6a8', '#ffcf56', '#2cf4ff', '#ff2ebd'],
    paths: [
      // Grand North-South Temple Promenade
      { x: 730, y: 50, w: 220, h: 1190, r: 28, color: 'rgba(34, 38, 46, 0.94)', edgeColor: 'rgba(99, 230, 168, 0.48)' },
      // Lower East-West Sanctuary Courtyard (Ambush Arena & Side Wings!)
      { x: 180, y: 740, w: 1320, h: 190, r: 26, color: 'rgba(36, 40, 50, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.38)' },
      // Upper East-West Reliquary Terrace (Prophecy Monoliths!)
      { x: 250, y: 390, w: 1180, h: 155, r: 24, color: 'rgba(32, 34, 48, 0.92)', edgeColor: 'rgba(158, 91, 255, 0.4)' },
    ],
    ruinCircles: [
      { x: 840, y: 840, rx: 145, ry: 92, color: 'rgba(255, 36, 66, 0.62)' },
      { x: 840, y: 545, rx: 125, ry: 78, color: 'rgba(255, 207, 86, 0.68)' },
      { x: 840, y: 270, rx: 135, ry: 82, color: 'rgba(158, 91, 255, 0.72)' },
    ],
    bloodTrails: [
      { x: 840, y: 855, rx: 24, ry: 10, rot: 0.15, bright: true, drops: [[18, -8, 4], [-22, 10, 3]] },
      { x: 810, y: 570, rx: 18, ry: 7, rot: -0.2, bright: true },
    ],
    props: [
      { kind: 'monolith', x: 350, y: 455 },
      { kind: 'monolith', x: 1330, y: 455 },
      { kind: 'monolith', x: 270, y: 815 },
      { kind: 'monolith', x: 1410, y: 815 },
    ],
    streetLamps: [
      { x: 710, y: 1070 },
      { x: 970, y: 1070 },
      { x: 700, y: 740 },
      { x: 980, y: 740 },
      { x: 700, y: 440 },
      { x: 980, y: 440 },
      { x: 710, y: 185 },
      { x: 970, y: 185 },
    ],
    trees: [
      { x: 130, y: 180, scale: 1.45, rimColor: 'rgba(99, 230, 168, 0.5)' },
      { x: 460, y: 180, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.45)' },
      { x: 1220, y: 180, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.45)' },
      { x: 1550, y: 180, scale: 1.45, rimColor: 'rgba(99, 230, 168, 0.5)' },
      { x: 125, y: 600, scale: 1.35 },
      { x: 1555, y: 600, scale: 1.35 },
      { x: 135, y: 1080, scale: 1.4 },
      { x: 480, y: 1090, scale: 1.3 },
      { x: 1200, y: 1090, scale: 1.3 },
      { x: 1545, y: 1080, scale: 1.4 },
    ],
    mushrooms: [
      { x: 640, y: 980, color: '#63e6a8', scale: 1.25 },
      { x: 1040, y: 980, color: '#ffcf56', scale: 1.25 },
      { x: 520, y: 820, color: '#2cf4ff', scale: 1.15 },
      { x: 1160, y: 820, color: '#ff2ebd', scale: 1.15 },
      { x: 560, y: 455, color: '#ffcf56', scale: 1.2 },
      { x: 1120, y: 455, color: '#9e5bff', scale: 1.2 },
    ],
    saveLanterns: [
      {
        x: 685,
        y: 1095,
        isSave: true,
        prompt: 'CITADEL SAVE LANTERN',
        flavor: 'Ancient golden runes pulse beneath the mossy citadel stones. {gold}(HP restored.){/}',
      },
    ],
    interactables: [
      {
        x: 270,
        y: 830,
        prompt: 'ANCIENT GOD-BLESSING SHRINE',
        onInteract: async ({ store, dialogue, world }) => {
          store.game.player.hp = store.game.player.maxHp;
          audio.playHeal();
          world.updateHUD();
          await dialogue.say([
            {
              text: 'Carved in gold leaf: {gold}"Long ago, the God of the Woodlands chose ONE mortal traveler to become the Almighty Guider—immortal in body, sworn to shepherd every lost soul through the dark."{/} {cyan}(HP fully restored!){/}',
            },
          ]);
        },
      },
      {
        x: 1410,
        y: 830,
        prompt: 'CITADEL RELIQUARY STASH',
        onInteract: async ({ store, dialogue, world }) => {
          if (!store.game.flags.lootedCitadelStash) {
            store.game.flags.lootedCitadelStash = true;
            store.addGold(75);
            store.addItem('lantern_elixir', 1);
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([
              { text: 'Found {gold}75 GOLD{/} and a {cyan}Grand Lantern Elixir{/} hidden inside the crumbling reliquary!' },
            ]);
          } else {
            await dialogue.say([{ text: 'Just ancient carved moss and empty stone.' }]);
          }
        },
      },
      {
        x: 350,
        y: 470,
        prompt: 'READ PROPHECY MONOLITH (WEST)',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: '{gold}"Neither blade through the ribs nor spear through the heart can slay the Guider. Only a direct strike to the skull can break the God’s blessing."{/}',
            },
          ]);
        },
      },
      {
        x: 1330,
        y: 470,
        prompt: 'READ PROPHECY MONOLITH (EAST)',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: '{magenta}"When the Guider remembers their name, lesser nightmares cease to exist at a single spoken word."{/}',
            },
          ]);
        },
      },
    ],
    npcs: [
      // --- BEAT 1: ROOT QUEEN'S AMBUSH MINION -> MARLOWE STABBED THROUGH HEART + 10s DEATH + "OH SHIT... I FORGOT." + GAMEPLAY FLASHBACK! ---
      {
        id: 'ch3_ambush_minion',
        sprite: 'snare_maw',
        x: 840,
        y: 835,
        prompt: 'CONFRONT ROOT-REAPER ASSASSIN (CH III)',
        condition: (st) => !st.game.flags.marloweAmbushSeen,
        onInteract: async ({ store, dialogue, world, playCinematic }) => {
          await dialogue.say([
            {
              speaker: 'ROOT-REAPER ASSASSIN',
              portrait: 'root_queen',
              mood: 'angry',
              voice: 'sovereign',
              text: 'HSSSSS... THE QUEEN ORDERED THE LANTERN-BEARER’S HEART FIRST!!',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'angry',
              voice: 'troll',
              text: 'Hey ugly! You’re stepping in front of MY squad—WAIT, MARLOWE, BEHIND YOU!!',
            },
          ]);

          // CINEMATIC #1: STABBED STRAIGHT THROUGH THE HEART + BLOOD ON CAMERA SCREEN + 10s SILENCE + "OH SHIT... I FORGOT."
          if (playCinematic) {
            await playCinematic('ch3_marlowe_death');
          }

          // SHOCKED REACTIONS FROM LIVY & GRUMBLEGUT THE BRIDGE TROLL!
          await dialogue.say([
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: '...Oh shit... I forgot.',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'shocked',
              voice: 'rowan',
              text: 'WAIT WHAT THE ACTUAL FUCK?! YOU JUST GOT STABBED STRAIGHT THROUGH THE HEART!! BLOOD LITERALLY HIT THE AIR!! HOW ARE YOU STILL ALIVE?!',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'shocked',
              voice: 'troll',
              text: 'HOLD EVERYTHING!! I watched a jagged thorn-blade punch CLEAN through your chest! We stood over your dead body for ten whole seconds! Even a giant Bridge Troll can’t walk THAT off—HOW ARE YOU STILL ALIVE?!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'neutral',
              voice: 'marlowe',
              text: 'Heh... yeah, getting impaled finally knocked my memory loose. Sit tight—let me show you what happened to me long ago...',
            },
          ]);

          // CINEMATIC #2: GAMEPLAY-STYLE BACKSTORY FLASHBACK (BLESSED BY THE GOD -> ALMIGHTY GUIDER OF THE FOREST!)
          if (playCinematic) {
            await playCinematic('ch3_marlowe_flashback');
          }

          store.game.flags.marloweAmbushSeen = true;
          store.game.flags.marloweGodAwakened = true;
          audio.playSaveChime();
          world.updateHUD();
          world.autoSave(false);

          await dialogue.say([
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'So yeah... long ago the {gold}God of the Woodlands{/} blessed me and made me the {cyan}Almighty Guider of the Forest{/}. That’s why I always help lost travelers—and why I found you back in Chapter I, Rowan.',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'neutral',
              voice: 'marlowe',
              text: 'Problem was, the darkness gave me brain-fog and I completely forgot I had {gold}crazy god-level superpowers{/} this whole time. Oh—and I literally {red}cannot die unless something hits me square in the head{/}. Heart stabs just ruin my coat.',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'angry',
              voice: 'troll',
              text: 'ARE YOU KIDDING ME?! You could’ve helped curb-stomp EVERYTHING this whole time and you just FORGOT?!',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'smirk',
              voice: 'rowan',
              text: 'Oh, you are 100% taking point on the next couple mini-bosses guarding this Citadel, Mr. Almighty.',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Fair enough. Lead the way north, Rowan—watch what happens next.',
            },
          ]);
          store.addJournal('CHAPTER III: Marlowe survived a blade straight through the heart ("Oh shit... I forgot.") and remembered being blessed by the Forest God as the Almighty Guider—immortal unless hit in the head!');
        },
      },

      // --- BEAT 2: MINI-BOSS #1 (THE BRIAR EXECUTIONER) -> MARLOWE: "I got this." -> "You don't exist." -> DISAPPEARS! ---
      {
        id: 'ch3_miniboss_1',
        sprite: 'briar_executioner',
        x: 840,
        y: 545,
        prompt: 'FACE THE BRIAR EXECUTIONER (MINI-BOSS)',
        condition: (st) => !st.game.flags.citadelMiniboss1Erased,
        onInteract: async ({ store, dialogue, world }) => {
          await dialogue.say([
            {
              speaker: 'THE BRIAR EXECUTIONER',
              portrait: 'briar_executioner',
              mood: 'angry',
              voice: 'warden',
              text: 'KNEEL, MORTALS!! I AM THE {red}BRIAR EXECUTIONER{/}—TERROR OF THE SUNKEN CITADEL! MY GREATAXE HAS CLEAVED A HUNDRED HEROES IN TWO!!',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'angry',
              voice: 'troll',
              text: 'Ooh, big spiky bastard! Let me smash him—',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Hold on, guys. {gold}I got this.{/}',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: '{gold}{shake}You don’t exist.{/}',
            },
          ]);

          // BLINDING GOLDEN REALITY-ERASURE EFFECT -> MINI-BOSS INSTANTLY DISAPPEARS!
          world.triggerFlash('#ffcf56', 0.65);
          world.triggerShake(14, 0.45);
          audio.playBodyExplosion();
          store.game.flags.citadelMiniboss1Erased = true;
          world.nearestInteractable = null;
          if (world.promptEl) world.promptEl.classList.add('hidden');
          world.autoSave(false);
          modals.showSaveToast('✦ REALITY ERASED: THE BRIAR EXECUTIONER VANISHED!');

          await dialogue.say([
            {
              text: 'A blinding snap of golden starlight tears across the bridge. {gold}THE BRIAR EXECUTIONER glitches into dust and completely disappears from reality!{/}',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'shocked',
              voice: 'rowan',
              text: '...HE JUST DELETED A GIANT ARMORED MINI-BOSS IN THREE WORDS?!',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'shocked',
              voice: 'troll',
              text: 'Okay, yeah, I take it back—the little hat guy is INSANE.',
            },
          ]);
        },
      },

      // --- BEAT 3: MINI-BOSS #2 (THE ABYSSAL COLOSSUS) -> MARLOWE: "I got this." -> "You don't exist." -> DISAPPEARS! ---
      {
        id: 'ch3_miniboss_2',
        sprite: 'abyssal_colossus',
        x: 840,
        y: 270,
        prompt: 'FACE THE ABYSSAL COLOSSUS (MINI-BOSS)',
        condition: (st) => !st.game.flags.citadelMiniboss2Erased,
        onInteract: async ({ store, dialogue, world }) => {
          await dialogue.say([
            {
              speaker: 'THE ABYSSAL COLOSSUS',
              portrait: 'abyssal_colossus',
              mood: 'angry',
              voice: 'sovereign',
              text: 'THOUSANDS OF YEARS I HAVE GUARDED THE QUEEN’S INNER GATE! NO CREATURE IN THE WOODLANDS CAN SURVIVE MY VOID-CLAWS!!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Yeah, yeah, real scary speech. Step aside, Rowan. {gold}I got this.{/}',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: '{cyan}{shake}You don’t exist.{/}',
            },
          ]);

          // BLINDING GOLDEN-CYAN REALITY-ERASURE EFFECT -> SECOND MINI-BOSS DISAPPEARS!
          world.triggerFlash('#2cf4ff', 0.65);
          world.triggerShake(16, 0.5);
          audio.playBodyExplosion();
          store.game.flags.citadelMiniboss2Erased = true;
          world.nearestInteractable = null;
          if (world.promptEl) world.promptEl.classList.add('hidden');
          world.autoSave(false);
          modals.showSaveToast('✦ REALITY ERASED: THE ABYSSAL COLOSSUS VANISHED!');

          await dialogue.say([
            {
              text: 'With a casual flick of Marlowe’s wrist, {cyan}THE ABYSSAL COLOSSUS unravels into glowing sparks and vanishes completely!{/}',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'shocked',
              voice: 'troll',
              text: 'BWAHAHAHA!! NOT EVEN A SCRATCH ON US!!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'neutral',
              voice: 'marlowe',
              text: 'Alright—the north portal into {magenta}THE EMERALD RIFT{/} is wide open! Fair warning though: {red}The Root Queen{/} carries ancient anti-god thorns and aims straight for the head, so I can’t just erase her. We’re taking her down as a full squad!',
            },
          ]);
          store.addJournal('CHAPTER III: Marlowe casually erased both Citadel Mini-Bosses ("You don’t exist."). The portal to THE EMERALD RIFT is now open!');
        },
      },
    ],
    colliders: [
      // Outer walls (leaving South gate from Lantern Spire & North gate to Emerald Rift open)
      { x: 0, y: 0, w: 740, h: 120 },
      { x: 940, y: 0, w: 740, h: 120 },
      { x: 0, y: 0, w: 120, h: 1260 },
      { x: 1560, y: 0, w: 120, h: 1260 },
      { x: 0, y: 1185, w: 740, h: 75 },
      { x: 940, y: 1185, w: 740, h: 75 },
      // Story progression gates inside the Sunken Citadel (clear immediately as each beat finishes!)
      { x: 700, y: 775, w: 280, h: 42, condition: (st) => !st.game.flags.marloweAmbushSeen },
      { x: 700, y: 495, w: 280, h: 45, condition: (st) => !st.game.flags.citadelMiniboss1Erased },
      { x: 700, y: 215, w: 280, h: 45, condition: (st) => !st.game.flags.citadelMiniboss2Erased },
    ],
    portals: [
      {
        x: 760,
        y: 1190,
        w: 160,
        h: 60,
        toRoom: 'lantern_spire',
        toX: 620,
        toY: 130,
        color: '#ffcf56',
        label: '▼ LANTERN SPIRE',
      },
      {
        x: 760,
        y: 22,
        w: 160,
        h: 65,
        toRoom: 'ch3_emerald_rift',
        toX: 460,
        toY: 590,
        color: '#ff2ebd',
        label: '▲ THE EMERALD RIFT (FINAL BOSS)',
        condition: (st) => st.game.flags.citadelMiniboss2Erased,
      },
    ],
  },

  // ==========================================================================
  // ZONE 11: CHAPTER III FINAL ARENA — THE EMERALD RIFT (Boss: THE ROOT QUEEN!)
  // ==========================================================================
  ch3_emerald_rift: {
    id: 'ch3_emerald_rift',
    name: 'CH III — THE EMERALD RIFT',
    width: 920,
    height: 700,
    floorStyle: 'forest_city',
    musicMood: 'shrine',
    ambientTint: { r: 16, g: 54, b: 36 },
    sporePalette: ['#63e6a8', '#ff2ebd', '#ff2442'],
    paths: [
      { x: 370, y: 150, w: 180, h: 520, r: 30, color: 'rgba(26, 20, 34, 0.94)', edgeColor: 'rgba(255, 46, 189, 0.55)' },
    ],
    ruinCircles: [
      { x: 460, y: 260, rx: 165, ry: 105, color: 'rgba(99, 230, 168, 0.78)' },
    ],
    bloodTrails: [
      { x: 410, y: 390, rx: 22, ry: 9, rot: -0.2, bright: true },
      { x: 520, y: 350, rx: 16, ry: 7, rot: 0.3, bright: true },
    ],
    trees: [
      { x: 140, y: 170, scale: 1.45, rimColor: 'rgba(255, 46, 189, 0.55)' },
      { x: 780, y: 170, scale: 1.45, rimColor: 'rgba(255, 46, 189, 0.55)' },
      { x: 140, y: 480, scale: 1.35, rimColor: 'rgba(99, 230, 168, 0.5)' },
      { x: 780, y: 480, scale: 1.35, rimColor: 'rgba(99, 230, 168, 0.5)' },
    ],
    mushrooms: [
      { x: 260, y: 340, color: '#ff2ebd', scale: 1.3 },
      { x: 660, y: 340, color: '#63e6a8', scale: 1.3 },
    ],
    saveLanterns: [
      {
        x: 320,
        y: 530,
        isSave: true,
        prompt: 'RIFT SAVE LANTERN',
        flavor: 'Emerald lightning crackles above the Rift altar. {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'ch3_root_queen',
        sprite: 'root_queen',
        x: 460,
        y: 255,
        prompt: 'FACE THE ROOT QUEEN (CH III BOSS)',
        condition: (st) => !st.game.flags.rootQueenDefeated,
        onInteract: async ({ store, dialogue, world, startBattle, endChapter }) => {
          await dialogue.say([
            {
              speaker: 'THE ROOT QUEEN',
              portrait: 'root_queen',
              mood: 'angry',
              voice: 'sovereign',
              text: 'AT LAST... THE ALMIGHTY GUIDER, THE MANSION BLADE, AND EVEN THAT BRIDGE TROLL! MY ANTI-GOD THORNS WILL PIERCE YOUR SKULLS!!',
            },
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'angry',
              voice: 'troll',
              text: 'Try it, weed-queen! My spiked club’s got your name carved right into it!',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'angry',
              voice: 'rowan',
              text: 'Shut the hell up already! Rowan, Marlowe, Pip, Grumblegut—EVERYBODY HIT HER AT ONCE!',
            },
          ]);

          const res = await startBattle('root_queen');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.rootQueenDefeated = true;
            store.game.flags.chapter3Complete = true;
            audio.playSaveChime();
            store.addJournal('CHAPTER III COMPLETE: Rowan, Marlowe, Pip, Livy, and Grumblegut conquered The Root Queen in the Emerald Rift!');
            world.autoSave(false);

            await dialogue.say([
              {
                speaker: 'LIVY',
                portrait: 'livy',
                mood: 'neutral',
                voice: 'rowan',
                text: '...Damn. We actually pulled it off. Best goddamn crew in the Woodlands.',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: 'Sun’s finally breaking through the canopy. Come on, Rowan—let’s see what’s next.',
              },
            ]);

            if (endChapter) {
              endChapter({
                chapter: 3,
                title: 'END OF CHAPTER III — THE EMERALD RIFT',
                body: `Together with the awakened Marlowe, Pip, Livy, and Grumblegut the Bridge Troll, you ${
                  res.outcome === 'killed' ? 'shattered' : 'pacified'
                } The Root Queen and saved Firefly City from the Rift! All Chapters are unlocked and saved.`,
              });
            }
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 125 },
      { x: 0, y: 0, w: 125, h: 700 },
      { x: 795, y: 0, w: 125, h: 700 },
      { x: 0, y: 635, w: 375, h: 65 },
      { x: 545, y: 635, w: 375, h: 65 },
    ],
    portals: [
      {
        x: 380,
        y: 635,
        w: 160,
        h: 55,
        toRoom: 'ch3_sunken_citadel',
        toX: 840,
        toY: 135,
        color: '#63e6a8',
        label: '▼ SUNKEN CITADEL',
      },
    ],
  },
};
