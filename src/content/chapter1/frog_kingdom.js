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

import { audio } from '../../engine/audio.js?v=20270101v16';
import { modals } from '../../engine/ui_modals.js';

/**
 * MANDATORY CHAPTER IV EVENT: When you try to leave the Royal Frog Kingdom for the first time,
 * the Lilypad Syndicate (Frog Gang) ambushes you at the exit! Inside the gang is BIG RIBBA —
 * a colossal Titan Bullfrog EVEN BIGGER THAN GRUMBLEGUT — who realizes the gang is robbing
 * grieving heroes, slams the crooks into orbit, and joins your crew!
 */
async function triggerFrogGangAmbush({ store, dialogue, world, exitDir = 'east' }) {
  if (store.game.flags.ch4FrogGangCleared) return true;

  const p = store.game.player;
  const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
  const savedTroll = store.game.flags.ch4SavedAlly === 'troll' || store.hasFriend('ff_troll');

  // Nudge Rowan slightly back from the portal boundary so the entire Frog Gang + Big Ribba fit on screen!
  if (exitDir === 'east') {
    p.x = Math.min(p.x, 2210);
    p.y = 1050;
    p.facing = 'right';
  } else {
    p.x = 1200;
    p.y = Math.min(p.y, 1705);
    p.facing = 'down';
  }

  // Spawn 3 Frog Gang crooks + COLOSSAL BIG RIBBA surrounding the exit!
  const gx = exitDir === 'east' ? p.x + 88 : p.x;
  const gy = exitDir === 'east' ? p.y : p.y + 72;
  world.cutsceneActors =
    exitDir === 'east'
      ? [
          { sprite: 'frog_gang', x: gx - 10, y: gy - 44, facing: 'left' },
          { sprite: 'frog_gang', x: gx - 10, y: gy + 44, facing: 'left' },
          { sprite: 'frog_gang', x: gx + 34, y: gy, facing: 'left' },
          { sprite: 'big_ribba', x: gx - 95, y: gy - 82, facing: 'down' },
        ]
      : [
          { sprite: 'frog_gang', x: gx - 65, y: gy, facing: 'up' },
          { sprite: 'frog_gang', x: gx + 65, y: gy, facing: 'up' },
          { sprite: 'frog_gang', x: gx, y: gy + 18, facing: 'up' },
          { sprite: 'big_ribba', x: gx - 115, y: gy - 55, facing: 'right' },
        ];

  world.triggerShake(12, 0.45);
  world.triggerFlash('#ff2442', 0.28);
  audio.playUiCancel();

  await dialogue.say([
    {
      speaker: 'SLICK TOADY (FROG GANG BOSS)',
      portrait: 'frog_gang',
      mood: 'angry',
      voice: 'frog',
      text: 'HOLD IT RIGHT THERE, LAND-WALKERS!! Nobody leaves the Royal Frog Kingdom without paying the {gold}LILYPAD SYNDICATE EXIT TOLL{/} — 50,000 Gold or we sic {cyan}BIG RIBBA{/} on ya!!',
    },
    {
      speaker: 'MARLOWE',
      portrait: 'marlowe',
      mood: 'shocked',
      voice: 'marlowe',
      text: 'WHAT THE—?! Hold everything, look behind those clowns!! That bullfrog is literally {gold}EVEN BIGGER THAN GRUMBLEGUT{/}!!',
    },
    {
      speaker: savedTroll ? 'GRUMBLEGUT THE BRIDGE TROLL' : 'PIP',
      portrait: savedTroll ? 'bridge_troll' : 'firefly_folk',
      mood: 'shocked',
      voice: savedTroll ? 'troll' : 'firefly',
      text: savedTroll
        ? 'AYO?! HOW THE HELL IS A BULLFROG BIGGER THAN A FULL-GROWN BRIDGE TROLL?!'
        : 'WHOA!! HE’S EVEN BIGGER THAN GRUMBLEGUT WAS!!',
    },
    {
      speaker: 'SLICK TOADY (FROG GANG BOSS)',
      portrait: 'frog_gang',
      mood: 'smirk',
      voice: 'frog',
      text: `BWAHAHA! Heard you losers already got one of your buddies—${fallen}, right?—sent straight to Heaven at the Ashen Threshold! Hand over your coins NOW—oh, and Big Ribba, hand over YOUR cut of the sewer loot too, big dummy!`,
    },
  ]);

  // BIG RIBBA SNAPS ON HIS OWN GANG!!
  world.triggerShake(22, 0.7);
  world.triggerFlash('#ffcf56', 0.5);
  audio.playSaveChime();

  await dialogue.say([
    {
      speaker: 'BIG RIBBA (TITAN BULLFROG)',
      portrait: 'big_ribba',
      mood: 'angry',
      voice: 'troll',
      text: 'WAIT ONE DAMN SECOND, SLICK!! You told me we were protecting the roads from Void monsters—NOT mocking grieving heroes who lost their friend to the Null Knight?! AND you’ve been skimming MY lily-flies?!',
    },
    {
      speaker: 'BIG RIBBA (TITAN BULLFROG)',
      portrait: 'big_ribba',
      mood: 'angry',
      voice: 'troll',
      text: 'THE LILYPAD SYNDICATE IS OFFICIALLY {red}DISSOLVED{/}!! {gold}COLOSSAL BULLFROG BODY-SLAM!!{/}',
    },
  ]);

  // Send the 3 Frog Gang crooks flying offscreen while Big Ribba stays!
  const ribbaActor = world.cutsceneActors[3];
  world.particles.spawnSparkBurst(gx, gy, '#ffcf56', 36);
  world.particles.spawnSparkBurst(gx, gy, '#63e6a8', 28);
  world.triggerShake(26, 0.75);
  world.triggerFlash('#63e6a8', 0.45);
  world.cutsceneActors = ribbaActor ? [ribbaActor] : [];

  await dialogue.say([
    {
      speaker: 'SLICK TOADY (FLYING INTO ORBIT)',
      portrait: 'frog_gang',
      mood: 'shocked',
      voice: 'frog',
      text: 'AAAAHHHHH!! ABORT!! ABORT!! BIG RIBBA QUIT THE GANG!! WE’RE BLASTING OFF AGAIN, RIBBITTTTT!!',
    },
    {
      speaker: 'BIG RIBBA (TITAN BULLFROG)',
      portrait: 'big_ribba',
      mood: 'neutral',
      voice: 'troll',
      text: `Whew! Sorry about those knuckleheads, little boss. Name’s {gold}BIG RIBBA{/}—biggest bullfrog in the entire Woodlands. If you’re marching out to smash that Null Knight for {cyan}${fallen}{/}... you need a real heavyweight on your squad. I’m joining your crew!!`,
    },
    {
      speaker: 'LIVY',
      portrait: 'livy',
      mood: 'smirk',
      voice: 'rowan',
      text: 'A giant bullfrog bigger than Grumblegut just launched his whole gang into the sky and joined our team?! Oh, The Null Knight is SO screwed.',
    },
  ]);

  store.game.flags.ch4FrogGangCleared = true;
  store.game.flags.bigRibbaJoined = true;
  store.addFriend({
    id: 'ff_big_ribba',
    name: 'Big Ribba',
    sprite: 'big_ribba',
    portrait: 'big_ribba',
    voice: 'troll',
    atk: 26,
    moveName: 'Colossal Bullfrog Body-Slam',
    color: '#63e6a8',
  });
  world.cutsceneActors = [];
  audio.playSaveChime();
  world.updateHUD();
  world.autoSave(false);
  modals.showSaveToast('🐸 BIG RIBBA JOINED YOUR CREW! (+26 ATK TITAN BULLFROG!)');
  store.addJournal(
    'CHAPTER IV: Ambushed by the Frog Gang while leaving the kingdom—their massive heavyweight BIG RIBBA (even bigger than Grumblegut!) turned on the crooks, blasted them away, and joined our crew (+26 ATK)!'
  );

  // Return false so Rowan sees Big Ribba towering right behind the squad; stepping forward again leaves smoothly!
  return false;
}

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
        toX: 1200,
        toY: 1705,
        color: '#ffcf56',
        label: '▲ ROYAL FROG KINGDOM',
        condition: (st) => st.game.flags.ch4TragedySeen,
      },
    ],
  },

  // ==========================================================================
  // ZONE 13: MASSIVE CHAPTER IV HUB — THE ROYAL FROG KINGDOM (2400x1860!)
  //   • EVERY SINGLE HOUSE is a HUGE GIANT STONE-AND-GOLD CASTLE!
  //   • KING RIBBERT IV'S PALACE is an UNREALISTICALLY HUGE 3-TIER IMPERIAL
  //     MEGA-CASTLE guarded by a battalion of Royal Frog Guards who MUST
  //     politely search your pockets before letting you inside!
  //   • Everybody is rich, royal, and GENUINELY KIND GOOD GUYS!
  // ==========================================================================
  ch4_frog_kingdom: {
    id: 'ch4_frog_kingdom',
    name: 'CH IV — THE ROYAL FROG KINGDOM',
    width: 2400,
    height: 1860,
    floorStyle: 'forest_city',
    musicMood: 'firefly',
    ambientTint: { r: 22, g: 58, b: 68 },
    sporePalette: ['#ffcf56', '#63e6a8', '#2cf4ff', '#fff4b5'],
    paths: [
      // Grand Imperial North-South Promenade (South Entry -> Royal Plaza -> Mega-Castle Gates!)
      { x: 1090, y: 580, w: 220, h: 1245, r: 26, color: 'rgba(54, 52, 68, 0.94)', edgeColor: 'rgba(255, 207, 86, 0.72)' },
      // Central East-West Royal Boulevard (West Lily Gardens <-> Royal Fountain <-> East Null Sanctum!)
      { x: 40, y: 970, w: 2320, h: 160, r: 26, color: 'rgba(54, 52, 68, 0.94)', edgeColor: 'rgba(255, 207, 86, 0.65)' },
      // North Castle Courtyard Terrace (Apothecary Castle -> Mega-Castle -> Tea Parlor Castle)
      { x: 320, y: 745, w: 1760, h: 118, r: 24, color: 'rgba(48, 48, 66, 0.92)', edgeColor: 'rgba(44, 244, 255, 0.5)' },
      // South Castle Avenue (Lady Lilypad's Castle -> South Promenade -> Royal Knight Keep)
      { x: 360, y: 1515, w: 1680, h: 120, r: 24, color: 'rgba(48, 46, 62, 0.92)', edgeColor: 'rgba(255, 207, 86, 0.5)' },
      // West & East Royal Castle Connectors
      { x: 415, y: 750, w: 115, h: 875, r: 20, color: 'rgba(46, 46, 62, 0.9)' },
      { x: 1870, y: 750, w: 115, h: 875, r: 20, color: 'rgba(46, 46, 62, 0.9)' },
    ],
    ruinCircles: [
      { x: 1200, y: 1050, rx: 175, ry: 110, color: 'rgba(255, 207, 86, 0.88)' },
    ],
    props: [
      // GATED ROYAL CASTLE PERIMETER FENCE ENCLOSING KING RIBBERT'S MEGA-CASTLE COURTYARD!
      { kind: 'royal_fence_v', x: 788, y: 916, h: 292 },
      { kind: 'royal_fence_v', x: 1612, y: 916, h: 292 },
      { kind: 'royal_fence_h', x: 952, y: 916, w: 332 },
      { kind: 'royal_fence_h', x: 1448, y: 916, w: 332 },
      // GRAND OUTER CASTLE PASSWORD GATE (Closed until "Livy" password is entered!)
      { kind: 'royal_outer_gate', x: 1200, y: 916, isOpen: false, condition: (st) => !st.game.flags.ch4CastleGateUnlocked },
      { kind: 'royal_outer_gate', x: 1200, y: 916, isOpen: true, condition: (st) => Boolean(st.game.flags.ch4CastleGateUnlocked) },
      // OPTIONAL MISSION #1: ROYAL GOLDEN SEWER GRATE (Unlocked by Plumber Lord Croakwell!)
      { kind: 'sewer_grate', x: 905, y: 1185, isOpen: false, condition: (st) => !st.game.flags.ch4SewerUnlocked },
      { kind: 'sewer_grate', x: 905, y: 1185, isOpen: true, condition: (st) => Boolean(st.game.flags.ch4SewerUnlocked) },
    ],
    houses: [
      {
        // UNREALISTICALLY HUGE 3-TIER IMPERIAL MEGA-CASTLE FOR KING RIBBERT IV!
        id: 'frog_palace',
        x: 1200,
        y: 630,
        w: 780,
        h: 430,
        isMegaPalace: true,
        roofColor: '#1e3570',
        wallColor: '#e2dacb',
        bannerColor: '#c91438',
        accentColor: '#ffcf56',
        sign: '👑 KING RIBBERT IV’S IMPERIAL MEGA-CASTLE',
      },
      {
        // HUGE GIANT CASTLE #1: Gilded Lily Apothecary
        id: 'frog_apothecary_house',
        x: 470,
        y: 740,
        w: 370,
        h: 265,
        isCastle: true,
        roofColor: '#3d1c5e',
        wallColor: '#dcd4c5',
        bannerColor: '#2cf4ff',
        accentColor: '#2cf4ff',
        sign: '🏰 GILDED APOTHECARY CASTLE (9,999 G)',
      },
      {
        // HUGE GIANT CASTLE #2: Chef Tadpole's Royal Tea Parlor
        id: 'frog_tea_house',
        x: 1930,
        y: 740,
        w: 370,
        h: 265,
        isCastle: true,
        roofColor: '#175240',
        wallColor: '#dcd4c5',
        bannerColor: '#63e6a8',
        accentColor: '#63e6a8',
        sign: '🏰 ROYAL TEA CASTLE (FREE HEAL)',
      },
      {
        // HUGE GIANT CASTLE #3: Lady Lilypad's Royal Estate
        id: 'frog_duchess_house',
        x: 520,
        y: 1510,
        w: 370,
        h: 265,
        isCastle: true,
        roofColor: '#591b42',
        wallColor: '#dcd4c5',
        bannerColor: '#ff2ebd',
        accentColor: '#ffcf56',
        sign: '🏰 LADY LILYPAD’S CASTLE',
      },
      {
        // HUGE GIANT CASTLE #4: Royal Frog Knights' Keep
        id: 'frog_knight_keep_house',
        x: 1880,
        y: 1510,
        w: 370,
        h: 265,
        isCastle: true,
        roofColor: '#213a6e',
        wallColor: '#dcd4c5',
        bannerColor: '#ffcf56',
        accentColor: '#ffcf56',
        sign: '🏰 ROYAL KNIGHTS’ KEEP',
      },
    ],
    streetLamps: [
      { x: 260, y: 955 },
      { x: 670, y: 955 },
      { x: 1020, y: 955 },
      { x: 1380, y: 955 },
      { x: 1730, y: 955 },
      { x: 2140, y: 955 },
      { x: 1020, y: 1185 },
      { x: 1380, y: 1185 },
      { x: 1065, y: 1645 },
      { x: 1335, y: 1645 },
      { x: 960, y: 695 },
      { x: 1440, y: 695 },
    ],
    trees: [
      { x: 135, y: 210, scale: 1.4, rimColor: 'rgba(255, 207, 86, 0.55)' },
      { x: 700, y: 210, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.5)' },
      { x: 1700, y: 210, scale: 1.35, rimColor: 'rgba(255, 207, 86, 0.5)' },
      { x: 2265, y: 210, scale: 1.4, rimColor: 'rgba(255, 207, 86, 0.55)' },
      { x: 120, y: 660, scale: 1.35 },
      { x: 2280, y: 660, scale: 1.35 },
      { x: 120, y: 1320, scale: 1.35 },
      { x: 2280, y: 1320, scale: 1.35 },
      { x: 185, y: 1745, scale: 1.35 },
      { x: 930, y: 1755, scale: 1.25 },
      { x: 1470, y: 1755, scale: 1.25 },
      { x: 2215, y: 1745, scale: 1.35 },
    ],
    mushrooms: [
      { x: 970, y: 920, color: '#ffcf56', scale: 1.2 },
      { x: 1430, y: 920, color: '#2cf4ff', scale: 1.2 },
      { x: 970, y: 1210, color: '#63e6a8', scale: 1.2 },
      { x: 1430, y: 1210, color: '#ffcf56', scale: 1.2 },
    ],
    saveLanterns: [
      {
        x: 1200,
        y: 1050,
        isSave: true,
        prompt: 'ROYAL FOUNTAIN SAVE LANTERN',
        flavor: 'Towering golden castles gleam on every corner of the Royal Frog Kingdom. Everybody here treats you with warm kindness. {gold}(HP restored.){/}',
      },
    ],
    interactables: [
      {
        x: 1200,
        y: 924,
        prompt: 'LOCKED OUTER CASTLE GATE (ENTER PASSWORD)',
        condition: (st) => !st.game.flags.ch4CastleGateUnlocked,
        onInteract: async ({ store, dialogue, world }) => {
          await dialogue.say([
            {
              speaker: 'ROYAL OUTER CASTLE GATE',
              mood: 'neutral',
              voice: 'narrator',
              text: 'The massive golden castle gate is locked! A gleaming plaque reads: {gold}"SPEAK THE 4-LETTER NAME OF THE TWIN-BLADE WARRIOR FROM THE HIDDEN FOREST MANSION TO ENTER."{/}',
            },
          ]);
          const ok = await modals.promptPassword({
            title: '🏰 ROYAL OUTER CASTLE GATE',
            hint: 'HINT: 4-letter name of the twin-blade warrior who joined your crew in Chapter III (starts with L, ends with Y!).',
            expected: 'LIVY',
            errorText: 'WRONG PASSWORD! Ask the Travelers outside the gate for a hint!',
          });
          if (ok) {
            store.game.flags.ch4CastleGateUnlocked = true;
            audio.playSaveChime();
            world.triggerFlash('#ffcf56', 0.4);
            world.autoSave(false);
            modals.showSaveToast('🏰 PASSWORD "LIVY" ACCEPTED — OUTER CASTLE GATE OPEN!');
            await dialogue.say([
              {
                speaker: 'BARNABY (GATEKEEPER TRAVELER)',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'WHOA—you actually knew it! {gold}"LIVY"!{/} The golden outer gates are swinging wide open! Head straight inside to the {cyan}Royal Frog Guards{/} for your palace security search!',
              },
            ]);
          }
        },
      },
      {
        x: 2245,
        y: 1050,
        prompt: 'ROYAL EAST GATE (LOCKED)',
        condition: (st) => !st.game.flags.ch4RoyalBlessing,
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR RIBBINGTON (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Halt with all due respect, noble friend! Beyond this East Gate lies {red}The Null Knight’s Sanctum{/}. Please visit {gold}King Ribbert IV{/} in his giant Imperial Mega-Castle up north first so he can grant you the {cyan}Royal Frog Blessing{/}!',
            },
          ]);
        },
      },
    ],
    npcs: [
      // ======================================================================
      // TRAVELERS GUARDING & TRYING TO GET INTO THE LOCKED OUTER CASTLE GATE!
      // (BEFORE YOU REACH THE ROYAL FROG GUARDS — PASSWORD IS "LIVY"!)
      // ======================================================================
      {
        id: 'frog_gate_traveler_keeper',
        sprite: 'vex',
        x: 1200,
        y: 952,
        prompt: 'TALK TO TRAVELER GATEKEEPER (ENTER PASSWORD)',
        condition: (st) => !st.game.flags.ch4CastleGateUnlocked,
        onInteract: async ({ store, dialogue, world }) => {
          await dialogue.say([
            {
              speaker: 'BARNABY (TRAVELER GATEKEEPER)',
              portrait: 'vex',
              mood: 'neutral',
              voice: 'vex',
              text: 'Hold it, fellow travelers! Us Woodland Travelers guard this outer golden castle gate too—and half our crew is ALSO trying to get inside to see King Ribbert’s giant palace!',
            },
            {
              speaker: 'BARNABY (TRAVELER GATEKEEPER)',
              portrait: 'vex',
              mood: 'neutral',
              voice: 'vex',
              text: 'Nobody gets past this gate to the Royal Frog Guards without the secret password! {gold}HINT:{/} It’s a 4-letter name—the badass twin-blade warrior who joined your squad from the hidden mansion behind the trees in Chapter III!',
            },
          ]);
          const ok = await modals.promptPassword({
            title: '🏰 ROYAL OUTER CASTLE GATE',
            hint: 'HINT: 4-letter name of your twin-blade Chapter III teammate (starts with L, ends with Y!).',
            expected: 'LIVY',
            errorText: 'NOPE! Ask the other Travelers by the gate if you need another hint!',
          });
          if (ok) {
            store.game.flags.ch4CastleGateUnlocked = true;
            audio.playSaveChime();
            world.triggerFlash('#ffcf56', 0.4);
            world.autoSave(false);
            modals.showSaveToast('🏰 PASSWORD "LIVY" ACCEPTED — OUTER CASTLE GATE OPEN!');
            await dialogue.say([
              {
                speaker: 'BARNABY (TRAVELER GATEKEEPER)',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'BOOM!! {gold}"LIVY"!{/} You nailed the password! Stepping aside right now—walk through the golden gate and report to the {cyan}Royal Frog Guards{/} for your security search!',
              },
              {
                speaker: 'LIVY',
                portrait: 'livy',
                mood: 'smirk',
                voice: 'rowan',
                text: 'Heh. A whole royal castle password named after me? King Ribbert clearly has great taste.',
              },
            ]);
          } else {
            await dialogue.say([
              {
                speaker: 'BARNABY (TRAVELER GATEKEEPER)',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'Not quite yet! Chat with the other Travelers hanging out right by the golden fence—they’ve got super obvious clues for you!',
              },
            ]);
          }
        },
      },
      {
        id: 'frog_gate_traveler_keeper_open',
        sprite: 'vex',
        x: 1110,
        y: 952,
        prompt: 'TALK TO TRAVELER BARNABY',
        condition: (st) => Boolean(st.game.flags.ch4CastleGateUnlocked),
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'BARNABY (TRAVELER GATEKEEPER)',
              portrait: 'vex',
              mood: 'neutral',
              voice: 'vex',
              text: 'The outer castle gate is wide open! Head straight up to Captain Sir Ribbsalot and the Royal Frog Guards to get searched before you meet King Ribbert IV!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_traveler_1',
        sprite: 'citizen',
        x: 1055,
        y: 974,
        prompt: 'TALK TO TRAVELER WREN (GATE HINT)',
        onInteract: async ({ store, dialogue }) => {
          await dialogue.say([
            {
              speaker: 'TRAVELER WREN',
              portrait: 'citizen',
              mood: 'neutral',
              voice: 'firefly',
              text: store.game.flags.ch4CastleGateUnlocked
                ? 'Whoa, you actually cracked the gate password! Tell King Ribbert the Travelers say hi!'
                : 'Ugh, us Travelers have been guarding this outer castle gate AND trying to get inside ourselves all morning! The secret password is a 4-letter girl’s name—starts with {gold}L{/}, ends with {gold}Y{/}, and she fights with twin crimson blades!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_traveler_2',
        sprite: 'firefly_folk',
        x: 1320,
        y: 974,
        prompt: 'TALK TO TRAVELER PIPKIN (GATE HINT)',
        onInteract: async ({ store, dialogue }) => {
          await dialogue.say([
            {
              speaker: 'TRAVELER PIPKIN',
              portrait: 'firefly_folk',
              mood: 'neutral',
              voice: 'firefly',
              text: store.game.flags.ch4CastleGateUnlocked
                ? 'Hehe, "Livy"! I knew I was close! Go get searched by the Royal Frog Guards inside the courtyard!'
                : 'Psst! I’m trying to get through the castle gate too—I overheard the guards whisper that the password is literally your friend from the hidden mansion behind the trees: {gold}L - I - V - Y{/}! Wait... shhh, don’t tell Barnaby I told you!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_traveler_3',
        sprite: 'citizen',
        x: 1418,
        y: 952,
        prompt: 'TALK TO TRAVELER MAREN',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'TRAVELER MAREN',
              portrait: 'citizen',
              mood: 'neutral',
              voice: 'firefly',
              text: 'Two layers of royal security here! First, enter the secret password at our outer golden gate—then step inside the courtyard so the {gold}Royal Frog Guards{/} can search your pockets before letting you see King Ribbert IV!',
            },
          ]);
        },
      },

      // ======================================================================
      // MANDATORY ROYAL SECURITY SEARCH CHECKPOINT AT THE MEGA-CASTLE GATES!
      // ======================================================================
      {
        id: 'frog_palace_search_captain',
        sprite: 'frog_guard',
        x: 1200,
        y: 676,
        prompt: 'ROYAL SECURITY SEARCH (ENTER MEGA-CASTLE)',
        condition: (st) => !st.game.flags.ch4PalaceSearched,
        onInteract: async ({ store, dialogue, world }) => {
          const inv = store.game.inventory || [];
          const hasWand = Boolean(
            store.game.wandEquipped ||
            inv.some((it) => it.id === 'elder_wand' || it.id === 'spark_wand')
          );
          const hasSimmils = inv.some((it) => it.id === 'simmils_bag' && it.qty > 0);
          const weaponName = store.game.player.weapon || 'Pocketknife';
          const potionCount = inv
            .filter((it) => it.id !== 'elder_wand' && it.id !== 'spark_wand' && it.id !== 'simmils_bag')
            .reduce((sum, it) => sum + (it.qty || 0), 0);

          const lines = [
            {
              speaker: 'CAPTAIN SIR RIBBSALOT (ROYAL SECURITY)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'HALT, noble travelers! Before ANYONE steps foot inside {gold}King Ribbert IV’s Imperial Mega-Castle{/}, Royal Protocol requires a full, polite security search! Arms out wide, ribbit!',
            },
            {
              speaker: 'CAPTAIN SIR RIBBSALOT (ROYAL SECURITY)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: `*pat pat* Checking your pockets... hmm! One {cyan}${weaponName}{/} and {gold}${potionCount} travel items{/}. Everything neatly packed!`,
            },
          ];

          if (hasWand) {
            lines.push({
              speaker: 'CAPTAIN SIR RIBBSALOT (ROYAL SECURITY)',
              portrait: 'frog_guard',
              mood: 'shocked',
              voice: 'frog',
              text: 'WHOA—a glowing {magenta}Magic Wand{/}?! Very fancy! Please keep the safety charm on while admiring the palace stained glass, ribbit!',
            });
          }

          if (hasSimmils) {
            lines.push({
              speaker: 'CAPTAIN SIR RIBBSALOT (ROYAL SECURITY)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: '*sniff sniff* ...Wait, is that a {cyan}Bag of Simmils{/} from Firefly City?! Haha, don’t sweat it—it’s 100% legal in the Royal Frog Kingdom too, ribbit!',
            });
          }

          lines.push(
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Never thought I’d get frisked by a six-foot frog in solid gold armor. We good to see the King?',
            },
            {
              speaker: 'CAPTAIN SIR RIBBSALOT (ROYAL SECURITY)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'ALL CLEAR!! Not a single dark-void curse on you! {gold}ROYAL KNIGHTS—STAND ASIDE AND OPEN THE IMPERIAL GATES!!{/} King Ribbert awaits upon his Golden Throne!',
            }
          );

          await dialogue.say(lines);
          store.game.flags.ch4PalaceSearched = true;
          audio.playSaveChime();
          world.triggerFlash('#ffcf56', 0.35);
          world.autoSave(false);
          modals.showSaveToast('🛡️ SECURITY SEARCH PASSED — MEGA-CASTLE GATES OPEN!');
        },
      },
      {
        // Captain steps cleanly aside to the left of the red carpet once search is complete!
        id: 'frog_palace_search_captain_cleared',
        sprite: 'frog_guard',
        x: 1112,
        y: 676,
        prompt: 'TALK TO CAPTAIN SIR RIBBSALOT',
        condition: (st) => Boolean(st.game.flags.ch4PalaceSearched),
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'CAPTAIN SIR RIBBSALOT (ROYAL SECURITY)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Security clearance confirmed, honored guests! Walk straight through the grand golden double gates—King Ribbert IV and his Royal Knights await you in the Throne Room!',
            },
          ]);
        },
      },

      // ======================================================================
      // BATTALION OF ROYAL FROG GUARDS FLANKING THE UNREALISTICALLY HUGE PALACE!
      // ======================================================================
      {
        id: 'frog_gate_guard_l1',
        sprite: 'frog_guard',
        x: 1035,
        y: 676,
        prompt: 'TALK TO ROYAL GUARD HOPPER',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR HOPPER (PALACE GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Twelve towers, forty-eight velvet chandeliers, and a solid-gold frog crown the size of a barn! King Ribbert insisted nobody ever miss the palace from space, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_guard_r1',
        sprite: 'frog_guard',
        x: 1365,
        y: 676,
        prompt: 'TALK TO ROYAL GUARD LILIAN',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DAME LILIAN (PALACE GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'We search every single visitor at the gates—even dukes and archmages! Nobody sneaks a speck of dark magic past our royal watch, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_guard_l2',
        sprite: 'frog_guard',
        x: 1055,
        y: 770,
        prompt: 'TALK TO ROYAL GUARD BRAMBLE',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR BRAMBLE (PALACE GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Even the smallest cottage in our kingdom is a giant marble castle! And King Ribbert’s palace? Three times bigger than all of ’em combined!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_guard_r2',
        sprite: 'frog_guard',
        x: 1345,
        y: 770,
        prompt: 'TALK TO ROYAL GUARD PADWICK',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR PADWICK (PALACE GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Wait ’til you see inside the Throne Room! Gleaming marble tiles, stained-glass sunbeams, eight sworn Royal Knights, and the fanciest golden throne in the Woodlands!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_guard_l3',
        sprite: 'frog_guard',
        x: 1055,
        y: 865,
        prompt: 'TALK TO ROYAL GUARD MOSS',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR MOSS (PALACE GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Step right up to Captain Sir Ribbsalot by the red carpet for your quick security pat-down! We promise we’re the friendliest royal security in history, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'frog_gate_guard_r3',
        sprite: 'frog_guard',
        x: 1345,
        y: 865,
        prompt: 'TALK TO ROYAL GUARD FINN',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR FINN (PALACE GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'If you’re feeling worn down after the Ashen Threshold, Chef Tadpole’s Tea Castle to the east serves free warm royal tea all day long!',
            },
          ]);
        },
      },

      // ======================================================================
      // KIND ROYAL FROG CITIZENS & KINGDOM GUARDS
      // ======================================================================
      {
        id: 'frog_sir_ribbington',
        sprite: 'frog_guard',
        x: 1085,
        y: 1575,
        prompt: 'TALK TO SIR RIBBINGTON',
        onInteract: async ({ store, dialogue }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          await dialogue.say([
            {
              speaker: 'SIR RIBBINGTON (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: `Welcome to the {gold}Royal Frog Kingdom{/}, brave travelers! Word reached our castle gates of your terrible loss of {cyan}${fallen}{/} at the Ashen Threshold... our whole kingdom mourns with you, ribbit.`,
            },
            {
              speaker: 'SIR RIBBINGTON (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Every home here is a grand marble castle! Visit the {gold}Gilded Apothecary Castle{/}, sip free tea at the {cyan}Royal Tea Castle{/}, and head straight north to {gold}King Ribbert IV’s Imperial Mega-Castle{/} (just give the Travelers the secret outer gate password first!).',
            },
          ]);
        },
      },
      {
        id: 'frog_duke_croaksworth',
        sprite: 'frog_noble',
        x: 1345,
        y: 1045,
        prompt: 'TALK TO DUKE CROAKSWORTH',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DUKE CROAKSWORTH',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'Good day, my splendid friends! Ah—if you visit Lord Hopper’s Apothecary Castle, please don’t feel even a shred of embarrassment over the {gold}9,999 Gold{/} price tag on basic potions!',
            },
            {
              speaker: 'DUKE CROAKSWORTH',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'We frogs happen to live atop an ancient golden lily mine—that’s why even our regular houses are giant castles! Yet we would NEVER look down on a guest for carrying honest coin. You’re heroes in our eyes, ribbit!',
            },
          ]);
        },
      },
      {
        // OPTIONAL MISSION #1 UNLOCKER: PLUMBER LORD CROAKWELL (OPENS THE ROYAL GOLDEN SEWERS!)
        id: 'frog_plumber_croakwell',
        sprite: 'frog_merchant',
        x: 825,
        y: 1185,
        prompt: 'TALK TO LORD CROAKWELL (SEWER MISSION)',
        onInteract: async ({ store, dialogue, world }) => {
          if (!store.game.flags.ch4SewerUnlocked) {
            await dialogue.say([
              {
                speaker: 'LORD CROAKWELL (ROYAL MASTER PLUMBER)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: 'Psst! Hey there, brave travelers! Saw you peeking at Lord Hopper’s {gold}9,999 Gold{/} potions and {gold}99,999 Gold{/} Diamond Crownblade, ribbit!',
              },
              {
                speaker: 'LORD CROAKWELL (ROYAL MASTER PLUMBER)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: 'Want to actually afford everything in the Royal Frog Kingdom?! Half the Royal Treasury’s golden coins drop straight down our grates into the {cyan}ROYAL GOLDEN SEWERS{/} right beneath my boots!',
              },
              {
                speaker: 'LORD CROAKWELL (ROYAL MASTER PLUMBER)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: 'Completely optional—you don’t HAVE to go down there—but if you want over {gold}100,000+ GOLD{/} before fighting the Null Knight, I’ll pop the brass manhole hatch open for you right now, ribbit!',
              },
            ]);
            store.game.flags.ch4SewerUnlocked = true;
            audio.playSaveChime();
            world.triggerFlash('#63e6a8', 0.35);
            world.autoSave(false);
            modals.showSaveToast('🪙 OPTIONAL MISSION: ROYAL GOLDEN SEWERS UNLOCKED!');
            store.addJournal('OPTIONAL CH IV MISSION: Lord Croakwell opened the Royal Golden Sewers grate! Explore underground to collect 100,000+ Gold and afford the Frog Kingdom shop!');
          } else {
            await dialogue.say([
              {
                speaker: 'LORD CROAKWELL (ROYAL MASTER PLUMBER)',
                portrait: 'frog_merchant',
                mood: 'neutral',
                voice: 'frog',
                text: 'The {cyan}Royal Golden Sewer Grate{/} right next to me is wide open! Climb down to scoop up sunken royal gold piles and spin the big Golden Overflow Valve at the east end, ribbit!',
              },
            ]);
          }
        },
      },
      {
        id: 'frog_countess_hopperton',
        sprite: 'frog_noble',
        x: 1030,
        y: 1045,
        prompt: 'TALK TO COUNTESS HOPPERTON (SIDE MISSION)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch4TiaraReturned) {
            await dialogue.say([
              {
                speaker: 'COUNTESS HOPPERTON',
                portrait: 'frog_noble',
                mood: 'neutral',
                voice: 'frog',
                text: 'My darling Emerald Tiara gleams brighter than ever thanks to you! Good luck out past the East Gate, sweet heroes, ribbit!',
              },
            ]);
          } else if (store.game.flags.ch4TiaraFound) {
            store.game.flags.ch4TiaraReturned = true;
            store.addGold(15000);
            store.game.player.def += 4;
            audio.playCoin();
            audio.playSaveChime();
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('💎 TIARA RETURNED! (+15,000 G & +4 DEF!)');
            await dialogue.say([
              {
                speaker: 'COUNTESS HOPPERTON',
                portrait: 'frog_noble',
                mood: 'neutral',
                voice: 'frog',
                text: 'OH!! MY LOST {cyan}ROYAL EMERALD TIARA{/}!! You actually found it in the Memorial Lily Gardens! Please accept {gold}15,000 Gold{/} and my blessed Royal Silk Charm ({cyan}+4 DEF{/}), ribbit!!',
              },
            ]);
            store.addJournal('OPTIONAL CH IV MISSION COMPLETE: Returned Countess Hopperton’s Emerald Tiara (+15,000 G, +4 DEF)!');
          } else {
            store.game.flags.ch4TiaraQuestStarted = true;
            await dialogue.say([
              {
                speaker: 'COUNTESS HOPPERTON',
                portrait: 'frog_noble',
                mood: 'neutral',
                voice: 'frog',
                text: 'Oh, you poor dears look utterly exhausted! Nobody here would ever tease you about coins—in fact, if you want an optional side job, I dropped my sparkling {cyan}Emerald Tiara{/} over in the {gold}West Lily Gardens{/}!',
              },
              {
                speaker: 'COUNTESS HOPPERTON',
                portrait: 'frog_noble',
                mood: 'neutral',
                voice: 'frog',
                text: 'No pressure at all—only if you feel like exploring! Bring it back to me and I’ll happily gift you {gold}15,000 Gold{/} plus a {cyan}+4 DEF Royal Charm{/}, ribbit!',
              },
            ]);
          }
        },
      },
      {
        id: 'frog_east_guard',
        sprite: 'frog_guard',
        x: 2155,
        y: 1005,
        prompt: 'TALK TO CAPTAIN CROAK',
        onInteract: async ({ store, dialogue }) => {
          await dialogue.say([
            {
              speaker: 'CAPTAIN CROAK (ROYAL GUARD)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: store.game.flags.ch4RoyalBlessing
                ? 'King Ribbert’s {gold}Royal Frog Blessing{/} shines upon you! The East Gate to {red}The Void-Eater’s Sanctum{/} is wide open—watch out for that pesky Frog Gang hanging around the exit road, ribbit!'
                : 'Unlock the outer castle gate up north, pass security at {gold}King Ribbert IV’s Mega-Castle{/}, and ask for his blessing! It’s the only thing that cracks The Null Knight’s anti-god armor.',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 2400, h: 165 },
      { x: 0, y: 1775, w: 1090, h: 85 },
      { x: 1310, y: 1775, w: 1090, h: 85 },
      { x: 0, y: 0, w: 85, h: 965 },
      { x: 0, y: 1135, w: 85, h: 725 },
      { x: 2315, y: 0, w: 85, h: 965 },
      { x: 2315, y: 1135, w: 85, h: 725 },
      // East gate locked until King Ribbert grants the Royal Blessing
      { x: 2260, y: 965, w: 60, h: 170, condition: (st) => !st.game.flags.ch4RoyalBlessing },

      // GATED ROYAL CASTLE PERIMETER FENCE COLLIDERS (Encloses Mega-Castle Courtyard!)
      { x: 778, y: 620, w: 20, h: 304 },
      { x: 1602, y: 620, w: 20, h: 304 },
      { x: 778, y: 902, w: 344, h: 24 },
      { x: 1278, y: 902, w: 344, h: 24 },
      // LOCKED OUTER CASTLE GATE BLOCKER (Removed as soon as you enter password "Livy"!)
      { x: 1118, y: 896, w: 164, h: 34, condition: (st) => !st.game.flags.ch4CastleGateUnlocked },

      // KING RIBBERT IV'S IMPERIAL MEGA-CASTLE FOOTPRINT (x: 810..1590, y: 200..630)
      { x: 810, y: 200, w: 332, h: 425 },
      { x: 1258, y: 200, w: 332, h: 425 },
      { x: 1142, y: 200, w: 116, h: 365 },
      // Mandatory Security Search Gate Blocker (removed as soon as Captain Sir Ribbsalot clears you!)
      { x: 1138, y: 622, w: 124, h: 46, condition: (st) => !st.game.flags.ch4PalaceSearched },

      // GIANT CASTLE #1: Apothecary Castle (x: 285..655, y: 495..740)
      { x: 285, y: 495, w: 152, h: 240 },
      { x: 503, y: 495, w: 152, h: 240 },
      { x: 437, y: 495, w: 66, h: 185 },

      // GIANT CASTLE #2: Royal Tea Castle (x: 1745..2115, y: 495..740)
      { x: 1745, y: 495, w: 152, h: 240 },
      { x: 1963, y: 495, w: 152, h: 240 },
      { x: 1897, y: 495, w: 66, h: 185 },

      // GIANT CASTLE #3: Lady Lilypad's Castle (x: 335..705, y: 1265..1510)
      { x: 335, y: 1265, w: 152, h: 240 },
      { x: 553, y: 1265, w: 152, h: 240 },
      { x: 487, y: 1265, w: 66, h: 185 },

      // GIANT CASTLE #4: Royal Knights' Keep (x: 1695..2065, y: 1265..1510)
      { x: 1695, y: 1265, w: 152, h: 240 },
      { x: 1913, y: 1265, w: 152, h: 240 },
      { x: 1847, y: 1265, w: 66, h: 185 },
    ],
    portals: [
      {
        x: 1110,
        y: 1785,
        w: 180,
        h: 60,
        toRoom: 'ch4_ashen_gate',
        toX: 520,
        toY: 130,
        color: '#ff2442',
        label: '▼ ASHEN THRESHOLD',
        onBeforeEnter: (ctx) => triggerFrogGangAmbush({ ...ctx, exitDir: 'south' }),
      },
      {
        x: 873,
        y: 1162,
        w: 64,
        h: 46,
        toRoom: 'frog_golden_sewers',
        toX: 195,
        toY: 470,
        color: '#63e6a8',
        label: '▼ ROYAL GOLDEN SEWERS',
        condition: (st) => Boolean(st.game.flags.ch4SewerUnlocked),
      },
      {
        x: 1152,
        y: 582,
        w: 96,
        h: 52,
        toRoom: 'frog_palace_hall',
        toX: 560,
        toY: 730,
        color: '#ffcf56',
        label: '▲ IMPERIAL THRONE ROOM',
        condition: (st) => Boolean(st.game.flags.ch4PalaceSearched),
      },
      { x: 438, y: 700, w: 64, h: 48, toRoom: 'frog_royal_apothecary', toX: 380, toY: 465, color: '#2cf4ff', label: '▲ APOTHECARY CASTLE' },
      { x: 1898, y: 700, w: 64, h: 48, toRoom: 'frog_tea_parlor', toX: 380, toY: 465, color: '#63e6a8', label: '▲ ROYAL TEA CASTLE' },
      { x: 488, y: 1470, w: 64, h: 48, toRoom: 'frog_duchess_manor', toX: 380, toY: 465, color: '#ffcf56', label: '▲ LADY LILYPAD’S CASTLE' },
      { x: 1848, y: 1470, w: 64, h: 48, toRoom: 'frog_knight_keep', toX: 380, toY: 465, color: '#ffcf56', label: '▲ ROYAL KNIGHTS’ KEEP' },
      { x: 18, y: 975, w: 58, h: 150, toRoom: 'frog_royal_gardens', toX: 980, toY: 360, color: '#63e6a8', label: '◀ LILY GARDENS' },
      {
        x: 2320,
        y: 975,
        w: 62,
        h: 150,
        toRoom: 'ch4_null_sanctum',
        toX: 460,
        toY: 590,
        color: '#ff2442',
        label: '▶ VOID-EATER SANCTUM (CH IV BOSS)',
        condition: (st) => st.game.flags.ch4RoyalBlessing,
        onBeforeEnter: (ctx) => triggerFrogGangAmbush({ ...ctx, exitDir: 'east' }),
      },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 1: THE GILDED LILY APOTHECARY CASTLE (9,999 G POTION! KIND!)
  // ==========================================================================
  frog_royal_apothecary: {
    id: 'frog_royal_apothecary',
    name: 'THE GILDED LILY APOTHECARY CASTLE',
    width: 760,
    height: 560,
    floorStyle: 'royal_palace',
    musicMood: 'interior',
    ambientTint: { r: 28, g: 24, b: 42 },
    sporePalette: ['#ffcf56', '#2cf4ff', '#fff4b5'],
    props: [
      { kind: 'shop_counter', x: 380, y: 245 },
      { kind: 'shop_shelf', x: 205, y: 175 },
      { kind: 'shop_shelf', x: 555, y: 175 },
      { kind: 'royal_pillar', x: 130, y: 385 },
      { kind: 'royal_pillar', x: 630, y: 385 },
    ],
    npcs: [
      {
        id: 'frog_lord_hopper',
        sprite: 'frog_merchant',
        x: 380,
        y: 215,
        prompt: 'SHOP — ROYAL POTIONS (LORD HOPPER)',
        onInteract: async ({ store, dialogue, world }) => {
          const gold = store.game.player.gold || 0;
          const pick = await dialogue.say([
            {
              speaker: 'LORD HOPPER (ROYAL APOTHECARY)',
              portrait: 'frog_merchant',
              mood: 'neutral',
              voice: 'frog',
              text: `Ah, welcome to my castle apothecary, wonderful traveler! Browse our finest Royal Frog Kingdom remedies! (Your pouch: {gold}${gold} G{/})`,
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
      { x: 0, y: 0, w: 760, h: 150 }, { x: 0, y: 0, w: 75, h: 560 }, { x: 685, y: 0, w: 75, h: 560 },
      { x: 0, y: 505, w: 325, h: 55 }, { x: 435, y: 505, w: 325, h: 55 }, { x: 265, y: 225, w: 230, h: 36 },
    ],
    portals: [
      { x: 330, y: 502, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 470, toY: 790, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 2: KING RIBBERT IV'S GRAND IMPERIAL THRONE ROOM!
  //   • Checkered cream-and-gold marble floor, stained-glass cathedral windows,
  //     plush crimson-and-gold royal carpet, 6 golden-flamed marble pillars,
  //     King Ribbert IV sitting regally on top of his magnificent GOLDEN THRONE,
  //     surrounded by 8 SWORN ROYAL FROG KNIGHTS standing ceremonial guard!
  // ==========================================================================
  frog_palace_hall: {
    id: 'frog_palace_hall',
    name: 'KING RIBBERT IV’S IMPERIAL THRONE ROOM',
    width: 1120,
    height: 840,
    floorStyle: 'royal_palace',
    musicMood: 'interior',
    ambientTint: { r: 30, g: 26, b: 48 },
    sporePalette: ['#ffcf56', '#fff4b5', '#2cf4ff'],
    props: [
      // MAGNIFICENT GOLDEN & VELVET ROYAL THRONE (y: 266 so King Ribbert at y: 267 sits RIGHT ON TOP!)
      { kind: 'royal_throne', x: 560, y: 266 },
      // 6 Towering Fluted Marble-and-Gold Royal Pillars with Glowing Flame Bowls!
      { kind: 'royal_pillar', x: 235, y: 345 },
      { kind: 'royal_pillar', x: 885, y: 345 },
      { kind: 'royal_pillar', x: 235, y: 515 },
      { kind: 'royal_pillar', x: 885, y: 515 },
      { kind: 'royal_pillar', x: 235, y: 685 },
      { kind: 'royal_pillar', x: 885, y: 685 },
    ],
    npcs: [
      {
        // KING RIBBERT IV SITTING REGALLY ON TOP OF HIS FANCY GOLDEN THRONE!
        id: 'frog_king_ribbert',
        sprite: 'frog_king',
        x: 560,
        y: 267,
        prompt: 'SPEAK TO KING RIBBERT IV (ON THRONE)',
        onInteract: async ({ store, dialogue, world }) => {
          const fallen = store.game.flags.ch4FallenAlly === 'troll' ? 'Grumblegut' : 'Pip';
          if (!store.game.flags.ch4RoyalBlessing) {
            await dialogue.say([
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                unskippable: true,
                autoAdvanceMs: 10000,
                text: `Welcome to my Imperial Throne Room, young Rowan, Marlowe, and Livy. I trust Captain Ribbsalot’s security search wasn’t too ticklish? My heart aches for your brave companion {gold}${fallen}{/} who ascended into the golden light...`,
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'shocked',
                voice: 'marlowe',
                unskippable: true,
                autoAdvanceMs: 10000,
                text: 'Your Majesty... we walked into Chapter IV thinking we were untouchable. That Null Knight shut my powers completely off and we lost our friend.',
              },
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                unskippable: true,
                autoAdvanceMs: 10000,
                text: 'Pride blinds even the mightiest heroes—but humility forges legends. Though our royal shops cost a fortune and my throne is outrageously golden, true royal grace is ALWAYS free to good souls!',
              },
              {
                speaker: 'KING RIBBERT IV',
                portrait: 'frog_king',
                mood: 'neutral',
                voice: 'frog',
                unskippable: true,
                autoAdvanceMs: 10000,
                text: 'Kneel before the Golden Throne, friends. Receive the {gold}ROYAL FROG BLESSING{/}! It will shatter {red}The Null Knight’s{/} anti-magic shell—and I have unlocked the {cyan}EAST SANCTUM GATE{/} for you!',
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
            store.addJournal(`CHAPTER IV: Unlocked the Outer Castle Gate with password "Livy", passed Royal Guard security into King Ribbert IV’s Imperial Mega-Castle, and received the Royal Frog Blessing (+8 Max HP, +5 ATK)!`);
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
                unskippable: true,
                autoAdvanceMs: 10000,
                text: `The East Gate to {red}The Void-Eater’s Sanctum{/} is open, my noble friends! Fight with humility and heart for {gold}${fallen}{/}! {cyan}(HP fully restored!){/}`,
              },
            ]);
          }
        },
      },

      // ======================================================================
      // 8 SWORN ROYAL FROG KNIGHTS GUARDING KING RIBBERT IV & HIS THRONE!
      // ======================================================================
      {
        id: 'palace_knight_throne_l',
        sprite: 'frog_guard',
        x: 395,
        y: 292,
        prompt: 'TALK TO LORD KNIGHT AURELIUS',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'LORD KNIGHT AURELIUS',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'I stand left hand to the Golden Throne! Not a single shadow dares creep within ten paces of His Royal Majesty, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_throne_r',
        sprite: 'frog_guard',
        x: 725,
        y: 292,
        prompt: 'TALK TO DAME KNIGHT CELESTE',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DAME KNIGHT CELESTE',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Right hand of the Golden Throne! Step up the crimson marble stairs whenever you are ready to address King Ribbert IV!',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_aisle_l1',
        sprite: 'frog_guard',
        x: 428,
        y: 415,
        prompt: 'TALK TO ROYAL KNIGHT VERNON',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR VERNON (THRONE KNIGHT)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Stand tall, noble guests! We eight Knights of the Lily Crown salute your bravery!',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_aisle_r1',
        sprite: 'frog_guard',
        x: 692,
        y: 415,
        prompt: 'TALK TO ROYAL KNIGHT SYLVIE',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DAME SYLVIE (THRONE KNIGHT)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Isn’t King Ribbert’s throne magnificent? Hand-carved solid gold inlaid with crimson velvet and pond-rubies!',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_aisle_l2',
        sprite: 'frog_guard',
        x: 428,
        y: 540,
        prompt: 'TALK TO ROYAL KNIGHT GIDEON',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR GIDEON (THRONE KNIGHT)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'We polish these checkered marble floors every morning at dawn! Walk right down the plush red carpet, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_aisle_r2',
        sprite: 'frog_guard',
        x: 692,
        y: 540,
        prompt: 'TALK TO ROYAL KNIGHT MARIGOLD',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DAME MARIGOLD (THRONE KNIGHT)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'When King Ribbert speaks, even the stained-glass windows chime softly! He truly cares for every soul in the Woodlands.',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_aisle_l3',
        sprite: 'frog_guard',
        x: 428,
        y: 665,
        prompt: 'TALK TO ROYAL KNIGHT TOBY',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SIR TOBY (THRONE KNIGHT)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Glad you cleared Captain Ribbsalot’s security search! Welcome to the grandest hall in all four chapters, ribbit!',
            },
          ]);
        },
      },
      {
        id: 'palace_knight_aisle_r3',
        sprite: 'frog_guard',
        x: 692,
        y: 665,
        prompt: 'TALK TO ROYAL KNIGHT CLOVER',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'DAME CLOVER (THRONE KNIGHT)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'With King Ribbert’s blessing, that Null Knight won’t stand a chance against your team!',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 1120, h: 155 },
      { x: 0, y: 0, w: 75, h: 840 },
      { x: 1045, y: 0, w: 75, h: 840 },
      { x: 0, y: 785, w: 495, h: 55 },
      { x: 625, y: 785, w: 495, h: 55 },
      // Elevated Marble Dais around the Golden Throne (player walks right up to y:305 -> 38px from King Ribbert!)
      { x: 452, y: 195, w: 216, h: 104 },
    ],
    portals: [
      { x: 500, y: 782, w: 120, h: 52, toRoom: 'ch4_frog_kingdom', toX: 1200, toY: 690, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 3: CHEF TADPOLE'S ROYAL TEA CASTLE (FREE HOSPITALITY!)
  // ==========================================================================
  frog_tea_parlor: {
    id: 'frog_tea_parlor',
    name: 'CHEF TADPOLE’S ROYAL TEA CASTLE',
    width: 760,
    height: 540,
    floorStyle: 'royal_palace',
    musicMood: 'interior',
    ambientTint: { r: 18, g: 38, b: 32 },
    sporePalette: ['#63e6a8', '#ffcf56'],
    props: [
      { kind: 'royal_pillar', x: 155, y: 265 },
      { kind: 'royal_pillar', x: 605, y: 265 },
      { kind: 'wood_table', x: 225, y: 365 },
      { kind: 'wood_table', x: 535, y: 365 },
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
              text: 'Put your wallets away, sweet guests! Even inside a giant marble tea castle, a warm cup of Royal Honey-Lily Tea is ALWAYS 100% free—nobody pays a coin to heal a heavy heart! {gold}(Full HP restored!){/}',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 150 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 1930, toY: 790, color: '#63e6a8', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 4: LADY LILYPAD'S CASTLE
  // ==========================================================================
  frog_duchess_manor: {
    id: 'frog_duchess_manor',
    name: 'LADY LILYPAD’S ROYAL CASTLE',
    width: 760,
    height: 540,
    floorStyle: 'royal_palace',
    musicMood: 'interior',
    ambientTint: { r: 34, g: 20, b: 38 },
    sporePalette: ['#ffcf56', '#ff2ebd'],
    props: [
      { kind: 'royal_pillar', x: 160, y: 255 },
      { kind: 'royal_pillar', x: 600, y: 255 },
      { kind: 'old_bed', x: 205, y: 365 },
      { kind: 'grandfather_clock', x: 565, y: 345 },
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
              text: `Oh, welcome into my humble castle, dear travelers! I heard about sweet {gold}${fallen}{/} ascending into the golden clouds... please know our whole kingdom honors their sacrifice, ribbit.`,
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
      { x: 0, y: 0, w: 760, h: 150 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 520, toY: 1560, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL INTERIOR 5: THE ROYAL KNIGHTS' KEEP
  // ==========================================================================
  frog_knight_keep: {
    id: 'frog_knight_keep',
    name: 'THE ROYAL KNIGHTS’ KEEP',
    width: 760,
    height: 540,
    floorStyle: 'royal_palace',
    musicMood: 'interior',
    ambientTint: { r: 22, g: 28, b: 48 },
    sporePalette: ['#ffcf56', '#2cf4ff'],
    props: [
      { kind: 'royal_pillar', x: 165, y: 265 },
      { kind: 'royal_pillar', x: 595, y: 265 },
      { kind: 'royal_pillar', x: 165, y: 405 },
      { kind: 'royal_pillar', x: 595, y: 405 },
    ],
    npcs: [
      {
        id: 'frog_commander_pond',
        sprite: 'frog_guard',
        x: 380,
        y: 250,
        prompt: 'TALK TO COMMANDER POND (OPTIONAL DRILL)',
        onInteract: async ({ store, dialogue, world }) => {
          if (store.game.flags.ch4KnightDrillDone) {
            await dialogue.say([
              {
                speaker: 'COMMANDER POND (ROYAL KNIGHT ORDER)',
                portrait: 'frog_guard',
                mood: 'neutral',
                voice: 'frog',
                text: 'Honorary Royal Knight Rowan! Your stance is rock-solid—go show that Null Knight what Frog Kingdom discipline looks like, ribbit!',
              },
            ]);
            return;
          }

          const pick = await dialogue.say([
            {
              speaker: 'COMMANDER POND (ROYAL KNIGHT ORDER)',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'Welcome to the Royal Knights’ Keep! Completely optional—if you want to sharpen up before facing The Null Knight, care to join our {gold}Royal Knight Readiness Drill{/} for {cyan}+10,000 Gold, +6 MAX HP & +3 ATK{/}?',
              choices: [
                { label: '⚔ Accept Optional Royal Knight Drill (+10,000 G, +6 HP, +3 ATK)', value: 'drill' },
                { label: 'Maybe later, thanks!', value: 'skip' },
              ],
            },
          ]);

          if (pick === 'drill') {
            store.game.flags.ch4KnightDrillDone = true;
            store.addGold(10000);
            store.game.player.maxHp += 6;
            store.game.player.hp = store.game.player.maxHp;
            store.game.player.atk += 3;
            audio.playSaveChime();
            audio.playCoin();
            world.triggerFlash('#2cf4ff', 0.35);
            world.updateHUD();
            world.autoSave(false);
            modals.showSaveToast('⚔ ROYAL KNIGHT DRILL COMPLETE! (+10,000 G, +6 HP, +3 ATK!)');
            await dialogue.say([
              {
                speaker: 'COMMANDER POND (ROYAL KNIGHT ORDER)',
                portrait: 'frog_guard',
                mood: 'neutral',
                voice: 'frog',
                text: 'MAGNIFICENT FOOTWORK!! Parries, dodges, and lily-leaps like a true champion! Accept this {gold}10,000 Gold Royal Stipend{/} plus permanent battle conditioning ({cyan}+6 MAX HP, +3 ATK{/}), ribbit!',
              },
            ]);
            store.addJournal('OPTIONAL CH IV MISSION COMPLETE: Passed Commander Pond’s Royal Knight Readiness Drill (+10,000 G, +6 Max HP, +3 ATK)!');
          } else {
            await dialogue.say([
              {
                speaker: 'COMMANDER POND (ROYAL KNIGHT ORDER)',
                portrait: 'frog_guard',
                mood: 'neutral',
                voice: 'frog',
                text: 'No rush at all—it’s 100% optional! Come back anytime if you want extra training or gold, ribbit!',
              },
            ]);
          }
        },
      },
      {
        id: 'frog_squire_pippin',
        sprite: 'frog_guard',
        x: 265,
        y: 330,
        prompt: 'TALK TO SQUIRE TAD',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              speaker: 'SQUIRE TAD',
              portrait: 'frog_guard',
              mood: 'neutral',
              voice: 'frog',
              text: 'One day I’m gonna stand right next to King Ribbert’s giant golden throne! Also—heard Plumber Lord Croakwell by the southwest fountain knows how to open the Royal Golden Sewers for insane piles of coins!',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 760, h: 150 }, { x: 0, y: 0, w: 75, h: 540 }, { x: 685, y: 0, w: 75, h: 540 },
      { x: 0, y: 485, w: 325, h: 55 }, { x: 435, y: 485, w: 325, h: 55 },
    ],
    portals: [
      { x: 330, y: 485, w: 100, h: 50, toRoom: 'ch4_frog_kingdom', toX: 1880, toY: 1560, color: '#ffcf56', label: '▼ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // ROYAL SIDE AREA: MEMORIAL LILY GARDENS (HONOR YOUR FALLEN FRIEND + TIARA!)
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
      { kind: 'emerald_tiara', x: 690, y: 360, condition: (st) => !st.game.flags.ch4TiaraFound },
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
        x: 690,
        y: 360,
        prompt: 'PICK UP LOST EMERALD TIARA',
        condition: (st) => !st.game.flags.ch4TiaraFound,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4TiaraFound = true;
          audio.playCoin();
          world.triggerFlash('#63e6a8', 0.3);
          world.autoSave(false);
          modals.showSaveToast('💎 FOUND COUNTESS HOPPERTON’S EMERALD TIARA!');
          await dialogue.say([
            {
              text: 'You picked up {cyan}Countess Hopperton’s Lost Emerald Tiara{/} sparkling among the lilies! Bring it back to her by the central Frog Kingdom plaza for {gold}15,000 Gold & +4 DEF{/}!',
            },
          ]);
        },
      },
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
                text: 'A polite note on the chest reads: "For weary travelers — 150 Gold & a Grand Lantern Elixir!" (Psst—talk to Plumber Lord Croakwell in the kingdom if you want the 100,000+ Gold Royal Sewers!)',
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
      { x: 990, y: 290, w: 60, h: 140, toRoom: 'ch4_frog_kingdom', toX: 120, toY: 1050, color: '#ffcf56', label: '▶ FROG KINGDOM' },
    ],
  },

  // ==========================================================================
  // OPTIONAL CHAPTER IV DUNGEON: THE ROYAL GOLDEN SEWERS (111,000+ GOLD!)
  //   • Unlocked by talking to Plumber Lord Croakwell in the Frog Kingdom!
  //   • Lets players collect massive piles of fallen Royal Treasury gold so
  //     they can ACTUALLY AFFORD the 9,999 G potions & 99,999 G Diamond Sword!
  // ==========================================================================
  frog_golden_sewers: {
    id: 'frog_golden_sewers',
    name: 'CH IV — THE ROYAL GOLDEN SEWERS',
    width: 1360,
    height: 940,
    floorStyle: 'royal_sewer',
    musicMood: 'glade',
    ambientTint: { r: 10, g: 52, b: 48 },
    sporePalette: ['#ffcf56', '#63e6a8', '#2cf4ff'],
    paths: [
      // West Entry Stone Platform
      { x: 110, y: 360, w: 225, h: 220, r: 14 },
      // Central Main Sewer Bridge (West -> Deep East Overflow Valve!)
      { x: 110, y: 410, w: 1150, h: 120, r: 12 },
      // North Sunken Gold Walkway
      { x: 360, y: 185, w: 880, h: 110, r: 12 },
      // South Sunken Gold Walkway
      { x: 360, y: 655, w: 880, h: 110, r: 12 },
      // West & East Vertical Canal Cross-Bridges
      { x: 420, y: 190, w: 100, h: 570, r: 10 },
      { x: 960, y: 190, w: 100, h: 570, r: 10 },
    ],
    props: [
      // 6 Sparkling Sunken Royal Gold Coin Piles (56,000 G total!)
      { kind: 'gold_pile', x: 415, y: 235, condition: (st) => !st.game.flags.ch4SewerCoins1 },
      { kind: 'gold_pile', x: 740, y: 235, condition: (st) => !st.game.flags.ch4SewerCoins2 },
      { kind: 'gold_pile', x: 1160, y: 235, condition: (st) => !st.game.flags.ch4SewerCoins3 },
      { kind: 'gold_pile', x: 415, y: 710, condition: (st) => !st.game.flags.ch4SewerCoins4 },
      { kind: 'gold_pile', x: 740, y: 710, condition: (st) => !st.game.flags.ch4SewerCoins5 },
      { kind: 'gold_pile', x: 1160, y: 710, condition: (st) => !st.game.flags.ch4SewerCoins6 },
      // Giant Golden Treasury Overflow Valve at East End (+55,000 G Jackpot!)
      { kind: 'golden_valve', x: 1195, y: 470, isOpen: false, condition: (st) => !st.game.flags.ch4SewerVaultOpened },
      { kind: 'golden_valve', x: 1195, y: 470, isOpen: true, condition: (st) => Boolean(st.game.flags.ch4SewerVaultOpened) },
    ],
    saveLanterns: [
      {
        x: 240,
        y: 392,
        isSave: true,
        prompt: 'SEWER LANTERN (SAVE & HEAL)',
        flavor: 'Even the Royal Frog Sewers sparkle with fallen gold coins and minty lily water! {gold}(HP restored.){/}',
      },
    ],
    interactables: [
      {
        x: 415,
        y: 235,
        prompt: 'COLLECT SUNKEN ROYAL COINS (+5,000 G)',
        condition: (st) => !st.game.flags.ch4SewerCoins1,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerCoins1 = true;
          store.addGold(5000);
          audio.playCoin();
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('🪙 +5,000 GOLD SCOOPED FROM THE SEWER!');
          await dialogue.say([{ text: 'You scooped up a gleaming mound of dropped Royal Treasury coins! {gold}(+5,000 Gold!){/}' }]);
        },
      },
      {
        x: 740,
        y: 235,
        prompt: 'COLLECT SUNKEN ROYAL COINS (+8,000 G)',
        condition: (st) => !st.game.flags.ch4SewerCoins2,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerCoins2 = true;
          store.addGold(8000);
          audio.playCoin();
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('🪙 +8,000 GOLD SCOOPED!');
          await dialogue.say([{ text: 'A whole velvet sack of royal pond-ducats wedged behind a brass pipe! {gold}(+8,000 Gold!){/}' }]);
        },
      },
      {
        x: 1160,
        y: 235,
        prompt: 'COLLECT SUNKEN ROYAL COINS (+12,000 G)',
        condition: (st) => !st.game.flags.ch4SewerCoins3,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerCoins3 = true;
          store.addGold(12000);
          audio.playCoin();
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('🪙 +12,000 GOLD SCOOPED!');
          await dialogue.say([{ text: 'Massive solid-gold frog medallions glittering by the north aqueduct! {gold}(+12,000 Gold!){/}' }]);
        },
      },
      {
        x: 415,
        y: 710,
        prompt: 'COLLECT SUNKEN ROYAL COINS (+6,000 G)',
        condition: (st) => !st.game.flags.ch4SewerCoins4,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerCoins4 = true;
          store.addGold(6000);
          audio.playCoin();
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('🪙 +6,000 GOLD SCOOPED!');
          await dialogue.say([{ text: 'Dozens of shimmering royal gold bars stacked neatly on the south canal ledge! {gold}(+6,000 Gold!){/}' }]);
        },
      },
      {
        x: 740,
        y: 710,
        prompt: 'COLLECT SUNKEN ROYAL COINS (+10,000 G)',
        condition: (st) => !st.game.flags.ch4SewerCoins5,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerCoins5 = true;
          store.addGold(10000);
          audio.playCoin();
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('🪙 +10,000 GOLD SCOOPED!');
          await dialogue.say([{ text: 'An overflowing gilded chest washed down from King Ribbert’s Mega-Castle! {gold}(+10,000 Gold!){/}' }]);
        },
      },
      {
        x: 1160,
        y: 710,
        prompt: 'COLLECT SUNKEN ROYAL COINS (+15,000 G)',
        condition: (st) => !st.game.flags.ch4SewerCoins6,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerCoins6 = true;
          store.addGold(15000);
          audio.playCoin();
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('🪙 +15,000 GOLD SCOOPED!');
          await dialogue.say([{ text: 'A towering mountain of 24-karat lily coins! Lord Hopper’s shop is looking affordable now! {gold}(+15,000 Gold!){/}' }]);
        },
      },
      {
        x: 1195,
        y: 470,
        prompt: 'TURN GOLDEN TREASURY OVERFLOW VALVE (+55,000 G!)',
        condition: (st) => !st.game.flags.ch4SewerVaultOpened,
        onInteract: async ({ store, dialogue, world }) => {
          store.game.flags.ch4SewerVaultOpened = true;
          store.addGold(55000);
          store.addItem('royal_cheap_potion', 1);
          audio.playSaveChime();
          audio.playCoin();
          world.triggerShake(14, 0.55);
          world.triggerFlash('#ffcf56', 0.45);
          world.particles.spawnSparkBurst(1195, 455, '#ffcf56', 44);
          world.updateHUD();
          world.autoSave(false);
          modals.showSaveToast('👑 TREASURY OVERFLOW JACKPOT! +55,000 GOLD!');
          await dialogue.say([
            {
              speaker: 'ROYAL TREASURY OVERFLOW PIPE',
              mood: 'neutral',
              voice: 'narrator',
              text: '*CLANK! WHOOOOSH!!* You cranked the giant golden valve—a waterfall of glittering Royal Frog coins erupts straight into your pockets! {gold}(+55,000 Gold & 1x Basic Royal Lily-Drop!){/}',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'smirk',
              voice: 'marlowe',
              text: 'Holy jackpot!! We can literally march straight into Lord Hopper’s Apothecary Castle and buy out the whole damn Frog Kingdom now!',
            },
          ]);
          store.addJournal('OPTIONAL CH IV MISSION COMPLETE: Raided the Royal Golden Sewers & cracked the Treasury Overflow Valve (+111,000 Gold total available)!');
        },
      },
    ],
    npcs: [
      {
        id: 'frog_sewer_sir_squelch',
        sprite: 'frog_noble',
        x: 305,
        y: 465,
        prompt: 'TALK TO SIR SQUELCH (SEWER GUIDE + EXTRA COINS)',
        onInteract: async ({ store, dialogue, world }) => {
          const pick = await dialogue.say([
            {
              speaker: 'SIR SQUELCH (ROYAL SEWER KEEPER)',
              portrait: 'frog_noble',
              mood: 'neutral',
              voice: 'frog',
              text: 'Welcome down to the {gold}Royal Golden Sewers{/}, ribbit! Check the north and south walkways for 6 huge coin piles, and crank the giant {gold}Golden Overflow Valve{/} all the way east for a {cyan}55,000 Gold{/} jackpot!',
              choices: [
                { label: '🪙 Scoop loose coins from the drain (+3,000 G)', value: 'scoop' },
                { label: 'Thanks for the tip!', value: 'leave' },
              ],
            },
          ]);
          if (pick === 'scoop') {
            store.addGold(3000);
            audio.playCoin();
            world.updateHUD();
            modals.showSaveToast('🪙 +3,000 GOLD FROM THE SEWER DRAIN!');
            await dialogue.say([
              {
                speaker: 'SIR SQUELCH (ROYAL SEWER KEEPER)',
                portrait: 'frog_noble',
                mood: 'neutral',
                voice: 'frog',
                text: 'Hahaha, look at all those shiny coins! Come scoop anytime you need extra shopping money for Lord Hopper’s Apothecary Castle, ribbit!',
              },
            ]);
          }
        },
      },
    ],
    colliders: [
      // Outer sewer brick walls
      { x: 0, y: 0, w: 1360, h: 178 },
      { x: 0, y: 772, w: 1360, h: 168 },
      { x: 0, y: 0, w: 105, h: 940 },
      { x: 1265, y: 0, w: 95, h: 940 },
      // Recessed emerald canal water basins (walk only on raised stone bridges & walkways!)
      { x: 105, y: 178, w: 250, h: 178 },
      { x: 105, y: 584, w: 250, h: 188 },
      { x: 335, y: 300, w: 80, h: 106 },
      { x: 335, y: 534, w: 80, h: 116 },
      { x: 525, y: 300, w: 430, h: 106 },
      { x: 525, y: 534, w: 430, h: 116 },
      { x: 1065, y: 300, w: 200, h: 106 },
      { x: 1065, y: 534, w: 200, h: 116 },
    ],
    portals: [
      {
        x: 118,
        y: 420,
        w: 58,
        h: 100,
        toRoom: 'ch4_frog_kingdom',
        toX: 905,
        toY: 1240,
        color: '#ffcf56',
        label: '▲ CLIMB UP TO FROG KINGDOM',
      },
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
      { x: 0, y: 0, w: 380, h: 125 },
      { x: 540, y: 0, w: 380, h: 125 },
      { x: 380, y: 0, w: 160, h: 125, condition: (st) => !st.game.flags.ch4NullKnightDefeated },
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
        toX: 2215,
        toY: 1050,
        color: '#ffcf56',
        label: '▼ ROYAL FROG KINGDOM',
      },
      {
        x: 385,
        y: 35,
        w: 150,
        h: 65,
        toRoom: 'ch5_eclipse_city',
        toX: 1000,
        toY: 1365,
        color: '#ff2ebd',
        label: '▲ ENTER CHAPTER V: ECLIPSE CITY',
        condition: (st) => Boolean(st.game.flags.ch4NullKnightDefeated),
      },
    ],
  },
};
