import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Star } from "lucide-react";
import { createReview, updateReview } from "../../store/review";
import { errorsFrom } from "../../store/csrf";
import { useModal } from "../../context/Modal";
import Field from "../Field";
import "./ReviewForm.css";

const ReviewForm = ({ spot, review, onDone }) => {
  const dispatch = useDispatch();
  const { closeModal } = useModal();
  const user = useSelector((state) => state.session.user);
  const [text, setText] = useState(review?.review || "");
  const [stars, setStars] = useState(review?.stars || 0);
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    const values = { review: text.trim(), stars };
    try {
      await dispatch(review ? updateReview(review, values) : createReview(spot.id, values, user));
      onDone?.();
      closeModal();
    } catch (err) {
      setErrors(await errorsFrom(err));
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h1>How was {spot.name}?</h1>
      <fieldset className="star-input">
        <legend>Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input type="radio" name="stars" value={n} checked={stars === n} onChange={() => setStars(n)} required />
            <Star size={30} fill={n <= stars ? "currentColor" : "none"} aria-hidden="true" />
            <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
          </label>
        ))}
      </fieldset>
      <Field label="Your review" as="textarea" hint="10 to 255 characters" minLength={10} maxLength={255} value={text} onChange={setText} error={errors.review} required />
      {errors.message && !errors.review && <p className="field-error" role="alert">{errors.message}</p>}
      <button className="button primary wide">{review ? "Save review" : "Post review"}</button>
    </form>
  );
};

export default ReviewForm;
