import { useState } from 'react';
import { MOOD_LABELS, TOPIC_ERAS } from '../constants/chatConfig';
import { GLOSSARY } from '../constants/glossary';

/** Finds glossary terms in the text (first occurrence of each, no overlaps), in reading order. */
function findGlossaryTerms(text) {
    const found = [];
    for (const entry of GLOSSARY) {
        const match = entry.match.exec(text);
        if (!match) continue;
        const start = match.index;
        const end = start + match[0].length;
        if (found.some((f) => start < f.end && end > f.start)) continue; // overlaps a longer phrase
        found.push({ start, end, term: match[0], definition: entry.definition });
    }
    return found.sort((a, b) => a.start - b.start);
}

function TextWithGlossary({ text, onSelectTerm, selectedTerm }) {
    const terms = findGlossaryTerms(text);
    const parts = [];
    let cursor = 0;
    for (const t of terms) {
        if (t.start > cursor) parts.push(text.slice(cursor, t.start));
        parts.push(
            <button
                key={t.start}
                type="button"
                className={`glossary-term${selectedTerm?.term === t.term ? ' active' : ''}`}
                title={t.definition}
                onClick={(e) => {
                    e.stopPropagation(); // don't trigger "skip typing"
                    onSelectTerm(selectedTerm?.term === t.term ? null : t);
                }}
            >
                {t.term}
            </button>
        );
        cursor = t.end;
    }
    parts.push(text.slice(cursor));
    return parts;
}

export default function DialogueEntry({ message, isLast, displayedText, isTyping, travelerName, onAsk, disabled }) {
    const [selectedTerm, setSelectedTerm] = useState(null);

    const isHarald = message.sender === 'harald';
    const isStillTyping = isLast && isTyping && isHarald;
    const finished = !isStillTyping;
    const moodLabel = isHarald ? MOOD_LABELS[message.mood] : null;
    const era = isHarald ? TOPIC_ERAS[message.topic] : null;

    const classes = [
        'dialogue-entry',
        isHarald ? 'harald-entry' : 'user-entry',
        !isLast && 'past-entry',
        isHarald && message.mood && `mood-${message.mood}`,
    ].filter(Boolean).join(' ');

    return (
        <div className={classes}>
            <div className="npc-name">
                <span>
                    {isHarald ? 'Harald' : `ᛉ ${travelerName || 'Traveler'}`}
                    {moodLabel && <span className="mood-tag"> · {moodLabel}</span>}
                </span>
                {era && <span className="era-tag">{era}</span>}
            </div>

            <p className="dialogue-text">
                "
                {finished && isHarald ? (
                    <TextWithGlossary text={message.text} onSelectTerm={setSelectedTerm} selectedTerm={selectedTerm} />
                ) : (
                    isLast ? displayedText : message.text
                )}
                "
                {isStillTyping && <span className="rune-cursor">ᛉ</span>}
            </p>

            {selectedTerm && (
                <div className="glossary-definition">
                    <strong>{selectedTerm.term}:</strong> {selectedTerm.definition}
                </div>
            )}

            {finished && message.historianNote && (
                <div className="historian-note">
                    <span className="historian-label">ᛝ Historian's note</span>
                    {message.historianNote}
                </div>
            )}

            {finished && message.link && (
                <a
                    href={message.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chronicle-source-link"
                    onClick={(e) => e.stopPropagation()}
                >
                    ᛟ {message.linkLabel || 'Consult Historical Chronicle'} ↗
                </a>
            )}

            {finished && isLast && message.suggestions?.length > 0 && (
                <div className="did-you-mean">
                    <span className="did-you-mean-label">
                        {message.topic === 'fallback' ? 'Did you mean…' : 'Perhaps ask of…'}
                    </span>
                    {message.suggestions.map((prompt) => (
                        <button
                            key={prompt.id}
                            type="button"
                            className="option-btn"
                            disabled={disabled}
                            onClick={(e) => {
                                e.stopPropagation();
                                onAsk(prompt);
                            }}
                        >
                            <span className="option-rune">{prompt.rune}</span> {prompt.text}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
