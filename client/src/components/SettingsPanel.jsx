import { TEXT_SIZES, TYPING_SPEEDS } from '../hooks/useChatSettings';

function OptionGroup({ label, options, value, onChange }) {
    return (
        <div className="settings-group" role="radiogroup" aria-label={label}>
            <span className="settings-label">{label}</span>
            <div className="settings-options">
                {options.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={value === option.id}
                        className={`settings-option${value === option.id ? ' selected' : ''}`}
                        onClick={() => onChange(option.id)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default function SettingsPanel({ settings, onChange, onClose }) {
    return (
        <div className="settings-panel" role="dialog" aria-label="Chat settings">
            <OptionGroup
                label="Text size"
                options={TEXT_SIZES}
                value={settings.textSize}
                onChange={(v) => onChange('textSize', v)}
            />
            <OptionGroup
                label="Harald speaks"
                options={TYPING_SPEEDS}
                value={settings.typingSpeed}
                onChange={(v) => onChange('typingSpeed', v)}
            />
            <button type="button" className="settings-close" onClick={onClose}>
                Done
            </button>
        </div>
    );
}
