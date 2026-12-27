import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { deleteReview, loadUserReviews } from "../../store/review";
import { useModal } from "../../context/Modal";
import { formatMonth } from "../../utils/dates";
import ConfirmModal from "../ConfirmModal";
import Photo from "../Photo/Photo";
import Rating from "../Rating";
import ReviewForm from "../Reviews/ReviewForm";
import ManagePage from "./ManagePage";

const ManageReviews = () => {
  const { setModalContent } = useModal();
  const reviews = Object.values(useSelector((state) => state.reviews.user))
    .filter((r) => r.Spot) // one just posted elsewhere has no Spot until the reload lands
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <ManagePage
      title="Your reviews"
      thunk={loadUserReviews}
      count={reviews.length}
      emptyTitle="No reviews yet"
      emptyText="Stayed somewhere strange? Tell the next traveller."
      emptyAction={<Link className="button primary" to="/">See all stays</Link>}
    >
      <ul className="row-list">
        {reviews.map((review) => (
          <li key={review.id}>
            <Photo src={review.Spot.previewImage} alt="" sizes="9rem" />
            <div>
              <h2><Link to={`/spots/${review.Spot.id}`}>{review.Spot.name}</Link></h2>
              <p>{review.review}</p>
              <p className="muted"><Rating value={review.stars} /> · {formatMonth(review.createdAt)}</p>
            </div>
            <div className="row-actions">
              <button type="button" className="button" onClick={() => setModalContent(<ReviewForm spot={review.Spot} review={review} />)}>Edit</button>
              <button
                type="button"
                className="button"
                onClick={() =>
                  setModalContent(
                    <ConfirmModal title="Delete your review?" confirmLabel="Delete review" thunk={deleteReview(review)}>
                      It will disappear from {review.Spot.name} for good.
                    </ConfirmModal>
                  )
                }
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </ManagePage>
  );
};

export default ManageReviews;
