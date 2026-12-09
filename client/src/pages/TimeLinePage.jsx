import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import TopNavBar from '../components/TopNavBar';
import TimelineCard from '../components/TimelineCard';
import { fetchTimeline } from '../services/api';
import { useConversationMemory } from '../hooks/useConversationMemory';
import './style/TimeLinePage.css';

export default function TimelinePage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { memory } = useConversationMemory();
    const isDiscussed = (event) => (event.topics || []).some((topic) => memory.topicCounts[topic]);

    useEffect(() => {
        fetchTimeline()
            .then((data) => setEvents(data))
            .catch((err) => console.error('Failed to load timeline:', err))
            .finally(() => setLoading(false));
    }, []);

    const handleAskHarald = (promptQuestion) => {
        navigate('/chat', { state: { initialPrompt: promptQuestion } });
    };

    return (
        <div className="pov-container home-clean-bg">
            <div className="hud-content timeline-page">
                <header className="clan-header">
                    <TopNavBar
                        links={[
                            { to: '/', label: 'ᛟ Exhibit Overview' },
                            { to: '/chat', label: 'ᛉ Speak to Harald' },
                        ]}
                    />
                    <h1>Chronicle of Harald Hardrada</h1>
                    <p>ᛟ Life & Campaigns • c. 1015 – AD 1066 ᛟ</p>
                </header>

                <main className="timeline-stage">
                    {loading ? (
                        <p className="dialogue-text">Unrolling the saga parchment...</p>
                    ) : (
                        <div className="timeline-track">
                            {events.map((event) => (
                                <TimelineCard
                                    key={event.title}
                                    event={event}
                                    discussed={isDiscussed(event)}
                                    onAskHarald={handleAskHarald}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}