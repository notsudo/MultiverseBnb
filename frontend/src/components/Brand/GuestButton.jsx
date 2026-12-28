import { useState } from "react";
import { useDispatch } from "react-redux";
import { UserRound } from "lucide-react";
import { guestLogin } from "../../store/session";
import { errorsFrom } from "../../store/csrf";

const GuestButton = ({ children = "Try as guest", onDone, className = "" }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const enter = async () => {
    setBusy(true);
    setError("");
    try {
      await dispatch(guestLogin());
      onDone?.();
    } catch (err) {
      setError((await errorsFrom(err)).message);
      setBusy(false);
    }
  };

  return (
    <span className="guest-entry">
      <button type="button" className={`button primary ${className}`} onClick={enter} disabled={busy}>
        <UserRound size={18} strokeWidth={2.5} aria-hidden="true" />
        {busy ? "Signing in…" : children}
      </button>
      {error && <span className="field-error" role="alert">{error}</span>}
    </span>
  );
};

export default GuestButton;
