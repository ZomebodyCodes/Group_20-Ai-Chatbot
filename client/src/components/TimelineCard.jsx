export default function TimelineCard({ event, onAskHarald }) {
    return (
        <article className="timeline-item">
            <div className="timeline-marker">
                <span className="timeline-rune">ᛉ</span>
            </div>

            <div className="timeline-card">
                <div className="timeline-meta">
                    <span className="timeline-year">{event.year}</span>
                    <span className="timeline-location">• {event.location}</span>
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