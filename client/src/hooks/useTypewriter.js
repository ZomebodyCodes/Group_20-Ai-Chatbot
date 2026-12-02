import { useState, useEffect } from 'react';

export function useTypewriter(text, shouldAnimate, speedMs = 32) {
    const [displayedText, setDisplayedText] = useState(shouldAnimate ? '' : text);
    const [isTyping, setIsTyping] = useState(shouldAnimate);

    useEffect(() => {
        if (!shouldAnimate) {
            setDisplayedText(text);
            setIsTyping(false);
            return;
        }

        setDisplayedText('');
        setIsTyping(true);
        let index = 0;

        const timer = setInterval(() => {
            index += 1;
            setDisplayedText(text.slice(0, index));

            if (index >= text.length) {
                clearInterval(timer);
                setIsTyping(false);
            }
        }, speedMs);

        return () => clearInterval(timer);
    }, [text, shouldAnimate, speedMs]);

    const skip = () => {
        if (isTyping) {
            setDisplayedText(text);
            setIsTyping(false);
        }
    };

    return { displayedText, isTyping, skip };
}