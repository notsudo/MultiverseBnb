import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Bath,
  Car,
  CookingPot,
  Laptop,
  PawPrint,
  Trees,
  Tv,
  WashingMachine,
  Wifi,
} from "lucide-react";
import { loadSpot } from "../../store/spots";
import { loadSpotReviews } from "../../store/review";
import { useLoad } from "../../utils/useLoad";
import Maps from "../Maps/Maps";
import Notice from "../Notice";
import Rating from "../Rating";
import Ambient from "../Photo/Ambient";
import Photo from "../Photo/Photo";
import BookingForm from "./BookingForm";
import Reviews from "./Reviews";
import "./SpotPage.css";

const amenities = [
  [CookingPot, "Kitchen"],
  [Wifi, "Wifi"],
  [Laptop, "Dedicated workspace"],
  [PawPrint, "Pets allowed"],
  [Tv, "TV"],
  [WashingMachine, "Washer and dryer"],
  [Bath, "Bathtub"],
  [Car, "Free parking"],
  [Trees, "Backyard"],
];

const loadPage = (spotId) => (dispatch) =>
  Promise.all([dispatch(loadSpot(spotId)), dispatch(loadSpotReviews(spotId))]);

const SpotPage = () => {
  const { spotId } = useParams();
  const spot = useSelector((state) => state.spots.details[spotId]);
  const { error, status, reload } = useLoad(loadPage, spotId);
  const ready = spot?.id === Number(spotId);

  useEffect(() => {
    if (!ready) return;
    document.title = `${spot.name} | MultiverseBnb`;
    return () => {
      document.title = "MultiverseBnb";
    };
  }, [ready, spot]);

  if (error) {
    return (
      <main id="main" className="page">
        {status === 404 ? (
          <Notice
            title="That place isn't in this universe"
            action={
              <Link className="button" to="/">
                See all stays
              </Link>
            }
          >
            The listing may have been removed.
          </Notice>
        ) : (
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
        )}
      </main>
    );
  }

  if (!ready) {
    return (
      <main id="main" className="page" aria-busy="true" aria-label="Loading stay">
        <div className="gallery-skeleton card-skeleton" />
      </main>
    );
  }

  const photos = [...spot.SpotImages].sort((a, b) => b.preview - a.preview).slice(0, 5);

  return (
    <main id="main">
      <header className="scene spot-scene">
        <Ambient src={photos[0]?.url} />
        <div className="spot-heading">
          <h1>{spot.name}</h1>
          <p>
            {spot.city}, {spot.state}, {spot.country}
            <Rating value={spot.avgStarRating} count={spot.numReviews} />
          </p>
        </div>
      </header>
      <div className="page spot-body">
        <div className={`gallery count-${photos.length}`}>
          {photos.length ? (
            photos.map((photo, i) => (
              <Photo
                key={photo.id}
                src={photo.url}
                alt={`${spot.name}, photo ${i + 1} of ${photos.length}`}
                eager={i === 0}
                sizes={
                  i === 0 ? "(max-width: 48rem) 92vw, 40rem" : "(max-width: 48rem) 45vw, 20rem"
                }
              />
            ))
          ) : (
            <Photo alt={`No photos of ${spot.name} yet`} />
          )}
        </div>

        <div className="spot-columns">
          <div className="spot-about">
            <section>
              <h2>
                Hosted by {spot.Owner.firstName} {spot.Owner.lastName}
              </h2>
              <p>{spot.description}</p>
            </section>
            <section>
              <h2>What this place offers</h2>
              <ul className="amenities">
                {amenities.map(([Icon, label]) => (
                  <li key={label}>
                    <Icon size={20} aria-hidden="true" /> {label}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Good to know</h2>
              <p>
                Check yourself in with the keypad. Six guests at most, no smoking, and quiet hours
                run from 11 PM to 8 AM. You can cancel any time before your stay starts.
              </p>
            </section>
          </div>
          <BookingForm spot={spot} />
        </div>

        <Reviews spot={spot} />

        <section className="where">
          <h2>Where you'll be</h2>
          <p className="muted">
            {spot.address}, {spot.city}. Our best guess, given the universe.
          </p>
          <Maps lat={spot.lat} lng={spot.lng} name={spot.name} />
        </section>
      </div>
    </main>
  );
};

export default SpotPage;
