import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Menu, UserRound } from "lucide-react";
import { GUEST_USERNAME, logout } from "../../store/session";
import { useModal } from "../../context/Modal";
import LoginFormModal from "../LoginFormModal";
import SignupFormModal from "../SignupFormModal";

function ProfileButton({ user }) {
  const dispatch = useDispatch();
  const { setModalContent } = useModal();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef();
  const buttonRef = useRef();
  const isGuest = user?.username === GUEST_USERNAME;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !wrapRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const show = (content) => {
    setOpen(false);
    setModalContent(content);
  };

  const onLogout = async () => {
    setOpen(false);
    await dispatch(logout());
    // A full reload drops this account's data and any request still in flight.
    window.location.assign("/");
  };

  return (
    <div className="account" ref={wrapRef}>
      <button
        type="button"
        ref={buttonRef}
        className={`account-button${user ? " signed-in" : ""}`}
        aria-expanded={open}
        aria-label={user ? `Account menu for ${isGuest ? "guest" : user.firstName}` : "Log in or sign up"}
        onClick={() => setOpen(!open)}
      >
        {user ? (
          <>
            <span className="account-avatar"><UserRound size={18} strokeWidth={2.5} /></span>
            <span className="account-name">{isGuest ? "Guest" : user.firstName}</span>
          </>
        ) : (
          <Menu size={20} />
        )}
      </button>

      {open && (
        <ul className="account-menu">
          {user ? (
            <>
              <li className="account-who">
                <strong>{isGuest ? "You're browsing as a guest" : `${user.firstName} ${user.lastName}`}</strong>
                <span className="muted">{isGuest ? "This demo account is shared" : user.email}</span>
              </li>
              <li><Link to="/bookings/current" onClick={() => setOpen(false)}>Your trips</Link></li>
              <li><Link to="/reviews/current" onClick={() => setOpen(false)}>Your reviews</Link></li>
              <li><Link to="/spots/current" onClick={() => setOpen(false)}>Your listings</Link></li>
              <li><Link to="/spots/new" onClick={() => setOpen(false)}>List your home</Link></li>
              <li><button type="button" onClick={onLogout}>Log out</button></li>
            </>
          ) : (
            <>
              <li><button type="button" onClick={() => show(<LoginFormModal />)}>Log in</button></li>
              <li><button type="button" onClick={() => show(<SignupFormModal />)}>Sign up</button></li>
            </>
          )}
        </ul>
      )}
    </div>
  );
}

export default ProfileButton;
