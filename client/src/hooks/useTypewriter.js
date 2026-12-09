import { useState, useEffect } from 'react';

/**
 * Types `text` out one letter at a time. With shouldAnimate false (or the
 * "Instant" setting) the whole text shows at once. `skip` jumps to the end.
 */
export function useTypewriter(text, shouldAnimate, speedMs = 32) {
    // Progress is stored together with the text it belongs to, so a new text starts from 0
    const [progress, setProgress] = useState({ text: '', count: 0 });
    const count = progress.text === text ? progress.count : 0;

    useEffect(() => {
        if (!shouldAnimate) return undefined;

        const timer = setInterval(() => {
            setProgress((prev) => {
                const current = prev.text === text ? prev.count : 0;
                if (current >= text.length) {
                    clearInterval(timer);
                    return prev;
                }
                return { text, count: current + 1 };
            });
        }, speedMs);

        return () => clearInterval(timer);
    }, [text, shouldAnimate, speedMs]);

    if (!shouldAnimate) {
        return { displayedText: text, isTyping: false, skip: () => {} };
    }

    const isTyping = count < text.length;
    return {
        displayedText: text.slice(0, count),
        isTyping,
        skip: () => {
            if (isTyping) setProgress({ text, count: text.length });
        },
    };
}
