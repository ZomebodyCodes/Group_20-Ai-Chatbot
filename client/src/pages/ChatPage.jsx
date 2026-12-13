import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import TopNavBar from '../components/TopNavBar';
import DialogueEntry from '../components/DialogueEntry';
import BackgroundCrossfade from '../components/BackgroundCrossfade';
import SettingsPanel from '../components/SettingsPanel';
import { useTypewriter } from '../hooks/useTypewriter';
import { useAmbientAudio } from '../hooks/useAmbientAudio';
import { useConversationMemory } from '../hooks/useConversationMemory';
import { useSuggestedPrompts, pickSuggestions } from '../hooks/useSuggestedPrompts';
import { useChatSettings } from '../hooks/useChatSettings';
import { useIdleReset } from '../hooks/useIdleReset';
import { sendChatMessage } from '../services/api';
import {
    getGreeting,
    resolveBackground,
    DEFAULT_BG,
    MAX_CHARS,
    DID_YOU_MEAN_COUNT,
    IDLE_WARNING_MS,
    IDLE_RESET_MS,
    IDLE_WARNING_TEXT,
} from '../constants/chatConfig';
import './style/ChatPage.css';

const CHAR_WARNING_FROM = MAX_CHARS - 30; // counter turns orange when getting close

// Replies that should offer a couple of questions to ask instead
const OFFER_SUGGESTIONS_FOR = new Set(['fallback', 'continuation_exhausted']);

export default function ChatPage() {
    const { memory, saveMemory, resetMemory } = useConversationMemory();
    const { prompts, refresh: refreshPrompts, reset: resetPrompts } = useSuggestedPrompts(memory.topicCounts);
    const { settings, updateSetting, resetSettings, textScale, typingMs } = useChatSettings();

    const [messages, setMessages] = useState(() => [
        { sender: 'harald', text: getGreeting(memory.name) },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [bgImage, setBgImage] = useState(DEFAULT_BG);
    const [isSending, setIsSending] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const streamEndRef = useRef(null);
    const hasAutoAskedRef = useRef(false);
    const location = useLocation();

    const latestMessage = messages[messages.length - 1];
    const { displayedText, isTyping, skip } = useTypewriter(
        latestMessage?.text || '',
        latestMessage?.sender === 'harald' && typingMs > 0,
        typingMs
    );
    const [volume, setVolume] = useState(0.2);
    const { audioRef, isPlaying, toggle: toggleAudio } = useAmbientAudio(volume);

    useEffect(() => {
        streamEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, displayedText]);

    const handleSendText = async (rawText, promptId = null) => {
        const userMessage = rawText.trim();
        if (!userMessage || isSending) return;

        const lastHaraldReply =
            [...messages].reverse().find((m) => m.sender === 'harald')?.text || '';

        setInputValue('');
        setIsSending(true);
        setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);

        try {
            const data = await sendChatMessage(userMessage, lastHaraldReply, memory);
            const nextMemory = data.memory || memory;
            saveMemory(nextMemory);
            // A rate-limited message was never answered, so keep its suggestion button
            const answeredPromptId = data.matchedTopic === 'rate_limited' ? null : promptId;
            refreshPrompts(answeredPromptId, nextMemory.topicCounts, data.matchedTopic);
            setBgImage((current) => resolveBackground(data, current));

            const suggestions = OFFER_SUGGESTIONS_FOR.has(data.matchedTopic)
                ? pickSuggestions(data.suggestTopics || [], nextMemory.lastTopic, nextMemory.topicCounts, DID_YOU_MEAN_COUNT)
                : [];

            setMessages((prev) => [
                ...prev,
                {
                    sender: 'harald',
                    text: data.reply || 'The fire crackles, yet no words come.',
                    topic: data.matchedTopic,
                    link: data.link || null,
                    linkLabel: data.linkLabel || null,
                    mood: data.mood || null,
                    historianNote: data.historianNote || null,
                    suggestions,
                },
            ]);
        } catch (error) {
            console.error('Error talking to server (is the Express server running on port 5001?):', error);
            setBgImage(DEFAULT_BG);
            setMessages((prev) => [
                ...prev,
                {
                    sender: 'harald',
                    text: 'The spirits are silent... Please ask a member of staff for help.)',
                },
            ]);
        } finally {
            setIsSending(false);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        handleSendText(inputValue);
    };

    // Character cap (the input's maxLength also trims pasted paragraphs)
    const handleInputChange = (e) => setInputValue(e.target.value.slice(0, MAX_CHARS));

    // Forget everything: for the next visitor at a shared kiosk
    const handleNewTraveler = () => {
        resetMemory();
        resetPrompts();
        setBgImage(DEFAULT_BG);
        setInputValue('');
        setMessages([{ sender: 'harald', text: getGreeting(null) }]);
    };

    // Kiosk: warn after a quiet spell, then start over (settings too) for the next visitor
    useIdleReset({
        active: messages.some((m) => m.sender === 'user'),
        warnAfterMs: IDLE_WARNING_MS,
        resetAfterMs: IDLE_RESET_MS,
        onWarn: () => setMessages((prev) => [...prev, { sender: 'harald', text: IDLE_WARNING_TEXT }]),
        onReset: () => {
            handleNewTraveler();
            resetSettings();
            setShowSettings(false);
        },
    });

    useEffect(() => {
        const incomingPrompt = location.state?.initialPrompt;
        if (incomingPrompt && !hasAutoAskedRef.current) {
            hasAutoAskedRef.current = true;
            handleSendText(incomingPrompt);
        }
    }, [location.state]);

    const charCount = inputValue.length;
    const charCounterClass = charCount >= MAX_CHARS ? ' at-cap' : charCount >= CHAR_WARNING_FROM ? ' near-cap' : '';

    return (
        <div className="pov-container chat-container" style={{ '--text-scale': textScale }}>
            <audio ref={audioRef} src="/campfire-ambience.mp3" loop preload="auto" />

            <BackgroundCrossfade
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
                                travelerName={memory.name}
                                disabled={isSending}
                                onAsk={(prompt) => handleSendText(prompt.text, prompt.id)}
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
                                onChange={handleInputChange}
                                maxLength={MAX_CHARS}
                                aria-describedby="char-counter"
                            />
                            <span
                                id="char-counter"
                                className={`char-counter${charCounterClass}`}
                                aria-live="polite"
                                title={`Harald prefers short questions: ${MAX_CHARS} characters at most`}
                            >
                                {charCount}/{MAX_CHARS}
                            </span>
                            <button type="submit" className="send-btn" disabled={isSending}>
                                Speak ᛉ
                            </button>
                        </form>

                        <div className="options-row">
                            {prompts.map((prompt) => (
                                <button
                                    key={prompt.id}
                                    type="button"
                                    className="option-btn"
                                    disabled={isSending}
                                    onClick={() => handleSendText(prompt.text, prompt.id)}
                                >
                                    <span className="option-rune">{prompt.rune}</span> {prompt.text}
                                </button>
                            ))}
                        </div>

                        {showSettings && (
                            <SettingsPanel
                                settings={settings}
                                onChange={updateSetting}
                                onClose={() => setShowSettings(false)}
                            />
                        )}

                        <div className="chat-footer-actions">
                            <button
                                type="button"
                                className="footer-action-btn"
                                onClick={handleNewTraveler}
                                title="Harald forgets your name and your conversation"
                            >
                                ᛞ New Traveler
                            </button>
                            <button
                                type="button"
                                className="footer-action-btn"
                                onClick={() => setShowSettings((open) => !open)}
                                aria-expanded={showSettings}
                            >
                                ᚲ Settings
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
