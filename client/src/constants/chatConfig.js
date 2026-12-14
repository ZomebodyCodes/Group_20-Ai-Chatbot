export const INITIAL_GREETING =
    "Sit, traveler. The night is cold, but the fire is eager and the story is long. State your name, and ask what you will of my years in Byzantium, the wars I have fought, or the kingdoms I have ruled.";

export function getGreeting(name) {
    if (!name) return INITIAL_GREETING;
    return `${name}! You have returned to my fire. Sit, warm your hands, and ask what you will—I have not forgotten you.`;
}

/*
 * Suggested questions. Each rune is chosen for its meaning in the Elder Futhark,
 * and `topic` must be the responses.json topic id the question matches, so a
 * suggestion disappears once its topic has been discussed.
 * Only VISIBLE_PROMPT_COUNT are shown at a time; used ones are replaced from this pool.
 */
export const PROMPT_POOL = [
    { id: 'conquests', rune: 'ᛏ', text: 'Tell me of your conquests', topic: 'varangian_conquests' }, // Tiwaz: war, Tyr
    { id: 'faith', rune: '✝', text: 'What is your faith?', topic: 'christianity' },
    { id: 'viking_life', rune: 'ᛗ', text: 'Speak of Viking life', topic: 'viking_culture_daily_life' }, // Mannaz: people, humankind
    { id: 'born', rune: 'ᛞ', text: 'When were you born?', topic: 'birth_origins' }, // Dagaz: dawn, beginnings
    { id: 'boyhood', rune: 'ᛒ', text: 'What was your boyhood like?', topic: 'early_life_boyhood' }, // Berkano: birth, growth
    { id: 'longships', rune: 'ᛚ', text: 'How do your longships cross the sea?', topic: 'longships_navigation' }, // Laguz: water, the sea
    { id: 'elisiv', rune: 'ᛖ', text: 'Tell me about Princess Elisiv', topic: 'family_elisiv' }, // Ehwaz: partnership, marriage
    { id: 'gods', rune: 'ᚨ', text: 'Do you still honour Odin and Thor?', topic: 'norse_gods_mythology' }, // Ansuz: Odin, the gods
    { id: 'stiklestad', rune: 'ᚾ', text: 'What happened at Stiklestad?', topic: 'stiklestad_exile' }, // Naudiz: need, hardship
    { id: 'king', rune: 'ᛟ', text: 'How did you share a crown with Magnus?', topic: 'co_reign_magnus' }, // Othala: inheritance, homeland
    { id: 'escape', rune: 'ᚱ', text: 'How did you escape Constantinople?', topic: 'byzantine_escape' }, // Raidho: journey, flight
    { id: 'hardrada', rune: 'ᚦ', text: 'Why are you called the Hard Ruler?', topic: 'reputation_hardrada' }, // Thurisaz: thorn, harsh force
    { id: 'fate', rune: 'ᛈ', text: 'Do you fear death?', topic: 'fate_philosophy' }, // Perthro: fate, the lot-cup
    { id: 'feast', rune: 'ᚹ', text: 'What do warriors drink at a feast?', topic: 'feasting_mead' }, // Wunjo: joy, fellowship
    { id: 'england', rune: 'ᛊ', text: 'Why have you come to invade England?', topic: 'england_stamford_bridge' }, // Sowilo: sun, victory
    { id: 'poetry', rune: 'ᚲ', text: 'Do you compose poetry?', topic: 'poetry_skalds' }, // Kenaz: torch, craft and knowledge
    { id: 'weapons', rune: 'ᛉ', text: 'What weapons do you carry into battle?', topic: 'weapons_warfare' }, // Algiz: protection, the shield
    { id: 'oslo', rune: 'ᚠ', text: 'Why did you found Oslo?', topic: 'norway_denmark_conquests' }, // Fehu: wealth, trade
    { id: 'legacy', rune: 'ᛇ', text: 'Are you the last Viking?', topic: 'the_vikings_end' }, // Eihwaz: the yew, death and endurance
    { id: 'age', rune: 'ᛃ', text: 'How old are you?', topic: 'age' }, // Jera: the year, passing seasons
    { id: 'appearance', rune: 'ᚢ', text: 'How tall are you?', topic: 'appearance' }, // Uruz: physical strength
    { id: 'camp', rune: 'ᛜ', text: 'Where are we camped?', topic: 'camp_location' }, // Ingwaz: settlement, the hearth
    { id: 'army', rune: 'ᛏ', text: 'How many ships did you bring?', topic: 'army_size' }, // Tiwaz: war
    { id: 'banner', rune: 'ᚺ', text: 'What is your raven banner?', topic: 'raven_banner' }, // Hagalaz: hail, destruction ("Land-waster")
    { id: 'language', rune: 'ᚨ', text: 'What languages do you speak?', topic: 'language' }, // Ansuz: also "mouth", speech
    { id: 'william', rune: 'ᛁ', text: 'What do you think of William of Normandy?', topic: 'william_normandy' }, // Isa: ice, a cold rivalry
    { id: 'hobbies', rune: 'ᛈ', text: 'What do you do for fun?', topic: 'hobbies' }, // Perthro: the dice-cup, games
    { id: 'jokes', rune: 'ᚹ', text: 'Tell me a joke', topic: 'jokes' }, // Wunjo: joy
    { id: 'siblings', rune: 'ᛒ', text: 'Do you have any siblings?', topic: 'siblings' }, // Berkano: birth, family
    { id: 'battle', rune: 'ᛊ', text: 'Will you win the battle?', topic: 'battle_outcome' }, // Sowilo: sun, victory
    { id: 'rule', rune: 'ᛟ', text: 'How do you rule your kingdom?', topic: 'king_reign_governance' }, // Othala: the homeland
];

