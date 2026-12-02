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
                        <button
                            type="button"
                            className="audio-toggle-btn"
                            onClick={audioControl.onToggle}
                            title={audioControl.isPlaying ? "Silence the fire" : "Hear the fire"}
                        >
                            {audioControl.isPlaying ? "ᛟ Sound: On" : "ᛟ Sound: Off"}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}