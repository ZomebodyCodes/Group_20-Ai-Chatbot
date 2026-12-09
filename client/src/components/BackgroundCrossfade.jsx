import { useState, useEffect, useRef } from 'react';

/**
 * Background image that fades smoothly into the next one instead of switching instantly.
 * The new image is loaded first, then laid on top of the old one and faded in;
 * once the fade finishes the old image is removed.
 */
export default function BackgroundCrossfade({ src, alt, className }) {
    const [layers, setLayers] = useState([{ src, id: 0 }]);
    const nextId = useRef(1);
    const shownSrc = useRef(src);

    useEffect(() => {
        if (src === shownSrc.current) return undefined;
        shownSrc.current = src;
        let cancelled = false;

        const addLayer = () => {
            if (cancelled) return;
            const id = nextId.current++;
            // Keep only the image currently on screen underneath the new one
            setLayers((prev) => [...prev.slice(-1), { src, id }]);
        };
        const preload = new Image();
        preload.onload = addLayer;
        preload.onerror = addLayer;
        preload.src = src;

        return () => {
            cancelled = true;
        };
    }, [src]);

    const handleFadeEnd = () => setLayers((prev) => prev.slice(-1));

    return layers.map((layer, i) => {
        const isTop = i === layers.length - 1;
        const isFadingIn = isTop && layers.length > 1;
        return (
            <img
                key={layer.id}
                src={layer.src}
                alt={isTop ? alt : ''}
                aria-hidden={!isTop}
                className={`${className}${isFadingIn ? ' bg-fade-in' : ''}`}
                onAnimationEnd={isFadingIn ? handleFadeEnd : undefined}
            />
        );
    });
}
