import { rankTopics, closestTopics, normalizeText } from './chatMatcher.js';

/*
 * Conversation layer on top of the keyword matcher.
 *
 * The server stays stateless: the client sends its `memory` object with every
 * message and gets the updated memory back. This module decides how Harald
 * reacts based on that memory:
 *   - remembering (and recalling) the traveler's name
 *   - "tell me more": continuing the last topic with replies not yet heard
 *   - growing angrier with each insult, calming over polite messages,
 *     refusing to talk when furious until the traveler apologises
 *   - growing friendlier with compliments and thanks, sharing secret stories
 *   - getting bored when asked the exact same question twice
 *   - now and then asking the traveler a question back, and reacting to yes/no
 *   - suggesting close topics ("Did you mean...?") when he doesn't understand
 *
 * All of Harald's lines live in responses.json so they can be edited without
 * code changes: `anger`, `repeat`, `memory`, `continuation`, `friendship`, `askBack`.
 */

export const MAX_CHARS = 250; // the client enforces the same cap

const MAX_ANGER = 5;
const FURIOUS_TIER = 4;
const CALM_PER_MESSAGE = 0.5; // two polite messages undo one insult
const MAX_FRIENDSHIP = 10;
const FRIENDSHIP_LOST_PER_INSULT = 2;
const FIRST_SECRET_AT = 3; // friendship needed for the first secret...
const SECRET_EVERY = 2; // ...and every 2 more after that
const ASK_BACK_EVERY = 4; // Harald asks a question back after every 4th normal answer
const MAX_REMEMBERED_QUESTIONS = 50;
const MAX_NAME_LENGTH = 20;

const INSULT_TOPIC = 'insult_challenge';
const APOLOGY_TOPIC = 'apology';
const FRIENDLY_TOPICS = new Set(['compliment_respect', 'thanks']);
// Topics where repeating yourself is natural, so Harald should not get bored
// (compliments too, since they build friendship)
const NO_BOREDOM_TOPICS = new Set(['thanks', 'apology', 'compliment_respect']);

// Words that can follow "I am" / "I'm" without being a name ("I'm scared", "I am a student")
const NOT_A_NAME = new Set([
    'a', 'an', 'the', 'not', 'so', 'very', 'just', 'also', 'still', 'really', 'here', 'back',
    'fine', 'good', 'great', 'ok', 'okay', 'well', 'tired', 'bored', 'sorry', 'lost', 'confused',
    'ready', 'new', 'from', 'in', 'at', 'on', 'your', 'hungry', 'thirsty', 'cold', 'warm', 'curious',
    'interested', 'happy', 'sad', 'going', 'trying', 'sure', 'glad', 'listening', 'done', 'afraid',
    'scared', 'learning', 'student', 'visitor', 'traveler', 'traveller', 'only', 'fan', 'nobody',
    'no', 'yes', 'yeah', 'what', 'who', 'why', 'how', 'is', 'it', 'and', 'but', 'you', 'me',
    'of', 'to', 'for', 'with', 'as', 'by', 'if', 'that', 'this', 'one', 'someone', 'nothing',
    'aye', 'nope', 'maybe', 'never', 'full', 'stuffed', 'starving',
]);

const NAME_RECALL_PATTERN =
    /\b(what'?s my name|what is my name|who am i|do you (remember|know) (me|my name)|remember my name)\b/;
const STRONG_NAME_PATTERN = /\b(?:my name is|my name's|call me)\s+([a-z][a-z'-]*)/;
const WEAK_NAME_PATTERN = /^(?:(?:hi|hello|hey|hail)\s+)?(?:i am|i'm|im)\s+([a-z][a-z'-]*)$/;

const MORE_PATTERN =
    /^(?:(?:please|ok|okay|and)\s+)?(?:tell me more|more|go on|keep going|carry on|continue|what else|and then|what happened next|elaborate|say more|anything else)\b/;

// Answers to Harald's own questions. "Unsure" is checked first so "i don't know" isn't a "no".
const UNSURE_PATTERN = /^(maybe|perhaps|sometimes|not sure|i'?m not sure|i don'?t know|dunno|idk|kind of|sort of|a little|a bit)\b/;
const YES_PATTERN = /^(yes|yeah|yep|yup|ya|aye|sure|of course|certainly|definitely|absolutely|i have|i do|i did|i will|i think so|obviously)\b/;
const NO_PATTERN = /^(no|nope|nah|nay|never|not really|not yet|i haven'?t|i have not|i don'?t|i do not|i didn'?t|no way)\b/;

export function createEmptyMemory() {
    return {
        name: null,
        anger: 0,
        friendship: 0,
        secretsTold: 0,
        askedQuestions: [],
        topicCounts: {},
        heard: {}, // topic id -> indexes of the responses already given
        lastTopic: null,
        pendingQuestion: null, // id of the question Harald just asked back
        askedBack: [],
        answersSinceAsk: 0,
    };
}

const clampNumber = (value, min, max) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};
const isStringArray = (value) => Array.isArray(value) && value.every((v) => typeof v === 'string');

