export function normalizeText(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const dp = Array.from({ length: a.length + 1 }, () =>
        new Array(b.length + 1).fill(0)
    );

    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
    return dp[a.length][b.length];
}

function stemWord(word) {
    if (word.length <= 4) return word;
    return word.replace(/(ing|ed|es|s)$/, '');
}

// strict = true disables typo tolerance. Used for topics where a false match
// has consequences (insults raise Harald's anger, so "lose" must not match "loser").
function scoreKeyword(cleanMessage, messageWords, rawKeyword, strict = false) {
    const keyword = normalizeText(rawKeyword);
    if (!keyword) return 0;

    const isPhrase = keyword.includes(' ');

    // 1. Exact whole-word or whole-phrase boundary match
    const boundaryRegex = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i');
    if (boundaryRegex.test(cleanMessage)) {
        return isPhrase ? 4 : 2;
    }

    // 2. Stemmed or typo-tolerant match for single words
    if (!isPhrase) {
        const stemmedKw = stemWord(keyword);

        for (const word of messageWords) {
            if (stemWord(word) === stemmedKw) {
                return 1.5;
            }

            if (strict) continue;

            const maxTypos = keyword.length >= 8 ? 2 : keyword.length >= 5 ? 1 : 0;
            if (maxTypos > 0 && editDistance(word, keyword) <= maxTypos) {
                return 1.25;
            }
        }
    }

    return 0;
}

/**
 * Every topic that matches the message, best first: [{ topic, score }].
 * On a tie the topic listed first in responses.json wins.
 */
export function rankTopics(userMessage, knowledgeBase) {
    const cleanMessage = normalizeText(userMessage);
    const messageWords = cleanMessage.split(' ').filter(Boolean);
    if (!cleanMessage) return [];

    const ranked = [];
    for (const topic of knowledgeBase.topics || []) {
        let topicScore = 0;

        for (const kw of topic.keywords || []) {
            topicScore += scoreKeyword(cleanMessage, messageWords, kw, topic.strictMatch);
        }

        // Optional per-topic priority boost (e.g. specific battles over generic greetings)
        if (topicScore > 0 && topic.priority) {
            topicScore += topic.priority;
        }

        if (topicScore > 0) ranked.push({ topic, score: topicScore });
    }
    // Array.prototype.sort is stable, so earlier topics stay ahead on ties
    return ranked.sort((a, b) => b.score - a.score);
}

/**
 * Looser match for "Did you mean...?" when nothing matched properly:
 * partial words ("byzan" -> "byzantium") and bigger typos count.
 * Returns topic ids, best first. Insult/apology topics are never suggested.
 */
// Everyday words that say nothing about the topic ("what", "tell", "about"...)
const LOOSE_MATCH_IGNORED = new Set([
    'what', 'whats', "what's", 'when', 'where', 'which', 'whom', 'whose', 'tell', 'about', 'your',
    'yours', 'have', 'does', 'were', 'with', 'that', 'this', 'from', 'there', 'their', 'they',
    'them', 'would', 'could', 'should', 'please', 'know', 'like', 'think', 'some', 'many', 'much',
    'more', 'most', 'very', 'really', 'just', 'into', 'been', 'being', 'will', 'make', 'made',
    'come', 'came', 'good', 'well', 'also', 'ever', 'than', 'then', 'here', 'said', 'thing',
]);

export function closestTopics(userMessage, knowledgeBase, limit = 3) {
    const words = normalizeText(userMessage)
        .split(' ')
        .filter((w) => w.length >= 4 && !LOOSE_MATCH_IGNORED.has(w));
    const scores = [];

    for (const topic of knowledgeBase.topics || []) {
        if (topic.strictMatch) continue;
        let score = 0;
        for (const kw of topic.keywords || []) {
            for (const kwWord of normalizeText(kw).split(' ')) {
                if (kwWord.length < 4 || LOOSE_MATCH_IGNORED.has(kwWord)) continue;
                for (const word of words) {
                    if (kwWord.startsWith(word) || word.startsWith(kwWord)) score += 1;
                    else if (kwWord.length >= 6 && word[0] === kwWord[0] &&
                        editDistance(word, kwWord) <= 2) score += 0.5;
                }
            }
        }
        if (score > 0) scores.push({ id: topic.id, score });
    }
    return scores.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.id);
}

export function findBestResponse(userMessage, knowledgeBase, lastReply = '') {
    const ranked = rankTopics(userMessage, knowledgeBase);
    const bestTopic = ranked[0]?.topic;

    if (!bestTopic) {
        return {
            reply: knowledgeBase.fallback,
            matchedTopic: 'fallback',
            link: null,
            linkLabel: null,
        };
    }

    // Avoid repeating the exact same response consecutively if alternatives exist
    const pool = bestTopic.responses || [];
    const candidates =
        pool.length > 1 ? pool.filter((r) => r !== lastReply) : pool;
    const chosenReply =
        candidates[Math.floor(Math.random() * candidates.length)] ||
        knowledgeBase.fallback;

    return {
        reply: chosenReply,
        matchedTopic: bestTopic.id,
        link: bestTopic.link || null,
        linkLabel: bestTopic.linkLabel || null,
    };
}