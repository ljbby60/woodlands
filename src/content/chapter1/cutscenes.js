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
        text: 'Cold moss presses against your cheek. Your skull feels like someone took a crowbar to it.',
      },
      {
        speaker: 'ROWAN',
        portrait: 'rowan',
        mood: 'bloody',
        voice: 'rowan',
        text: 'Ugh... {pause:300}what the hell...',
      },
      {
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
        text: 'Well. Look who finally decided not to be a corpse.',
      },
      {
        speaker: '???',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        text: 'Seriously, I poked you with a stick ten minutes ago and you didn’t even twitch. Thought the roots had already drained you.',
      },
      {
        speaker: 'ROWAN',
        portrait: 'rowan',
        mood: 'shocked',
        voice: 'rowan',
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
        text: 'Name’s {gold}Marlowe{/}. Welcome to the {cyan}Woodlands{/}—where the sun died, the mushrooms glow, and half the roots have eyes.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'smirk',
        voice: 'marlowe',
        text: 'If you want out, we have to push north to the {magenta}Hollow Shrine{/}. First obstacle’s the {gold}Hollow Warden{/} up past the Neon Canopy—big antlered bastard who throws glowing cards like razor blades.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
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
};
