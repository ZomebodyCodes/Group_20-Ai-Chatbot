import { NavLink } from 'react-router';

export default function SagaCard({ to, rune, era, title, description, ctaLabel }) {
    const content = (
        <>
            {rune && <span className="card-rune">{rune}</span>}
            {era && <span className="fact-era">{era}</span>}
            <h3>{title}</h3>
            <p>{description}</p>
            {ctaLabel && <span className="saga-card-cta">{ctaLabel}</span>}
        </>
    );

    if (to) {
        return (
            <NavLink to={to} className="saga-card saga-card-btn">
                {content}
            </NavLink>
        );
    }

    return <article className="saga-card">{content}</article>;
}