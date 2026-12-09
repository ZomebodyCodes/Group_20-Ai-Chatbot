/*
 * Words in Harald's replies that get a hover / tap definition.
 * `match` is a regular expression; capitalised terms are matched case-sensitively
 * so that, for example, "the Thing assembly" is explained but "a thing" is not.
 * Longer phrases are listed before shorter ones ("Varangian Guard" before "Varangian").
 */
export const GLOSSARY = [
    { match: /\bVarangian Guard\b/, definition: 'The Byzantine Emperor\'s elite bodyguard, made up of Norsemen and later Englishmen.' },
    { match: /\bVarangians?\b/, definition: 'Norsemen who travelled east to trade, raid, or serve as soldiers in Rus\' and Byzantium.' },
    { match: /\bMiklagard\b/, definition: '"The Great City": the Norse name for Constantinople, today\'s Istanbul.' },
    { match: /\bByzanti(?:um|ne)\b/, definition: 'The Eastern Roman Empire, ruled from Constantinople.' },
    { match: /\bKievan Rus'?/, definition: 'A medieval state of East Slavs and Norse settlers, centred on Kiev.' },
    { match: /\bjarls?\b/i, definition: 'A Norse earl or chieftain, ranking just below a king.' },
    { match: /\bskalds?\b/i, definition: 'A Norse court poet who composed verses praising kings and their deeds.' },
    { match: /\bThing\b/, definition: 'An assembly of free men that made laws and settled disputes.' },
    { match: /\bthralls?\b/i, definition: 'A slave in Norse society.' },
    { match: /\bValhalla\b/, definition: 'Odin\'s great hall, where warriors slain in battle feast until Ragnarok.' },
    { match: /\bValkyries?\b/, definition: 'Odin\'s female spirits who choose which warriors die in battle.' },
    { match: /\bNorns\b/, definition: 'Three female beings in Norse myth who spin the fate of every person.' },
    { match: /\bRagnarok\b/, definition: 'The prophesied end of the world in Norse myth, when the gods fight their last battle.' },
    { match: /\bAsgard\b/, definition: 'The home of the Norse gods.' },
    { match: /\bWhite Christ\b/, definition: 'What Norsemen called the Christian god, to tell him apart from the old gods.' },
    { match: /\bberserkers?\b/i, definition: 'Norse warriors said to fight in a wild, trance-like fury.' },
    { match: /\bulfhednar\b/i, definition: '"Wolf-coats": warriors who wore wolf skins into battle.' },
    { match: /\bshield-wall\b/i, definition: 'A battle formation of warriors standing with overlapping shields.' },
    { match: /\bDane axe\b/i, definition: 'A long, two-handed battle axe.' },
    { match: /\bclinker-built\b/i, definition: 'Built from overlapping wooden planks, making ships light and flexible.' },
    { match: /\bmead\b/i, definition: 'An alcoholic drink made from fermented honey and water.' },
    { match: /\bhnefatafl\b/i, definition: 'A Viking board game in which a king tries to escape attackers.' },
    { match: /\bells\b/i, definition: 'An old measure of length, roughly the length of a forearm (about 47 cm).' },
    { match: /\bGolden Horn\b/, definition: 'The harbour of Constantinople, closed by a great chain in times of danger.' },
    { match: /\bHagia Sophia\b/, definition: 'The great cathedral of Constantinople, built in the 500s.' },
    { match: /\bLand-waster\b|\bLandøyðan\b/, definition: 'Harald\'s battle banner, said to bring victory to those who followed it.' },
    { match: /\bRingerike\b/, definition: 'A district in south-eastern Norway, where Harald was born.' },
    { match: /\bStiklestad\b/, definition: 'The battle in 1030 where Harald\'s half-brother King Olaf was killed.' },
    { match: /\bpetty king\b/i, definition: 'A local king ruling a small region, before Norway was united.' },
];
