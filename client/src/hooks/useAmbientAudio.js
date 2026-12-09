import { useState, useEffect, useRef } from 'react';

/*
 * Campfire ambience. It never starts on its own: it only plays after the
 * Sound button is pressed, and stops when it is pressed again.
 */
export function useAmbientAudio(volume = 0.1) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = volume;
    }, [volume]);

    const toggle = (e) => {
        e?.stopPropagation();
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            audio.volume = volume;
            audio.play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false)); // e.g. file failed to load
        }
    };

    return { audioRef, isPlaying, toggle };
}
