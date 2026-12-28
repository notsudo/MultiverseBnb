import { useDispatch, useSelector } from "react-redux";
import { deleteReview } from "../../store/review";
import { loadSpot } from "../../store/spots";
import { useModal } from "../../context/Modal";
import { formatMonth } from "../../utils/dates";
import ConfirmModal from "../ConfirmModal";
import Photo from "../Photo/Photo";
import Rating from "../Rating";
import ReviewForm from "../Reviews/ReviewForm";

const Reviews = ({ spot }) => {
  const dispatch = useDispatch();
  const { setModalContent } = useModal();
  const user = useSelector((state) => state.session.user);
  const reviews = Object.values(useSelector((state) => state.reviews.spot))
    .filter((r) => r.spotId === spot.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const canReview = user && user.id !== spot.ownerId && !reviews.some((r) => r.userId === user.id);
  const refresh = () => dispatch(loadSpot(spot.id));

  return (
    <section className="reviews">
      <div className="reviews-head">
        <h2>Reviews</h2>
        <Rating value={spot.avgStarRating} count={spot.numReviews} />
        {canReview && (
          <button type="button" className="button" onClick={() => setModalContent(<ReviewForm spot={spot} onDone={refresh} />)}>
            Write a review
          </button>
        )}
      </div>
      {!reviews.length && <p className="muted">Nobody has made it back from here yet.</p>}
      <ul className="review-list">
        {reviews.map((review) => (
          <li key={review.id}>
            <div className="review-who">
              <Photo src={review.User?.profilePic} alt="" sizes="3rem" />
              <div>
                <strong>{review.User?.firstName || review.User?.username}</strong>
                <br />
                <span className="muted">{formatMonth(review.createdAt)}</span>
              </div>
              <Rating value={review.stars} />
            </div>
            <p>{review.review}</p>
            {user?.id === review.userId && (
              <button
                type="button"
                className="button"
                onClick={() =>
                  setModalContent(
                    <ConfirmModal title="Delete your review?" confirmLabel="Delete review" thunk={deleteReview(review)} onDone={refresh}>
                      It will disappear from this listing for good.
                    </ConfirmModal>
                  )
                }
              >
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Reviews;
