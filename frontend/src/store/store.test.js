import configureStore from ".";
import { createBooking } from "./booking";
import { errorsFrom } from "./csrf";
import { deleteReview, loadUserReviews, updateReview } from "./review";

const reply = (body, status = 200) => new Response(JSON.stringify(body), { status });
afterEach(() => vi.restoreAllMocks());

test("a rejected booking reaches the form instead of looking like a success", async () => {
  vi.spyOn(window, "fetch").mockResolvedValue(
    reply({ message: "Already booked", errors: { startDate: "Taken" } }, 403)
  );
  const failure = await configureStore().dispatch(createBooking(6, {})).catch(errorsFrom);
  expect(failure).toEqual({ startDate: "Taken", message: "Taken" });
});

test("a dropped connection gives a readable message", async () => {
  expect((await errorsFrom(new TypeError("Failed to fetch"))).message).toMatch(/Couldn't reach/);
});

test("editing or deleting one review leaves the others alone", async () => {
  const store = configureStore();
  const [one, two] = [{ id: 1, review: "a", Spot: { id: 9 } }, { id: 2, review: "b" }];
  const fetch = vi.spyOn(window, "fetch");

  fetch.mockResolvedValueOnce(reply({ Reviews: [one, two] }));
  await store.dispatch(loadUserReviews());

  fetch.mockResolvedValueOnce(reply({ id: 1, review: "edited" }));
  await store.dispatch(updateReview(one, { review: "edited" }));
  expect(store.getState().reviews.user).toEqual({ 1: { ...one, review: "edited" }, 2: two });

  fetch.mockResolvedValueOnce(reply({}));
  await store.dispatch(deleteReview(one));
  expect(Object.keys(store.getState().reviews.user)).toEqual(["2"]);
});
