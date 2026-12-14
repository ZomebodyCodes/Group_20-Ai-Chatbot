import { useState, useEffect, useRef } from 'react';

// How long (seconds) the end of one pass blends into the start of the next
const LOOP_FADE = 0.8;
// timeupdate only fires about every 250 ms, so start a little early to never miss the window
const LOOP_LEAD = LOOP_FADE + 0.35;

/**
 * Muted background video that loops without a visible hitch.
 * Two copies of the clip are stacked; shortly before the visible one ends, the other
 * restarts from the beginning and fades in on top, so the restart is never seen
 * (and a last frame that doesn't match the first frame is blended over too).
 */
export default function SeamlessLoopVideo({ src, label, className, onAnimationEnd }) {
    const videoRefs = [useRef(null), useRef(null)];
    const [active, setActive] = useState(0);
    const swapping = useRef(false);
    // True while the newly active copy is fading in, so the old copy stays visible underneath
    const [fading, setFading] = useState(false);

    useEffect(() => {
        const first = videoRefs[0].current;
        if (first) first.play().catch(() => {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleTimeUpdate = (index) => (e) => {
        if (index !== active || swapping.current) return;
        const video = e.currentTarget;
        if (!video.duration || video.duration - video.currentTime > LOOP_LEAD) return;

        const next = videoRefs[1 - index].current;
        if (!next) return;
        swapping.current = true;
        next.currentTime = 0;
        next.play().catch(() => {});
        setFading(true);
        setActive(1 - index);
    };

    // Once the new copy has faded in, stop the old one and rewind it for next time
    const handleTransitionEnd = (index) => (e) => {
        if (e.propertyName !== 'opacity' || index !== active) return;
        const old = videoRefs[1 - index].current;
        if (old) {
            old.pause();
            old.currentTime = 0;
        }
        swapping.current = false;
        setFading(false);
    };

    // Safety net: if a clip ever reaches its end without swapping (e.g. tab was hidden), restart it
    const handleEnded = (index) => (e) => {
        if (index !== active) return;
        e.currentTarget.currentTime = 0;
        e.currentTarget.play().catch(() => {});
    };

    return (
        <div
            className={`${className} bg-video`}
            role={label ? 'img' : undefined}
            aria-label={label || undefined}
            aria-hidden={label ? undefined : true}
            onAnimationEnd={onAnimationEnd}
        >
            {[0, 1].map((index) => {
                const isActive = index === active;
                return (
                    <video
                        key={index}
                        ref={videoRefs[index]}
                        src={src}
                        muted
                        playsInline
                        autoPlay={index === 0}
                        preload="auto"
                        disablePictureInPicture
                        tabIndex={-1}
                        onTimeUpdate={handleTimeUpdate(index)}
                        onTransitionEnd={handleTransitionEnd(index)}
                        onEnded={handleEnded(index)}
                        style={{
                            zIndex: isActive ? 1 : 0,
                            opacity: isActive || fading ? 1 : 0,
                            transition: isActive ? `opacity ${LOOP_FADE}s linear` : 'none',
                        }}
                    />
                );
            })}
        </div>
    );
}
