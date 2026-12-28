import { csrfFetch } from "./csrf";

const LOAD_SPOT = "reviews/loadSpot";
const LOAD_USER = "reviews/loadUser";
const SAVE = "reviews/save";
const REMOVE = "reviews/remove";

const byId = (reviews) => Object.fromEntries(reviews.map((r) => [r.id, r]));
const send = (url, method, body) =>
  csrfFetch(url, { method, body: body && JSON.stringify(body) }).then((r) => r.json());

export const loadSpotReviews = (spotId) => async (dispatch) => {
  const { Reviews } = await send(`/api/spots/${spotId}/reviews`, "GET");
  dispatch({ type: LOAD_SPOT, spotId: Number(spotId), reviews: Reviews });
};

export const loadUserReviews = () => async (dispatch) => {
  const { Reviews } = await send("/api/reviews/current", "GET");
  dispatch({ type: LOAD_USER, reviews: Reviews });
};

export const createReview = (spotId, review, user) => async (dispatch) => {
  const saved = await send(`/api/spots/${spotId}/reviews`, "POST", review);
  dispatch({ type: SAVE, review: { ...saved, User: user } });
};

export const updateReview = (existing, changes) => async (dispatch) => {
  const saved = await send(`/api/reviews/${existing.id}`, "PUT", changes);
  dispatch({ type: SAVE, review: { ...existing, ...saved } });
};

export const deleteReview = (review) => async (dispatch) => {
  await send(`/api/reviews/${review.id}`, "DELETE");
  dispatch({ type: REMOVE, id: review.id });
};

const without = (reviews, id) => {
  const { [id]: _removed, ...rest } = reviews;
  return rest;
};

// `spot` holds reviews of every listing opened so far, `user` the signed-in person's.
const reviewReducer = (state = { spot: {}, user: {} }, action) => {
  switch (action.type) {
    case LOAD_SPOT:
      return {
        ...state,
        spot: {
          ...byId(Object.values(state.spot).filter((r) => r.spotId !== action.spotId)),
          ...byId(action.reviews),
        },
      };
    case LOAD_USER:
      return { ...state, user: byId(action.reviews) };
    case SAVE: {
      const { review } = action;
      return {
        spot: { ...state.spot, [review.id]: review },
        user: { ...state.user, [review.id]: review },
      };
    }
    case REMOVE:
      return { spot: without(state.spot, action.id), user: without(state.user, action.id) };
    default:
      return state;
  }
};

export default reviewReducer;
