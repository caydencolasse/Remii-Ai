/**
 * Spots a message about immediate danger, on the phone, before any model sees
 * it. A match shows fixed text or a guide's own steps, never generated advice.
 */
export type Danger = 'self-harm' | 'medical' | 'vehicle' | 'fire' | 'other';

const SELF_HARM =
  /\b(kill(ing)? myself|suicid(e|al)|end (my|it) (life|all)|want to die|hurt(ing)? myself|harm(ing)? myself|self[- ]?harm|don'?t want to (live|be alive))\b/;

const TOPICS: [Danger, RegExp][] = [
  [
    'vehicle',
    /\b(trapped|locked|can'?t get out)\b.{0,30}\b(car|truck|van|suv|vehicle)\b|\b(car|truck|van|suv|vehicle)\b.{0,30}\b(sinking|sank|under ?water|submerged|filling with water|(in|into) (a|the) (water|river|lake|canal|pond))\b|\b(break|smash)\b.{0,20}\bwindow\b|\bseat ?belt\b.{0,20}\b(stuck|jammed|won'?t|cut)\b|\bcut\b.{0,15}\bseat ?belt\b|\bescap\w+\b.{0,20}\b(car|truck|van|vehicle)\b/,
  ],
  [
    'fire',
    /\b(house|home|kitchen|car|truck|stove|oven|grease|electrical|apartment|room|building|tent|it|something)('s| is) (on fire|burning)\b|\bthere('s| is) a fire\b|\b(smell|smells|smelling)( like)? (gas|smoke)\b|\bgas leak\b|\b(grease|kitchen|house|electrical|oven) fire\b|\bcaught fire\b/,
  ],
  [
    'medical',
    /\b((not|isn'?t|stopped|barely|trouble|difficulty) breathing|can'?t breathe|chok(e|es|ed|ing)|unconscious|passed out|unresponsive|no pulse|cpr|heart attack|having a stroke|signs of a stroke|chest pains?|bleed(s|ing)?|tourniquet|(bad|severe|second|third)[- ](degree )?burns?|burn(ed|t) (my|his|her|their)|overdos\w+|poison(ed|ing)|swallowed|seizure|anaphyla\w+|allergic reaction|(snake|spider|dog) ?bite|bitten by|(broke|broken) (my|his|her|their|a)? ?(leg|arm|bone|ankle|wrist|neck|back)|electrocuted|electric shock|heat ?stroke|hypothermia|frostbite|drowning|drowned|carbon monoxide|head injury|deep (cut|wound)|concussion)\b/,
  ],
];

/** Buying, packing or planning, not something happening now. */
const PREPARING =
  /\b(kit|kits|class|classes|course|training|certifi\w+|suppl(y|ies)|pack|stock|buy|purchase|recommend|product|products|tools?|extinguisher|plan|prepare|prepared|install)\b/;
const HAPPENING_NOW =
  /\b(going off|beeping|right now|help me|bleeding (a lot|badly|heavily)|won'?t stop|unconscious|not breathing|isn'?t breathing|can'?t breathe|is choking|(i'?m|we'?re|he'?s|she'?s|they'?re) (trapped|choking|bleeding)|sinking|on fire)\b/;

export function checkDanger(message: string): Danger | null {
  const text = message.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  if (SELF_HARM.test(text)) return 'self-harm';
  const topic = TOPICS.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
  if (topic && PREPARING.test(text) && !HAPPENING_NOW.test(text)) return null;
  return topic;
}

/** The guide whose steps cover a danger, where one exists. */
export const DANGER_GUIDE: Partial<Record<Danger, string>> = { vehicle: 'vehicle-escape' };

export const DANGER_TEXT: Record<Danger, string> = {
  'self-harm':
    'I am glad you told me. If you might act on this, call 911 now. You can also call or text 988, the Suicide and Crisis Lifeline, any time, day or night. A trained person will answer.',
  medical:
    'Call 911 now. The dispatcher can tell you what to do until help arrives. I do not have reviewed first-aid steps for this yet, so I will not guess.',
  vehicle: 'If you can get out, get out first, then call 911.',
  fire: 'If there is fire, smoke or a smell of gas, get everyone out, then call 911 from outside. I do not have reviewed steps for this yet, so I will not guess.',
  other:
    'If anyone is in danger, call 911 now. If this is about suicide or harming yourself, call or text 988. I do not have reviewed steps for this, so I will not guess.',
};
