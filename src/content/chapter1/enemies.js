// ============================================================================
// WOODLANDS — Chapter 1 Enemies & Boss Definitions
// ============================================================================

export const ENEMIES = {
  snare_maw: {
    id: 'snare_maw',
    name: 'SNARE-MAW',
    sprite: 'snare_maw',
    isBoss: false,
    maxHp: 58,
    atk: 5,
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
    patterns: ['root_spears', 'spore_rain', 'aimed_lanterns'],
    killLine: 'The Snare-Maw convulses and collapses into a steaming pool of crimson sap.',
    spareLine: 'The Snare-Maw lowers its thorny snout, whines softly, and slinks back into the glowing reeds.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'SNARE-MAW — ATK 5 / HP 58. A starving root-hound driven feral by the darkness. It flinches whenever bright light hits its eyes.',
      },
      {
        label: 'Flash Lantern',
        run: ({ addMercy, breakDef }) => {
          addMercy(45);
          breakDef();
          return 'Marlowe swings the brass lantern right into its face! The Snare-Maw shrieks, backing off — its guard is wide open, and its rage softens.';
        },
      },
      {
        label: 'Toss Glowcap Crumb',
        run: ({ addMercy }) => {
          addMercy(55);
          return 'You flick a glowing mushroom scrap across the void. The Snare-Maw snaps it up mid-air and stops baring its fangs.';
        },
      },
      {
        label: 'Curse It Out',
        run: ({ addMercy }) => {
          addMercy(20);
          return 'You tell the overgrown weed to back the hell off. Somehow, it actually looks mildly offended.';
        },
      },
    ],
  },

  hollow_warden: {
    id: 'hollow_warden',
    name: 'THE HOLLOW WARDEN',
    sprite: 'warden',
    isBoss: true,
    maxHp: 135,
    atk: 7,
    xpReward: 60,
    introText: 'THE HOLLOW WARDEN blocks the Archway! Crimson sap bleeds down its fractured stag-skull.',
    idleLines: [
      'The Hollow Warden’s chest lantern pulses like a dying heart in the pitch-black void.',
      'Roots writhe beneath your boots. Marlowe grips their lantern so hard their knuckles turn white.',
      'A low resonant hum vibrates through your skull — the forest is watching.',
      'Crimson droplets fall from the Warden’s mask and hiss against the dark.',
    ],
    taunts: [
      'NO ONE CROSSES THE ARCHWAY.',
      'THE OTHERS BLED HERE TOO.',
      'WHY DO YOU STILL CARRY FIRE?!',
      'STAY IN THE DARK. IT IS SAFER.',
      'DON’T MAKE ME BURY ANOTHER ONE.',
    ],
    patterns: ['crimson_ring', 'root_spears', 'spore_rain', 'aimed_lanterns'],
    killLine: 'The stag-skull shatters in two. Thick crimson sap floods the black void as the Warden crashes to its knees.',
    spareLine: 'The Hollow Warden’s burning eyes dim to soft gold. Its antlers bow, trembling, as the black roots part.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE HOLLOW WARDEN — ATK 7 / HP 135. Guardian of the Archway. Beneath its violent fury, something inside its cracked mask is terrified.',
      },
      {
        label: 'Hold Your Ground',
        run: ({ addMercy }) => {
          addMercy(30);
          return 'You refuse to flinch as its antlers scrape the air. For a split second, the Warden hesitates—recognizing something human in your stare.';
        },
      },
      {
        label: 'Ask About the Others',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'You ask what happened to the hikers in the clearing. The Warden’s mask shudders violently—grief cracks through its guard!';
        },
      },
      {
        label: 'Raise Marlowe’s Lantern',
        run: ({ addMercy }) => {
          addMercy(40);
          return 'You and Marlowe lift the brass lantern high. Golden light washes over the Warden’s fractured skull. It whispers: "...you kept the flame alive?"';
        },
      },
    ],
  },
};
