import { csrfFetch } from "./csrf";

const LOAD = "bookings/load";
const SAVE = "bookings/save";
const REMOVE = "bookings/remove";

// csrfFetch throws the response on any 4xx or 5xx, so callers catch failures.
const send = (url, method, body) =>
  csrfFetch(url, { method, body: body && JSON.stringify(body) }).then((r) => r.json());

export const loadBookings = () => async (dispatch) => {
  const { Bookings } = await send("/api/bookings/current", "GET");
  dispatch({ type: LOAD, bookings: Bookings });
};

export const createBooking = (spotId, dates) => () =>
  send(`/api/spots/${spotId}/bookings`, "POST", dates);

export const updateBooking = (booking, dates) => async (dispatch) => {
  const saved = await send(`/api/bookings/${booking.id}`, "PUT", dates);
  dispatch({ type: SAVE, booking: { ...booking, ...saved, Spot: booking.Spot } });
};

export const deleteBooking = (booking) => async (dispatch) => {
  await send(`/api/bookings/${booking.id}`, "DELETE");
  dispatch({ type: REMOVE, id: booking.id });
};

const bookingReducer = (state = { user: {} }, action) => {
  switch (action.type) {
    case LOAD:
      return { user: Object.fromEntries(action.bookings.map((b) => [b.id, b])) };
    case SAVE:
      return { user: { ...state.user, [action.booking.id]: action.booking } };
    case REMOVE: {
      const { [action.id]: _removed, ...user } = state.user;
      return { user };
    }
    default:
      return state;
  }
};

export default bookingReducer;
