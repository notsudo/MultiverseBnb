import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search, Shuffle } from "lucide-react";
import { loadSpots } from "../../store/spots";
import { useLoad } from "../../utils/useLoad";
import GuestButton from "../Brand/GuestButton";
import Notice from "../Notice";
import Ambient from "../Photo/Ambient";
import Photo from "../Photo/Photo";
import SpotCard from "./SpotCard";
import { filterSpots } from "./filterSpots";
import "./Landing.css";

// The brightest photo makes the best first light.
const FIRST_PORTAL = "Kame House";

const Landing = () => {
  const user = useSelector((state) => state.session.user);
  const spots = Object.values(useSelector((state) => state.spots.allSpots));
  const { loading, error, reload } = useLoad(loadSpots);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [portalId, setPortalId] = useState(null);

  const portal =
    spots.find((s) => (portalId ? s.id === portalId : s.name === FIRST_PORTAL)) || spots[0];
  const shown = filterSpots(spots, query, sort);

  // Three other worlds circle the open one.
  const at = spots.indexOf(portal);
  const orbiting = spots.length > 11 ? [3, 7, 11].map((n) => spots[(at + n) % spots.length]) : [];

  const jump = () => {
    const others = spots.filter((s) => s.id !== portal.id);
    if (others.length) setPortalId(others[Math.floor(Math.random() * others.length)].id);
  };

  return (
    <main id="main">
      <section className="scene hero-scene">
        <Ambient src={portal?.previewImage} />
        <div className="hero">
          <div className="hero-text">
            <h1>Stay somewhere that doesn't exist.</h1>
            <p>
              Sleep under the manor, inside a pineapple or up a treehouse in Ooo. Book, review and
              host across every universe.
            </p>
            <div className="hero-actions">
              {!user && <GuestButton>Explore as guest</GuestButton>}
              <a className="button" href="#stays">
                See all stays
              </a>
            </div>
          </div>
          <div className="portal">
            <div className="portal-stage">
              <svg className="orbits" viewBox="-50 -50 100 100" aria-hidden="true">
                <ellipse rx="44" ry="15" transform="rotate(-24)" />
                <ellipse rx="44" ry="15" transform="rotate(38)" />
              </svg>
              {portal ? (
                <>
                  <Link className="portal-window" to={`/spots/${portal.id}`} key={portal.id}>
                    <Photo
                      src={portal.previewImage}
                      alt={portal.name}
                      eager
                      sizes="(max-width: 56rem) 85vw, 30rem"
                    />
                  </Link>
                  {orbiting.map((spot) => (
                    <button
                      key={spot.id}
                      type="button"
                      className="planet"
                      aria-label={`Jump to ${spot.name}`}
                      title={spot.name}
                      onClick={() => setPortalId(spot.id)}
                    >
                      <Photo src={spot.previewImage} alt="" eager sizes="5rem" />
                    </button>
                  ))}
                </>
              ) : (
                <div className="portal-window" />
              )}
            </div>
            {portal && (
              <div className="portal-label">
                <span>
                  <strong>{portal.name}</strong>
                  <br />
                  {portal.city}
                </span>
                <button type="button" className="button" onClick={jump}>
                  <Shuffle size={18} aria-hidden="true" /> Jump universe
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="page" id="stays" aria-label="All stays">
        <div className="stays-head">
          <h2>All stays</h2>
          <div className="stays-tools">
            <label className="search">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Search stays</span>
              <input
                type="search"
                placeholder="Try Gotham or Oregon"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label className="sort">
              <span className="sr-only">Sort stays</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Featured</option>
                <option value="rating">Top rated</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>

        {error && !spots.length ? (
          <Notice
            title="The portal didn't open"
            action={
              <button className="button" onClick={reload}>
                Try again
              </button>
            }
          >
            {error}
          </Notice>
        ) : loading && !spots.length ? (
          <ul className="spot-grid" aria-label="Loading stays">
            {Array.from({ length: 8 }, (_, i) => (
              <li key={i} className="card-skeleton" />
            ))}
          </ul>
        ) : shown.length ? (
          <ul className="spot-grid">
            {shown.map((spot) => (
              <SpotCard key={spot.id} spot={spot} />
            ))}
          </ul>
        ) : (
          <Notice
            title="Not in this universe"
            action={
              <button className="button" onClick={() => setQuery("")}>
                Clear search
              </button>
            }
          >
            No stay matches “{query}”.
          </Notice>
        )}
      </section>
    </main>
  );
};

export default Landing;
