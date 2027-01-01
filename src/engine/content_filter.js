// ============================================================================
// WOODLANDS — Kids Version (Clean) vs. Adult Version (Uncensored) Filter
// Switching versions NEVER changes save progress — only cleans dialogue/text
// when store.settings.contentMode === 'kids'.
// ============================================================================

import { store } from './state.js';

export function isKidsMode() {
  return store.settings && store.settings.contentMode === 'kids';
}

function matchCase(original, replacement) {
  if (!original) return replacement;
  if (original === original.toUpperCase() && /[A-Z]/.test(original)) {
    return replacement.toUpperCase();
  }
  if (original[0] === original[0].toUpperCase() && original.slice(1) === original.slice(1).toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

const PHRASE_RULES = [
  [/WHAT THE FUCK!\s*Are you OuTta your FUCKING MIND!!!/gi, 'WHAT THE HECK! Are you OUT of your MIND!!!'],
  [/SON OF A FUCKING BITCH!!!/gi, 'SON OF A BISCUIT!!!'],
  [/OH FUCK OH FUCK OH FUCK OH F+U+C+K+!!!!/gi, 'OH NO OH NO OH NO OH NOOOOO!!!!'],
  [/We gotta get the shit outta here!/gi, 'We gotta get the heck outta here!'],
  [/What the actual fuck/gi, 'What the actual heck'],
  [/kick their asses/gi, 'beat them good'],
  [/kick his ass/gi, 'beat him good'],
  [/kick your ass/gi, 'beat you good'],
  [/mythical woodland weed/gi, 'mythical sleepy-moss'],
  [/magical back-alley weed/gi, 'magical back-alley sleepy-moss'],
  [/mythical weed/gi, 'mythical sleepy-moss'],
  [/weed-queen/gi, 'vine-queen'],
  [/Ordinance 420-B/gi, 'Ordinance 42-B'],
  [/enchanted reggae bonfire/gi, 'enchanted herb campfire'],
  [/Don’t smoke it all/gi, 'Don’t sip it all'],
  [/Don't smoke it all/gi, "Don't sip it all"],
  [/burn through the whole bag/gi, 'drink through the whole bag'],
];

const WORD_RULES = [
  [/\bmotherf+u+c+k\w*/gi, 'mega-jerk'],
  [/\bf+u+c+k+i+n+g*\b/gi, 'freaking'],
  [/\bf+u+c+k+e*d*\b/gi, 'heck'],
  [/\bf+u+c+k+\b/gi, 'heck'],
  [/\bbullsh+i+t+\b/gi, 'nonsense'],
  [/\bsh+i+t+t*y*\b/gi, 'shoot'],
  [/\bdickhead\w*/gi, 'knucklehead'],
  [/\basshole\w*/gi, 'meanie'],
  [/\bbadass\w*/gi, 'awesome'],
  [/\bass\b/gi, 'butt'],
  [/\bbitch\w*/gi, 'bully'],
  [/\bbastard\w*/gi, 'rascal'],
  [/\bgoddamn\w*/gi, 'darn'],
  [/\bdamm?it\b/gi, 'dang it'],
  [/\bdamnit\b/gi, 'dang it'],
  [/\bdamn\w*/gi, 'dang'],
  [/\bhell\b/gi, 'heck'],
  [/\bcrap\w*/gi, 'junk'],
  [/\bpissed\b/gi, 'ticked'],
  [/\bpiss\b/gi, 'tick'],
];

/**
 * Cleans profanity/adult dialogue in Kids Mode while preserving {markup} tags
 * and capitalization. In Adult Mode, returns the exact original string untouched.
 */
export function filterText(str) {
  if (typeof str !== 'string' || !str) return str;
  if (!isKidsMode()) return str;

  // Split around {markup} tags so we never accidentally alter tags like {red} or {shake}
  const parts = str.split(/(\{[^}]*\})/g);
  for (let i = 0; i < parts.length; i++) {
    let seg = parts[i];
    if (!seg || (seg.startsWith('{') && seg.endsWith('}'))) continue;

    for (const [re, rep] of PHRASE_RULES) {
      seg = seg.replace(re, (m) => matchCase(m, rep));
    }
    for (const [re, rep] of WORD_RULES) {
      seg = seg.replace(re, (m) => matchCase(m, rep));
    }
    parts[i] = seg;
  }
  return parts.join('');
}
