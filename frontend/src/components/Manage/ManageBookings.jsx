import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteBooking, loadBookings, updateBooking } from "../../store/booking";
import { errorsFrom } from "../../store/csrf";
import { useModal } from "../../context/Modal";
import { formatDay, money, nightsBetween, toDay } from "../../utils/dates";
import ConfirmModal from "../ConfirmModal";
import DateFields from "../DateFields";
import Photo from "../Photo/Photo";
import ManagePage from "./ManagePage";

const EditBooking = ({ booking }) => {
  const dispatch = useDispatch();
  const { closeModal } = useModal();
  const [dates, setDates] = useState({ startDate: toDay(booking.startDate), endDate: toDay(booking.endDate) });
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await dispatch(updateBooking(booking, dates));
      closeModal();
    } catch (err) {
      setErrors(await errorsFrom(err));
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h1>Change your dates</h1>
      <DateFields dates={dates} onChange={setDates} errors={errors} />
      {errors.message && !errors.startDate && !errors.endDate && <p className="field-error" role="alert">{errors.message}</p>}
      <button className="button primary wide">Save dates</button>
    </form>
  );
};

const ManageBookings = () => {
  const { setModalContent } = useModal();
  const bookings = Object.values(useSelector((state) => state.bookings.user)).sort(
    (a, b) => new Date(b.startDate) - new Date(a.startDate)
  );

  return (
    <ManagePage
      title="Your trips"
      thunk={loadBookings}
      count={bookings.length}
      emptyTitle="No trips booked"
      emptyText="Pick a universe and reserve a few nights."
      emptyAction={<Link className="button primary" to="/">See all stays</Link>}
    >
      <ul className="row-list">
        {bookings.map((booking) => {
          const { Spot } = booking;
          const started = new Date(booking.startDate) <= new Date();
          return (
            <li key={booking.id}>
              <Photo src={Spot.previewImage} alt="" sizes="9rem" />
              <div>
                <h2><Link to={`/spots/${Spot.id}`}>{Spot.name}</Link></h2>
                <p>{formatDay(booking.startDate)} to {formatDay(booking.endDate)}</p>
                <p className="muted">{money(nightsBetween(booking.startDate, booking.endDate) * Spot.price)} total</p>
              </div>
              {started ? (
                <p className="muted">Already started</p>
              ) : (
                <div className="row-actions">
                  <button type="button" className="button" onClick={() => setModalContent(<EditBooking booking={booking} />)}>Change dates</button>
                  <button
                    type="button"
                    className="button"
                    onClick={() =>
                      setModalContent(
                        <ConfirmModal title="Cancel this trip?" confirmLabel="Cancel trip" thunk={deleteBooking(booking)}>
                          {Spot.name} will open up for other guests.
                        </ConfirmModal>
                      )
                    }
                  >
                    Cancel
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </ManagePage>
  );
};

export default ManageBookings;
