import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import TopNavBar from '../components/TopNavBar';
import DialogueEntry from '../components/DialogueEntry';
import { useTypewriter } from '../hooks/useTypewriter';
import { useAmbientAudio } from '../hooks/useAmbientAudio';
import { sendChatMessage } from '../services/api';
import {
    INITIAL_GREETING,
    QUICK_PROMPTS,
    TOPIC_BACKGROUNDS,
} from '../constants/chatConfig';
import './style/ChatPage.css';

export default function ChatPage() {
    const [messages, setMessages] = useState([
        { sender: 'harald', text: INITIAL_GREETING },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [bgImage, setBgImage] = useState('/campfire-bg.png');

    const streamEndRef = useRef(null);
    const hasAutoAskedRef = useRef(false);
    const location = useLocation();

    const latestMessage = messages[messages.length - 1];
    const { displayedText, isTyping, skip } = useTypewriter(
        latestMessage?.text || '',
        latestMessage?.sender === 'harald'
    );
    const [volume, setVolume] = useState(0.1);
    const { audioRef, isPlaying, toggle: toggleAudio } = useAmbientAudio(volume);
    

    useEffect(() => {
        streamEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, displayedText]);

    const handleSendText = async (rawText) => {
        const userMessage = rawText.trim();
        if (!userMessage) return;

        const lastHaraldReply =
            [...messages].reverse().find((m) => m.sender === 'harald')?.text || '';

        setInputValue('');
        setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);

        try {
            const data = await sendChatMessage(userMessage, lastHaraldReply);
            setBgImage(TOPIC_BACKGROUNDS[data.matchedTopic] || '/campfire-bg.png');
            setMessages((prev) => [
                ...prev,
                {
                    sender: 'harald',
                    text: data.reply || 'The fire crackles, yet no words come.',
                    link: data.link || null,
                    linkLabel: data.linkLabel || null,
                },
            ]);
        } catch (error) {
            console.error('Error talking to server:', error);
            setBgImage('/campfire-bg.png');
            setMessages((prev) => [
                ...prev,
                {
                    sender: 'harald',
                    text: 'The spirits are silent... (Make sure the Express server is running on port 5000)',
                },
            ]);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        handleSendText(inputValue);
    };

    useEffect(() => {
        const incomingPrompt = location.state?.initialPrompt;
        if (incomingPrompt && !hasAutoAskedRef.current) {
            hasAutoAskedRef.current = true;
            handleSendText(incomingPrompt);
        }
    }, [location.state]);

    return (
        <div className="pov-container chat-container">
            <audio ref={audioRef} src="/campfire-ambience.mp3" loop preload="auto" />

            <img
                src={bgImage}
                alt="Sitting across from Harald Hardrada at a crackling campfire"
                className="bg-image"
            />
            <div className="shadow-overlay" />

            <div className="hud-content chat-hud">
                <header className="clan-header">
                    <TopNavBar
                        links={[
                            { to: '/', label: 'ᛟ Home' },
                            { to: '/timeline', label: 'ᛉ Life Timeline' },
                        ]}
                        audioControl={{ isPlaying, onToggle: toggleAudio, volume, onVolumeChange: setVolume }}
                    />
                    <h1>Harald Hardrada</h1>
                    <p>ᛟ King of Norway • AD 1066 ᛟ</p>
                </header>

                <main className="dialogue-stage">
                    <div className="dialogue-history" onClick={skip}>
                        {messages.map((msg, idx) => (
                            <DialogueEntry
                                key={idx}
                                message={msg}
                                isLast={idx === messages.length - 1}
                                displayedText={displayedText}
                                isTyping={isTyping}
                            />
                        ))}
                        <div ref={streamEndRef} />
                    </div>

                    <div className="interaction-area">
                        <form onSubmit={handleFormSubmit} className="chat-input-line">
                            <input
                                type="text"
                                placeholder="Speak into the firelight..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                            />
                            <button type="submit" className="send-btn">
                                Speak ᛉ
                            </button>
                        </form>

                        <div className="options-row">
                            {QUICK_PROMPTS.map((prompt) => (
                                <button
                                    key={prompt}
                                    type="button"
                                    className="option-btn"
                                    onClick={() => setInputValue(prompt.replace(/^[^\w]+/, ''))}
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
