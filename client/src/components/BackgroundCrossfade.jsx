import { useState, useEffect, useRef } from 'react';
import SeamlessLoopVideo from './SeamlessLoopVideo';

const isVideo = (src) => /\.(mp4|webm)$/i.test(src);

/**
 * Background (image or looping video) that fades smoothly into the next one instead of
 * switching instantly. The new background is loaded first, then laid on top of the old one and faded in;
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
        if (isVideo(src)) {
            const preload = document.createElement('video');
            preload.muted = true;
            preload.preload = 'auto';
            preload.oncanplaythrough = addLayer;
            preload.onerror = addLayer;
            preload.src = src;
            preload.load();
            return () => {
                cancelled = true;
                preload.oncanplaythrough = null;
                preload.onerror = null;
                preload.removeAttribute('src');
                preload.load();
            };
        }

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
        const layerClass = `${className}${isFadingIn ? ' bg-fade-in' : ''}`;
        if (isVideo(layer.src)) {
            return (
                <SeamlessLoopVideo
                    key={layer.id}
                    src={layer.src}
                    label={isTop ? alt : ''}
                    className={layerClass}
                    onAnimationEnd={isFadingIn ? handleFadeEnd : undefined}
                />
            );
        }
        return (
            <img
                key={layer.id}
                src={layer.src}
                alt={isTop ? alt : ''}
                aria-hidden={!isTop}
                className={layerClass}
                onAnimationEnd={isFadingIn ? handleFadeEnd : undefined}
            />
        );
    });
}
