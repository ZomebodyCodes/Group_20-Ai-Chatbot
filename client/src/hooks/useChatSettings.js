import { useState, useCallback } from 'react';

/*
 * Accessibility settings for the chat: text size and how fast Harald's replies
 * are typed out. Saved in localStorage so they survive a refresh.
 */
const STORAGE_KEY = 'harald.settings.v1';

export const TEXT_SIZES = [
    { id: 'normal', label: 'Normal', scale: 1 },
    { id: 'large', label: 'Large', scale: 1.15 },
    { id: 'larger', label: 'Larger', scale: 1.3 },
];

export const TYPING_SPEEDS = [
    { id: 'slow', label: 'Slow', msPerLetter: 50 },
    { id: 'normal', label: 'Normal', msPerLetter: 32 },
    { id: 'fast', label: 'Fast', msPerLetter: 12 },
    { id: 'instant', label: 'Instant', msPerLetter: 0 },
];

const DEFAULT_SETTINGS = { textSize: 'normal', typingSpeed: 'normal' };

function loadSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function useChatSettings() {
    const [settings, setSettings] = useState(loadSettings);

    const updateSetting = useCallback((key, value) => {
        setSettings((prev) => {
            const next = { ...prev, [key]: value };
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch {
                // ignore: settings still apply for this visit
            }
            return next;
        });
    }, []);

    const resetSettings = useCallback(() => {
        setSettings(DEFAULT_SETTINGS);
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // ignore
        }
    }, []);

    const textScale = (TEXT_SIZES.find((s) => s.id === settings.textSize) || TEXT_SIZES[0]).scale;
    const typingMs = (TYPING_SPEEDS.find((s) => s.id === settings.typingSpeed) || TYPING_SPEEDS[1]).msPerLetter;

    return { settings, updateSetting, resetSettings, textScale, typingMs };
}
