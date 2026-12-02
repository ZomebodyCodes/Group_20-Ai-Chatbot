import { NavLink } from 'react-router';
import TopNavBar from '../components/TopNavBar';
import SagaCard from '../components/SagaCard';
import { EXHIBIT_FEATURES, HISTORICAL_DOSSIERS } from '../constants/homeContent';
import './style/HomePage.css';

export default function HomePage() {
    return (
        <div className="pov-container home-clean-bg">
            <div className="hud-content home-scroll-page">
                <header className="clan-header">
                    <TopNavBar
                        links={[
                            { to: '/chat', label: 'ᛟ Enter Campfire' },
                            { to: '/timeline', label: 'ᛉ Life Timeline' },
                        ]}
                    />
                    <h1>Harald Hardrada</h1>
                    <p>ᛟ Interactive Museum Chronicle • c. 1015 – AD 1066 ᛟ</p>
                </header>

                <main className="home-main">
                    <section className="hero-panel">
                        <div className="hero-artwork-frame">
                            <img
                                src="/harald-hero.webp"
                                alt="Harald Hardrada, King of Norway"
                                className="hero-artwork"
                            />
                        </div>

                        <p className="landing-intro">
                            Step across a thousand years to sit beside the last great Viking
                            king on the eve of his final campaign. Speak directly with Harald
                            or trace his path from exile in Kiev to the throne of Norway.
                        </p>

                        <div className="landing-actions">
                            <NavLink to="/chat" className="landing-primary-btn">
                                ᛟ Speak to Harald
                            </NavLink>
                            <NavLink to="/timeline" className="option-btn">
                                ᛉ Explore Life Timeline
                            </NavLink>
                        </div>
                    </section>

                    <section className="chronicle-section">
                        <h2 className="section-rune-title">ᛟ How to Use This Exhibit ᛟ</h2>
                        <div className="features-grid">
                            {EXHIBIT_FEATURES.map((item) => (
                                <SagaCard key={item.title} {...item} />
                            ))}
                        </div>
                    </section>

                    <section className="chronicle-section">
                        <h2 className="section-rune-title">ᛉ Key Chapters of the Saga ᛉ</h2>
                        <div className="facts-grid">
                            {HISTORICAL_DOSSIERS.map((dossier) => (
                                <SagaCard key={dossier.title} {...dossier} />
                            ))}
                        </div>
                    </section>
                </main>

                <footer className="landing-footer">
                    ᛟ Historical Kiosk Prototype • Powered by Curated Saga Chronicles ᛟ
                </footer>
            </div>
        </div>
    );
}