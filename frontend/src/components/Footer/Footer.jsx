import Logo from "../Brand/Logo";
import "./Footer.css";

const Footer = () => (
  <footer className="scene">
    <div className="site-footer">
      <div>
        <Logo />
        <p className="muted">
          A parody project by Oscar Alcantar. Not affiliated with Airbnb or the shows and films it
          jokes about. No real bookings, no real money.
        </p>
      </div>
      <ul>
        <li>
          <a href="https://github.com/notsudo/MultiverseBnb">Source code</a>
        </li>
        <li>
          <a href="https://www.linkedin.com/in/oscar-alcantar-800313204/">LinkedIn</a>
        </li>
      </ul>
    </div>
  </footer>
);

export default Footer;
