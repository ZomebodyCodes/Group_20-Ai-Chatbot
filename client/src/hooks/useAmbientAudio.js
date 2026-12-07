import { useState, useEffect, useRef } from 'react';

export function useAmbientAudio(volume = 0.1) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);

useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;

    const unlockOnInteract = () => {
        audio.play()
            .then(() => {
                setIsPlaying(true);
                window.removeEventListener('pointerdown', unlockOnInteract);
            })
            .catch(() => { });
    };

    window.addEventListener('pointerdown', unlockOnInteract);
    return () => window.removeEventListener('pointerdown', unlockOnInteract);
}, []); // was [volume]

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
            audio.play();
            setIsPlaying(true);
        }
    };

    return { audioRef, isPlaying, toggle };
}
