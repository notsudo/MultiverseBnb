import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { createBooking } from "../../store/booking";
import { errorsFrom } from "../../store/csrf";
import { useModal } from "../../context/Modal";
import { money, nightsBetween } from "../../utils/dates";
import DateFields from "../DateFields";
import LoginFormModal from "../LoginFormModal";
import Rating from "../Rating";

const BookingForm = ({ spot }) => {
  const dispatch = useDispatch();
  const history = useHistory();
  const { setModalContent } = useModal();
  const user = useSelector((state) => state.session.user);
  const [dates, setDates] = useState({ startDate: "", endDate: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const nights = nightsBetween(dates.startDate, dates.endDate);

  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      return setModalContent(<LoginFormModal message="Log in to reserve. Your dates will still be here." />);
    }
    setErrors({});
    setBusy(true);
    try {
      await dispatch(createBooking(spot.id, dates));
      history.push("/bookings/current");
    } catch (err) {
      setErrors(await errorsFrom(err));
      setBusy(false);
    }
  };

  return (
    <form className="booking form" onSubmit={submit}>
      <div className="booking-price">
        <span><strong>{money(spot.price)}</strong> a night</span>
        <Rating value={spot.avgStarRating} />
      </div>
      {user?.id === spot.ownerId ? (
        <p className="muted">This is your listing, so you can't book it.</p>
      ) : (
        <>
          <DateFields dates={dates} onChange={setDates} errors={errors} />
          {nights > 0 && (
            <p className="booking-total">
              <span>{nights} {nights === 1 ? "night" : "nights"}</span>
              <strong>{money(nights * spot.price)}</strong>
            </p>
          )}
          {errors.message && !errors.startDate && !errors.endDate && (
            <p className="field-error" role="alert">{errors.message}</p>
          )}
          <button className="button primary wide" disabled={busy}>{busy ? "Reserving…" : "Reserve"}</button>
          <p className="muted booking-note">No payment. It's a parody.</p>
        </>
      )}
    </form>
  );
};

export default BookingForm;
