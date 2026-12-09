export default function TimelineCard({ event, onAskHarald, discussed = false }) {
    return (
        <article className={`timeline-item${discussed ? ' discussed' : ''}`}>
            <div className="timeline-marker">
                <span className="timeline-rune">{discussed ? 'ᛟ' : 'ᛉ'}</span>
            </div>

            <div className="timeline-card">
                <div className="timeline-meta">
                    <span className="timeline-year">{event.year}</span>
                    <span className="timeline-location">• {event.location}</span>
                    {discussed && (
                        <span className="timeline-discussed" title="You have asked Harald about this era">
                            ᛟ Discussed with Harald
                        </span>
                    )}
                </div>

                <h3>{event.title}</h3>
                <p>{event.summary}</p>

                {event.promptQuestion && (
                    <button
                        type="button"
                        className="option-btn timeline-ask-btn"
                        onClick={() => onAskHarald(event.promptQuestion)}
                    >
                        ᛟ Question Harald About This Era
                    </button>
                )}
            </div>
        </article>
    );
}