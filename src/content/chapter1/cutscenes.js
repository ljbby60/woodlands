// ============================================================================
// WOODLANDS — Chapter 1 Scripted Story Cutscenes
// 3-Boss Progression:
//   1. Awakening & Marlowe (Pitch-Black Thicket)
//   2. Boss I: The Hollow Warden — Card-Thrower (Neon Canopy Northern Gate)
//   3. Crimson Clearing Camp Discovery + Boss II: The Briar Duchess
//   4. Final Boss: The Canopy Sovereign (Hollow Shrine) + Branching Endings
// ============================================================================

import { store } from '../../engine/state.js';

export const CUTSCENES = {
  // ==========================================================================
  // CUTSCENE 1: AWAKENING IN THE PITCH-BLACK THICKET (Meets Marlowe)
  // ==========================================================================
  opening_awakening: async (cs) => {
    store.game.flags.introCutsceneSeen = true;

    cs.spawnActor({ id: 'marlowe_intro', sprite: 'marlowe', x: 520, y: 310, facing: 'left' });
    cs.faceActor('player', 'down');
    await cs.wait(350);

    await cs.say([
      {
        unskippable: true,
        autoAdvanceMs: 8500,
        text: 'Cold moss presses against your cheek. Your skull feels like someone took a crowbar to it.',
      },
      {
        speaker: 'ROWAN',
        portrait: 'rowan',
        mood: 'bloody',
        voice: 'rowan',
        unskippable: true,
        autoAdvanceMs: 7500,
        text: 'Ugh... {pause:300}what the hell...',
      },
      {
        unskippable: true,
        autoAdvanceMs: 9000,
        text: 'You push yourself off the dirt. There is no sky above the trees—just a suffocating ceiling of {cyan}pitch-black void{/}. And a fresh streak of {red}crimson blood{/} smeared across your cuff.',
      },
    ]);

    cs.playSfx('confirm');
    await cs.moveActor('marlowe_intro', 410, 428, 145);
    cs.faceActor('player', 'right');
    cs.faceActor('marlowe_intro', 'left');

    await cs.say([
      {
        speaker: '???',
        portrait: 'marlowe',
        mood: 'smirk',
        voice: 'marlowe',
        unskippable: true,
        autoAdvanceMs: 7500,
        text: 'Well. Look who finally decided not to be a corpse.',
      },
      {
        speaker: '???',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        unskippable: true,
        autoAdvanceMs: 8500,
        text: 'Seriously, I poked you with a stick ten minutes ago and you didn’t even twitch. Thought the roots had already drained you.',
      },
      {
        speaker: 'ROWAN',
        portrait: 'rowan',
        mood: 'shocked',
        voice: 'rowan',
        unskippable: true,
        text: 'Who are you? Wait—where the {red}{shake}fuck{/} is the sky?! What is this place?!',
        choices: [
          {
            label: '“Is this my blood on my sleeve?”',
            value: 'blood',
            onSelect: () => {
              store.game.flags.profanityResponseChoice = 'blood';
            },
            branch: [
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'smirk',
                voice: 'marlowe',
                unskippable: true,
                autoAdvanceMs: 9000,
                text: 'Relax, sweetheart. Mostly yours—nasty scrape on your ribs. The rest? Probably belonged to whoever dropped that shattered lantern over there.',
              },
            ],
          },
          {
            label: '“Did YOU drag me here?”',
            value: 'accuse',
            onSelect: () => {
              store.game.flags.profanityResponseChoice = 'accuse';
            },
            branch: [
              {
                speaker: 'MARLOWE',
                portrait: 'marlowe',
                mood: 'angry',
                voice: 'marlowe',
                unskippable: true,
                autoAdvanceMs: 8500,
                text: 'Oh yeah, sure, I love hauling unconscious strangers through pitch-black killer woods for cardio. Use your brain.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        unskippable: true,
        autoAdvanceMs: 9000,
        text: 'Name’s {gold}Marlowe{/}. Welcome to the {cyan}Woodlands{/}—where the sun died, the mushrooms glow, and half the roots have eyes.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'smirk',
        voice: 'marlowe',
        unskippable: true,
        autoAdvanceMs: 9500,
        text: 'If you want out, we have to push north to the {magenta}Hollow Shrine{/}. First obstacle’s the {gold}Hollow Warden{/} up past the Neon Canopy—big antlered bastard who throws glowing cards like razor blades.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        unskippable: true,
        autoAdvanceMs: 9000,
        text: 'Stick close to my lantern, don’t wander off the glow, and maybe—{wave}maybe{/}—we both keep our insides on the inside.',
      },
    ]);

    cs.sparks(410, 415, '#ffcf56', 24);
    cs.playSfx('heal');
    cs.removeActor('marlowe_intro');
    store.game.companion.joined = true;
    store.game.flags.marloweJoined = true;
    store.addItem('black_tea', 1);
    store.addJournal('Met Marlowe, a sharp-tongued lantern-bearer. Head north through the Neon Canopy to face the Hollow Warden.');

    await cs.say([
      {
        unskippable: true,
        autoAdvanceMs: 8000,
        text: '{gold}MARLOWE joined your party!{/} Their brass lantern pushes back the pitch-black fog. (Marlowe also tossed a {cyan}Flask of Black Tea{/} into your pack.)',
      },
    ]);
  },

  // ==========================================================================
  // CUTSCENE 2: BOSS I — THE CARD-THROWING HOLLOW WARDEN (Neon Canopy Gate)
  // ==========================================================================
  warden_gate_intro: async (cs) => {
    cs.playMusic('stop');
    await cs.panCamera(465, 165, 0.85);
    cs.shake(8, 0.35);
    cs.sparks(465, 155, '#ffcf56', 28);
    cs.playSfx('slash');
    await cs.wait(320);

    await cs.say([
      {
        speaker: 'THE HOLLOW WARDEN',
        portrait: 'warden',
        mood: 'neutral',
        voice: 'warden',
        text: 'Hold it right there, stray lantern. Nobody walks into the Crimson Clearing without cutting my deck first.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'smirk',
        voice: 'marlowe',
        text: 'Look who’s still shuffling glowing cardboard in the dark. Step aside, antler-head, we’re passing through.',
      },
      {
        speaker: 'THE HOLLOW WARDEN',
        portrait: 'warden',
        mood: 'bloody',
        voice: 'warden',
        text: 'Heh. Bold mouth for a kid leaking red. {gold}Pick a card—let’s see if you even survive the warm-up!{/}',
      },
    ]);

    cs.releaseCamera();
    const res = await cs.startBattle('hollow_warden');
    if (res.outcome === 'defeated') return;

    store.game.flags.wardenCleared = true;
    store.game.flags.wardenDefeated = true;
    store.game.flags.wardenOutcome = res.outcome;

    if (res.outcome === 'killed') {
      cs.shake(12, 0.45);
      cs.flash('#e61938', 0.4);
      cs.bloodBurst(465, 155, 42, 240, true);
      await cs.say([
        {
          speaker: 'THE HOLLOW WARDEN',
          portrait: 'warden',
          mood: 'bloody',
          voice: 'warden',
          text: 'Damn... folded me clean in half... Watch out for the {magenta}Duchess{/} up north, kid. She doesn’t play fair...',
        },
      ]);
    } else {
      cs.sparks(465, 155, '#ffcf56', 32);
      await cs.say([
        {
          speaker: 'THE HOLLOW WARDEN',
          portrait: 'warden',
          mood: 'neutral',
          voice: 'warden',
          text: '...Alright. You’ve got steady nerves. The northern path is yours—but don’t let the {magenta}Briar Duchess{/} catch you bleeding in the clearing.',
        },
      ]);
    }

    store.addJournal(
      res.outcome === 'killed'
        ? 'Cut down the card-throwing Hollow Warden at the Neon Canopy gate. The way north to the Crimson Clearing is open.'
        : 'Outplayed and spared the Hollow Warden at the Neon Canopy gate. He warned us about the Briar Duchess ahead.'
    );
  },

  // ==========================================================================
  // CUTSCENE 3: THE CRIMSON CLEARING DISCOVERY
  // ==========================================================================
  clearing_discovery: async (cs) => {
    store.game.flags.clearingCutsceneSeen = true;

    await cs.panCamera(470, 290, 0.95);
    await cs.wait(280);

    await cs.say([
      {
        text: 'The bioluminescent moss stops abruptly. Ahead lies an abandoned camp—splashed with vivid, unmistakable {red}crimson{/}.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'shocked',
        voice: 'marlowe',
        text: '...Shit. That’s the hikers’ camp. Three people fell through the treeline two weeks before you did.',
      },
      {
        speaker: 'ROWAN',
        portrait: 'rowan',
        mood: 'shocked',
        voice: 'rowan',
        text: 'Those drag marks go straight toward that figure blocking the northern trail...',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'angry',
        voice: 'marlowe',
        text: 'That’s the {magenta}Briar Duchess{/}. Hit the {gold}Save Lantern{/} and check their pack before we step into her thorns.',
      },
    ]);

    store.addJournal('Found the bloodstained camp of the hikers who came before me. The Briar Duchess guards the path north to the Hollow Shrine.');
    cs.releaseCamera();
  },

  // ==========================================================================
  // CUTSCENE 4: BOSS II — THE BRIAR DUCHESS (Crimson Clearing)
  // ==========================================================================
  duchess_boss_intro: async (cs) => {
    cs.playMusic('stop');
    await cs.panCamera(470, 150, 0.85);
    cs.shake(10, 0.4);
    cs.flash('#ff2ebd', 0.35);
    cs.bloodBurst(470, 155, 28, 210, true);
    cs.playSfx('slash');
    await cs.wait(350);

    await cs.say([
      {
        speaker: 'THE BRIAR DUCHESS',
        portrait: 'duchess',
        mood: 'neutral',
        voice: 'duchess',
        text: 'Oh, how delightfully rude—barging into my garden without an invitation, tracking dirt across my {red}crimson{/} grass.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'angry',
        voice: 'marlowe',
        text: 'Cut the royal bullshit! You slaughtered the people at that camp!',
      },
      {
        speaker: 'THE BRIAR DUCHESS',
        portrait: 'duchess',
        mood: 'angry',
        voice: 'duchess',
        text: 'They tried to run past the Archway and wake the {red}Sovereign{/}! Better they bleed for my roses than bring the whole pitch-black ceiling down on us all!',
      },
    ]);

    cs.releaseCamera();
    const res = await cs.startBattle('briar_duchess');
    if (res.outcome === 'defeated') return;

    store.game.flags.duchessCleared = true;
    store.game.flags.duchessOutcome = res.outcome;

    if (res.outcome === 'killed') {
      cs.shake(14, 0.55);
      cs.flash('#e61938', 0.45);
      cs.bloodBurst(470, 155, 52, 260, true);
      await cs.say([
        {
          speaker: 'THE BRIAR DUCHESS',
          portrait: 'duchess',
          mood: 'bloody',
          voice: 'duchess',
          text: 'My mask... {pause:240}go on then, little butcher. See how long you last against what’s hanging above the Shrine...',
        },
      ]);
    } else {
      cs.sparks(470, 155, '#ff2ebd', 36);
      await cs.say([
        {
          speaker: 'THE BRIAR DUCHESS',
          portrait: 'duchess',
          mood: 'neutral',
          voice: 'duchess',
          text: '...Hmph. At least one of you still has a shred of mercy. Go to the Hollow Shrine if you insist—just pray the {gold}Sovereign{/} doesn’t recognize your face.',
        },
      ]);
    }

    store.addJournal(
      res.outcome === 'killed'
        ? 'Shattered the Briar Duchess in the Crimson Clearing. Only the Hollow Shrine remains.'
        : 'Spared the Briar Duchess. She stepped aside and warned that something waiting at the Hollow Shrine might recognize me.'
    );
  },

  // ==========================================================================
  // CUTSCENE 5: FINAL BOSS — THE CANOPY SOVEREIGN (Hollow Shrine)
  // ==========================================================================
  sovereign_boss_intro: async (cs) => {
    cs.playMusic('stop');
    await cs.moveActor('player', 460, 440, 145);
    cs.faceActor('player', 'up');
    await cs.panCamera(460, 245, 1.1);
    await cs.wait(300);

    cs.shake(16, 0.65);
    cs.flash('#e61938', 0.55);
    cs.bloodBurst(460, 250, 45, 250, true);
    cs.playSfx('slash');
    await cs.wait(500);

    await cs.say([
      {
        text: 'Above the gnarled Archway, the pitch-black ceiling splits open like an eyelid. A colossal crown of golden fire and obsidian wings descends into the Shrine.',
      },
      {
        speaker: 'THE CANOPY SOVEREIGN',
        portrait: 'sovereign',
        mood: 'bloody',
        voice: 'sovereign',
        text: '{red}{shake}ROWAN.{/} {pause:320}You walked all the way back to my throne carrying a borrowed flame.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'shocked',
        voice: 'marlowe',
        text: 'Wait—what the {red}{shake}fuck{/}?! How does THAT thing know your name?!',
      },
      {
        speaker: 'THE CANOPY SOVEREIGN',
        portrait: 'sovereign',
        mood: 'bloody',
        voice: 'sovereign',
        text: 'The Warden played games with you. The Duchess tested your pulse. Now face the {gold}night itself{/}—and show me if you deserve to see the sky again!',
      },
    ]);

    cs.releaseCamera();

    const result = await cs.startBattle('canopy_sovereign');
    if (result.outcome === 'defeated') return;

    store.game.flags.sovereignDefeated = true;
    store.game.flags.sovereignOutcome = result.outcome;
    store.game.flags.chapter1Complete = true;

    if (result.outcome === 'killed') {
      await CUTSCENES.ending_killed(cs);
    } else {
      await CUTSCENES.ending_spared(cs);
    }
  },

  // ==========================================================================
  // ENDING CUTSCENES (Directly playable via Owner Account or after Final Boss!)
  // ==========================================================================
  ending_killed: async (cs) => {
    store.game.flags.sovereignDefeated = true;
    store.game.flags.sovereignOutcome = 'killed';
    store.game.flags.chapter1Complete = true;

    cs.playMusic('crimson');
    await cs.panCamera(460, 245, 0.7);
    cs.shake(18, 0.75);
    cs.flash('#ff1e3c', 0.65);
    cs.bloodBurst(460, 255, 75, 310, true);
    cs.playSfx('slash');
    await cs.wait(600);

    await cs.say([
      {
        speaker: 'THE CANOPY SOVEREIGN',
        portrait: 'sovereign',
        mood: 'bloody',
        voice: 'sovereign',
        text: 'Heh... {pause:260}you always were the cruelest spark in these woods, Rowan. Cut the crown down... and wear the dark yourself...',
      },
      {
        text: 'Thick, hot {red}crimson{/} rains from the cracked golden halo. Behind the Archway, the pitch-black abyss yawns open—not toward the highway, but down into something far older.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'shocked',
        voice: 'marlowe',
        text: '...Rowan? Your eyes are glowing red. What the hell {shake}are{/} you?',
      },
    ]);

    store.addJournal('Struck down the Canopy Sovereign in a storm of crimson. Beyond the Archway, the abyss whispered my name.');
    cs.releaseCamera();
    if (cs.world.onChapterEnd) {
      cs.world.onChapterEnd({
        outcome: 'killed',
        title: 'CRIMSON ON THE THRONE',
        body: 'You carved your way through the Hollow Warden, the Briar Duchess, and the Canopy Sovereign itself. As golden fire drowns in red, the Archway swings open to an even deeper realm beneath the roots. Chapter II awaits.',
      });
    }
  },

  ending_spared: async (cs) => {
    store.game.flags.sovereignDefeated = true;
    store.game.flags.sovereignOutcome = 'spared';
    store.game.flags.chapter1Complete = true;

    cs.playMusic('canopy');
    await cs.panCamera(460, 245, 0.7);
    cs.sparks(460, 255, '#ffcf56', 58);
    cs.playSfx('save');
    await cs.wait(550);

    await cs.say([
      {
        speaker: 'THE CANOPY SOVEREIGN',
        portrait: 'sovereign',
        mood: 'neutral',
        voice: 'sovereign',
        text: '...Even staring straight into the abyss, you refused to drown it in blood. You kept your lantern steady.',
      },
      {
        text: 'The thousand glowing eyes overhead blink shut one by one. A single drop of crimson hits the moss—and then, for one breathtaking second, a tear of {cyan}real starlight{/} pierces the pitch-black sky.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'smirk',
        voice: 'marlowe',
        text: 'Holy shit... stars. Actual, real stars. Come on, Rowan—let’s step through that Archway before the dark changes its mind.',
      },
    ]);

    store.addJournal('Refused to kill the Canopy Sovereign. Real starlight broke through the void above the Archway.');
    cs.releaseCamera();
    if (cs.world.onChapterEnd) {
      cs.world.onChapterEnd({
        outcome: 'spared',
        title: 'THE FLAME REMEMBERED',
        body: 'You outlasted the Hollow Warden, calmed the Briar Duchess, and stared down the Canopy Sovereign without losing your soul. For the first time in years, starlight touches the Woodlands—and the Archway opens toward Chapter II.',
      });
    }
  },

  // ==========================================================================
  // CHAPTER II OPENING GUIDE CUTSCENE: FLICK'S GUIDED TOUR OF FIREFLY CITY
  // ==========================================================================
  ch2_guide_welcome: async (cs) => {
    store.game.chapter = 2;
    store.game.flags.ch2IntroSeen = true;
    store.game.flags.ch2GuideIntroSeen = true;
    store.game.flags.visitedFireflyCity = true;
    store.game.companion.joined = true;

    cs.playMusic('firefly');
    cs.faceActor('player', 'right');
    await cs.wait(260);

    const takeTour = await cs.say([
      {
        speaker: 'FLICK (CITY GUIDE)',
        portrait: 'firefly_folk',
        mood: 'neutral',
        voice: 'firefly',
        text: 'WELL HEY THERE, NEWCOMERS! Welcome to {gold}CHAPTER II — FIREFLY CITY{/}! Name’s {cyan}Flick{/}, official Lantern-Guide of the valley!',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'smirk',
        voice: 'marlowe',
        text: 'Wait—there’s a whole damn old-timey city hidden past the Hollow Archway? And why are all you little guys glowing?',
      },
      {
        speaker: 'FLICK (CITY GUIDE)',
        portrait: 'firefly_folk',
        mood: 'neutral',
        voice: 'firefly',
        text: 'We’re Firefly-folk, pal—not bugs, so don’t call us that unless you want a shoe thrown at your head! Want me to walk you around and show you the {cyan}Potions & Swords Shop{/}, the {gold}houses{/}, and the {red}Police{/}?',
        choices: [
          { label: 'Yes! Give us the guided tour!', value: 'tour' },
          { label: 'No thanks, I’ll explore myself', value: 'skip' },
        ],
      },
    ]);

    if (takeTour === 'tour') {
      // Stop 1: Glimmer's Potions, Magic Wands & Swords Shop!
      await cs.panCamera(455, 420, 1.15);
      cs.sparks(455, 400, '#2cf4ff', 28);
      await cs.say([
        {
          speaker: 'FLICK (CITY GUIDE)',
          portrait: 'firefly_folk',
          mood: 'neutral',
          voice: 'firefly',
          text: 'First stop: {cyan}GLIMMER’S POTIONS, WANDS & SWORDS{/}! Walk right through that glowing front door to buy healing {red}Potions{/}, explosive {magenta}Magic Wands{/} (stored in your Inventory!), and forged {cyan}Swords{/}!',
        },
      ]);

      // Stop 2: Firefly Police Precinct!
      await cs.panCamera(1050, 395, 1.1);
      await cs.say([
        {
          speaker: 'FLICK (CITY GUIDE)',
          portrait: 'firefly_folk',
          mood: 'neutral',
          voice: 'firefly',
          text: 'Dead north is the {cyan}FIREFLY POLICE PRECINCT{/}. Fair warning: every citizen and house in this city is open—you {red}can{/} attack or wand-blast anybody you see... but blow someone up and the Police will come tearing down the street after you!',
        },
      ]);

      // Stop 3: Old-Timey Houses, Crazy Locals & Homeless Alley!
      await cs.panCamera(685, 1080, 1.2);
      await cs.say([
        {
          speaker: 'FLICK (CITY GUIDE)',
          portrait: 'firefly_folk',
          mood: 'neutral',
          voice: 'firefly',
          text: 'Down south you’ve got {gold}Granny Wick’s Cottage{/} (free hot stew!), {gold}Old Cinder{/} warming by his trash barrel, {gold}Hollis’s Clock Parlor{/}, the {gold}Crooked Inn{/}, and crazy {magenta}Tin-Hat Barnaby{/} screaming at streetlights!',
        },
      ]);

      // Stop 4: Return to player + mention Pip & Lantern Spire main quest + hand welcome gold!
      await cs.panCamera(store.game.player.x, store.game.player.y, 1.0);
      cs.releaseCamera();
      store.addGold(25);
      cs.playSfx('save');
      cs.world.updateHUD();
      await cs.say([
        {
          speaker: 'FLICK (CITY GUIDE)',
          portrait: 'firefly_folk',
          mood: 'neutral',
          voice: 'firefly',
          text: 'Here’s {gold}25 GOLD{/} to get started! When you’re ready for the {cyan}Chapter II Main Quest{/}, go befriend {gold}PIP{/} right in Firefly Plaza—then march {gold}EAST{/} into the {gold}LANTERN SPIRE{/} to defeat The Gilded Mayor and unlock Chapter III!',
        },
      ]);
    } else {
      store.addGold(25);
      cs.world.updateHUD();
      await cs.say([
        {
          speaker: 'FLICK (CITY GUIDE)',
          portrait: 'firefly_folk',
          mood: 'neutral',
          voice: 'firefly',
          text: 'Suit yourself! Here’s {gold}25 GOLD{/} to get started. Stock up at {cyan}Glimmer’s{/}, befriend {gold}PIP{/} in Firefly Plaza, then head {gold}EAST{/} to the {gold}LANTERN SPIRE{/} to challenge The Gilded Mayor!',
        },
      ]);
    }

    store.addJournal(
      'CHAPTER II: Arrived in Firefly City! Stock up at Glimmer’s (Potions, Magic Wands & Swords), befriend Pip in Firefly Plaza, and march east to the Lantern Spire.'
    );
    cs.releaseCamera();
  },
};
