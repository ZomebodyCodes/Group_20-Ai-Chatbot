export default function SagaCard({ rune, era, title, description }) {
    return (
        <article className="saga-card">
            {rune && <span className="card-rune">{rune}</span>}
            {era && <span className="fact-era">{era}</span>}
            <h3>{title}</h3>
            <p>{description}</p>
        </article>
    );
}