export const VISIBLE_PROMPT_COUNT = 3;

/*
 * Which topics naturally follow each other (mostly in the order of Harald's life),
 * so the suggested questions lead on from what was just asked.
 */
export const TOPIC_LINKS = {
    birth_origins: ['early_life_boyhood', 'siblings'],
    early_life_boyhood: ['stiklestad_exile', 'siblings'],
    siblings: ['stiklestad_exile', 'early_life_boyhood'],
    stiklestad_exile: ['family_elisiv', 'varangian_conquests'],
    family_elisiv: ['varangian_conquests', 'byzantine_escape'],
    eastern_adventures_general: ['varangian_conquests', 'family_elisiv'],
    varangian_conquests: ['byzantine_escape', 'language'],
    byzantine_escape: ['co_reign_magnus', 'family_elisiv'],
    co_reign_magnus: ['king_reign_governance', 'reputation_hardrada'],
    king_reign_governance: ['norway_denmark_conquests', 'reputation_hardrada'],
    reputation_hardrada: ['norway_denmark_conquests', 'king_reign_governance'],
    norway_denmark_conquests: ['england_stamford_bridge', 'longships_navigation'],
    england_stamford_bridge: ['army_size', 'william_normandy', 'camp_location'],
    army_size: ['raven_banner', 'battle_outcome'],
    raven_banner: ['weapons_warfare', 'norse_gods_mythology'],
    camp_location: ['england_stamford_bridge', 'battle_outcome'],
    year_date: ['england_stamford_bridge', 'battle_outcome'],
    battle_outcome: ['the_vikings_end', 'william_normandy'],
    death_prophecy: ['fate_philosophy', 'the_vikings_end'],
    william_normandy: ['battle_outcome', 'the_vikings_end'],
    the_vikings_end: ['fate_philosophy', 'poetry_skalds'],
    fate_philosophy: ['norse_gods_mythology', 'the_vikings_end'],
    christianity: ['norse_gods_mythology', 'king_reign_governance'],
    norse_gods_mythology: ['christianity', 'fate_philosophy'],
    weapons_warfare: ['longships_navigation', 'raven_banner'],
    longships_navigation: ['army_size', 'viking_culture_daily_life'],
    viking_culture_daily_life: ['feasting_mead', 'hobbies'],
    feasting_mead: ['poetry_skalds', 'jokes'],
    poetry_skalds: ['jokes', 'feasting_mead'],
    hobbies: ['poetry_skalds', 'feasting_mead'],
    jokes: ['feasting_mead', 'poetry_skalds'],
    age: ['birth_origins', 'appearance'],
    appearance: ['age', 'weapons_warfare'],
    language: ['varangian_conquests', 'poetry_skalds'],
    identity_self: ['birth_origins', 'reputation_hardrada'],
    favourites: ['hobbies', 'feasting_mead'],
    greeting: ['birth_origins', 'varangian_conquests'],
};

/* Shown next to Harald's name so visitors know which part of his life he is talking about. */
export const TOPIC_ERAS = {
    birth_origins: 'c. 1015 · Ringerike',
    early_life_boyhood: 'c. 1015–1030 · Ringerike',
    siblings: 'c. 1015–1030 · Ringerike',
    stiklestad_exile: '1030 · Stiklestad',
    family_elisiv: '1031–1045 · Kiev',
    eastern_adventures_general: '1031–1045 · The East',
    varangian_conquests: '1034–1042 · Miklagard',
    byzantine_escape: '1042 · Constantinople',
    co_reign_magnus: '1046–1047 · Norway',
    king_reign_governance: '1047–1066 · Norway',
    reputation_hardrada: '1047–1066 · Norway',
    norway_denmark_conquests: '1048–1064 · Norway & Denmark',
    england_stamford_bridge: 'September 1066 · England',
    army_size: 'September 1066 · England',
    raven_banner: 'September 1066 · England',
    camp_location: 'September 1066 · Yorkshire',
    battle_outcome: 'September 1066 · Yorkshire',
    death_prophecy: 'September 1066 · Yorkshire',
    william_normandy: '1066 · Normandy',
    the_vikings_end: '1066 · England',
};

