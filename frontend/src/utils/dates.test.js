import { formatDay, money, nightsBetween, toDay } from "./dates";

test("booking days don't shift with the viewer's time zone", () => {
  // vite.config.js runs tests in America/Chicago.
  expect(new Date().getTimezoneOffset()).toBeGreaterThan(0);
  expect(toDay("2027-03-01T00:00:00.000Z")).toBe("2027-03-01");
  expect(formatDay("2027-03-01T00:00:00.000Z")).toBe("Mar 1, 2027");
});

test("counts nights across a daylight saving change", () => {
  expect(nightsBetween("2027-03-13", "2027-03-15")).toBe(2);
  expect(nightsBetween("", "2027-03-15")).toBe(0);
});

test("only shows cents when there are some", () => {
  expect(money(300)).toBe("$300");
  expect(money("20.99")).toBe("$20.99");
});
