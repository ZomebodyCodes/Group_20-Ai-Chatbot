// server/services/chatMatcher.js

function normalizeText(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Lightweight Levenshtein distance for typo tolerance on longer words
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

// Strip common English suffixes so "battles" matches "battle"
function stemWord(word) {
    if (word.length <= 4) return word;
    return word.replace(/(ing|ed|es|s)$/, '');
}

function scoreKeyword(cleanMessage, messageWords, rawKeyword) {
    const keyword = normalizeText(rawKeyword);
    if (!keyword) return 0;

    const isPhrase = keyword.includes(' ');

    // 1. Exact whole-word or whole-phrase boundary match
    const boundaryRegex = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i');
    if (boundaryRegex.test(cleanMessage)) {
        // Multi-word phrases are far more specific than single words
        return isPhrase ? 4 : 2;
    }

    // 2. Stemmed or typo-tolerant match for single words
    if (!isPhrase) {
        const stemmedKw = stemWord(keyword);

        for (const word of messageWords) {
            if (stemWord(word) === stemmedKw) {
                return 1.5;
            }

            // Allow 1 typo on 5-7 letter words, 2 typos on 8+ letter words
            const maxTypos = keyword.length >= 8 ? 2 : keyword.length >= 5 ? 1 : 0;
            if (maxTypos > 0 && editDistance(word, keyword) <= maxTypos) {
                return 1.25;
            }
        }
    }

    return 0;
}

export function findBestResponse(userMessage, knowledgeBase, lastReply = '') {
    const cleanMessage = normalizeText(userMessage);
    const messageWords = cleanMessage.split(' ').filter(Boolean);

    if (!cleanMessage) {
        return {
            reply: knowledgeBase.fallback,
            matchedTopic: 'fallback',
            link: null,
            linkLabel: null,
        };
    }

    let bestTopic = null;
    let highestScore = 0;

    for (const topic of knowledgeBase.topics || []) {
        let topicScore = 0;

        for (const kw of topic.keywords || []) {
            topicScore += scoreKeyword(cleanMessage, messageWords, kw);
        }

        // Optional per-topic priority boost (e.g. specific battles over generic greetings)
        if (topicScore > 0 && topic.priority) {
            topicScore += topic.priority;
        }

        if (topicScore > highestScore) {
            highestScore = topicScore;
            bestTopic = topic;
        }
    }

    if (!bestTopic || highestScore === 0) {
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