// ============================================================================
// WOODLANDS — Chapter 1 Multi-Boss & Encounter Roster
// Difficulty scales smoothly:
//   1. Snare-Maw (Mini-Boss — Easy)
//   2. Boss 1: The Hollow Warden (Card-Thrower — Fair / Early Boss)
//   3. Boss 2: The Briar Duchess (Mid-Game — Medium)
//   4. Final Boss: The Canopy Sovereign (EXTREME / Really Hard!)
// ============================================================================

export const ENEMIES = {
  snare_maw: {
    id: 'snare_maw',
    name: 'SNARE-MAW',
    subtitle: 'Feral Root-Hound',
    sprite: 'snare_maw',
    isBoss: false,
    difficulty: 0.72,
    maxHp: 54,
    atk: 4,
    xpReward: 18,
    introText: 'A SNARE-MAW uncoils from the black ferns, jaws dripping glowing crimson sap!',
    idleLines: [
      'Snare-Maw scrapes its jagged roots across the void, waiting for a slip.',
      'Its cyan eyes track your heartbeat. Marlowe mutters a curse under their breath.',
      'The smell of wet moss and iron fills the dark.',
    ],
    taunts: [
      'Krrk... warm meat...',
      'Snap! Snap! Don’t run!',
      'Hungry... so goddamn hungry...',
      'Lantern light hurts my eyes!',
    ],
    patterns: ['root_spears', 'spore_rain'],
    killLine: 'The Snare-Maw convulses and collapses into a steaming pool of crimson sap.',
    spareLine: 'The Snare-Maw lowers its thorny snout, whines softly, and slinks back into the glowing reeds.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'SNARE-MAW — ATK 4 / HP 54. A starving root-hound driven feral by the darkness. Flinches at bright light.',
      },
      {
        label: 'Flash Lantern',
        run: ({ addMercy, breakDef }) => {
          addMercy(50);
          breakDef();
          return 'Marlowe swings the brass lantern right into its face! The Snare-Maw recoils—its guard drops wide open.';
        },
      },
      {
        label: 'Toss Glowcap Crumb',
        run: ({ addMercy }) => {
          addMercy(55);
          return 'You flick a glowing mushroom scrap across the void. The Snare-Maw snaps it up mid-air and stops snarling.';
        },
      },
    ],
  },

  // ==========================================================================
  // BOSS 1 (EARLY / FAIR): THE HOLLOW WARDEN — THE CARD-THROWING GUARDIAN
  // ==========================================================================
  hollow_warden: {
    id: 'hollow_warden',
    name: 'THE HOLLOW WARDEN',
    subtitle: 'Boss I — Gatekeeper of the Cards',
    sprite: 'warden',
    isBoss: true,
    difficulty: 0.85,
    maxHp: 92,
    atk: 4,
    xpReward: 40,
    introText: 'THE HOLLOW WARDEN fans a deck of razor-sharp glowing cards across the black void!',
    idleLines: [
      'Glowing tarot cards orbit the Hollow Warden’s clawed sleeves with a crisp metallic hum.',
      'Marlowe narrows their eyes: "Watch the red diamonds—those cards slice clean through leather."',
      'Crimson sap beads along the Warden’s fractured stag-skull.',
    ],
    taunts: [
      'PICK A CARD, LITTLE LANTERN.',
      'THE DECK ALWAYS WINS IN THE DARK.',
      'TURN BACK BEFORE THE DUCHESS SMELLS YOUR BLOOD.',
      'WHY DO YOU STILL CARRY FIRE?!',
    ],
    patterns: ['card_fan', 'card_sweep', 'spore_rain'],
    killLine: 'The Warden’s deck scatters into ash as crimson sap pools across the dark floor.',
    spareLine: 'The Hollow Warden folds its glowing deck away and bows its antlers, clearing the northern road.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE HOLLOW WARDEN — BOSS I (ATK 4 / HP 92). First guardian of the Woodlands. Throws glowing crimson cards to test trespassers.',
      },
      {
        label: 'Call Its Bluff',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'You point out its hands are shaking beneath the cloak. The Warden’s deck falters—its defense cracks wide open!';
        },
      },
      {
        label: 'Raise Marlowe’s Lantern',
        run: ({ addMercy }) => {
          addMercy(40);
          return 'Golden light washes over the Warden’s mask. It lowers a glowing Ace: "...steady flame. Maybe you really can survive up north."';
        },
      },
      {
        label: 'Cut the Deck',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'You swat a hovering card cleanly out of mid-air. The Hollow Warden lets out a dry, approving chuckle.';
        },
      },
    ],
  },

  // ==========================================================================
  // BOSS 2 (MID-GAME / MEDIUM): THE BRIAR DUCHESS
  // ==========================================================================
  briar_duchess: {
    id: 'briar_duchess',
    name: 'THE BRIAR DUCHESS',
    subtitle: 'Boss II — Widow of the Crimson Clearing',
    sprite: 'duchess',
    isBoss: true,
    difficulty: 1.08,
    maxHp: 138,
    atk: 6,
    xpReward: 65,
    introText: 'THE BRIAR DUCHESS steps out of the bloodstained fog, porcelain mask gleaming beneath neon thorns!',
    idleLines: [
      'Razor magenta rose petals drift across the void like stained glass.',
      'The Duchess hums a cracked waltz while crimson vines coil behind her gown.',
      'Marlowe whispers: "She’s the one who butchered the hikers’ camp. Keep moving!"',
    ],
    taunts: [
      'SUCH PRETTY RED ON YOUR SLEEVE...',
      'THE OTHERS SCREAMED SO OFF-KEY.',
      'DANCE FOR ME, LITTLE STRAY!',
      'DON’T STAIN MY PETALS WITH CHEAP BLOOD.',
    ],
    patterns: ['crimson_ring', 'root_spears', 'aimed_lanterns', 'spore_rain'],
    killLine: 'Her porcelain mask splits down the center with a hollow chime, spilling crimson petals into the void.',
    spareLine: 'The Briar Duchess curtsies bitterly, retracting her bloody vines into the dark soil.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE BRIAR DUCHESS — BOSS II (ATK 6 / HP 138). Territorial predator of the Crimson Clearing. Obsessed with poise and cruelty.',
      },
      {
        label: 'Bow Mockingly',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'You give a deadpan royal bow right in the middle of her thorn storm. Offended—yet strangely impressed—she eases her grip.';
        },
      },
      {
        label: 'Expose Her Cracked Mask',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'You tell her she’s hiding behind porcelain because she’s terrified of what’s at the Shrine. She shrieks, leaving her guard shattered!';
        },
      },
      {
        label: 'Offer Black Tea',
        run: ({ addMercy }) => {
          addMercy(40);
          return 'Marlowe tosses a splash of warm black tea into the air. The Duchess catches the scent and pauses, haunted by a memory of manners.';
        },
      },
    ],
  },

  // ==========================================================================
  // FINAL BOSS (REALLY, REALLY HARD!): THE CANOPY SOVEREIGN
  // ==========================================================================
  canopy_sovereign: {
    id: 'canopy_sovereign',
    name: 'THE CANOPY SOVEREIGN',
    subtitle: 'FINAL BOSS — The Sky-Eater Above the Archway',
    sprite: 'sovereign',
    isBoss: true,
    isFinalBoss: true,
    difficulty: 1.5,
    maxHp: 210,
    atk: 8,
    xpReward: 150,
    introText: 'THE PITCH-BLACK SKY TEARS OPEN! THE CANOPY SOVEREIGN descends in a blinding storm of burning eyes and crimson light!',
    idleLines: [
      'A thousand glowing pupils lock onto your heartbeat. Every breath feels like swallowing ice.',
      'The void shakes violently—the Sovereign’s golden halo spins faster!',
      'Marlowe shouts over the roar: "THIS IS IT, ROWAN! DON’T BLINK!"',
      'Hot crimson rain hisses across the edges of the dodging box!',
    ],
    taunts: [
      'I AM THE NIGHT ABOVE YOUR HEAD.',
      'NO ONE ESCAPES THE ROOTS, ROWAN.',
      'BLEED FOR THE CROWN!',
      'YOUR LITTLE LANTERN WILL DROWN IN RED.',
      'WHY DO YOU STILL STAND?!',
    ],
    patterns: ['sovereign_storm', 'crimson_ring', 'card_fan', 'root_spears', 'aimed_lanterns'],
    killLine: 'The Canopy Sovereign’s golden halo shatters into a blinding nova of crimson blood and screaming light!',
    spareLine: 'The burning eyes blink shut one by one. For the first time in years, a sliver of real starlight pierces the black.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE CANOPY SOVEREIGN — FINAL BOSS (ATK 8 / HP 210). The living darkness draped over the Woodlands. Relentless, lethal, and terrifying.',
      },
      {
        label: 'Defy the Darkness',
        run: ({ addMercy }) => {
          addMercy(25);
          return 'You stare straight into its burning central eye and refuse to kneel. The entire void shudders in stunned silence.';
        },
      },
      {
        label: 'Flare Marlowe’s Lantern',
        run: ({ addMercy, breakDef }) => {
          addMercy(30);
          breakDef();
          return 'Marlowe dumps oil onto the wick—a blinding golden flare sears the Sovereign’s mantle, cracking its defenses wide open!';
        },
      },
      {
        label: 'Speak Your Own Name',
        run: ({ addMercy }) => {
          addMercy(30);
          return 'You shout your name back into the thousand whispering eyes. The Sovereign recoils—its ancient grip on your memory slips!';
        },
      },
    ],
  },
};
