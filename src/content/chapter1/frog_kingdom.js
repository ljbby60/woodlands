// ============================================================================
// WOODLANDS — CHAPTER IV: THE FALLEN & THE ROYAL FROG KINGDOM
//   • Zone 12: The Ashen Threshold (Cocky squad faces The Null Knight ->
//     Marlowe's "You don't exist." FAILS -> Both Grumblegut & Pip fall ->
//     Light of God shines -> Player MUST choose ONLY ONE to save ->
//     Unchosen friend slowly ascends to Heaven!)
//   • Zone 13: The Royal Frog Kingdom (Massive 2100x1560 opulent royal hub
//     where everybody is wealthy, royal & genuinely kind!)
//   • Walkable Royal Interiors & Side Areas:
//       - The Gilded Lily Apothecary (9,999 G basic potion! Never mocks you!)
//       - King Ribbert IV's Royal Throne Room (Royal Frog Blessing!)
//       - Chef Tadpole's Royal Tea Parlor (Free royal heal!)
//       - Lady Lilypad's Estate (Warm noble hospitality!)
//       - Royal Lily Gardens (Memorial Pond for your fallen friend!)
//   • Zone 14: The Void-Eater's Sanctum (Chapter IV Boss Rematch vs Null Knight!)
// ============================================================================

import { audio } from '../../engine/audio.js';
import { modals } from '../../engine/ui_modals.js';

