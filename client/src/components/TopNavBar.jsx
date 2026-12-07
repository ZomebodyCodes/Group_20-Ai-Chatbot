import { NavLink } from 'react-router';

export default function TopNavBar({ links = [], audioControl = null }) {
    const [primaryLink, ...secondaryLinks] = links;

    return (
        <div className="top-nav-bar">
            {primaryLink && (
                <NavLink to={primaryLink.to} className="nav-rune-btn">
                    {primaryLink.label}
                </NavLink>
            )}

            {(secondaryLinks.length > 0 || audioControl) && (
                <div className="top-nav-right">
                    {secondaryLinks.map((link) => (
                        <NavLink key={link.to} to={link.to} className="nav-rune-btn">
                            {link.label}
                        </NavLink>
                    ))}

                    {audioControl && (
                        <div className="audio-control-stack">
                            <button
                                type="button"
                                className="audio-toggle-btn"
                                onClick={audioControl.onToggle}
                                title={audioControl.isPlaying ? 'Silence the fire' : 'Hear the fire'}
                            >
                                {audioControl.isPlaying ? 'ᛟ Sound: On' : 'ᛟ Sound: Off'}
                            </button>

                            {audioControl.onVolumeChange && (
                                <div className="volume-blocks" role="group" aria-label="Volume">
                                    {Array.from({ length: 10 }, (_, i) => {
                                        const level = Math.round(audioControl.volume * 10);
                                        const blockLevel = i + 1;
                                        return (
                                            <button
                                                key={blockLevel}
                                                type="button"
                                                className={`volume-block${blockLevel <= level ? ' filled' : ''}`}
                                                aria-label={`Volume ${blockLevel * 10}%`}
                                                onClick={() =>
                                                    audioControl.onVolumeChange(
                                                        blockLevel === level
                                                            ? (blockLevel - 1) / 10
                                                            : blockLevel / 10
                                                    )
                                                }
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
