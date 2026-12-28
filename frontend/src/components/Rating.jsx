import { Star } from "lucide-react";

const Rating = ({ value, count }) => (
  <span className="rating">
    <Star size={16} fill="currentColor" aria-hidden="true" />
    {value ? (
      <>
        <span className="sr-only">Rated </span>
        {Number(value).toFixed(1)}
        {count > 0 && ` · ${count} ${count === 1 ? "review" : "reviews"}`}
      </>
    ) : (
      "New"
    )}
  </span>
);

export default Rating;
