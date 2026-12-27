import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Logo from "../Brand/Logo";
import ThemeToggle from "../Brand/ThemeToggle";
import GuestButton from "../Brand/GuestButton";
import ProfileButton from "./ProfileButton";
import "./Navigation.css";

function Navigation({ isLoaded }) {
  const user = useSelector((state) => state.session.user);

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">Skip to content</a>
      <nav className="site-nav" aria-label="Main">
        <Link className="home-link" to="/" aria-label="MultiverseBnb home">
          <Logo />
        </Link>
        <div className="nav-actions">
          {user && <Link className="nav-host" to="/spots/new">List your home</Link>}
          {isLoaded && !user && <GuestButton />}
          <ThemeToggle />
          {isLoaded && <ProfileButton user={user} />}
        </div>
      </nav>
    </header>
  );
}

export default Navigation;
