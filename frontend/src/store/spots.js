import { csrfFetch } from "./csrf";

const LOAD_ALL = "spots/loadAll";
const LOAD_ONE = "spots/loadOne";
const REMOVE = "spots/remove";

const send = (url, method, body) =>
  csrfFetch(url, { method, body: body && JSON.stringify(body) }).then((r) => r.json());

export const loadSpots = () => async (dispatch) => {
  const { Spots } = await send("/api/spots", "GET");
  dispatch({ type: LOAD_ALL, spots: Spots });
};

export const loadUserSpots = () => async (dispatch) => {
  const { Spots } = await send("/api/spots/current", "GET");
  dispatch({ type: LOAD_ALL, spots: Spots });
};

export const loadSpot = (spotId) => async (dispatch) => {
  dispatch({ type: LOAD_ONE, spot: await send(`/api/spots/${spotId}`, "GET") });
};

export const createSpot = (spot, imageUrls) => async () => {
  const saved = await send("/api/spots", "POST", spot);
  for (const [i, url] of imageUrls.entries()) {
    await send(`/api/spots/${saved.id}/images`, "POST", { url, preview: i === 0 });
  }
  return saved;
};

export const updateSpot = (spotId, spot) => () => send(`/api/spots/${spotId}`, "PUT", spot);

export const deleteSpot = (spot) => async (dispatch) => {
  await send(`/api/spots/${spot.id}`, "DELETE");
  dispatch({ type: REMOVE, id: spot.id });
};

const spotReducer = (state = { allSpots: {}, singleSpot: null }, action) => {
  switch (action.type) {
    case LOAD_ALL: {
      const loaded = Object.fromEntries(action.spots.map((s) => [s.id, s]));
      return { ...state, allSpots: { ...state.allSpots, ...loaded } };
    }
    case LOAD_ONE:
      return { ...state, singleSpot: action.spot };
    case REMOVE: {
      const { [action.id]: _removed, ...allSpots } = state.allSpots;
      return { allSpots, singleSpot: null };
    }
    default:
      return state;
  }
};

export default spotReducer;
