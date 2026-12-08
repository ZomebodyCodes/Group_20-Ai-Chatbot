export const INITIAL_GREETING =
    "Sit, traveler. The night is cold, but the fire is eager and the story is long. State your name, and ask what you will of my years in Byzantium, the wars I have fought, or the kingdoms I have ruled.";

export const QUICK_PROMPTS = [
    "ᛟ Tell me of your conquests",
    "✝ What is your faith?",
    "ᛏ Speak of Viking life"
];

export const DEFAULT_BG = '/campfire-bg.png';

export const TOPIC_BACKGROUNDS = {
    // Youth & Stiklestad (Age 15)
    early_life_boyhood: '/bg-boy-15.jpg',
    stiklestad_exile: '/bg-boy-15.jpg',

    // Eastern Campaigns & Varangian Guard
    eastern_adventures_general: '/bg-varangian.jpg',
    varangian_conquests: '/bg-varangian.jpg',
    byzantine_escape: '/bg-varangian.jpg',
    family_elisiv: '/bg-varangian.jpg',

    // Crowned King of Norway & Governance
    co_reign_magnus: '/bg-crowned.jpg',
    king_reign_governance: '/bg-crowned.jpg',
    reputation_hardrada: '/bg-crowned.jpg',
    norway_denmark_conquests: '/bg-crowned.jpg',
    christianity: '/bg-crowned.jpg',

    // Stamford Bridge & Final Campaign (1066)
    england_stamford_bridge: '/bg-stamford.jpg',
    the_vikings_end: '/bg-stamford.jpg',

    // Fierce Campfire (Combat & Challenges)
    weapons_warfare: '/campfire-fierce.png',
    insult_challenge: '/campfire-fierce.png',

    // Default Campfire (General Conversation, Lore & Culture)
    greeting: '/campfire-bg.png',
    identity_self: '/campfire-bg.png',
    farewell: '/campfire-idle.png',
    compliment_respect: '/campfire-bg.png',
    feasting_mead: '/campfire-bg.png',
    poetry_skalds: '/campfire-bg.png',
    fate_philosophy: '/campfire-bg.png',
    modern_confusion: '/campfire-bg.png',
    thanks: '/campfire-bg.png',
    norse_gods_mythology: '/campfire-bg.png',
    longships_navigation: '/campfire-bg.png',
    viking_culture_daily_life: '/campfire-bg.png',
    fallback: '/campfire-bg.png',
};

export function getBackgroundForTopic(matchedTopic) {
    return TOPIC_BACKGROUNDS[matchedTopic] || DEFAULT_BG;
}