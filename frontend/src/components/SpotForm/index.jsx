import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory, useParams } from "react-router-dom";
import { createSpot, loadSpot, updateSpot } from "../../store/spots";
import { errorsFrom } from "../../store/csrf";
import { useLoad } from "../../utils/useLoad";
import Field from "../Field";
import Notice from "../Notice";
import "./SpotForm.css";

const blank = { name: "", description: "", address: "", city: "", state: "", country: "", lat: "", lng: "", price: "" };
const PHOTO_COUNT = 5;

const SpotForm = ({ spot }) => {
  const dispatch = useDispatch();
  const history = useHistory();
  const [values, setValues] = useState(() =>
    Object.fromEntries(Object.keys(blank).map((key) => [key, spot?.[key] ?? ""]))
  );
  const [photos, setPhotos] = useState(Array(PHOTO_COUNT).fill(""));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    value: values[name],
    onChange: (value) => setValues((v) => ({ ...v, [name]: value })),
    error: errors[name],
    required: true,
  });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setBusy(true);
    try {
      const urls = photos.map((p) => p.trim()).filter(Boolean);
      const saved = await dispatch(spot ? updateSpot(spot.id, values) : createSpot(values, urls));
      history.push(`/spots/${saved.id}`);
    } catch (err) {
      setErrors(await errorsFrom(err));
      setBusy(false);
    }
  };

  return (
    <main id="main" className="page">
      <form className="spot-form form" onSubmit={submit}>
        <h1>{spot ? `Edit ${spot.name}` : "List your home"}</h1>

        <h2>The basics</h2>
        <Field label="Title" maxLength={50} {...bind("name")} />
        <Field label="Description" as="textarea" hint="30 to 255 characters. What makes it worth the trip?" minLength={30} maxLength={255} {...bind("description")} />
        <Field label="Price per night (USD)" type="number" min="0.01" max="99999" step="0.01" inputMode="decimal" {...bind("price")} />

        <h2>Where it is</h2>
        <Field label="Street address" maxLength={255} {...bind("address")} />
        <div className="form-pair">
          <Field label="City" maxLength={255} {...bind("city")} />
          <Field label="State" maxLength={255} {...bind("state")} />
        </div>
        <Field label="Country" maxLength={255} {...bind("country")} />
        <div className="form-pair">
          <Field label="Latitude" hint="-90 to 90" type="number" min="-90" max="90" step="any" {...bind("lat")} />
          <Field label="Longitude" hint="-180 to 180" type="number" min="-180" max="180" step="any" {...bind("lng")} />
        </div>

        {!spot && (
          <>
            <h2>Photos</h2>
            {photos.map((photo, i) => (
              <Field
                key={i}
                label={i === 0 ? "Main photo link" : `Photo ${i + 1} link (optional)`}
                type="url"
                pattern="https://.*"
                title="A link that starts with https://"
                placeholder="https://"
                maxLength={255}
                value={photo}
                onChange={(value) => setPhotos(photos.map((p, j) => (j === i ? value : p)))}
                required={i === 0}
              />
            ))}
          </>
        )}

        {errors.message && <p className="field-error" role="alert">{errors.message}</p>}
        <button className="button primary" disabled={busy}>{busy ? "Saving…" : spot ? "Save changes" : "Publish listing"}</button>
      </form>
    </main>
  );
};

export const EditSpot = () => {
  const { spotId } = useParams();
  const spot = useSelector((state) => state.spots.details[spotId]);
  const userId = useSelector((state) => state.session.user.id);
  const { loading, error } = useLoad(loadSpot, spotId);

  if (loading) return <main id="main" className="page" aria-busy="true" />;
  if (error || spot.ownerId !== userId) {
    return <main id="main" className="page"><Notice title="You can't edit this listing">{error || "It belongs to another host."}</Notice></main>;
  }
  return <SpotForm key={spot.id} spot={spot} />;
};

export default SpotForm;
