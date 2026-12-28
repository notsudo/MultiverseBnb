// A house whose front door is a portal, with an orbit passing through it.
export const LogoMark = () => (
  <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
    <path className="logo-house" d="M32 7 57 27v30H7V27z" strokeWidth="5" strokeLinejoin="round" />
    <circle className="logo-door" cx="32" cy="37" r="13" />
    <ellipse className="logo-orbit" cx="32" cy="37" rx="23" ry="6.5" strokeWidth="4" transform="rotate(-24 32 37)" />
  </svg>
);

const Logo = () => (
  <span className="logo">
    <LogoMark />
    <span className="logo-word">
      Multiverse<b>bnb</b>
    </span>
  </span>
);

export default Logo;
