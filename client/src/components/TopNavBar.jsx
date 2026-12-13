import { NavLink } from 'react-router';

// Page links are grouped together on the left; the sound control sits alone on the right.
export default function TopNavBar({ links = [], audioControl = null }) {
    return (
        <div className="top-nav-bar">
            <div className="top-nav-left">
                {links.map((link) => (
                    <NavLink key={link.to} to={link.to} className="nav-rune-btn">
                        {link.label}
                    </NavLink>
                ))}
            </div>

            {audioControl && (
                <div className="top-nav-right">
                    {(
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
                                    {Array.from({ length: 5 }, (_, i) => {
                                        const level = Math.round(audioControl.volume * 5);
                                        const blockLevel = i + 1;
                                        return (
                                            <button
                                                key={blockLevel}
                                                type="button"
                                                className={`volume-block${blockLevel <= level ? ' filled' : ''}`}
                                                aria-label={`Volume ${blockLevel * 20}%`}
                                                onClick={() =>
                                                    audioControl.onVolumeChange(
                                                        blockLevel === level
                                                            ? (blockLevel - 1) / 5
                                                            : blockLevel / 5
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
