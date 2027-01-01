// ============================================================================
// WOODLANDS — Chapter 1 Interconnected World Maps (incl. Firefly City!)
// ============================================================================

import { FIREFLY_ROOMS } from './firefly_city.js?v=20270101v16';
import { FROG_KINGDOM_ROOMS } from './frog_kingdom.js?v=20270101v16';
import { CHAPTER5_ROOMS } from './chapter5_eclipse.js?v=20270101v16';
import { CHAPTER6_ROOMS } from './chapter6_heavens.js?v=20270101v16';

export const ROOMS = {
  // ==========================================================================
  // ZONE 1: THE PITCH-BLACK THICKET (Awakening + Cutscene 1)
  // ==========================================================================
  thicket_awakening: {
    id: 'thicket_awakening',
    name: 'THE PITCH-BLACK THICKET',
    width: 920,
    height: 700,
    musicMood: 'thicket',
    ambientTint: { r: 8, g: 24, b: 38 },
    sporePalette: ['#2cf4ff', '#ffcf56', '#7a4cff'],
    paths: [
      { x: 250, y: 360, w: 320, h: 170, r: 44, color: 'rgba(14, 20, 30, 0.72)' },
      { x: 400, y: 40, w: 120, h: 360, r: 30, color: 'rgba(14, 20, 30, 0.72)' },
    ],
    bloodTrails: [
      { x: 305, y: 465, rx: 18, ry: 7, rot: -0.25, bright: true, drops: [[16, -6, 3], [-12, 8, 2.5]] },
      { x: 270, y: 486, rx: 24, ry: 8, rot: -0.35, bright: false, drops: [[-18, 5, 3.2]] },
      { x: 230, y: 506, rx: 14, ry: 6, rot: -0.2, bright: true },
    ],
    rootEyes: [
      { x: 140, y: 240, color: '#ffcf56', phase: 0.4 },
      { x: 740, y: 390, color: '#2cf4ff', phase: 2.1 },
      { x: 185, y: 575, color: '#ffcf56', phase: 4.0 },
    ],
    trees: [
      { x: 130, y: 180, scale: 1.2, rimColor: 'rgba(44, 244, 255, 0.3)', rune: true },
      { x: 290, y: 150, scale: 1.05 },
      { x: 640, y: 165, scale: 1.15, rune: true, runeColor: '#2cf4ff' },
      { x: 785, y: 240, scale: 1.25 },
      { x: 115, y: 430, scale: 1.1 },
      { x: 760, y: 520, scale: 1.2, rimColor: 'rgba(255, 46, 189, 0.25)' },
      { x: 240, y: 630, scale: 1.1 },
      { x: 630, y: 625, scale: 1.15 },
    ],
    mushrooms: [
      { x: 355, y: 345, color: '#2cf4ff', scale: 1.0 },
      { x: 560, y: 455, color: '#ff2ebd', scale: 1.1 },
      { x: 385, y: 170, color: '#9e5bff', scale: 0.9 },
      { x: 535, y: 210, color: '#2cf4ff', scale: 0.95 },
    ],
    props: [
      { kind: 'shattered_lantern', x: 265, y: 432 },
    ],
    colliders: [
      { x: 0, y: 0, w: 390, h: 115 },
      { x: 530, y: 0, w: 390, h: 115 },
      { x: 0, y: 0, w: 95, h: 700 },
      { x: 825, y: 0, w: 95, h: 700 },
      { x: 0, y: 615, w: 920, h: 85 },
    ],
    portals: [
      {
        x: 395,
        y: 28,
        w: 130,
        h: 55,
        toRoom: 'neon_canopy',
        toX: 460,
        toY: 610,
        color: '#2cf4ff',
        label: '▲ NEON CANOPY',
      },
    ],
    interactables: [
      {
        x: 265,
        y: 432,
        prompt: 'INSPECT LANTERN',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: 'A smashed brass lantern. One shard of glass is slick with {red}dark crimson{/}.',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'neutral',
              voice: 'marlowe',
              text: 'Keep walking. Staring at dead people’s gear is a great way to become dead people.',
            },
          ]);
        },
      },
      {
        x: 235,
        y: 505,
        prompt: 'CHECK BLOOD TRAIL',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: 'Bright crimson drag marks vanish beneath an obsidian root too narrow for a human body to fit through. Still warm.',
            },
          ]);
        },
      },
    ],
    onEnter: ({ store, runCutscene }) => {
      if (!store.game.flags.introCutsceneSeen) {
        runCutscene('opening_awakening');
      }
    },
  },

  // ==========================================================================
  // ZONE 2: THE NEON CANOPY (Bioluminescent Hub + Spore-Mouth Vex + Save #1)
  // ==========================================================================
  neon_canopy: {
    id: 'neon_canopy',
    name: 'THE NEON CANOPY',
    width: 960,
    height: 720,
    musicMood: 'canopy',
    ambientTint: { r: 10, g: 38, b: 52 },
    sporePalette: ['#2cf4ff', '#ff2ebd', '#ffcf56', '#b86bff'],
    paths: [
      { x: 400, y: 40, w: 130, h: 640, r: 30, color: 'rgba(12, 28, 40, 0.72)', edgeColor: 'rgba(44, 244, 255, 0.16)' },
      { x: 40, y: 310, w: 500, h: 120, r: 30, color: 'rgba(12, 28, 40, 0.72)', edgeColor: 'rgba(255, 46, 189, 0.14)' },
      { x: 520, y: 290, w: 250, h: 170, r: 40, color: 'rgba(26, 14, 38, 0.65)', edgeColor: 'rgba(255, 46, 189, 0.2)' },
    ],
    ruinCircles: [
      { x: 465, y: 370, rx: 68, ry: 38, color: 'rgba(44, 244, 255, 0.35)' },
    ],
    rootEyes: [
      { x: 185, y: 190, color: '#ff2ebd', phase: 1.2 },
      { x: 810, y: 195, color: '#2cf4ff', phase: 3.1 },
      { x: 785, y: 550, color: '#ffcf56', phase: 0.9 },
    ],
    trees: [
      { x: 145, y: 155, scale: 1.2, rimColor: 'rgba(44, 244, 255, 0.4)', rune: true, runeColor: '#2cf4ff' },
      { x: 315, y: 140, scale: 1.1 },
      { x: 635, y: 145, scale: 1.15, rimColor: 'rgba(255, 46, 189, 0.38)', rune: true, runeColor: '#ff2ebd' },
      { x: 825, y: 225, scale: 1.25 },
      { x: 155, y: 555, scale: 1.2 },
      { x: 305, y: 585, scale: 1.05 },
      { x: 660, y: 590, scale: 1.15 },
      { x: 820, y: 520, scale: 1.2 },
    ],
    mushrooms: [
      { x: 250, y: 295, color: '#2cf4ff', scale: 1.25 },
      { x: 370, y: 460, color: '#ff2ebd', scale: 1.15 },
      { x: 560, y: 265, color: '#ff2ebd', scale: 1.3 },
      { x: 735, y: 390, color: '#9e5bff', scale: 1.2 },
      { x: 555, y: 495, color: '#2cf4ff', scale: 1.05 },
    ],
    props: [
      { kind: 'monolith', x: 280, y: 485 },
    ],
    saveLanterns: [
      {
        x: 465,
        y: 350,
        isSave: true,
        prompt: 'SAVE LANTERN',
        flavor: 'Bioluminescent spores drift through the lantern’s golden halo. You feel anchored to reality—for now. {gold}(HP restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'vex',
        sprite: 'vex',
        x: 660,
        y: 355,
        prompt: 'TALK TO VEX',
        onInteract: async ({ store, dialogue }) => {
          if (!store.game.flags.metVex) {
            store.game.flags.metVex = true;
            store.addItem('crushed_glowcap', 2);
            await dialogue.say([
              {
                speaker: 'SPORE-MOUTH VEX',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'OHO! Fresh lungs! Still pink! Still leaking {red}red juice{/} instead of sap!',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text: 'Shut up, Vex. Don’t make me use your cap as a lampshade again.',
              },
              {
                speaker: 'SPORE-MOUTH VEX',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'Heh-heh! Always so violent, lantern-rat! Hey, new kid—headed west to the {cyan}Whispering Glade{/} or straight north to the {red}Crimson Clearing{/}?',
              },
              {
                speaker: 'SPORE-MOUTH VEX',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'Word of advice? Check the eastern weeds past the neon river in the Glade. Eyes live back there. Big generous ones. Here—take two {cyan}Crushed Glowcaps{/} so you don’t die stupidly on page one!',
              },
              {
                text: 'Received {cyan}Crushed Glowcap x2{/}! (Stored in your ITEMS menu.)',
              },
            ]);
            store.addJournal('Spore-Mouth Vex hinted at a hidden path in the eastern weeds of the Whispering Glade.');
          } else {
            await dialogue.say([
              {
                speaker: 'SPORE-MOUTH VEX',
                portrait: 'vex',
                mood: 'neutral',
                voice: 'vex',
                text: 'Still breathing? Damn, I owe a toadstool five teeth. Don’t forget to save at the lantern before going north, kid—that clearing smells like fresh butcher paper.',
              },
            ]);
          }
        },
      },
      {
        id: 'warden_gate_boss',
        sprite: 'warden',
        x: 465,
        y: 155,
        prompt: 'FACE HOLLOW WARDEN',
        condition: (st) => !st.game.flags.wardenCleared,
        onInteract: async ({ runCutscene }) => {
          await runCutscene('warden_gate_intro');
        },
      },
    ],
    interactables: [
      {
        x: 280,
        y: 485,
        prompt: 'READ MONOLITH',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: 'Carved deep into obsidian stone with crimson pigment: {red}"DO NOT LOOK UP WHEN THE LANTERNS GO OUT."{/}',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'neutral',
              voice: 'marlowe',
              text: 'Yeah. Solid rule. Learned that one the hard way.',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 390, h: 100 },
      { x: 540, y: 0, w: 420, h: 100 },
      // Hollow Warden blocks northern exit until defeated or spared!
      { x: 390, y: 80, w: 150, h: 45, condition: (st) => !st.game.flags.wardenCleared },
      { x: 0, y: 0, w: 80, h: 300 },
      { x: 0, y: 440, w: 80, h: 280 },
      { x: 865, y: 0, w: 95, h: 720 },
      { x: 0, y: 650, w: 390, h: 70 },
      { x: 540, y: 650, w: 420, h: 70 },
    ],
    portals: [
      {
        x: 400,
        y: 655,
        w: 130,
        h: 50,
        toRoom: 'thicket_awakening',
        toX: 460,
        toY: 110,
        color: '#9e5bff',
        label: '▼ THICKET',
      },
      {
        x: 18,
        y: 310,
        w: 58,
        h: 120,
        toRoom: 'whispering_glade',
        toX: 880,
        toY: 365,
        color: '#2cf4ff',
        label: '◀ GLADE',
      },
      {
        x: 400,
        y: 22,
        w: 130,
        h: 55,
        toRoom: 'blood_clearing',
        toX: 470,
        toY: 615,
        color: '#ff2442',
        label: '▲ CRIMSON CLEARING',
        condition: (st) => st.game.flags.wardenCleared,
      },
    ],
  },

  // ==========================================================================
  // ZONE 3: THE WHISPERING GLADE (Neon River, Gideon, Snare-Maw + Secret Exit)
  // ==========================================================================
  whispering_glade: {
    id: 'whispering_glade',
    name: 'THE WHISPERING GLADE',
    width: 980,
    height: 720,
    musicMood: 'glade',
    ambientTint: { r: 6, g: 34, b: 56 },
    sporePalette: ['#2cf4ff', '#ffcf56', '#3ef7a8'],
    paths: [
      { x: 100, y: 315, w: 840, h: 115, r: 28, color: 'rgba(10, 24, 34, 0.72)' },
      { x: 160, y: 150, w: 220, h: 410, r: 34, color: 'rgba(10, 24, 34, 0.65)' },
    ],
    rivers: [
      {
        x: 455,
        y: 0,
        w: 115,
        h: 720,
        bridge: { x: 445, y: 325, w: 135, h: 92 },
      },
    ],
    bloodTrails: [
      { x: 250, y: 240, rx: 14, ry: 6, rot: 0.2, bright: true },
    ],
    rootEyes: [
      { x: 390, y: 180, color: '#2cf4ff', phase: 0.2 },
      { x: 635, y: 160, color: '#ffcf56', phase: 1.8 },
      { x: 645, y: 550, color: '#2cf4ff', phase: 3.3 },
      { x: 115, y: 520, color: '#ff2ebd', phase: 2.5 },
    ],
    trees: [
      { x: 120, y: 140, scale: 1.15, rune: true, runeColor: '#2cf4ff' },
      { x: 345, y: 135, scale: 1.1 },
      { x: 680, y: 140, scale: 1.2 },
      { x: 855, y: 175, scale: 1.15 },
      { x: 120, y: 580, scale: 1.2 },
      { x: 345, y: 590, scale: 1.1 },
      { x: 700, y: 595, scale: 1.2 },
      { x: 865, y: 545, scale: 1.15, rimColor: 'rgba(158, 91, 255, 0.45)' },
    ],
    mushrooms: [
      { x: 395, y: 295, color: '#2cf4ff', scale: 1.1 },
      { x: 615, y: 290, color: '#ff2ebd', scale: 1.15 },
      { x: 205, y: 490, color: '#9e5bff', scale: 1.1 },
      // Subtle glowing violet marker hinting at the hidden southern-right path!
      { x: 760, y: 635, color: '#9e5bff', scale: 1.3 },
    ],
    npcs: [
      {
        id: 'gideon',
        sprite: 'gideon',
        x: 240,
        y: 235,
        prompt: 'TALK TO GIDEON',
        onInteract: async ({ store, dialogue }) => {
          await dialogue.say([
            {
              speaker: 'GIDEON',
              portrait: 'gideon',
              mood: 'neutral',
              voice: 'gideon',
              text: 'Don’t sneak up on me! God—my heart almost jumped out of my throat.',
            },
            {
              speaker: 'GIDEON',
              portrait: 'gideon',
              mood: 'neutral',
              voice: 'gideon',
              text: 'You’re from outside, right? From the highway? Listen to me—{red}me, Elena, and Marcus{/} made camp up north two weeks ago.',
            },
            {
              speaker: 'GIDEON',
              portrait: 'gideon',
              mood: 'neutral',
              voice: 'gideon',
              text: 'Elena went toward the Archway at night. When we heard her screaming, something with antlers was already standing over her—{red}covered in blood{/}. I ran. I left them both.',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'neutral',
              voice: 'marlowe',
              text: 'You’re alive, Gideon. That’s more than most manage down here. Stay by the river—the things in the deep roots hate running water.',
            },
          ]);
          if (!store.game.flags.gideonGaveBandage) {
            store.game.flags.gideonGaveBandage = true;
            store.addItem('stained_bandage', 1);
            await dialogue.say([
              {
                speaker: 'GIDEON',
                portrait: 'gideon',
                mood: 'neutral',
                voice: 'gideon',
                text: 'Take this spare bandage. If you’re actually crazy enough to go to that Shrine... don’t let it trap you in the dark.',
              },
              {
                text: 'Received {red}Blood-Stained Bandage x1{/}.',
              },
            ]);
          }
        },
      },
      {
        id: 'snare_maw_npc',
        sprite: 'snare_maw',
        x: 255,
        y: 445,
        prompt: 'CONFRONT SNARE-MAW',
        condition: (st) => !st.game.flags.snareMawCleared,
        onInteract: async ({ store, dialogue, startBattle }) => {
          await dialogue.say([
            {
              text: 'A tangled mass of obsidian thorns snaps its jaws open, spraying neon cyan saliva and crimson sap!',
            },
            {
              speaker: 'MARLOWE',
              portrait: 'marlowe',
              mood: 'angry',
              voice: 'marlowe',
              text: 'Oh, fantastic. A {red}Snare-Maw{/}. Hit it hard or blind it with my lantern—just don’t let it bite your damn fingers off!',
            },
          ]);
          const res = await startBattle('snare_maw');
          if (res.outcome === 'killed' || res.outcome === 'spared') {
            store.game.flags.snareMawCleared = true;
            store.game.flags.snareMawOutcome = res.outcome;
            await dialogue.say([
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                text:
                  res.outcome === 'killed'
                    ? 'Christ, Rowan. Remind me not to piss you off when you’re holding a sharp object.'
                    : 'Not bad! Didn’t even have to scrub monster guts off my boots this time.',
              },
            ]);
          }
        },
      },
    ],
    colliders: [
      // River banks above and below bridge
      { x: 455, y: 0, w: 115, h: 324 },
      { x: 455, y: 418, w: 115, h: 302 },
      // Outer walls (with secret opening at bottom-right x: 720..825!)
      { x: 0, y: 0, w: 980, h: 90 },
      { x: 0, y: 0, w: 75, h: 720 },
      { x: 915, y: 0, w: 65, h: 305 },
      { x: 915, y: 440, w: 65, h: 280 },
      { x: 0, y: 655, w: 710, h: 65 },
      { x: 830, y: 655, w: 150, h: 65 },
    ],
    portals: [
      {
        x: 915,
        y: 310,
        w: 55,
        h: 125,
        toRoom: 'neon_canopy',
        toX: 110,
        toY: 370,
        color: '#2cf4ff',
        label: 'CANOPY ▶',
      },
      {
        // SECRET HIDDEN PATH through violet mushrooms!
        x: 715,
        y: 660,
        w: 115,
        h: 50,
        toRoom: 'hidden_root_den',
        toX: 400,
        toY: 115,
        color: '#9e5bff',
        label: '▼ ???',
      },
    ],
  },

  // ==========================================================================
  // ZONE 4 (SECRET): THE HIDDEN ROOT DEN (The Listener + Liquid Gold)
  // ==========================================================================
  hidden_root_den: {
    id: 'hidden_root_den',
    name: 'THE HIDDEN ROOT DEN',
    width: 800,
    height: 620,
    musicMood: 'thicket',
    ambientTint: { r: 24, g: 10, b: 44 },
    sporePalette: ['#9e5bff', '#ffcf56', '#2cf4ff'],
    ruinCircles: [
      { x: 400, y: 340, rx: 115, ry: 68, color: 'rgba(158, 91, 255, 0.45)' },
    ],
    rootEyes: [
      { x: 170, y: 210, color: '#9e5bff', phase: 0.3 },
      { x: 630, y: 210, color: '#9e5bff', phase: 1.4 },
      { x: 175, y: 460, color: '#ffcf56', phase: 2.8 },
      { x: 625, y: 460, color: '#2cf4ff', phase: 3.9 },
    ],
    trees: [
      { x: 130, y: 150, scale: 1.25, rimColor: 'rgba(158, 91, 255, 0.45)' },
      { x: 670, y: 150, scale: 1.25, rimColor: 'rgba(158, 91, 255, 0.45)' },
      { x: 130, y: 500, scale: 1.25 },
      { x: 670, y: 500, scale: 1.25 },
    ],
    mushrooms: [
      { x: 250, y: 335, color: '#9e5bff', scale: 1.25 },
      { x: 550, y: 335, color: '#2cf4ff', scale: 1.25 },
      { x: 400, y: 465, color: '#ffcf56', scale: 1.15 },
    ],
    npcs: [
      {
        id: 'listener',
        sprite: 'listener',
        x: 400,
        y: 330,
        prompt: 'SPEAK TO THE EYES',
        onInteract: async ({ store, dialogue }) => {
          if (!store.game.flags.metListener) {
            store.game.flags.metListener = true;
            store.game.flags.foundHiddenDen = true;
            store.addItem('liquid_gold', 1);
            await dialogue.say([
              {
                speaker: 'THE LISTENER',
                portrait: 'listener',
                mood: 'eerie',
                voice: 'listener',
                text: '{wave}Oh... you slipped between the ribs of the forest.{/} Few ever look where the purple moss bends.',
              },
              {
                speaker: 'THE LISTENER',
                portrait: 'listener',
                mood: 'eerie',
                voice: 'listener',
                text: 'Listen closely, little lantern-thief. The {gold}Warden{/} at the Shrine is not your true jailer. It is only a scarred dog guarding a bleeding door.',
              },
              {
                speaker: 'THE LISTENER',
                portrait: 'listener',
                mood: 'eerie',
                voice: 'listener',
                text: 'Hold your fire steady when you face it—or cut it down if you prefer the taste of iron. Either way, take this drop of stolen sunlight.',
              },
              {
                text: 'Obtained {gold}Vial of Liquid Gold x1{/} (+28 HP)!',
              },
            ]);
            store.addJournal('Discovered the Hidden Root Den. An entity called The Listener warned that the Warden is only guarding a far older wound.');
          } else {
            await dialogue.say([
              {
                speaker: 'THE LISTENER',
                portrait: 'listener',
                mood: 'eerie',
                voice: 'listener',
                text: '{wave}We will meet again in Chapter Two, Rowan... when the ceiling opens.{/}',
              },
            ]);
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 330, h: 90 },
      { x: 470, y: 0, w: 330, h: 90 },
      { x: 0, y: 0, w: 80, h: 620 },
      { x: 720, y: 0, w: 80, h: 620 },
      { x: 0, y: 550, w: 800, h: 70 },
    ],
    portals: [
      {
        x: 335,
        y: 20,
        w: 130,
        h: 52,
        toRoom: 'whispering_glade',
        toX: 770,
        toY: 605,
        color: '#2cf4ff',
        label: '▲ GLADE',
      },
    ],
  },

  // ==========================================================================
  // ZONE 5: THE CRIMSON CLEARING (Abandoned Bloody Camp + Cutscene 2 + Save #2)
  // ==========================================================================
  blood_clearing: {
    id: 'blood_clearing',
    name: 'THE CRIMSON CLEARING',
    width: 940,
    height: 700,
    musicMood: 'crimson',
    ambientTint: { r: 38, g: 6, b: 14 },
    sporePalette: ['#ff2442', '#ffcf56', '#b84dff'],
    paths: [
      { x: 400, y: 40, w: 140, h: 620, r: 30, color: 'rgba(24, 10, 14, 0.7)' },
      { x: 250, y: 210, w: 440, h: 260, r: 60, color: 'rgba(24, 10, 14, 0.72)', edgeColor: 'rgba(230, 25, 56, 0.2)' },
    ],
    bloodTrails: [
      { x: 465, y: 315, rx: 42, ry: 20, rot: 0.12, bright: true, drops: [[35, -18, 5], [-38, 12, 4], [18, 26, 3.5]] },
      { x: 472, y: 245, rx: 22, ry: 12, rot: -0.1, bright: false, drops: [[14, -14, 3]] },
      { x: 468, y: 175, rx: 18, ry: 10, rot: 0.08, bright: true },
      { x: 470, y: 115, rx: 15, ry: 8, rot: -0.15, bright: true },
      { x: 350, y: 355, rx: 24, ry: 10, rot: 0.4, bright: false },
    ],
    rootEyes: [
      { x: 165, y: 210, color: '#ff2442', phase: 0.6 },
      { x: 775, y: 225, color: '#ff2442', phase: 2.3 },
      { x: 760, y: 495, color: '#ffcf56', phase: 4.1 },
    ],
    trees: [
      { x: 145, y: 160, scale: 1.2, rimColor: 'rgba(230, 25, 56, 0.35)', rune: true, runeColor: '#ff2442' },
      { x: 300, y: 145, scale: 1.15 },
      { x: 650, y: 145, scale: 1.15 },
      { x: 805, y: 180, scale: 1.25, rimColor: 'rgba(230, 25, 56, 0.35)' },
      { x: 140, y: 525, scale: 1.2 },
      { x: 795, y: 545, scale: 1.2 },
    ],
    mushrooms: [
      { x: 265, y: 265, color: '#ff2ebd', scale: 1.0 },
      { x: 665, y: 390, color: '#2cf4ff', scale: 1.05 },
    ],
    props: [
      { kind: 'dead_fire', x: 465, y: 365 },
      { kind: 'camp_pack', x: 352, y: 328 },
      { kind: 'journal', x: 585, y: 318 },
    ],
    saveLanterns: [
      {
        x: 610,
        y: 440,
        isSave: true,
        prompt: 'SAVE LANTERN',
        flavor: 'Even surrounded by dried crimson, the brass lantern refuses to flicker out. {gold}(HP fully restored.){/}',
      },
    ],
    npcs: [
      {
        id: 'duchess_boss',
        sprite: 'duchess',
        x: 470,
        y: 165,
        prompt: 'FACE BRIAR DUCHESS',
        condition: (st) => !st.game.flags.duchessCleared,
        onInteract: async ({ runCutscene }) => {
          await runCutscene('duchess_boss_intro');
        },
      },
    ],
    interactables: [
      {
        x: 352,
        y: 328,
        prompt: 'SEARCH TORN PACK',
        onInteract: async ({ store, dialogue }) => {
          if (!store.game.flags.lootedPack) {
            store.game.flags.lootedPack = true;
            store.addItem('stained_bandage', 1);
            store.addItem('crushed_glowcap', 1);
            await dialogue.say([
              {
                text: 'A hiker’s canvas pack slashed open from top to bottom. Inside you find a {red}Blood-Stained Bandage{/} and a {cyan}Crushed Glowcap{/}.',
              },
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'neutral',
                voice: 'marlowe',
                text: 'They don’t need ‘em anymore. Better in your hands than rotting in the mud.',
              },
            ]);
          } else {
            await dialogue.say([
              { text: 'Nothing left inside except a crushed compass spinning lazily toward the Archway.' },
            ]);
          }
        },
      },
      {
        x: 585,
        y: 318,
        prompt: 'READ BLOODY PAGE',
        onInteract: async ({ dialogue }) => {
          await dialogue.say([
            {
              text: 'A torn notebook page speckled with crimson fingerprints: {red}"DAY 9 — THE TREES AREN’T GROWING OUT OF THE GROUND. THEY’RE HANGING DOWN FROM WHATEVER ATE THE SKY."{/}',
            },
            {
              speaker: 'ROWAN',
              portrait: 'rowan',
              mood: 'shocked',
              voice: 'rowan',
              text: 'What the hell does that mean...?',
            },
          ]);
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 390, h: 95 },
      { x: 550, y: 0, w: 390, h: 95 },
      { x: 390, y: 80, w: 160, h: 45, condition: (st) => !st.game.flags.duchessCleared },
      { x: 0, y: 0, w: 80, h: 700 },
      { x: 860, y: 0, w: 80, h: 700 },
      { x: 0, y: 635, w: 390, h: 65 },
      { x: 550, y: 635, w: 390, h: 65 },
    ],
    portals: [
      {
        x: 395,
        y: 640,
        w: 150,
        h: 50,
        toRoom: 'neon_canopy',
        toX: 465,
        toY: 110,
        color: '#2cf4ff',
        label: '▼ NEON CANOPY',
      },
      {
        x: 395,
        y: 22,
        w: 150,
        h: 55,
        toRoom: 'hollow_shrine',
        toX: 460,
        toY: 590,
        color: '#ffcf56',
        label: '▲ HOLLOW SHRINE',
        condition: (st) => st.game.flags.duchessCleared,
      },
    ],
    onEnter: ({ store, runCutscene }) => {
      if (!store.game.flags.clearingCutsceneSeen) {
        runCutscene('clearing_discovery');
      }
    },
  },

  // ==========================================================================
  // ZONE 6: THE HOLLOW SHRINE (Grand Archway + Final Boss Canopy Sovereign!)
  // ==========================================================================
  hollow_shrine: {
    id: 'hollow_shrine',
    name: 'THE HOLLOW SHRINE',
    width: 920,
    height: 700,
    musicMood: 'crimson',
    ambientTint: { r: 22, g: 12, b: 42 },
    sporePalette: ['#ffcf56', '#9e5bff', '#2cf4ff', '#ff2442'],
    paths: [
      { x: 385, y: 240, w: 150, h: 420, r: 30, color: 'rgba(18, 12, 28, 0.78)', edgeColor: 'rgba(158, 91, 255, 0.28)' },
    ],
    ruinCircles: [
      { x: 460, y: 290, rx: 165, ry: 95, color: 'rgba(255, 207, 86, 0.42)' },
      { x: 460, y: 290, rx: 105, ry: 58, color: 'rgba(255, 36, 66, 0.35)' },
    ],
    bloodTrails: [
      { x: 420, y: 345, rx: 22, ry: 9, rot: -0.2, bright: true },
      { x: 510, y: 330, rx: 18, ry: 8, rot: 0.3, bright: false },
    ],
    rootEyes: [
      { x: 180, y: 220, color: '#ffcf56', phase: 0.1 },
      { x: 740, y: 220, color: '#ffcf56', phase: 1.5 },
      { x: 210, y: 480, color: '#2cf4ff', phase: 2.8 },
      { x: 710, y: 480, color: '#ff2ebd', phase: 3.9 },
    ],
    trees: [
      { x: 140, y: 180, scale: 1.3, rimColor: 'rgba(158, 91, 255, 0.42)', rune: true, runeColor: '#ffcf56' },
      { x: 780, y: 180, scale: 1.3, rimColor: 'rgba(158, 91, 255, 0.42)', rune: true, runeColor: '#ffcf56' },
      { x: 150, y: 520, scale: 1.2 },
      { x: 770, y: 520, scale: 1.2 },
    ],
    mushrooms: [
      { x: 315, y: 270, color: '#2cf4ff', scale: 1.35 },
      { x: 605, y: 270, color: '#ff2ebd', scale: 1.35 },
      { x: 345, y: 425, color: '#9e5bff', scale: 1.15 },
      { x: 575, y: 425, color: '#2cf4ff', scale: 1.15 },
    ],
    props: [
      { kind: 'archway', x: 460, y: 235 },
    ],
    npcs: [
      {
        id: 'sovereign_boss',
        sprite: 'sovereign',
        x: 460,
        y: 280,
        prompt: 'FACE THE SOVEREIGN',
        condition: (st) => !st.game.flags.sovereignDefeated,
        onInteract: async ({ runCutscene }) => {
          await runCutscene('sovereign_boss_intro');
        },
      },
    ],
    interactables: [
      {
        x: 460,
        y: 235,
        prompt: 'ENTER CHAPTER II ARCHWAY',
        condition: (st) => st.game.flags.sovereignDefeated,
        onInteract: async ({ dialogue, world }) => {
          const ch = await dialogue.say([
            {
              text: 'The gnarled Archway stands wide open over a glowing golden valley. Beyond the treeline lies {gold}CHAPTER II — FIREFLY CITY{/}.',
              choices: [
                { label: '▶ BEGIN CHAPTER II: FIREFLY CITY', value: 'ch2' },
                { label: 'Stay in Chapter I for now', value: 'stay' },
              ],
            },
          ]);
          if (ch === 'ch2' && world.onStartChapter2) {
            world.onStartChapter2();
          }
        },
      },
    ],
    colliders: [
      { x: 0, y: 0, w: 920, h: 155 },
      { x: 0, y: 0, w: 85, h: 700 },
      { x: 835, y: 0, w: 85, h: 700 },
      { x: 0, y: 635, w: 380, h: 65 },
      { x: 540, y: 635, w: 380, h: 65 },
    ],
    portals: [
      {
        x: 385,
        y: 640,
        w: 150,
        h: 50,
        toRoom: 'blood_clearing',
        toX: 470,
        toY: 115,
        color: '#ff2442',
        label: '▼ CLEARING',
      },
    ],
    onEnter: ({ store, runCutscene }) => {
      if (!store.game.flags.sovereignDefeated) {
        runCutscene('sovereign_boss_intro');
      }
    },
  },

  ...FIREFLY_ROOMS,
  ...FROG_KINGDOM_ROOMS,
  ...CHAPTER5_ROOMS,
  ...CHAPTER6_ROOMS,
};