// The memory comes from the browser, so never trust its shape.
function sanitizeMemory(raw) {
    const memory = createEmptyMemory();
    if (!raw || typeof raw !== 'object') return memory;

    if (typeof raw.name === 'string' && raw.name.trim()) {
        memory.name = raw.name.trim().slice(0, MAX_NAME_LENGTH);
    }
    memory.anger = clampNumber(raw.anger, 0, MAX_ANGER);
    memory.friendship = clampNumber(raw.friendship, 0, MAX_FRIENDSHIP);
    memory.secretsTold = Math.floor(clampNumber(raw.secretsTold, 0, 100));
    memory.answersSinceAsk = Math.floor(clampNumber(raw.answersSinceAsk, 0, 100));

    if (isStringArray(raw.askedQuestions)) {
        memory.askedQuestions = raw.askedQuestions.slice(-MAX_REMEMBERED_QUESTIONS);
    }
    if (isStringArray(raw.askedBack)) memory.askedBack = raw.askedBack.slice(0, 50);
    if (typeof raw.lastTopic === 'string') memory.lastTopic = raw.lastTopic;
    if (typeof raw.pendingQuestion === 'string') memory.pendingQuestion = raw.pendingQuestion;

    if (raw.topicCounts && typeof raw.topicCounts === 'object') {
        for (const [topic, count] of Object.entries(raw.topicCounts)) {
            const n = Number(count);
            if (Number.isFinite(n) && n > 0) memory.topicCounts[topic] = n;
        }
    }
    if (raw.heard && typeof raw.heard === 'object') {
        for (const [topic, indexes] of Object.entries(raw.heard)) {
            if (Array.isArray(indexes)) {
                memory.heard[topic] = indexes.filter((i) => Number.isInteger(i) && i >= 0).slice(0, 20);
            }
        }
    }
    return memory;
}

/** Shorten over-long messages to the character cap. */
export function capMessage(message) {
    return String(message).slice(0, MAX_CHARS);
}

function pick(pool, avoid = '') {
    if (!Array.isArray(pool) || pool.length === 0) return '';
    const candidates = pool.length > 1 ? pool.filter((line) => line !== avoid) : pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
}

// Fill {name} placeholders and address the traveler by name once known.
function personalise(text, name) {
    if (!text) return text;
    let result = text.replace(/\{name\}/g, name || 'traveler');
    if (name) result = result.replace(/, traveler\b/g, `, ${name}`);
    return result;
}

function angerTier(anger) {
    return Math.min(FURIOUS_TIER, Math.ceil(anger));
}

