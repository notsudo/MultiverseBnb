import { filterSpots } from "./filterSpots";

const spots = [
  { id: 1, name: "Bat Cave", city: "Gotham", state: "New Jersey", country: "US", price: 20.99, avgRating: 0 },
  { id: 2, name: "The Pineapple", city: "Bikini Bottom", state: "Pacific Ocean", country: "US", price: 1.99, avgRating: 5 },
  { id: 3, name: "Stark Tower", city: "New York City", state: "New York", country: "US", price: 590, avgRating: 1 },
];
const ids = (query, sort) => filterSpots(spots, query, sort).map((s) => s.id);

test("matches every word across name and place", () => {
  expect(ids("bat gotham")).toEqual([1]);
  expect(ids(" NEW ")).toEqual([1, 3]);
  expect(ids("bat tower")).toEqual([]);
});

test("sorts without changing the original list", () => {
  expect(ids("", "rating")).toEqual([2, 3, 1]);
  expect(ids("", "low")).toEqual([2, 1, 3]);
  expect(ids("", "high")).toEqual([3, 1, 2]);
  expect(spots.map((s) => s.id)).toEqual([1, 2, 3]);
});