// Longest message a visitor can type, in characters. The server enforces the same cap.
export const MAX_CHARS = 250;

// Kiosk idle reset: Harald warns after a quiet spell, then starts over for the next visitor
export const IDLE_WARNING_MS = 2 * 60 * 1000;
export const IDLE_RESET_MS = 2.5 * 60 * 1000;
export const IDLE_WARNING_TEXT =
    'The fire burns low, traveler... are you still there? Speak, or I will greet the next wanderer who comes out of the dark.';

export const DID_YOU_MEAN_COUNT = 2;

// Small text cue next to Harald's name until there is artwork for each expression
export const MOOD_LABELS = {
    bored: 'unimpressed',
    irritated: 'irritated',
    angry: 'angered',
    furious: 'furious',
    pleased: 'pleased',
};

export const DEFAULT_BG = '/campfire_basic_gif.mp4';
export const FIERCE_BG = '/campfire-fierce.png';
export const WARM_BG = '/campfire_warm_gif.mp4';

export const TOPIC_BACKGROUNDS = {
    // Youth & Stiklestad (Age 15)
    early_life_boyhood: '/bg-boy-15.jpg',
    stiklestad_exile: '/bg-boy-15.jpg',

    // Eastern Campaigns & Varangian Guard
    eastern_adventures_general: '/varangian_gif.mp4',
    varangian_conquests: '/varangian_gif.mp4',
    byzantine_escape: '/varangian_gif.mp4',
    family_elisiv: '/varangian_gif.mp4',

    // Crowned King of Norway & Governance
    co_reign_magnus: '/bg-crowned.jpg',
    king_reign_governance: '/bg-crowned.jpg',
    reputation_hardrada: '/bg-crowned.jpg',
    norway_denmark_conquests: '/bg-crowned.jpg',
    christianity: '/bg-crowned.jpg',

    // Stamford Bridge & Final Campaign (1066)
    england_stamford_bridge: '/bg-stamford.jpg',
    the_vikings_end: '/bg-stamford.jpg',
    death_prophecy: '/bg-stamford.jpg',
    battle_outcome: '/bg-stamford.jpg',
    army_size: '/bg-stamford.jpg',
    raven_banner: '/bg-stamford.jpg',
    william_normandy: '/bg-stamford.jpg',

    // Youth (new simple topics)
    birth_origins: '/bg-boy-15.jpg',
    siblings: '/bg-boy-15.jpg',

    // Fierce Campfire (Combat & Challenges)
    weapons_warfare: FIERCE_BG,
    insult_challenge: FIERCE_BG,
    refusal: FIERCE_BG,

    // Warm Campfire (Friendly moments)
    farewell: WARM_BG,
    apology: WARM_BG,
    name_learned: WARM_BG,
    name_recall: WARM_BG,
    jokes: WARM_BG,
    secret: WARM_BG,

    // Default Campfire (General Conversation, Lore & Culture)
    greeting: DEFAULT_BG,
    identity_self: DEFAULT_BG,
    compliment_respect: DEFAULT_BG,
    feasting_mead: DEFAULT_BG,
    poetry_skalds: DEFAULT_BG,
    fate_philosophy: DEFAULT_BG,
    modern_confusion: DEFAULT_BG,
    thanks: DEFAULT_BG,
    norse_gods_mythology: DEFAULT_BG,
    longships_navigation: DEFAULT_BG,
    viking_culture_daily_life: DEFAULT_BG,
    fallback: DEFAULT_BG,
};

/** Picks the background for Harald's reply. An angry Harald always gets the fierce fire. */
export function resolveBackground({ matchedTopic, mood }, currentBg) {
    if (mood === 'angry' || mood === 'furious') return FIERCE_BG;
    if (KEEP_BACKGROUND_TOPICS.has(matchedTopic)) return currentBg;
    return TOPIC_BACKGROUNDS[matchedTopic] || DEFAULT_BG;
}

// Replies that continue the current scene, so the background stays as it is
const KEEP_BACKGROUND_TOPICS = new Set([
    'repeat', 'ask_back_answer', 'continuation', 'continuation_exhausted', 'fallback', 'rate_limited',
]);