function capitalise(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

function buildKeywordSet(knowledgeBase, onlyTopics = null) {
    const words = new Set();
    for (const topic of knowledgeBase.topics || []) {
        if (onlyTopics && !onlyTopics.includes(topic.id)) continue;
        for (const kw of topic.keywords || []) {
            for (const w of normalizeText(kw).split(' ')) words.add(w);
        }
    }
    return words;
}

function isPlausibleName(word, blockedWords) {
    const clean = word.replace(/['-]/g, '');
    return (
        clean.length >= 2 &&
        clean.length <= MAX_NAME_LENGTH &&
        !NOT_A_NAME.has(clean) &&
        !blockedWords.has(clean)
    );
}

function detectName(cleanMessage, lastReply, knowledgeBase) {
    // "My name is William" is explicit, so only refuse insults ("my name is idiot");
    // otherwise names that are also keywords (William, Magnus, Olaf...) would be rejected.
    const strong = cleanMessage.match(STRONG_NAME_PATTERN);
    if (strong && isPlausibleName(strong[1], buildKeywordSet(knowledgeBase, [INSULT_TOPIC]))) {
        return capitalise(strong[1]);
    }

    const keywordSet = buildKeywordSet(knowledgeBase);
    const weak = cleanMessage.match(WEAK_NAME_PATTERN);
    if (weak && isPlausibleName(weak[1], keywordSet)) return capitalise(weak[1]);

    // Harald just asked for a name and the traveler answered with a single word
    const words = cleanMessage.split(' ');
    if (words.length === 1 && /your name/i.test(lastReply) && isPlausibleName(words[0], keywordSet)) {
        return capitalise(words[0]);
    }
    return null;
}

function classifyAnswer(cleanMessage) {
    if (UNSURE_PATTERN.test(cleanMessage)) return 'unsure';
    if (YES_PATTERN.test(cleanMessage)) return 'yes';
    if (NO_PATTERN.test(cleanMessage)) return 'no';
    return null;
}

/** Pick a response the traveler hasn't heard yet; returns null when all have been heard. */
function pickUnheard(topic, memory) {
    const responses = topic.responses || [];
    const heard = memory.heard[topic.id] || [];
    const unheard = responses.map((_, i) => i).filter((i) => !heard.includes(i));
    if (unheard.length === 0) return null;
    const index = unheard[Math.floor(Math.random() * unheard.length)];
    memory.heard[topic.id] = [...heard, index];
    return responses[index];
}

/** Like pickUnheard, but once everything has been heard it starts over (avoiding the last reply). */
function pickFreshest(topic, memory, lastReply) {
    const fresh = pickUnheard(topic, memory);
    if (fresh) return fresh;
    const reply = pick(topic.responses, lastReply);
    memory.heard[topic.id] = [topic.responses.indexOf(reply)];
    return reply;
}

function chooseAskBack(knowledgeBase, memory, topicId) {
    const questions = (knowledgeBase.askBack?.questions || []).filter(
        (q) => !memory.askedBack.includes(q.id)
    );
    return questions.find((q) => (q.afterTopics || []).includes(topicId)) ||
        questions.find((q) => !(q.afterTopics || []).length) ||
        null;
}

/**
 * Work out Harald's reply to one message.
 * Returns { reply, matchedTopic, link, linkLabel, historianNote, mood,
 *           suggestTopics, unanswered, memory }.
 * mood: 'calm' | 'pleased' | 'bored' | 'irritated' | 'angry' | 'furious'
 */
export function respond(userMessage, knowledgeBase, rawMemory, lastReply = '') {
    const memory = sanitizeMemory(rawMemory);
    const cleanMessage = normalizeText(capMessage(userMessage));
    const lines = {
        anger: knowledgeBase.anger || {},
        repeat: knowledgeBase.repeat || [],
        memory: knowledgeBase.memory || {},
        continuation: knowledgeBase.continuation || {},
        friendship: knowledgeBase.friendship || {},
        askBack: knowledgeBase.askBack || {},
    };
    const topicById = (id) => (knowledgeBase.topics || []).find((t) => t.id === id);

    const finish = (result) => ({
        link: null,
        linkLabel: null,
        historianNote: null,
        suggestTopics: [],
        unanswered: false,
        ...result,
        reply: personalise(result.reply, memory.name) || knowledgeBase.fallback,
        memory,
    });
    const calmDown = () => {
        memory.anger = Math.max(0, memory.anger - CALM_PER_MESSAGE);
    };

    // 0. Answering the question Harald just asked back (only valid for one message)
    const pendingQuestion = (lines.askBack.questions || []).find((q) => q.id === memory.pendingQuestion);
    memory.pendingQuestion = null;
    if (pendingQuestion) {
        const answer = classifyAnswer(cleanMessage);
        if (answer) {
            calmDown();
            const pool = answer === 'unsure' ? lines.askBack.unsure : pendingQuestion[answer];
            return finish({ reply: pick(pool), matchedTopic: 'ask_back_answer', mood: 'calm' });
        }
    }

    // 1. "What is my name?"
    if (NAME_RECALL_PATTERN.test(cleanMessage)) {
        calmDown();
        const pool = memory.name ? lines.memory.nameRecall : lines.memory.nameUnknown;
        return finish({ reply: pick(pool, lastReply), matchedTopic: 'name_recall', mood: 'calm' });
    }

    // 2. "My name is ..." (Harald asks for it in his greeting)
    const learnedName = detectName(cleanMessage, lastReply, knowledgeBase);
    if (learnedName) {
        const hadDifferentName = memory.name && memory.name !== learnedName;
        memory.name = learnedName;
        calmDown();
        const pool = hadDifferentName ? lines.memory.nameChanged : lines.memory.nameLearned;
        return finish({ reply: pick(pool, lastReply), matchedTopic: 'name_learned', mood: 'pleased' });
    }

    const bestTopic = rankTopics(cleanMessage, knowledgeBase)[0]?.topic || null;
    const topicId = bestTopic?.id || 'fallback';

    // 3. Apologies reset his anger
    if (topicId === APOLOGY_TOPIC) {
        if (memory.anger > 0) {
            memory.anger = 0;
            return finish({ reply: pick(lines.anger.apologyAccepted, lastReply), matchedTopic: APOLOGY_TOPIC, mood: 'pleased' });
        }
        return finish({ reply: pick(bestTopic.responses, lastReply), matchedTopic: APOLOGY_TOPIC, mood: 'calm' });
    }

    // 4. Insults: each one makes him angrier (and less friendly)
    if (topicId === INSULT_TOPIC) {
        memory.anger = Math.min(MAX_ANGER, Math.floor(memory.anger) + 1);
        memory.friendship = Math.max(0, memory.friendship - FRIENDSHIP_LOST_PER_INSULT);
        const tier = angerTier(memory.anger);
        // Tier 1 uses the topic's own (amused) responses; higher tiers come from `anger.levels`
        const pool = tier <= 1 ? bestTopic.responses : (lines.anger.levels || [])[tier - 2];
        const mood = tier >= FURIOUS_TIER ? 'furious' : tier >= 2 ? 'angry' : 'irritated';
        return finish({ reply: pick(pool, lastReply), matchedTopic: INSULT_TOPIC, mood });
    }

    // 5. Furious: refuses to talk until the traveler apologises
    if (angerTier(memory.anger) >= FURIOUS_TIER) {
        calmDown();
        return finish({ reply: pick(lines.anger.refusals, lastReply), matchedTopic: 'refusal', mood: 'furious' });
    }

    calmDown();

    // 6. Compliments and thanks build friendship; enough of it unlocks a secret story
    if (FRIENDLY_TOPICS.has(topicId)) {
        memory.friendship = Math.min(MAX_FRIENDSHIP, memory.friendship + 1);
        const secrets = lines.friendship.secrets || [];
        const nextSecretAt = FIRST_SECRET_AT + memory.secretsTold * SECRET_EVERY;
        if (memory.secretsTold < secrets.length && memory.friendship >= nextSecretAt) {
            const secret = secrets[memory.secretsTold];
            memory.secretsTold += 1;
            return finish({ reply: secret, matchedTopic: 'secret', mood: 'pleased' });
        }
    }

    // 7. "Tell me more": continue the last topic with something not yet said
    if (!bestTopic && MORE_PATTERN.test(cleanMessage)) {
        const lastTopic = topicById(memory.lastTopic);
        if (!lastTopic) {
            return finish({ reply: pick(lines.continuation.nothingYet), matchedTopic: 'continuation', mood: 'calm' });
        }
        const more = pickUnheard(lastTopic, memory);
        if (!more) {
            return finish({
                reply: pick(lines.continuation.exhausted, lastReply),
                matchedTopic: 'continuation_exhausted',
                mood: 'calm',
            });
        }
        return finish({
            reply: more,
            matchedTopic: lastTopic.id,
            link: lastTopic.link || null,
            linkLabel: lastTopic.linkLabel || null,
            historianNote: lastTopic.historianNote || null,
            mood: 'calm',
        });
    }

    // 8. Not understood: suggest the closest topics, and flag it for the unanswered log
    if (!bestTopic) {
        return finish({
            reply: knowledgeBase.fallback,
            matchedTopic: 'fallback',
            mood: 'calm',
            suggestTopics: closestTopics(cleanMessage, knowledgeBase),
            unanswered: true,
        });
    }

    // 9. The exact same question again: bored
    if (!NO_BOREDOM_TOPICS.has(topicId) && memory.askedQuestions.includes(cleanMessage)) {
        return finish({ reply: pick(lines.repeat, lastReply), matchedTopic: 'repeat', mood: 'bored' });
    }

    // 10. A normal answer, remembered for next time
    memory.askedQuestions = [...memory.askedQuestions, cleanMessage].slice(-MAX_REMEMBERED_QUESTIONS);
    memory.topicCounts[topicId] = (memory.topicCounts[topicId] || 0) + 1;
    memory.lastTopic = topicId;

    let reply = pickFreshest(bestTopic, memory, lastReply);

    // Still simmering from earlier insults: he answers, but grudgingly
    const stillAngry = angerTier(memory.anger) >= 2;
    if (stillAngry) {
        reply = pick(lines.anger.grudgingPrefixes) + reply;
    } else {
        // Every few answers, Harald asks something back
        memory.answersSinceAsk += 1;
        const question = memory.answersSinceAsk >= ASK_BACK_EVERY && chooseAskBack(knowledgeBase, memory, topicId);
        if (question) {
            reply = `${reply} ${question.question}`;
            memory.pendingQuestion = question.id;
            memory.askedBack = [...memory.askedBack, question.id];
            memory.answersSinceAsk = 0;
        }
    }

    return finish({
        reply,
        matchedTopic: topicId,
        link: bestTopic.link || null,
        linkLabel: bestTopic.linkLabel || null,
        historianNote: bestTopic.historianNote || null,
        mood: stillAngry ? 'angry' : 'calm',
    });
}
