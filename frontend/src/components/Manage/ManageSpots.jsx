import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { deleteSpot, loadUserSpots } from "../../store/spots";
import { useModal } from "../../context/Modal";
import ConfirmModal from "../ConfirmModal";
import SpotCard from "../Landing/SpotCard";
import ManagePage from "./ManagePage";

const ManageSpots = () => {
  const { setModalContent } = useModal();
  const userId = useSelector((state) => state.session.user.id);
  const spots = Object.values(useSelector((state) => state.spots.allSpots)).filter((s) => s.ownerId === userId);

  return (
    <ManagePage
      title="Your listings"
      thunk={loadUserSpots}
      count={spots.length}
      emptyTitle="Nothing listed yet"
      emptyText="Got a spare lair, treehouse or moon base?"
      emptyAction={<Link className="button primary" to="/spots/new">List your home</Link>}
    >
      <ul className="spot-grid">
        {spots.map((spot) => (
          <SpotCard key={spot.id} spot={spot}>
            <Link className="button" to={`/spots/${spot.id}/edit`}>Edit</Link>
            <button
              type="button"
              className="button"
              onClick={() =>
                setModalContent(
                  <ConfirmModal title={`Delete ${spot.name}?`} confirmLabel="Delete listing" thunk={deleteSpot(spot)}>
                    Its photos, reviews and bookings go with it.
                  </ConfirmModal>
                )
              }
            >
              Delete
            </button>
          </SpotCard>
        ))}
      </ul>
    </ManagePage>
  );
};

export default ManageSpots;