export const FROG_KINGDOM_ROOMS = {
  // ==========================================================================
  // ZONE 12: CHAPTER IV OPENING — THE ASHEN THRESHOLD (TRAGEDY & CHOICE!)
  // ==========================================================================
  ch4_ashen_gate: {
    id: 'ch4_ashen_gate',
    name: 'CH IV — THE ASHEN THRESHOLD',
    width: 1040,
    height: 740,
    floorStyle: 'forest_city',
    musicMood: 'shrine',
    ambientTint: { r: 22, g: 16, b: 30 },
    sporePalette: ['#ff2442', '#ffcf56', '#9e5bff'],
    paths: [
      { x: 410, y: 40, w: 220, h: 660, r: 28, color: 'rgba(30, 28, 38, 0.94)', edgeColor: 'rgba(255, 207, 86, 0.35)' },
    ],
    ruinCircles: [
      { x: 520, y: 360, rx: 145, ry: 88, color: 'rgba(255, 36, 66, 0.65)' },
    ],
    bloodTrails: [
      { x: 520, y: 390, rx: 22, ry: 9, rot: 0.12, bright: true },
    ],
    streetLamps: [
      { x: 390, y: 530 },
      { x: 650, y: 530 },
      { x: 390, y: 240 },
      { x: 650, y: 240 },
    ],
    trees: [
      { x: 150, y: 170, scale: 1.4, rimColor: 'rgba(255, 36, 66, 0.4)' },
      { x: 890, y: 170, scale: 1.4, rimColor: 'rgba(255, 36, 66, 0.4)' },
      { x: 150, y: 530, scale: 1.35 },
      { x: 890, y: 530, scale: 1.35 },
    ],
    mushrooms: [
      { x: 310, y: 430, color: '#ff2442', scale: 1.15 },
      { x: 730, y: 430, color: '#9e5bff', scale: 1.15 },
    ],
    saveLanterns: [
      {
        x: 360,
        y: 600,
        isSave: true,
        prompt: 'ASHEN SAVE LANTERN',
        flavor: 'A cold wind blows ahead. Your squad laughs confidently—unaware of what waits north. {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'ch4_ashen_null_knight',
        sprite: 'null_knight',
        x: 520,
        y: 355,
        prompt: 'CONFRONT THE NULL KNIGHT (CH IV)',
        condition: (st) => !st.game.flags.ch4TragedySeen,
        onInteract: async ({ store, dialogue, world, playCinematic }) => {
          // Ensure Pip, Livy & Grumblegut are present for the emotional opening beat
          if (!store.hasFriend('ff_pip')) {
            store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
          }
          if (!store.hasFriend('ff_livy')) {
            store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
          }
          if (!store.hasFriend('ff_troll')) {
            store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
          }

          // Cocky pre-tragedy banter
          await dialogue.say([
            {
              speaker: 'GRUMBLEGUT THE BRIDGE TROLL',
              portrait: 'bridge_troll',
              mood: 'neutral',
              voice: 'troll',
              text: 'BWAHAHA! We just beat the Root Queen and now some skinny black-armor mini-boss thinks he can block the road?!',
            },
            {
              speaker: 'PIP',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Hehe, we’re basically unstoppable now! Hey Marlowe—do the cool god thing and make him disappear!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Heh. Easy money. Watch this, Rowan—',
            },
          ]);

          // CINEMATIC #1: MARLOWE'S POWERS FAIL -> BOTH GRUMBLEGUT & PIP FALL -> LIGHT OF GOD SHINES!
          if (playCinematic) {
            await playCinematic('ch4_tragedy');
          }

          // HEARTBREAKING CHOICE — 100% UP TO THE PLAYER!
          const savePick = await dialogue.say([
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'shocked',
              voice: 'marlowe',
              text: 'No... no, no, NO!! My powers didn’t work at all... we got so goddamn cocky and look what happened!!',
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'shocked',
              voice: 'rowan',
              text: 'Rowan—look up!! The {gold}Light of God{/} is shining straight over {cyan}Grumblegut{/} and {gold}Pip{/}!! We can only pull ONE of them back before the light closes!!',
            },
            {
              speaker: 'VOICE OF HEAVEN',
              mood: 'neutral',
              voice: 'narrator',
              text: '{gold}CHOOSE WHO LIVES.{/} Only ONE soul can return to your side. The other will rise peacefully into Heaven forever.',
              choices: [
                { label: '★ SAVE GRUMBLEGUT THE BRIDGE TROLL (Let Pip ascend to Heaven...)', value: 'troll' },
                { label: '★ SAVE PIP (Let Grumblegut ascend to Heaven...)', value: 'pip' },
              ],
            },
          ]);

          const saved = savePick === 'pip' ? 'pip' : 'troll';
          const fallen = saved === 'pip' ? 'troll' : 'pip';
          store.game.flags.ch4TragedySeen = true;
          store.game.flags.ch4SavedAlly = saved;
          store.game.flags.ch4FallenAlly = fallen;

          // Permanently remove the unchosen friend from the active squad
          if (fallen === 'pip') {
            store.removeFriend('ff_pip');
          } else {
            store.removeFriend('ff_troll');
          }

          world.updateHUD();
          world.autoSave(false);

          // CINEMATIC #2: SLOW, EMOTIONAL ASCENSION TO HEAVEN OF THE UNCHOSEN FRIEND!
          if (playCinematic) {
            await playCinematic(fallen === 'pip' ? 'ch4_ascension_pip' : 'ch4_ascension_troll');
          }

          const fallenName = fallen === 'pip' ? 'Pip' : 'Grumblegut';
          const savedName = saved === 'pip' ? 'Pip' : 'Grumblegut';
          const savedPortrait = saved === 'pip' ? 'firefly_folk' : 'bridge_troll';
          const savedVoice = saved === 'pip' ? 'firefly' : 'troll';

          await dialogue.say([
            {
              speaker: savedName.toUpperCase(),
              portrait: savedPortrait,
              mood: 'shocked',
              voice: savedVoice,
              text:
                saved === 'pip'
                  ? '...Grumblegut... he’s really gone... I’m so sorry, Rowan... we thought we were so strong, and we weren’t even close...'
                  : '...Little Pip... he’s really gone... dammit, Rowan... I was supposed to protect you guys... we weren’t even close to strong enough...',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'shocked',
              voice: 'marlowe',
              text: `...That wasn’t even their leader. That was just one mini-boss—and he shut my god-powers completely off. We let all that cockiness blind us... and it cost us {gold}${fallenName}{/}.`,
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'angry',
              voice: 'rowan',
              text: `No more messing around. Head north into the {gold}ROYAL FROG KINGDOM{/}—King Ribbert knows how to break the Null Knight’s anti-magic. We’re getting stronger for real... for {gold}${fallenName}{/}.`,
            },
          ]);
          store.addJournal(
            `CHAPTER IV TRAGEDY: Marlowe’s powers failed against The Null Knight. Both Pip and Grumblegut fell—under God’s Light, I saved ${savedName} and watched ${fallenName} rise peacefully into Heaven.`
          );
          world.autoSave(false);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 410, h: 120 },
      { x: 630, y: 0, w: 410, h: 120 },
      { x: 0, y: 0, w: 130, h: 740 },
      { x: 910, y: 0, w: 130, h: 740 },
      { x: 0, y: 665, w: 410, h: 75 },
      { x: 630, y: 665, w: 410, h: 75 },
      { x: 390, y: 315, w: 260, h: 55, condition: (st) => !st.game.flags.ch4TragedySeen },
    ],
    portals: [
      {
        x: 440,
        y: 675,
        w: 160,
        h: 55,
        toRoom: 'ch3_emerald_rift',
        toX: 460,
        toY: 200,
        color: '#ff2ebd',
        label: '▼ EMERALD RIFT (CH III)',
      },
      {
        x: 440,
        y: 22,
        w: 160,
        h: 65,
        toRoom: 'ch4_frog_kingdom',
        toX: 1050,
        toY: 1410,
        color: '#ffcf56',
        label: '▲ ROYAL FROG KINGDOM',
        condition: (st) => st.game.flags.ch4TragedySeen,
      },
    ],
  },

  // ==========================================================================
  // ZONE 13: MASSIVE CHAPTER IV HUB — THE ROYAL FROG KINGDOM (2100x1560!)
  //   • Opulent marble & gold-trimmed royal lily metropolis!
  //   • Everybody is rich, royal, and GENUINELY KIND GOOD GUYS!
  //   • Single basic potions cost an insane 9,999+ GOLD, yet NO ONE EVER
  //     makes fun of you for not having enough money!
  // ==========================================================================
  ch4_frog_kingdom: {
    id: 'ch4_frog_kingdom',
    name: 'CH IV — THE ROYAL FROG KINGDOM',
    width: 2100,
    height: 1560,
    floorStyle: 'forest_city',
    musicMood: 'firefly',
    ambientTint: { r: 22, g: 58, b: 68 },
    sporePalette: ['#ffcf56', '#63e6a8', '#2cf4ff', '#fff4b5'],
    paths: [
      // Grand Royal Gold-Trimmed North-South Promenade (South Entry -> Royal Palace!)
      { x: 950, y: 290, w: 200, h: 1240, r: 26, color: 'rgba(54, 52, 68, 0.94)', edgeColor: 'rgba(255, 207, 86, 0.65)' },
      // East-West Royal Boulevard (West Lily Gardens <-> Plaza <-> East Null Sanctum!)
      { x: 40, y: 710, w: 2020, h: 160, r: 26, color: 'rgba(54, 52, 68, 0.94)', edgeColor: 'rgba(255, 207, 86, 0.6)' },
      // North Noble Terrace (Apothecary -> Palace -> Tea Parlor)
      { x: 300, y: 425, w: 1500, h: 120, r: 24, color: 'rgba(48, 48, 66, 0.92)', edgeColor: 'rgba(44, 244, 255, 0.45)' },
      // South Estate Avenue
      { x: 340, y: 1185, w: 1420, h: 125, r: 24, color: 'rgba(48, 46, 62, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.45)' },
      // West & East Royal Connectors
      { x: 430, y: 435, w: 115, h: 820, r: 20, color: 'rgba(46, 46, 62, 0.9)' },
      { x: 1560, y: 435, w: 115, h: 820, r: 20, color: 'rgba(46, 46, 62, 0.9)' },
    ],
    ruinCircles: [
      { x: 1050, y: 790, rx: 165, ry: 105, color: 'rgba(255, 207, 86, 0.85)' },
    ],
    houses: [
      {
        id: 'frog_palace',
        x: 1050,
        y: 355,
        w: 360,
        h: 215,
        roofColor: '#22386e',
        wallColor: '#4c4654',
        trimColor: '#d4962a',
        accentColor: '#ffcf56',
        sign: '👑 KING RIBBERT’S ROYAL PALACE',
      },
      {
        id: 'frog_apothecary_house',
        x: 470,
        y: 420,
        w: 270,
        h: 158,
        roofColor: '#361b4d',
        wallColor: '#4a4354',
        trimColor: '#d4962a',
        accentColor: '#2cf4ff',
        sign: '◈ GILDED APOTHECARY (9,999 G)',
      },
      {
        id: 'frog_tea_house',
        x: 1630,
        y: 420,
        w: 260,
        h: 156,
        roofColor: '#19473a',
        wallColor: '#4a4650',
        trimColor: '#d4962a',
        accentColor: '#63e6a8',
        sign: '✦ ROYAL TEA PARLOR (FREE HEAL)',
      },
      {
        id: 'frog_duchess_house',
        x: 500,
        y: 1190,
        w: 250,
        h: 154,
        roofColor: '#4d1b3b',
        wallColor: '#4a424e',
        trimColor: '#d4962a',
        accentColor: '#ffcf56',
        sign: '★ LADY LILYPAD’S ESTATE',
      },
    ],
    streetLamps: [
      { x: 260, y: 695 },
      { x: 640, y: 695 },
      { x: 890, y: 695 },
      { x: 1210, y: 695 },
      { x: 1460, y: 695 },
      { x: 1840, y: 695 },
      { x: 890, y: 925 },
      { x: 1210, y: 925 },
      { x: 920, y: 1365 },
      { x: 1180, y: 1365 },
      { x: 740, y: 425 },
      { x: 1360, y: 425 },
    ],
    trees: [
      { x: 135, y: 180, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.55)' },
      { x: 730, y: 145, scale: 1.3, rimColor: 'rgba(255, 207, 86, 0.5)' },
      { x: 1370, y: 145, scale: 1.3, rimColor: 'rgba(255, 207, 86, 0.5)' },
      { x: 1965, y: 180, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.55)' },
      { x: 120, y: 520, scale: 1.3 },
      { x: 1980, y: 520, scale: 1.3 },
      { x: 120, y: 1040, scale: 1.3 },
      { x: 1980, y: 1040, scale: 1.3 },
      { x: 170, y: 1445, scale: 1.35 },
      { x: 820, y: 1465, scale: 1.25 },
      { x: 1280, y: 1465, scale: 1.25 },
      { x: 1930, y: 1445, scale: 1.35 },
    ],
    mushrooms: [
      { x: 840, y: 650, color: '#ffcf56', scale: 1.2 },
      { x: 1260, y: 650, color: '#2cf4ff', scale: 1.2 },
      { x: 840, y: 940, color: '#63e6a8', scale: 1.2 },
      { x: 1260, y: 940, color: '#ffcf56', scale: 1.2 },
    ],
    saveLanterns: [
      {
        x: 1050,
        y: 790,
        isSave: true,
        prompt: 'ROYAL FOUNTAIN SAVE LANTERN',
        flavor: 'Golden water lilies drift gently across the Royal Frog Plaza. Everybody here treats you with warm kindness. {gold}(HP restored.){/}',
      },
    ],
    interactables: [
      {
        x: 1950,
        y: 790,
        prompt: 'ROYAL EAST GATE (LOCKED)',
        condition: (st) => !st.game.flags.ch4RoyalBlessing,
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR RIBBINGTON (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Halt with all due respect, noble friend! Beyond this East Gate lies {red}The Null Knight’s Sanctum{/}. Please visit {gold}King Ribbert IV{/} in the northern Royal Palace first so he can grant you the {cyan}Royal Frog Blessing{/}!',
            },
          ]);
        },
      },
    ],
    npcs: [
      {
        id: 'frog_sir_ribbington',
        sprite: 'frog_guard',
        x: 940,
        y: 1245,
        prompt: 'TALK TO SIR RIBBINGTON',
        onInteract: async ({ store, dialogue }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          await dialogue.say([
            {
              speaker: 'SIR RIBBINGTON (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: `Welcome to the {gold}Royal Frog Kingdom{/}, brave travelers! Word reached our gates of your terrible loss of {cyan}${fallen}{/} at the Ashen Threshold... our whole kingdom mourns with you, ribbit.`,
            },
            {
              speaker: 'SIR RIBBINGTON (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Please rest at {cyan}Chef Tadpole’s Tea Parlor{/} (always free for guests!), visit the {gold}Gilded Apothecary{/}, explore the {cyan}West Lily Gardens{/}, and speak with {gold}King Ribbert IV{/} in the grand northern palace!',
            },
          ]);
        },
      },
      {
        id: 'frog_duke_croaksworth',
        sprite: 'frog_noble',
        x: 1185,
        y: 785,
        prompt: 'TALK TO DUKE CROAKSWORTH',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DUKE CROAKSWORTH',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'Good day, my splendid friends! Ah—if you visit Lord Hopper’s Apothecary, please don’t feel even a shred of embarrassment over the {gold}9,999 Gold{/} price tag on basic potions!',
            },
            {
              speaker: 'DUKE CROAKSWORTH',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'We frogs happen to live atop an ancient golden lily mine, so our economy is hilariously inflated—we would NEVER look down on a guest for carrying honest coin. You’re heroes in our eyes, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'frog_countess_hopperton',
        sprite: 'frog_noble',
        x: 880,
        y: 785,
        prompt: 'TALK TO COUNTESS HOPPERTON',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'COUNTESS HOPPERTON',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'Oh, you poor dears look utterly exhausted! Nobody here is going to tease you about a single copper—we believe true royalty is measured in kindness, not pockets! Have you seen the {cyan}Memorial Lily Gardens{/} to the west?',
            },
          ]);
        },
      },
      {
        id: 'frog_east_guard',
        sprite: 'frog_guard',
        x: 1870,
        y: 745,
        prompt: 'TALK TO CAPTAIN CROAK',
        onInteract: async ({ store, dialogue }) => {
          await dialogue.say([
            {
              speaker: 'CAPTAIN CROAK (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: store.game.flags.ch4RoyalBlessing
                ? 'King Ribbert’s {gold}Royal Frog Blessing{/} shines upon you! The East Gate to {red}The Void-Eater’s Sanctum{/} is wide open. Give that Null Knight hell—uh, give him royal justice, ribbit!'
                : 'Speak to {gold}King Ribbert IV{/} in the grand northern palace! His blessing is the only thing that cracks The Null Knight’s anti-god armor.',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 2100, h: 155 },
      { x: 0, y: 1475, w: 950, h: 85 },
      { x: 1150, y: 1475, w: 950, h: 85 },
      { x: 0, y: 0, w: 85, h: 705 },
      { x: 0, y: 875, w: 85, h: 685 },
      { x: 2015, y: 0, w: 85, h: 705 },
      { x: 2015, y: 875, w: 85, h: 685 },
      // East gate locked until King Ribbert grants the Royal Blessing
      { x: 1965, y: 705, w: 60, h: 170, condition: (st) => !st.game.flags.ch4RoyalBlessing },
      // 4 Walkable Royal Building Footprints with Open Front Doors!
      { x: 870, y: 155, w: 145, h: 195 }, { x: 1085, y: 155, w: 145, h: 195 }, { x: 1015, y: 155, w: 70, h: 140 },
      { x: 335, y: 265, w: 105, h: 150 }, { x: 500, y: 265, w: 105, h: 150 }, { x: 440, y: 265, w: 60, h: 105 },
      { x: 1500, y: 265, w: 100, h: 150 }, { x: 1660, y: 265, w: 100, h: 150 }, { x: 1600, y: 265, w: 60, h: 105 },
      { x: 375, y: 1040, w: 95, h: 145 }, { x: 530, y: 1040, w: 95, h: 145 }, { x: 470, y: 1040, w: 60, h: 100 },
    ],
    portals: [
      { x: 965, y: 1485, w: 170, h: 60, toRoom: 'ch4_ashen_gate', toX: 520, toY: 130, color: '#ff2442', label: '▼ ASHEN THRESHOLD' },
      { x: 1020, y: 315, w: 60, h: 48, toRoom: 'frog_palace_hall', toX: 460, toY: 505, color: '#ffcf56', label: '▲ ROYAL PALACE' },
      { x: 442, y: 382, w: 56, h: 46, toRoom: 'frog_royal_apothecary', toX: 380, toY: 465, color: '#2cf4ff', label: '▲ APOTHECARY' },
      { x: 1602, y: 382, w: 56, h: 46, toRoom: 'frog_tea_parlor', toX: 380, toY: 465, color: '#63e6a8', label: '▲ TEA PARLOR' },
      { x: 472, y: 1152, w: 56, h: 46, toRoom: 'frog_duchess_manor', toX: 380, toY: 465, color: '#ffcf56', label: '▲ ESTATE' },
      { x: 18, y: 715, w: 58, h: 150, toRoom: 'frog_royal_gardens', toX: 980, toY: 360, color: '#63e6a8', label: '◀ LILY GARDENS' },
      {
        x: 2022,
        y: 715,
        w: 62,
        h: 150,
        toRoom: 'ch4_null_sanctum',
        toX: 460,
        toY: 590,
        color: '#ff2442',
        label: '▶ VOID-EATER SANCTUM (CH IV BOSS)',
        condition: (st) => st.game.flags.ch4RoyalBlessing,
      },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 1: THE GILDED LILY APOTHECARY (9,999 G CHEAP POTION! KIND!)
  // ==========================================================================
  frog_royal_apothecary: {
    id: 'frog_royal_apothecary',
    name: 'THE GILDED LILY APOTHECARY',
    width: 760,
    height: 560,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 28, g: 24, b: 42 },
    sporePalette: ['#ffcf56', '#2cf4ff', '#fff4b5'],
    props: [
      { kind: 'shop_counter', x: 380, y: 235 },
      { kind: 'shop_shelf', x: 185, y: 150 },
      { kind: 'shop_shelf', x: 575, y: 150 },
      { kind: 'hearth', x: 130, y: 315 },
    ],
    npcs: [
      {
        id: 'frog_lord_hopper',
        sprite: 'frog_merchant',
        x: 380,
        y: 205,
        prompt: 'SHOP — ROYAL POTIONS (LORD HOPPER)',
        onInteract: async ({ store, dialogue, world }) => {
          const gold = store.game.player.gold || 0;
          const pick = await dialogue.say([
            {
              speaker: 'LORD HOPPER (ROYAL APOTHECARY)',
              portrait: 'frog_merchant',
              mood: 'neutral',
              voice: 'frog',
              text: `Ah, welcome, wonderful traveler! Browse our finest Royal Frog Kingdom remedies! (Your pouch: {gold}${gold} G{/})`,
              choices: [
                { label: '🧪 Basic Royal Lily-Drop (+20 HP) — 9,999 G', value: 'royal_cheap_potion|9999|Basic Royal Lily-Drop' },
                { label: '✨ Artisanal Sparkle Pond-Water (+25 HP) — 25,000 G', value: 'royal_swamp_water|25000|Artisanal Sparkle Pond-Water' },
                { label: '👑 24-Karat Velvet Bandage (+35 HP) — 50,000 G', value: 'royal_gold_bandage|50000|24-Karat Velvet Bandage' },
                { label: '⚔ Diamond Crownblade (+22 ATK) — 99,999 G', value: 'royal_frog_sword|99999|Diamond Crownblade' },
                { label: 'Just browsing, thank you!', value: 'leave' },
              ],
            },
          ]);

          if (!pick || pick === 'leave') {
            await dialogue.say([
              {
                speaker: 'LORD HOPPER (ROYAL APOTHECARY)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: 'Always a joy to see you, my friend! Safe travels across the kingdom, ribbit!',
              },
            ]);
            return;
          }

          const [itemId, priceStr, label] = pick.split('|');
          const price = parseInt(priceStr, 10);
          if ((store.game.player.gold || 0) >= price) {
            store.addGold(-price);
            if (itemId === 'royal_frog_sword') {
              store.game.player.weapon = label;
              store.game.player.atk += 22;
            } else {
              store.addItem(itemId, 1);
            }
            audio.playCoin();
            world.updateHUD();
            modals.showSaveToast(`👑 BOUGHT ${label.toUpperCase()}!`);
            await dialogue.say([
              {
                speaker: 'LORD HOPPER (ROYAL APOTHECARY)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: `Splendid! Thank you most kindly for purchasing the {gold}${label}{/}! May it serve your heroic squad well!`,
              },
            ]);
          } else {
            // NEVER MAKES FUN OF YOU FOR NOT HAVING 9,999+ G — SUPER KIND GOOD GUYS!
            store.game.player.hp = Math.min(store.game.player.maxHp, store.game.player.hp + 10);
            audio.playHeal();
            world.updateHUD();
            await dialogue.say([
              {
                speaker: 'LORD HOPPER (ROYAL APOTHECARY)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: `Oh, my dear friend—please don’t feel even a tiny bit bad about not having {gold}${price.toLocaleString()} Gold{/}! Nobody outside the Royal Treasury carries that much!`,
              },
              {
                speaker: 'LORD HOPPER (ROYAL APOTHECARY)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: 'Honestly, our royal gilded tariffs are completely ridiculous, ribbit! Here—please take a complimentary warm {cyan}Royal Honey-Mint{/} completely on the house! {gold}(+10 HP restored for free!){/}',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: '...Nine thousand nine hundred ninety-nine gold for a basic potion, and he’s STILL the nicest guy we’ve met in four chapters.',
              },
            ]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 }, { x: 0, y: 0, w: 75, h: 560 }, { x: 685, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 325, h: 55 }, { x: 435, y: 505, w: 325, h: 55 }, { x: 265, y: 215, w: 230, h: 36 },
    ],
    portals: [
      { x: 330, y: 502, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 470, toY: 455, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 2: KING RIBBERT IV'S THRONE ROOM (GRANTS ROYAL BLESSING!)
  // ==========================================================================
  frog_palace_hall: {
    id: 'frog_palace_hall',
    name: 'KING RIBBERT’S ROYAL PALACE',
    width: 920,
    height: 620,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 30, g: 26, b: 48 },
    sporePalette: ['#ffcf56', '#fff4b5', '#2cf4ff'],
    props: [
      { kind: 'hearth', x: 200, y: 155 },
      { kind: 'hearth', x: 720, y: 155 },
      { kind: 'grandfather_clock', x: 140, y: 310 },
      { kind: 'grandfather_clock', x: 780, y: 310 },
    ],
    npcs: [
      {
        id: 'frog_king_ribbert',
        sprite: 'frog_king',
        x: 460,
        y: 235,
        prompt: 'SPEAK TO KING RIBBERT IV',
        onInteract: async ({ store, dialogue, world }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          if (!store.game.flags.ch4RoyalBlessing) {
            await dialogue.say([
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                text: `Welcome to my throne room, young Rowan, Marlowe, and Livy. My heart aches for your brave companion {gold}${fallen}{/} who ascended into the golden light...`,
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'shocked',
                voice: 'marlowe',
                text: 'Your Majesty... we walked into Chapter IV thinking we were untouchable. That Null Knight shut my powers completely off and we lost our friend.',
              },
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                text: 'Pride blinds even the mightiest heroes—but humility forges legends. Though our royal shops cost a fortune, true royal grace is ALWAYS free to good souls!',
              },
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                text: 'Kneel, friends. Receive the {gold}ROYAL FROG BLESSING{/}! It will shatter {red}The Null Knight’s{/} anti-magic shell—and I have unlocked the {cyan}EAST SANCTUM GATE{/} for you!',
              },
            ]);
            store.game.flags.ch4RoyalBlessing = true;
            store.game.player.maxHp += 8;
            store.game.player.hp = store.game.player.maxHp;
            store.game.player.atk += 5;
            store.addItem('lantern_elixir', 1);
            audio.playSaveChime();
            audio.playHeal();
            world.triggerFlash('#ffcf56', 0.45);
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('👑 ROYAL FROG BLESSING! (+8 MAX HP, +5 ATK, EAST GATE OPEN!)');
            store.addJournal(`CHAPTER IV: King Ribbert IV granted the Royal Frog Blessing (+8 Max HP, +5 ATK) and unlocked the East Gate to The Void-Eater’s Sanctum to avenge ${fallen}!`);
          } else {
            store.game.player.hp = store.game.player.maxHp;
            audio.playHeal();
            world.updateHUD();
            await dialogue.say([
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                text: `The East Gate to {red}The Void-Eater’s Sanctum{/} is open, my noble friends! Fight with humility and heart for {gold}${fallen}{/}! {cyan}(HP fully restored!){/}`,
              },
            ]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 145 }, { x: 0, y: 0, w: 75, h: 620 }, { x: 845, y: 0, w: 75, h: 620 },
      { x: 0, y: 560, w: 405, h: 60 }, { x: 515, y: 560, w: 405, h: 60 },
    ],
    portals: [
      { x: 410, y: 560, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 1050, toY: 395, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 3: CHEF TADPOLE'S ROYAL TEA PARLOR (FREE HOSPITALITY!)
  // ==========================================================================
  frog_tea_parlor: {
    id: 'frog_tea_parlor',
    name: 'CHEF TADPOLE’S ROYAL TEA PARLOR',
    width: 760,
    height: 540,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 18, g: 38, b: 32 },
    sporePalette: ['#63e6a8', '#ffcf56'],
    props: [
      { kind: 'hearth', x: 380, y: 155 },
      { kind: 'wood_table', x: 205, y: 295 },
      { kind: 'wood_table', x: 555, y: 295 },
    ],
    npcs: [
      {
        id: 'frog_chef_tadpole',
        sprite: 'frog_noble',
        x: 380,
        y: 245,
        prompt: 'TALK TO CHEF TADPOLE (FREE TEA!)',
        onInteract: async ({ store, dialogue, world }) => {
          store.game.player.hp = store.game.player.maxHp;
          audio.playHeal();
          world.updateHUD();
          await dialogue.say([
            {
              speaker: 'CHEF TADPOLE',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'Put your wallets away, sweet guests! A warm cup of Royal Honey-Lily Tea is ALWAYS 100% free in my parlor—nobody pays a coin to heal a heavy heart! {gold}(Full HP restored!){/}',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 1630, toY: 455, color: '#63e6a8', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 4: LADY LILYPAD'S ESTATE
  // ==========================================================================
  frog_duchess_manor: {
    id: 'frog_duchess_manor',
    name: 'LADY LILYPAD’S ROYAL ESTATE',
    width: 760,
    height: 540,
    floorStyle: 'wood',
    musicMood: 'interior',
    ambientTint: { r: 34, g: 20, b: 38 },
    sporePalette: ['#ffcf56', '#ff2ebd'],
    props: [
      { kind: 'hearth', x: 380, y: 155 },
      { kind: 'old_bed', x: 185, y: 260 },
      { kind: 'grandfather_clock', x: 585, y: 175 },
    ],
    npcs: [
      {
        id: 'frog_lady_lilypad',
        sprite: 'frog_noble',
        x: 380,
        y: 255,
        prompt: 'TALK TO LADY LILYPAD',
        onInteract: async ({ store, dialogue }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          await dialogue.say([
            {
              speaker: 'LADY LILYPAD',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: `Oh, welcome into my parlor, dear travelers! I heard about sweet {gold}${fallen}{/} ascending into the golden clouds... please know our whole kingdom honors their sacrifice, ribbit.`,
            },
            {
              speaker: 'LADY LILYPAD',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'And if Lord Hopper’s 9,999 Gold potions startled you, don’t fret for a second—even I think the Royal Tariff Board lost their minds! Be safe against the Null Knight!',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 135 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 500, toY: 1225, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL SIDE AREA: MEMORIAL LILY GARDENS (HONOR YOUR FALLEN FRIEND!)
  // ==========================================================================
  frog_royal_gardens: {
    id: 'frog_royal_gardens',
    name: 'CH IV — ROYAL LILY GARDENS',
    width: 1060,
    height: 700,
    floorStyle: 'forest_city',
    musicMood: 'glade',
    ambientTint: { r: 20, g: 64, b: 56 },
    sporePalette: ['#fff4b5', '#63e6a8', '#2cf4ff'],
    paths: [
      { x: 180, y: 290, w: 860, h: 140, r: 28, color: 'rgba(50, 52, 66, 0.9)', edgeColor: 'rgba(255, 207, 86, 0.5)' },
    ],
    ruinCircles: [
      { x: 420, y: 360, rx: 130, ry: 85, color: 'rgba(255, 244, 181, 0.75)' },
    ],
    props: [
      { kind: 'monolith', x: 420, y: 340 },
    ],
    trees: [
      { x: 160, y: 165, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.5)' },
      { x: 640, y: 155, scale: 1.3, rimColor: 'rgba(99, 230, 168, 0.5)' },
      { x: 880, y: 170, scale: 1.3 },
      { x: 170, y: 550, scale: 1.35 },
      { x: 680, y: 560, scale: 1.3 },
    ],
    mushrooms: [
      { x: 300, y: 270, color: '#ffcf56', scale: 1.2 },
      { x: 540, y: 270, color: '#2cf4ff', scale: 1.2 },
      { x: 300, y: 455, color: '#63e6a8', scale: 1.15 },
      { x: 540, y: 455, color: '#ffcf56', scale: 1.15 },
    ],
    interactables: [
      {
        x: 420,
        y: 360,
        prompt: 'PAY RESPECTS AT MEMORIAL SHRINE',
        onInteract: async ({ store, dialogue, world }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut the Bridge Troll' : 'Pip';
          store.game.player.hp = store.game.player.maxHp;
          audio.playSaveChime();
          world.updateHUD();
          await dialogue.say([
            {
              text: `Golden lily petals drift softly skyward. You take a quiet moment to remember {gold}${fallen}{/} smiling down from Heaven. {cyan}(Your spirit feels steady. HP restored.){/}`,
            },
          ]);
        },
      },
      {
        x: 225,
        y: 360,
        prompt: 'ROYAL GARDEN GIFT CHEST',
        onInteract: async ({ store, dialogue, world }) => {
          if (!store.game.flags.lootedFrogGardens) {
            store.game.flags.lootedFrogGardens = true;
            store.addGold(150);
            store.addItem('lantern_elixir', 1);
            audio.playCoin();
            world.updateHUD();
            await dialogue.say([
              {
                text: 'A polite note on the chest reads: "For weary travelers — 150 Gold & a Grand Lantern Elixir!" (Still 9,849 G short of a basic Royal Frog potion, haha!)',
              },
            ]);
          } else {
            await dialogue.say([{ text: 'Just a neatly folded royal thank-you ribbon.' }]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 1060, h: 165 },
      { x: 0, y: 545, w: 1060, h: 155 },
      { x: 0, y: 0, w: 140, h: 700 },
      { x: 990, y: 0, w: 70, h: 285 },
      { x: 990, y: 435, w: 70, h: 265 },
    ],
    portals: [
      { x: 990, y: 290, w: 60, h: 140, toRoom: 'ch4_frog_kingdom', toX: 120, toY: 790, color: '#ffcf56', label: '▶ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ZONE 14: CHAPTER IV FINAL ARENA — THE VOID-EATER'S SANCTUM (BOSS: NULL KNIGHT!)
  // ==========================================================================
  ch4_null_sanctum: {
    id: 'ch4_null_sanctum',
    name: 'CH IV — THE VOID-EATER’S SANCTUM',
    width: 920,
    height: 700,
    floorStyle: 'forest_city',
    musicMood: 'shrine',
    ambientTint: { r: 22, g: 12, b: 28 },
    sporePalette: ['#ff2442', '#ffcf56', '#9e5bff'],
    paths: [
      { x: 370, y: 150, w: 180, h: 520, r: 30, color: 'rgba(22, 18, 30, 0.95)', edgeColor: 'rgba(255, 36, 66, 0.58)' },
    ],
    ruinCircles: [
      { x: 460, y: 260, rx: 165, ry: 105, color: 'rgba(255, 36, 66, 0.8)' },
    ],
    trees: [
      { x: 140, y: 170, scale: 1.45, rimColor: 'rgba(255, 36, 66, 0.5)' },
      { x: 780, y: 170, scale: 1.45, rimColor: 'rgba(255, 36, 66, 0.5)' },
      { x: 140, y: 480, scale: 1.35 },
      { x: 780, y: 480, scale: 1.35 },
    ],
    saveLanterns: [
      {
        x: 315,
        y: 530,
        isSave: true,
        prompt: 'SANCTUM SAVE LANTERN',
        flavor: 'King Ribbert’s Royal Blessing hums steadily in your chest. No more arrogance—only resolve. {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'ch4_boss_null_knight',
        sprite: 'null_knight',
        x: 460,
        y: 255,
        prompt: 'FACE THE NULL KNIGHT (CH IV BOSS)',
        condition: (st) => !st.game.flags.ch4NullKnightDefeated,
        onInteract: async ({ store, dialogue, world, startBattle, endChapter }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          await dialogue.say([
            {
              speaker: 'THE NULL KNIGHT',
              portrait: 'null_knight',
              mood: 'angry',
              voice: 'sovereign',
              text: 'YOU RETURN WITH A FROG KING’S LIGHT? YOUR GOD STILL CANNOT ERASE ME.',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: `I don’t need a cheap god-trick anymore. We’re beating you the hard way—for {gold}${fallen}{/}!`,
            },
            {
              speaker: 'LIVY',
              portrait: 'livy',
              mood: 'angry',
              voice: 'rowan',
              text: 'EVERYBODY WITH ME!! MAKE THIS BASTARD PAY!!',
            },
          ]);

          const res = await startBattle('null_knight');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.ch4NullKnightDefeated = true;
            store.game.flags.chapter4Complete = true;
            audio.playSaveChime();
            store.addJournal(`CHAPTER IV COMPLETE: Avenged ${fallen} by defeating The Null Knight with the Royal Frog Blessing!`);
            world.autoSave(false);

            await dialogue.say([
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'neutral',
                voice: 'marlowe',
                text: `...It’s done. Look up, Rowan—the clouds just broke golden for a second. I think {gold}${fallen}{/} saw that.`,
              },
              {
                speaker: 'LIVY',
                portrait: 'livy',
                mood: 'neutral',
                voice: 'rowan',
                text: 'We’re not cocky kids anymore. Whatever’s waiting beyond the Frog Kingdom... we’re facing it together.',
              },
            ]);

            if (endChapter) {
              endChapter({
                chapter: 4,
                title: 'END OF CHAPTER IV — FOR THE FALLEN',
                body: `Humbled by loss and strengthened by the Royal Frog Kingdom, you ${
                  res.outcome === 'killed' ? 'shattered' : 'overcame'
                } The Null Knight and honored ${fallen}’s memory!`,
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
        toRoom: 'ch4_frog_kingdom',
        toX: 1920,
        toY: 790,
        color: '#ffcf56',
        label: '▼ ROYAL FROG KINGDOM',
      },
    ],
  },
};
