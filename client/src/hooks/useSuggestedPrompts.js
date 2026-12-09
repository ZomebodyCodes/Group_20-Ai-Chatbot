import { useState, useCallback } from 'react';
import { PROMPT_POOL, VISIBLE_PROMPT_COUNT, TOPIC_LINKS } from '../constants/chatConfig';

const PROMPTS_BY_ID = Object.fromEntries(PROMPT_POOL.map((p) => [p.id, p]));

/*
 * Next prompt to show. Preference order:
 *   1. a not-yet-discussed topic that follows on from `preferredTopics`
 *   2. any not-yet-discussed topic
 *   3. anything not yet clicked
 */
function findReplacement(visibleIds, usedIds, topicCounts, preferredTopics = []) {
    const candidates = PROMPT_POOL.filter((p) => !visibleIds.includes(p.id) && !usedIds.includes(p.id));
    const fresh = candidates.filter((p) => !topicCounts[p.topic]);
    return (
        preferredTopics.map((topic) => fresh.find((p) => p.topic === topic)).find(Boolean) ||
        fresh[0] ||
        candidates[0] ||
        null
    );
}

function buildInitial(topicCounts = {}) {
    const visible = [];
    for (let i = 0; i < VISIBLE_PROMPT_COUNT; i++) {
        const next = findReplacement(visible, [], topicCounts);
        if (next) visible.push(next.id);
    }
    return { visible, used: [] };
}

/**
 * Prompts for "Did you mean...?" and "ask me of something else": the server's
 * closest topics first, then topics that follow on from the last one, then
 * anything not yet discussed.
 */
export function pickSuggestions(topicIds, lastTopic, topicCounts = {}, count = 2) {
    const chosen = [];
    const add = (prompt) => {
        if (prompt && chosen.length < count && !chosen.includes(prompt)) chosen.push(prompt);
    };
    for (const topic of topicIds) add(PROMPT_POOL.find((p) => p.topic === topic));
    for (const topic of TOPIC_LINKS[lastTopic] || []) {
        if (!topicCounts[topic]) add(PROMPT_POOL.find((p) => p.topic === topic));
    }
    for (const prompt of PROMPT_POOL) if (!topicCounts[prompt.topic]) add(prompt);
    return chosen;
}

/**
 * Shows a few suggested questions at a time. A suggestion is swapped out once
 * clicked, or once its topic has been discussed some other way (typed), and the
 * first suggestion leads on from whatever Harald just talked about.
 */
export function useSuggestedPrompts(initialTopicCounts) {
    const [state, setState] = useState(() => buildInitial(initialTopicCounts));

    const refresh = useCallback((usedPromptId, topicCounts = {}, lastTopic = null) => {
        setState((prev) => {
            const used = usedPromptId && !prev.used.includes(usedPromptId)
                ? [...prev.used, usedPromptId]
                : prev.used;
            const related = TOPIC_LINKS[lastTopic] || [];

            let visible = [...prev.visible];
            for (let i = 0; i < visible.length; i++) {
                const prompt = PROMPTS_BY_ID[visible[i]];
                if (used.includes(prompt.id) || topicCounts[prompt.topic]) {
                    const replacement = findReplacement(visible, used, topicCounts, related);
                    // Only swap a discussed-but-unclicked prompt for a fresh topic
                    if (replacement && (used.includes(prompt.id) || !topicCounts[replacement.topic])) {
                        visible[i] = replacement.id;
                    } else if (used.includes(prompt.id)) {
                        visible[i] = null; // pool exhausted
                    }
                }
            }
            visible = visible.filter(Boolean);

            // Lead on from the last topic: put a follow-on question first if none is showing
            const showsFollowOn = visible.some((id) => related.includes(PROMPTS_BY_ID[id].topic));
            if (related.length && !showsFollowOn) {
                const followOn = findReplacement(visible, used, topicCounts, related);
                if (followOn && related.includes(followOn.topic)) {
                    visible = [followOn.id, ...visible].slice(0, VISIBLE_PROMPT_COUNT);
                }
            }
            return { visible, used };
        });
    }, []);

    const reset = useCallback(() => setState(buildInitial()), []);

    return {
        prompts: state.visible.map((id) => PROMPTS_BY_ID[id]),
        refresh,
        reset,
    };
}
