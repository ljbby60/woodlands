// ============================================================================
// WOODLANDS — Chapter 1 Scripted Story Cutscenes
// Mature, darkly funny, emotionally gripping with strategic profanity & blood.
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

    // Footsteps approaching from the dark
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
        text: 'Look, if you want out, there’s only one way people ever talk about: the {magenta}Hollow Shrine{/} up north. Problem is, the last group who tried to reach it left a very loud, very {red}bloody{/} mess behind.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        text: 'You’ve got no light, and I’m sick of talking to myself before I go insane. Stick close to my lantern, don’t wander off the glow, and maybe—{wave}maybe{/}—we both keep our insides on the inside.',
      },
    ]);

    // Marlowe joins the party!
    cs.sparks(410, 415, '#ffcf56', 24);
    cs.playSfx('heal');
    cs.removeActor('marlowe_intro');
    store.game.companion.joined = true;
    store.game.flags.marloweJoined = true;
    store.addItem('black_tea', 1);
    store.addJournal('Met Marlowe, a foul-mouthed lantern-bearer. We need to head north through the Neon Canopy toward the Hollow Shrine.');

    await cs.say([
      {
        text: '{gold}MARLOWE joined your party!{/} Their brass lantern pushes back the pitch-black fog. (Marlowe also tossed a {cyan}Flask of Black Tea{/} into your pack.)',
      },
    ]);
  },

  // ==========================================================================
  // CUTSCENE 2: THE CRIMSON CLEARING (What Happened to the People Before You)
  // ==========================================================================
  clearing_discovery: async (cs) => {
    store.game.flags.clearingCutsceneSeen = true;

    await cs.panCamera(470, 260, 1.0);
    await cs.wait(300);

    await cs.say([
      {
        text: 'The bioluminescent moss stops abruptly. Ahead lies an abandoned camp—splashed with vivid, unmistakable {red}crimson{/}.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'shocked',
        voice: 'marlowe',
        text: '...Shit.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        text: 'That’s their camp. Three hikers fell through the treeline two weeks before you did. Swore they’d map a way back to the highway.',
      },
      {
        speaker: 'ROWAN',
        portrait: 'rowan',
        mood: 'shocked',
        voice: 'rowan',
        text: 'Those drag marks... they go straight north toward the Shrine. Did something hunt them?',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'angry',
        voice: 'marlowe',
        text: 'The forest doesn’t just swallow the sky, Rowan. Something at the Archway is {red}keeping{/} us down here—or keeping something worse from getting {gold}out{/}.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'neutral',
        voice: 'marlowe',
        text: 'Check their pack if you have the stomach for it, and hit that {gold}Save Lantern{/}. Whatever’s waiting past the northern trees isn’t going to offer us tea.',
      },
    ]);

    store.addJournal('Found the bloodstained campsite of the three hikers who fell here before me. Drag marks lead straight north to the Hollow Shrine.');
    cs.releaseCamera();
  },

  // ==========================================================================
  // CUTSCENE 3 & 4: HOLLOW SHRINE BOSS CONFRONTATION & BLOODY CLIFFHANGER
  // ==========================================================================
  shrine_boss_intro: async (cs) => {
    cs.playMusic('stop');
    await cs.moveActor('player', 460, 440, 140);
    cs.faceActor('player', 'up');
    await cs.panCamera(460, 250, 1.1);
    await cs.wait(300);

    // Dramatic crimson flash + Warden shockwave
    cs.shake(12, 0.5);
    cs.flash('#e61938', 0.45);
    cs.bloodBurst(460, 270, 32, 220, true);
    cs.playSfx('slash');
    await cs.wait(500);

    await cs.say([
      {
        speaker: 'THE HOLLOW WARDEN',
        portrait: 'warden',
        mood: 'bloody',
        voice: 'warden',
        text: '{red}{shake}STOP.{/} {pause:300}Another lantern... another pair of boots staining my roots.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'angry',
        voice: 'marlowe',
        text: 'Rowan, get back! That’s the {red}Hollow Warden{/}—that thing tore the hikers’ camp in half!',
      },
      {
        speaker: 'THE HOLLOW WARDEN',
        portrait: 'warden',
        mood: 'neutral',
        voice: 'warden',
        text: 'I did not tear them apart. I {gold}buried{/} what was left after they tried to force the Archway open in the dark.',
      },
      {
        speaker: 'THE HOLLOW WARDEN',
        portrait: 'warden',
        mood: 'bloody',
        voice: 'warden',
        text: 'And now you bring fire to my gate anyway. Fine. Show me whether you’re here to {red}bleed{/}—or whether you actually listen!',
      },
    ]);

    cs.releaseCamera();

    // Launch Full Chapter 1 Boss Fight!
    const result = await cs.startBattle('hollow_warden');

    if (result.outcome === 'defeated') {
      // Handled by main game-over flow
      return;
    }

    // VICTORY (SPARED OR KILLED) — BLOODY CLIFFHANGER FINALE!
    store.game.flags.wardenDefeated = true;
    store.game.flags.wardenOutcome = result.outcome;
    store.game.flags.chapter1Complete = true;

    cs.playMusic('crimson');
    await cs.panCamera(460, 250, 0.7);

    if (result.outcome === 'killed') {
      cs.shake(16, 0.7);
      cs.flash('#ff1e3c', 0.6);
      cs.bloodBurst(460, 265, 65, 290, true);
      cs.playSfx('slash');
      await cs.wait(600);

      await cs.say([
        {
          speaker: 'THE HOLLOW WARDEN',
          portrait: 'warden',
          mood: 'bloody',
          voice: 'warden',
          text: 'Heh... {pause:250}sharp blade. You cut just like the ones who broke the sky in the first place...',
        },
        {
          speaker: 'MARLOWE',
          portrait: 'marlowe',
          mood: 'shocked',
          voice: 'marlowe',
          text: 'Jesus Christ, Rowan—its blood isn’t sap. That’s {red}real blood{/}. What the fuck {shake}was{/} that thing?!',
        },
      ]);
    } else {
      cs.sparks(460, 265, '#ffcf56', 45);
      cs.playSfx('save');
      await cs.wait(500);

      await cs.say([
        {
          speaker: 'THE HOLLOW WARDEN',
          portrait: 'warden',
          mood: 'neutral',
          voice: 'warden',
          text: '...You held the lantern steady. Even when I bled at you. Even when you could have cut me down.',
        },
        {
          speaker: 'THE HOLLOW WARDEN',
          portrait: 'warden',
          mood: 'bloody',
          voice: 'warden',
          text: 'Then hear me before the roots close again: the sky did not vanish. Something {red}draped itself over this forest{/} to feed.',
        },
      ]);
    }

    // THE CHILLING CHAPTER 1 CLIFFHANGER TWIST
    cs.shake(18, 0.8);
    cs.flash('#e61938', 0.5);
    cs.bloodBurst(460, 175, 42, 260, true);
    cs.playSfx('hurt');
    await cs.wait(550);

    await cs.say([
      {
        text: 'From the center of the gnarled Archway, the hanging lantern flickers—and for one sickening heartbeat, the pitch-black ceiling above {red}{shake}blinks{/}.',
      },
      {
        text: 'A single drop of hot {red}crimson{/} falls from the void above and splashes across Rowan’s cheek. Behind the Archway, a thousand glowing eyes open in unison—and whisper Rowan’s name.',
      },
      {
        speaker: 'MARLOWE',
        portrait: 'marlowe',
        mood: 'shocked',
        voice: 'marlowe',
        text: '...Rowan? {pause:350}Why the hell does the forest already know your name?',
      },
    ]);

    store.addJournal(
      result.outcome === 'killed'
        ? 'Cut down the Hollow Warden at the Archway. Its blood was human—and the darkness above blinked and whispered my name.'
        : 'Spared the Hollow Warden at the Archway. It warned that something alive is draped over the forest—and the darkness above whispered my name.'
    );

    cs.releaseCamera();
    if (cs.world.onChapterEnd) {
      cs.world.onChapterEnd({
        outcome: result.outcome,
        title: result.outcome === 'killed' ? 'CRIMSON ON THE ROOTS' : 'THE FLAME REMEMBERED',
        body:
          result.outcome === 'killed'
            ? 'You carved your way past the Hollow Warden in a storm of red. Beyond the shattered Archway, the pitch-black canopy opens its eyes—and calls you by name. Chapter II awaits.'
            : 'You refused to drown the Shrine in blood. The Hollow Warden stepped aside, revealing a far darker truth overhead: the sky is alive, and it knows exactly who you are. Chapter II awaits.',
      });
    }
  },
};
