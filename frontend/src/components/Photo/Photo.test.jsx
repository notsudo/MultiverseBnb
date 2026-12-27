import { fireEvent, render, screen } from "@testing-library/react";
import Photo from "./Photo";

const url = "https://example.com/cave.png?a=1&b=2";

test("falls back from resized to original to artwork, then stops", () => {
  render(<Photo src={url} alt="Bat Cave" />);
  const img = screen.getByAltText("Bat Cave");
  expect(img.getAttribute("src")).toContain(encodeURIComponent(url));

  fireEvent.error(img);
  expect(img.getAttribute("src")).toBe(url);
  expect(img.hasAttribute("srcset")).toBe(false);

  fireEvent.error(img);
  expect(img.getAttribute("src")).toBe("/lost-in-the-multiverse.svg");
  fireEvent.error(img);
  expect(img.getAttribute("src")).toBe("/lost-in-the-multiverse.svg");
});

test("shows the artwork when a spot has no photo", () => {
  render(<Photo src={null} alt="No photo" />);
  expect(screen.getByAltText("No photo").getAttribute("src")).toBe(
    "/lost-in-the-multiverse.svg"
  );
});
