export default function DialogueEntry({ message, isLast, displayedText, isTyping }) {
    const textToRender = isLast ? displayedText : message.text;
    const isHarald = message.sender === 'harald';

    return (
        <div
            className={`dialogue-entry ${isHarald ? 'harald-entry' : 'user-entry'} ${!isLast ? 'past-entry' : ''
                }`}
        >
            <div className="npc-name">
                {isHarald ? 'Harald' : 'ᛉ Traveler'}
            </div>

            <p className="dialogue-text">
                "{textToRender}"
                {isLast && isTyping && isHarald && (
                    <span className="rune-cursor">ᛉ</span>
                )}
            </p>

            {message.link && (!isLast || !isTyping) && (
                <a
                    href={message.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chronicle-source-link"
                    onClick={(e) => e.stopPropagation()}
                >
                    ᛟ {message.linkLabel || "Consult Historical Chronicle"} ↗
                </a>
            )}
        </div>
    );
}