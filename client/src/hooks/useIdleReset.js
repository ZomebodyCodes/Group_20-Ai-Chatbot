import { useEffect, useRef } from 'react';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

/**
 * For the museum kiosk: after `warnAfterMs` with no activity, call onWarn;
 * after `resetAfterMs`, call onReset. Any tap, key press or scroll restarts the clock.
 * Only runs while `active` (i.e. once the visitor has actually said something).
 */
export function useIdleReset({ active, warnAfterMs, resetAfterMs, onWarn, onReset }) {
    // Keep the latest callbacks without restarting the timers on every render
    const callbacks = useRef({ onWarn, onReset });
    useEffect(() => {
        callbacks.current = { onWarn, onReset };
    });

    useEffect(() => {
        if (!active) return undefined;
        let warnTimer;
        let resetTimer;

        const restart = () => {
            clearTimeout(warnTimer);
            clearTimeout(resetTimer);
            warnTimer = setTimeout(() => callbacks.current.onWarn?.(), warnAfterMs);
            resetTimer = setTimeout(() => callbacks.current.onReset?.(), resetAfterMs);
        };

        ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, restart, { passive: true }));
        restart();

        return () => {
            clearTimeout(warnTimer);
            clearTimeout(resetTimer);
            ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, restart));
        };
    }, [active, warnAfterMs, resetAfterMs]);
}
