import { Link } from "react-router-dom";
import Photo from "../Photo/Photo";
import Rating from "../Rating";
import { money } from "../../utils/dates";
import "./SpotCard.css";

const SpotCard = ({ spot, eager, children }) => (
  <li className="spot-card">
    <Link to={`/spots/${spot.id}`}>
      <span className="spot-frame">
        <Photo
          src={spot.previewImage}
          alt=""
          eager={eager}
          sizes="(max-width: 40rem) 92vw, (max-width: 64rem) 45vw, 25rem"
        />
      </span>
      <div className="spot-card-head">
        <h3>{spot.name}</h3>
        <Rating value={spot.avgRating} />
      </div>
      <p className="muted">
        {spot.city}, {spot.state}
      </p>
      <p>
        <strong>{money(spot.price)}</strong> a night
      </p>
    </Link>
    {children && <div className="spot-card-actions">{children}</div>}
  </li>
);

export default SpotCard;
