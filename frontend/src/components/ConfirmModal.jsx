import { useState } from "react";
import { useDispatch } from "react-redux";
import { errorsFrom } from "../store/csrf";
import { useModal } from "../context/Modal";

const ConfirmModal = ({ title, children, confirmLabel, thunk, onDone }) => {
  const dispatch = useDispatch();
  const { closeModal } = useModal();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setBusy(true);
    try {
      await dispatch(thunk);
      onDone?.();
      closeModal();
    } catch (err) {
      setError((await errorsFrom(err)).message);
      setBusy(false);
    }
  };

  return (
    <>
      <h1>{title}</h1>
      <p className="muted">{children}</p>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button" onClick={closeModal}>Keep it</button>
        <button type="button" className="button primary" onClick={confirm} disabled={busy}>{confirmLabel}</button>
      </div>
    </>
  );
};

export default ConfirmModal;
