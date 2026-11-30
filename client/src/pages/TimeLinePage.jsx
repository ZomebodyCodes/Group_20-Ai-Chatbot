import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router';
import './style/TimelinePage.css';

export default function TimelinePage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:5000/api/timeline')
            .then((res) => res.json())
            .then((data) => {
                setEvents(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Failed to load timeline:', err);
                setLoading(false);
            });
    }, []);

    const handleAskHarald = (promptQuestion) => {
        navigate('/chat', { state: { initialPrompt: promptQuestion } });
    };

    return (
        <div className="pov-container home-clean-bg">
            <div className="hud-content lore-page">
                <header className="clan-header">
                    <div className="top-nav-bar">
                        <NavLink to="/" className="nav-rune-btn">
                            ᛟ Exhibit Overview
                        </NavLink>
                        <NavLink to="/chat" className="nav-rune-btn">
                            ᛉ Speak to Harald
                        </NavLink>
                    </div>

                    <h1>Chronicle of Harald Hardrada</h1>
                    <p>ᛟ Life & Campaigns • c. 1015 – AD 1066 ᛟ</p>
                </header>

                <main className="timeline-stage">
                    {loading ? (
                        <p className="dialogue-text">Unrolling the saga parchment...</p>
                    ) : (
                        <div className="timeline-track">
                            {events.map((item, idx) => (
                                <article key={idx} className="timeline-item">
                                    <div className="timeline-marker">
                                        <span className="timeline-rune">ᛉ</span>
                                    </div>

                                    <div className="timeline-card">
                                        <div className="timeline-meta">
                                            <span className="timeline-year">{item.year}</span>
                                            <span className="timeline-location">• {item.location}</span>
                                        </div>

                                        <h3>{item.title}</h3>
                                        <p>{item.summary}</p>

                                        {item.promptQuestion && (
                                            <button
                                                type="button"
                                                className="option-btn timeline-ask-btn"
                                                onClick={() => handleAskHarald(item.promptQuestion)}
                                            >
                                                ᛟ Question Harald About This Era
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}