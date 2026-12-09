import { useState, useCallback } from 'react';

/*
 * What Harald remembers about the traveler: name, anger, questions asked and
 * topics discussed. The server reads and updates it on every message; we keep it
 * in localStorage so it survives a page refresh. "New Traveler" wipes it, which
 * matters on a shared museum kiosk.
 */
const STORAGE_KEY = 'harald.memory.v1';

export const EMPTY_MEMORY = { name: null, anger: 0, askedQuestions: [], topicCounts: {} };

function loadMemory() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return saved && typeof saved === 'object' ? { ...EMPTY_MEMORY, ...saved } : EMPTY_MEMORY;
    } catch {
        return EMPTY_MEMORY;
    }
}

export function useConversationMemory() {
    const [memory, setMemory] = useState(loadMemory);

    const saveMemory = useCallback((next) => {
        setMemory(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
            // Private mode or storage full: memory still works for this visit
        }
    }, []);

    const resetMemory = useCallback(() => {
        setMemory(EMPTY_MEMORY);
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // ignore
        }
    }, []);

    return { memory, saveMemory, resetMemory };
}
