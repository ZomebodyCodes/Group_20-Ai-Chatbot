import SagaCard from '../components/SagaCard';
import { EXHIBIT_FEATURES } from '../constants/homeContent';
import './style/HomePage.css';

export default function HomePage() {
    return (
        <div className="pov-container home-clean-bg">
            <div className="hud-content home-scroll-page">
                <header className="clan-header">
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
                    </section>

                    <section className="chronicle-section">
                        <h2 className="section-rune-title">ᛟ Choose Your Path ᛟ</h2>
                        <div className="features-grid">
                            {EXHIBIT_FEATURES.map((item) => (
                                <SagaCard key={item.title} {...item} />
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