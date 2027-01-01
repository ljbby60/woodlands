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

  // ==========================================================================
  // FIREFLY BRIDGE MINI-BOSS: GRUMBLEGUT THE BRIDGE TROLL
  // ==========================================================================
  bridge_troll: {
    id: 'bridge_troll',
    name: 'GRUMBLEGUT THE BRIDGE TROLL',
    subtitle: 'Self-Appointed Toll Collector',
    sprite: 'bridge_troll',
    isBoss: true,
    difficulty: 0.9,
    maxHp: 96,
    atk: 5,
    xpReward: 42,
    goldReward: 38,
    introText: 'GRUMBLEGUT slams his spiked timber club into the bridge planks! "NO COIN, NO CROSSING, DIPSHIT!"',
    idleLines: [
      'Grumblegut picks moss out of his giant tusks and glares down at your wallet.',
      'The rickety bridge groans under the troll’s massive boots.',
      'Marlowe whispers: "He’s huge, yeah, but his ego is thinner than wet toilet paper."',
    ],
    taunts: [
      'PAY THE TOLL OR EAT MY CLUB!',
      'FIFTEEN GOLD AIN’T EVEN INFLATION-ADJUSTED!',
      'I BUILT THIS DAMN BRIDGE! (OKAY I FOUND IT!)',
      'CITY FOLK NEVER RESPECT BRIDGE MAINTENANCE!',
    ],
    patterns: ['troll_club', 'root_spears', 'spore_rain'],
    killLine: 'Grumblegut crashes onto the bridge in a massive crimson splash! His coin pouch bursts open.',
    spareLine: 'Grumblegut grunts, hoists his club onto his shoulder, and waves you past into Firefly City.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'GRUMBLEGUT — BRIDGE TROLL (ATK 5 / HP 96). Loud, territorial, and strangely proud of his toll booth. Vulnerable to insults or bribes.',
      },
      {
        label: 'Pay 15 G Toll',
        run: ({ store, addMercy }) => {
          if ((store.game.player.gold || 0) >= 15) {
            store.addGold(-15);
            addMercy(100);
            return 'You toss 15 shining Gold into his meaty palm. Grumblegut grins wide: "SEE?! WAS THAT SO HARD?! YOU CAN SPARE ME NOW!"';
          }
          return 'You pat your pockets—not enough Gold (need 15 G)! Grumblegut scoffs louder.';
        },
      },
      {
        label: 'Roast His Bridge',
        run: ({ addMercy, breakDef }) => {
          addMercy(40);
          breakDef();
          return 'You point out half the planks are rotting and held together with spit. Grumblegut turns bright red—his guard drops wide open!';
        },
      },
      {
        label: 'Compliment Tusks',
        run: ({ addMercy }) => {
          addMercy(50);
          return 'You tell him his tusks look immaculate. Grumblegut blushes furiously: "...Aw hell, nobody ever notices I floss!"';
        },
      },
    ],
  },

  // ==========================================================================
  // FIREFLY CITY CITIZEN (Kill-Anybody Encounter — Customizable Name & Sprite!)
  // ==========================================================================
  firefly_citizen: {
    id: 'firefly_citizen',
    name: 'FIREFLY CITIZEN',
    subtitle: 'Panicked Resident of Firefly City',
    sprite: 'firefly_folk',
    isBoss: false,
    difficulty: 0.72,
    maxHp: 44,
    atk: 3,
    xpReward: 24,
    goldReward: 24,
    introText: 'You lunge with cold intent! The glowing creature scrambles backward in terror!',
    idleLines: [
      'Their little lantern-glow flickers wildly in panic.',
      'Marlowe stares at you in disbelief: "Jesus Christ, Rowan—what the hell are you doing?!"',
      'Somewhere down the cobblestone street, a police whistle shatters the night...',
    ],
    taunts: [
      'WAIT—PLEASE! WHAT DID I DO?!',
      'SOMEBODY CALL THE POLICE!!',
      'GET AWAY FROM ME, YOU PSYCHO!',
      'DON’T KILL ME! TAKE MY GOLD!',
    ],
    patterns: ['spore_rain', 'aimed_lanterns'],
    killLine: 'Their warm light snaps out in a spray of bright crimson. Sirens begin wailing across Firefly City...',
    spareLine: 'Shaking violently, they bolt down the alleyway screaming for the Lantern Watch.',
    acts: [
      {
        label: 'Check',
        run: ({ battle }) =>
          `${battle.enemy.name} — ATK 3 / HP ${battle.enemyMaxHp}. Just a regular Firefly City local. Killing them will bring the Police down on you!`,
      },
      {
        label: 'Back Off',
        run: ({ addMercy }) => {
          addMercy(100);
          return 'You lower your weapon. They freeze, hyperventilating, ready to run if you choose MERCY.';
        },
      },
      {
        label: 'Threaten',
        run: ({ breakDef }) => {
          breakDef();
          return 'You step closer with a cold stare. They drop their guard completely in terror.';
        },
      },
    ],
  },

  // ==========================================================================
  // FIREFLY CITY CRAZY STREET LOCAL
  // ==========================================================================
  firefly_crazy: {
    id: 'firefly_crazy',
    name: 'TIN-HAT BARNABY',
    subtitle: 'Unhinged Street Prophet',
    sprite: 'firefly_crazy',
    isBoss: false,
    difficulty: 0.92,
    maxHp: 58,
    atk: 5,
    xpReward: 30,
    goldReward: 28,
    introText: 'TIN-HAT BARNABY shrieks and starts hurling rusted tin cans and cursed sparks everywhere!',
    idleLines: [
      'Barnaby’s tin funnel hat vibrates like a tuning fork.',
      'He’s screaming about government mushrooms and sky-eyeballs.',
      'Marlowe ducks behind a lamppost: "Never pick a fight with the crazy ones!"',
    ],
    taunts: [
      'THE CLOUDS ARE GOVERNMENT SPONGES!!',
      'YOU’RE A FED! I CAN SMELL YOUR BADGE!',
      'MY TIN FUNNEL MAKES ME INVINCIBLE, BITCH!',
      'BITE THE CURB, SKY-SPY!!',
    ],
    patterns: ['crazy_spiral', 'spore_rain'],
    killLine: 'His dented tin funnel clatters across the cobblestones in a smear of bright crimson. Police sirens wail nearby!',
    spareLine: 'He cackles triumphantly, claiming you "feared the tin-wavelength," and cartwheels away.',
    acts: [
      {
        label: 'Check',
        run: ({ battle }) =>
          `${battle.enemy.name} — ATK 5 / HP ${battle.enemyMaxHp}. Completely unhinged Firefly City local. Chaotic patterns, zero self-preservation.`,
      },
      {
        label: 'Agree With Conspiracy',
        run: ({ addMercy }) => {
          addMercy(60);
          return 'You solemnly nod and say the mushrooms ARE listening. He gasps: "FINALLY, SOMEONE WITH A WORKING BRAIN!"';
        },
      },
      {
        label: 'Flick His Funnel Hat',
        run: ({ addMercy, breakDef }) => {
          addMercy(45);
          breakDef();
          return 'CLANG! The funnel spins backwards over his eyes—he’s wide open!';
        },
      },
    ],
  },

  // ==========================================================================
  // FIREFLY CITY POLICE (Chases & Takes You Down When Wanted!)
  // ==========================================================================
  firefly_cop: {
    id: 'firefly_cop',
    name: 'FIREFLY CITY POLICE',
    subtitle: 'Lantern Watch Constable',
    sprite: 'firefly_cop',
    isBoss: false,
    difficulty: 1.08,
    maxHp: 90,
    atk: 6,
    xpReward: 46,
    goldReward: 40,
    introText: 'RED AND BLUE LIGHTS BLIND THE ALLEY! A FIREFLY POLICE CONSTABLE swings a crackling shock-baton!',
    idleLines: [
      'The constable’s helmet beacon strobes violently red and blue against the void.',
      'Radio chatter crackles from their collar: "Suspect armed and bloody—requesting backup!"',
      'Marlowe hisses: "Either pay the fine, take ’em down, or run like hell!"',
    ],
    taunts: [
      'ON THE GROUND! NOW, SCUMBAG!',
      'YOU’RE GOING IN THE CELL FOR LIFE!',
      'STOP RESISTING!!',
      'FIREFLY CITY DOESN’T TOLERATE BUTCHERS!',
    ],
    patterns: ['siren_sweep', 'aimed_lanterns', 'card_sweep'],
    killLine: 'The constable’s siren shorts out in a shower of sparks and bright crimson! More police units are converging!',
    spareLine: 'The constable lowers their baton and steps back, eyeing you through radio static.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'FIREFLY CITY POLICE — ATK 6 / HP 90. Armed Lantern Watch officer responding to your crimes. Pay your fine or fight your way out!',
      },
      {
        label: 'Pay Fine (Clear Heat)',
        run: ({ store, addMercy }) => {
          const fine = Math.max(20, (store.game.wantedLevel || 1) * 20);
          if ((store.game.player.gold || 0) >= fine) {
            store.addGold(-fine);
            store.game.wantedLevel = 0;
            addMercy(100);
            return `You drop ${fine} G onto the cobblestones. The officer pockets it grimly: "Fine paid. Keep your nose clean—now beat it!" (MERCY READY)`;
          }
          return `Fine is ${fine} G, and you don’t have enough! The officer raises their baton higher.`;
        },
      },
      {
        label: 'Taunt Their Siren',
        run: ({ breakDef }) => {
          breakDef();
          return 'You mock their squeaky brass whistle. Furious, the constable lunges sloppily—defense broken!';
        },
      },
      {
        label: 'Plead Self-Defense',
        run: ({ addMercy }) => {
          addMercy(50);
          return 'You insist the other guy swung first. The officer squints suspiciously, hesitating.';
        },
      },
    ],
  },

  // ==========================================================================
  // FIREFLY CITY POLICE CHIEF (Spawns at 3+ Wanted Stars / Precinct Raid!)
  // ==========================================================================
  firefly_chief: {
    id: 'firefly_chief',
    name: 'CHIEF CAPTAIN BRASS',
    subtitle: 'Firefly Precinct Heavy Takedown Unit',
    sprite: 'firefly_chief',
    isBoss: true,
    difficulty: 1.28,
    maxHp: 158,
    atk: 7,
    xpReward: 95,
    goldReward: 85,
    introText: 'CHIEF CAPTAIN BRASS kicks open the barricade with twin riot-batons blazing red and blue! "END OF THE LINE, KILLER!"',
    idleLines: [
      'Heavy brass armor clanks in the dark—twin sirens howl from his shoulders!',
      'Every streetlamp in Firefly City flickers under the Precinct lockdown.',
      'Marlowe shouts: "That’s the Chief! Watch the red-and-blue crossfire!"',
    ],
    taunts: [
      'YOU BUTCHERED MY CITY!',
      'DEAD OR ALIVE—I PREFER DEAD!',
      'LOCKDOWN PROTOCOL ENGAGED!',
      'NO BRIBE CAN BUY YOUR WAY OUT OF THIS!',
    ],
    patterns: ['siren_sweep', 'crimson_ring', 'troll_club', 'aimed_lanterns'],
    killLine: 'Chief Captain Brass drops to one knee as his siren armor shatters in crimson sparks! Firefly City falls dead silent.',
    spareLine: 'Chief Brass exhales hard, flicks off his sirens, and lets you walk away under heavy glare.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'CHIEF CAPTAIN BRASS — PRECINCT BOSS (ATK 7 / HP 158). Heavy takedown commander sent after high-bounty killers.',
      },
      {
        label: 'Massive Bribe (60 G)',
        run: ({ store, addMercy }) => {
          if ((store.game.player.gold || 0) >= 60) {
            store.addGold(-60);
            store.game.wantedLevel = 0;
            addMercy(100);
            return 'You toss a heavy sack of 60 Gold at his boots. Chief Brass scowls—then kicks it into his coat: "Fine. Leave my precinct. Now."';
          }
          return 'Need 60 G to buy off the Chief! He swings his riot baton instead.';
        },
      },
      {
        label: 'Crack His Visor',
        run: ({ breakDef, addMercy }) => {
          breakDef();
          addMercy(35);
          return 'Marlowe nails his helmet beacon with a hurled pebble—his guard drops wide open!';
        },
      },
      {
        label: 'Stand Down',
        run: ({ addMercy }) => {
          addMercy(45);
          return 'You drop into a calm stance and refuse to swing first. The Chief hesitates, breathing hard.';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER II BOSS I: IRONCLAD WATCHMAN (Lantern Spire Gatekeeper)
  // ==========================================================================
  ironclad_watchman: {
    id: 'ironclad_watchman',
    name: 'IRONCLAD WATCHMAN',
    subtitle: 'Ch II Boss I — Sentinel of the Lantern Spire',
    sprite: 'watchman',
    isBoss: true,
    difficulty: 1.05,
    maxHp: 125,
    atk: 6,
    xpReward: 60,
    goldReward: 55,
    introText: 'THE IRONCLAD WATCHMAN slams a glowing cyan halberd across the spire steps! "MAYOR’S ORDERS: NO OUTSIDERS PASS!"',
    idleLines: [
      'Steam hisses from the Watchman’s heavy brass pauldrons.',
      'Pip bounces beside you: "Watch that shock-halberd sweep! Together we’ve got him!"',
      'The Lantern Spire hums overhead with golden static.',
    ],
    taunts: [
      'UNAUTHORIZED CREW DETECTED!',
      'THE GILDED MAYOR FORBIDS ENTRY!',
      'DROP YOUR WANDS AND KNEEL!',
      'THIS SPIRE BELONGS TO THE CROWN!',
    ],
    patterns: ['siren_sweep', 'card_sweep', 'aimed_lanterns'],
    killLine: 'The Watchman’s brass helm cracks wide open in a blast of cyan sparks and crimson mist! The Spire doors groan open.',
    spareLine: 'The Ironclad Watchman salutes stiffly and steps aside, clearing the path to the Gilded Mayor.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'IRONCLAD WATCHMAN — CH II BOSS I (ATK 6 / HP 125). Heavy armored Spire sentinel. Built to test your new Firefly City crew!',
      },
      {
        label: 'Pip Flank Distraction',
        run: ({ addMercy, breakDef }) => {
          addMercy(40);
          breakDef();
          return 'Pip darts behind the Watchman flashing a blinding lantern flare! Its armored guard drops wide open!';
        },
      },
      {
        label: 'Show City Guide Pass',
        run: ({ addMercy }) => {
          addMercy(45);
          return 'You flash Flick’s scuffed visitor pass. The Watchman squints through its visor—"...Hmph. Technically valid."';
        },
      },
      {
        label: 'Call Out Mayor Vane',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'You ask why the Mayor is locking up the whole forest city. The Watchman hesitates: "...Even I have questions."';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER II FINAL BOSS: THE GILDED MAYOR (Ruler of Firefly City!)
  // ==========================================================================
  gilded_mayor: {
    id: 'gilded_mayor',
    name: 'THE GILDED MAYOR',
    subtitle: 'Ch II FINAL BOSS — Tyrant of the Lantern Spire',
    sprite: 'gilded_mayor',
    isBoss: true,
    isFinalBoss: true,
    difficulty: 1.25,
    maxHp: 185,
    atk: 7,
    xpReward: 115,
    goldReward: 110,
    introText: 'THE GILDED MAYOR sweeps his crimson cape aside, golden mask burning red! "YOU THINK YOU CAN JUST WALK OUT OF MY CITY?!"',
    idleLines: [
      'Molten gold sparks rain down from the Mayor’s velvet sleeves.',
      'Marlowe grins fiercely: "Take this pompous bastard down, Rowan! Pip—on my signal!"',
      'The golden crown on the Mayor’s mask glows hotter with every turn.',
    ],
    taunts: [
      'I KEEP THE DARK AT BAY WITH GOLD AND BLOOD!',
      'FIREFLY CITY DOES NOT NEED OUTSIDERS!',
      'YOUR LITTLE CREW ENDS ON MY FLOOR!',
      'EVERY SOUL IN THIS FOREST OWES ME RENT!',
    ],
    patterns: ['crimson_ring', 'card_fan', 'siren_sweep', 'aimed_lanterns'],
    killLine: 'The Gilded Mayor’s golden mask splits in two with a deafening chime, spilling crimson embers across the Spire floor!',
    spareLine: 'Mayor Vane rips off his cracked golden mask, trembling: "...Fine. Take the Eastern Key. See what waits behind the pines."',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE GILDED MAYOR — CH II FINAL BOSS (ATK 7 / HP 185). Hoards Firefly City’s light to wall off the Eastern Rift. Defeat or spare him to unlock Chapter III!',
      },
      {
        label: 'Expose His Hoarded Light',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'You shatter a decoy gold lantern on his desk! Enraged, Mayor Vane drops his velvet guard wide open!';
        },
      },
      {
        label: 'Squad Rally (Marlowe + Pip)',
        run: ({ addMercy }) => {
          addMercy(40);
          return 'Marlowe and Pip raise their lanterns in unison—blinding the Mayor’s golden mask and forcing him back!';
        },
      },
      {
        label: 'Demand the Rift Key',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'You tell him Firefly City deserves freedom, not a gilded cage. For a split second, his smug grin falters.';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER III FINAL BOSS: THE ROOT QUEEN (Lord of the Emerald Rift!)
  // ==========================================================================
  root_queen: {
    id: 'root_queen',
    name: 'THE ROOT QUEEN',
    subtitle: 'Ch III FINAL BOSS — Sovereign of the Emerald Rift',
    sprite: 'root_queen',
    isBoss: true,
    isFinalBoss: true,
    difficulty: 1.52,
    maxHp: 245,
    atk: 8,
    xpReward: 210,
    goldReward: 180,
    introText: 'THE EMERALD RIFT SHATTERS! THE ROOT QUEEN rises on writhing crimson vines—all five burning eyes locked onto your 4-person crew!',
    idleLines: [
      'Thorned emerald tendrils tear across the black void around the dodging box!',
      'Livy spins her twin crimson blades: "Stay sharp! Rowan, Marlowe, Pip—let’s carve this bitch in half!"',
      'Neon magenta spores detonate like fireworks above the Queen’s crown!',
    ],
    taunts: [
      'SO LIVY FINALLY BROUGHT ME FRESH BLOOD!',
      'THE WOODLANDS WILL SWALLOW FIREFLY CITY WHOLE!',
      'FOUR LITTLE SPARKS AGAINST AN ANCIENT FOREST!',
      'FEED MY ROOTS, TRAVELERS!',
    ],
    patterns: ['sovereign_storm', 'crimson_ring', 'root_spears', 'crazy_spiral', 'aimed_lanterns'],
    killLine: 'THE ROOT QUEEN shrieks as Livy’s twin blades and your final strike sever her crimson core—shattering the Emerald Rift into blinding green starlight!',
    spareLine: 'The Root Queen’s five eyes dim to soft emerald embers. Her thorned vines retract into the earth, leaving the forest finally at peace.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE ROOT QUEEN — CH III FINAL BOSS (ATK 8 / HP 245). Ancient nightmare behind the Emerald Rift. Bring Livy and your full crew for maximum Super Mario RPG squad strikes!',
      },
      {
        label: 'Livy Twin-Blade Cross',
        run: ({ addMercy, breakDef }) => {
          addMercy(30);
          breakDef();
          return 'Livy vaults straight off Marlowe’s shoulder and slices the Queen’s thorn armor clean open! DEF SHATTERED!';
        },
      },
      {
        label: 'Full Crew Lantern Flare',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Rowan, Marlowe, Pip, and Livy stand shoulder-to-shoulder! A wave of golden-cyan light pushes the Rift darkness back!';
        },
      },
      {
        label: 'Sever the Fear',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'You refuse to flinch beneath her five staring eyes. The Root Queen hisses—her ancient curse loses its grip!';
        },
      },
    ],
  },

  // ==========================================================================
  // HAZE — BACK-ALLEY SIMMILS DEALER (If you pick a fight with him!)
  // ==========================================================================
  simmils_dealer: {
    id: 'simmils_dealer',
    name: 'HAZE (SIMMILS DEALER)',
    subtitle: 'Red-Eyed Back-Alley Botanist',
    sprite: 'simmils_dealer',
    isBoss: false,
    difficulty: 0.9,
    maxHp: 74,
    atk: 5,
    xpReward: 30,
    goldReward: 28,
    introText: 'HAZE exhales a neon green smoke ring, red eyes wide and bloodshot: "Whoa bro, harshing my vibe?! IT’S LEGAL HERE, MAN!!"',
    idleLines: [
      'Haze waves a glowing handful of mythical Simmils leaves like an unhinged wizard.',
      'A thick cloud of emerald-violet haze smells aggressively like pine needles and bad ideas.',
      'Marlowe coughs: "Goddamn it, my eyes are watering just standing near this guy!"',
    ],
    taunts: [
      'AY MAN, DON’T LOOK AT ME LIKE THAT—IT’S LEGAL HERE!',
      'ORDINANCE 420-B, BABY! READ THE CHARTER!',
      'BRO I CAN SEE SOUND RIGHT NOW AND YOU SOUND MEAN!',
      'MY TREE TOLD ME NOT TO TRUST PEOPLE WITH SWORDS!',
    ],
    patterns: ['crazy_spiral', 'spore_rain'],
    killLine: 'Haze drops his stash bag in a burst of emerald smoke and glowing crimson sparks!',
    spareLine: 'Haze flashes a crooked peace sign with bloodshot red eyes: "Cool, cool... no hard feelings, bro. Offer still stands by the tree."',
    acts: [
      {
        label: 'Check',
        run: () =>
          'HAZE — ATK 5 / HP 74. Extremely high back-alley Simmils merchant. Insists his mythical weed is 100% legal under Firefly City law.',
      },
      {
        label: 'Chill Out Together',
        run: ({ addMercy }) => {
          addMercy(55);
          return 'You tell him nobody’s calling the cops. Haze instantly relaxes: "Oh word? Respect, my guy!"';
        },
      },
      {
        label: 'Compliment His Tree',
        run: ({ addMercy, breakDef }) => {
          addMercy(50);
          breakDef();
          return 'You tell him his hangout tree has immaculate vibes. Haze gets emotional and drops his guard!';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER IV BOSS: THE NULL KNIGHT (ANTI-GOD VOID-EATER — AVENGE YOUR FALLEN FRIEND!)
  // ==========================================================================
  null_knight: {
    id: 'null_knight',
    name: 'THE NULL KNIGHT',
    subtitle: 'Ch IV BOSS — The Anti-God Void-Eater',
    sprite: 'null_knight',
    isBoss: true,
    isFinalBoss: true,
    difficulty: 1.58,
    maxHp: 270,
    atk: 9,
    xpReward: 260,
    goldReward: 220,
    introText: 'THE NULL KNIGHT draws its shattered anti-god cleaver! Marlowe’s god-erasure flickers out—this time, you avenge your fallen friend TOGETHER!',
    idleLines: [
      'A ring of dead black anti-magic hums around the Null Knight, silencing Marlowe’s erasure.',
      'Livy grips her twin crimson blades with trembling rage: "This one’s for the friend we couldn’t save!"',
      'The Royal Frog Blessing glows warmly over your humbled squad.',
    ],
    taunts: [
      'YOUR GOD HAS NO VOICE IN MY SHADOW.',
      'YOU WALKED IN ARROGANT. YOU LEAVE BROKEN.',
      'SAY "YOU DON’T EXIST" AGAIN. WATCH NOTHING HAPPEN.',
      'WHICH ONE OF YOU WILL FALL NEXT?',
    ],
    patterns: ['sovereign_storm', 'crimson_ring', 'card_fan', 'aimed_lanterns', 'root_spears'],
    killLine: 'THE NULL KNIGHT’S obsidian armor shatters into blinding starlight! Somewhere far above the clouds, your fallen friend smiles down in peace.',
    spareLine: 'The Null Knight lowers its cracked blade, kneeling beneath the Royal Frog Blessing, and dissolves quietly into the mist.',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE NULL KNIGHT — CH IV BOSS (ATK 9 / HP 270). Nullifies Marlowe’s god-erasure. Took one of your closest friends—only true squad teamwork can break its void armor!',
      },
      {
        label: 'Invoke Royal Frog Blessing',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'King Ribbert’s golden Lily Blessing flares around your crew—cracking the Null Knight’s anti-magic shell wide open! DEF SHATTERED!';
        },
      },
      {
        label: 'Fight For The Fallen',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Rowan, Marlowe, Livy, and your surviving partner lock eyes in solemn resolve. No more cockiness—just unbreakable heart!';
        },
      },
      {
        label: 'Shatter Anti-God Seal',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Marlowe channels pure mortal grit through his brass lantern—forcing the Null Knight back a step!';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER V BOSS I: CORRUPTED LIVY (ECLIPSE-BOUND BETRAYAL DUEL!)
  // ==========================================================================
  corrupted_livy: {
    id: 'corrupted_livy',
    name: 'CORRUPTED LIVY',
    subtitle: 'Ch V BOSS I — Hijacked by the Eclipse Core',
    sprite: 'corrupted_livy',
    isBoss: true,
    difficulty: 1.62,
    maxHp: 260,
    atk: 9,
    xpReward: 240,
    goldReward: 2000,
    introText: 'LIVY’S eyes burn violet-crimson under Lord Chronos’s mind-control! She draws her twin Eclipse blades directly at Rowan!',
    idleLines: [
      'Violet clockwork chains coil around Livy’s wrists—she is fighting the curse from inside!',
      'Big Ribba steps forward flexing: "Easy, little twin-blades! We ain’t lettin’ that clock-freak puppet you!"',
      'Marlowe clutches his slashed shoulder: "Call out to her, Rowan! Shatter the Eclipse link!"',
    ],
    taunts: [
      'THE CLOCKTOWER... COMMANDS... MY BLADES...',
      'GET OUT OF MY WAY, ROWAN!!',
      'THE ECLIPSE OWNS THE SKY—AND IT OWNS ME!!',
      '...HELP... NO—SUBMIT TO CHRONOS!!',
    ],
    patterns: ['crimson_ring', 'card_fan', 'siren_sweep', 'aimed_lanterns'],
    killLine: 'Your final strike shatters the violet Eclipse seal across Livy’s blades! She drops to her knees gasping—free at last!',
    spareLine: 'Your voice breaks right through Lord Chronos’s mind-control! The violet chains shatter into blinding starlight—Livy is FREE!',
    acts: [
      {
        label: 'Check',
        run: () =>
          'CORRUPTED LIVY — CH V BOSS I (ATK 9 / HP 260). Hijacked by Lord Chronos through her twin Eclipse blades. Break the mind-control via ACT or battle to awaken her Starlight Twin-Blades!',
      },
      {
        label: 'Scream Her Name',
        run: ({ addMercy }) => {
          addMercy(40);
          return 'You shout "LIVY—YOU’RE OUR CREW, NOT HIS WEAPON!" Livy’s glowing crimson eye flickers back to human for a second!';
        },
      },
      {
        label: 'Big Ribba Bear-Hug Shield',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'Big Ribba absorbs her blade combo with his giant bullfrog belly and cracks the violet chains wide open! DEF SHATTERED!';
        },
      },
      {
        label: 'Remind Her of the Fallen',
        run: ({ addMercy }) => {
          addMercy(40);
          return 'You remind her of the promise you all made at the Ashen Threshold! Tears spill down Livy’s cheeks as Chronos’s grip snaps!';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER V FINAL BOSS: LORD CHRONOS — THE CLOCKWORK ARCHITECT!
  // ==========================================================================
  lord_chronos: {
    id: 'lord_chronos',
    name: 'LORD CHRONOS',
    subtitle: 'Ch V FINAL BOSS — The Clockwork Architect',
    sprite: 'lord_chronos',
    isBoss: true,
    isFinalBoss: true,
    difficulty: 1.72,
    maxHp: 340,
    atk: 10,
    xpReward: 340,
    goldReward: 8500,
    introText: 'THE SHATTERED CLOCKTOWER TOLLS THIRTEEN! LORD CHRONOS spins a colossal golden clockface—rewinding time itself around your squad!',
    idleLines: [
      'Giant golden clock gears grind across the neon astral sky!',
      'Awakened Livy ignites her Starlight Twin-Blades: "I owe you payback for hijacking my head, clock-face!"',
      'Big Ribba cracks his massive knuckles: "Time’s up, tin-man!"',
    ],
    taunts: [
      'I SOLD THE SUN SO ECLIPSE CITY COULD SHINE FOREVER!',
      'REWINDING YOUR PATHETIC VICTORY IN 3... 2... 1!',
      'YOUR FALLEN FRIEND IS JUST A BROKEN SECOND HAND!',
      'THE ECLIPSE GOD ABOVE THE CLOUDS WILL DEVOUR YOU ALL!',
    ],
    patterns: ['sovereign_storm', 'card_fan', 'crimson_ring', 'crazy_spiral', 'aimed_lanterns'],
    killLine: 'LORD CHRONOS’S golden clockface explodes into a million burning gears—SHATTERING THE PITCH-BLACK SKY ABOVE THE WOODLANDS!',
    spareLine: 'Lord Chronos’s pendulum freezes forever. "Look up..." he whispers. "You broke the clock—now face the God who bought the Sun."',
    acts: [
      {
        label: 'Check',
        run: () =>
          'LORD CHRONOS — CH V FINAL BOSS (ATK 10 / HP 340). The Clockwork Architect who built Eclipse City and sold the Woodlands’ sun 100 years ago!',
      },
      {
        label: 'Jam the Clock Gears',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'Awakened Livy jams a Starlight blade straight into Chronos’s golden pendulum! His time-shield shatters! DEF BROKEN!';
        },
      },
      {
        label: 'Big Ribba Bell-Ringer',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Big Ribba leaps forty feet in the air and body-slams the Clocktower bell—sending Chronos spinning off-beat!';
        },
      },
      {
        label: 'Reject His Stolen Sky',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Your whole crew stands united against his rigged world. The Clocktower’s golden glass cracks overhead!';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER VI OPTIONAL BOSS: THE ECLIPSE SERAPH (SUN-FORGE GUARDIAN!)
  // ==========================================================================
  eclipse_seraph: {
    id: 'eclipse_seraph',
    name: 'THE ECLIPSE SERAPH',
    subtitle: 'Ch VI OPTIONAL GUARDIAN — Keeper of the Sun-Forge',
    sprite: 'eclipse_seraph',
    isBoss: true,
    difficulty: 1.78,
    maxHp: 360,
    atk: 11,
    xpReward: 380,
    goldReward: 15000,
    introText: 'SIX BLAZING WINGS UNFOLD! THE ECLIPSE SERAPH tests whether your crew is worthy of claiming the legendary Aegis of the Dawn!',
    idleLines: [
      'Blinding golden-crimson feathers rain down across the floating starlight forge!',
      'Your Angelic Spirit Friend hovers glowing beside you: "Don’t hold back—let’s show this angel what we’re made of!"',
      'Marlowe’s unsealed Sunfire Lantern blazes like a miniature star!',
    ],
    taunts: [
      'PROVE YOUR HEARTS CAN WITHSTAND THE ECLIPSE GOD!',
      'SIX WINGS OF JUDGEMENT—SHOW ME YOUR RESOLVE!',
      'ONLY LEGENDS CLAIM THE AEGIS OF THE DAWN!',
    ],
    patterns: ['sovereign_storm', 'crimson_ring', 'root_spears', 'aimed_lanterns'],
    killLine: 'The Eclipse Seraph bows in golden flame: "Worthy... take the Aegis of the Dawn and bring back the Sun!"',
    spareLine: 'The Eclipse Seraph folds its six blazing wings in respect and unlocks the legendary Sun-Forge vault!',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE ECLIPSE SERAPH — CH VI OPTIONAL GUARDIAN (ATK 11 / HP 360). Protects the legendary Aegis of the Dawn (+18 Max HP, +12 DEF).',
      },
      {
        label: 'Angelic Resonance',
        run: ({ addMercy, breakDef }) => {
          addMercy(40);
          breakDef();
          return 'Your returned Angelic Spirit Friend shines with pure golden light—causing the Seraph to lower its spear in awe! DEF BROKEN!';
        },
      },
      {
        label: 'Stand Unafraid',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'You face all six burning wings without stepping back a single inch. The Seraph nods solemnly.';
        },
      },
      {
        label: 'Marlowe Sunfire Salute',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Marlowe flares the First Lantern—recognizing an ancient guardian of the lost sun!';
        },
      },
    ],
  },

  // ==========================================================================
  // CHAPTER VI GRAND FINALE FINAL BOSS: THE ECLIPSE GOD (DEVOURER OF THE SUN!)
  // ==========================================================================
  eclipse_god: {
    id: 'eclipse_god',
    name: 'THE ECLIPSE GOD',
    subtitle: 'GRAND FINALE BOSS — Devourer of the Sun',
    sprite: 'eclipse_god',
    isBoss: true,
    isFinalBoss: true,
    difficulty: 1.92,
    maxHp: 480,
    atk: 12,
    xpReward: 999,
    goldReward: 50000,
    introText: 'THE HEAVENS SPLIT IN BLINDING GOLD AND CRIMSON! THE ECLIPSE GOD opens its burning sun-swallowing eye—your ENTIRE squad from Chapters 1–6 stands together for the FINAL BATTLE OF WOODLANDS!!',
    idleLines: [
      'A colossal black-and-gold solar eclipse roars overhead as constellations shatter!',
      'Your Angelic Fallen Friend glows beside Rowan: "Every chapter led to this! Let’s bring back the sunrise!!"',
      'Marlowe, Awakened Livy, Big Ribba, and your reunited crew charge in unstoppable harmony!',
    ],
    taunts: [
      'I SWALLOWED YOUR SUN A CENTURY AGO—AND I WILL SWALLOW YOU NOW!',
      'MORTALS, TROLLS, FROGS, AND GHOSTS?! NOTHING SURVIVES THE ECLIPSE!',
      'EVEN HEAVEN CANNOT SAVE THE WOODLANDS FROM ETERNAL NIGHT!',
      'BOW BEFORE THE END OF LIGHT!!',
    ],
    patterns: ['sovereign_storm', 'crimson_ring', 'card_fan', 'root_spears', 'crazy_spiral', 'aimed_lanterns'],
    killLine: 'EVERY CREW MEMBER STRIKES AS ONE!! THE ECLIPSE GOD SHATTERS INTO A BILLION GOLDEN SUNBEAMS—RESTORING DAYLIGHT TO THE ENTIRE WOODLANDS FOREVER!!',
    spareLine: 'Blinded by the united love and courage of your whole crew, the Eclipse God cracks open—releasing the trapped Golden Sun back into the Woodlands sky!!',
    acts: [
      {
        label: 'Check',
        run: () =>
          'THE ECLIPSE GOD — FINAL BOSS OF WOODLANDS (ATK 12 / HP 480). The cosmic entity that swallowed the sun and plunged the Woodlands into pitch-black night. Unleash your full 6-chapter squad!',
      },
      {
        label: '★ ULTIMATE SQUAD UNISON',
        run: ({ addMercy, breakDef }) => {
          addMercy(35);
          breakDef();
          return 'Rowan, Marlowe, Awakened Livy, Big Ribba, Grumblegut, AND Pip strike simultaneously in a blinding golden shockwave! ECLIPSE SHELL SHATTERED!';
        },
      },
      {
        label: 'Ignite the First Lantern',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Marlowe unleashes the full Almighty Sunfire Blessing—tearing a massive hole of pure daylight through the Eclipse sky!';
        },
      },
      {
        label: 'Promise to the Woodlands',
        run: ({ addMercy }) => {
          addMercy(35);
          return 'Voices from Firefly City, the Royal Frog Kingdom, and Eclipse City echo up through the clouds! Your SOUL blazes with unstoppable golden fire!';
        },
      },
    ],
  },
};


