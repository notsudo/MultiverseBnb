import { useState } from "react";
import { useDispatch } from "react-redux";
import { login } from "../../store/session";
import { errorsFrom } from "../../store/csrf";
import { useModal } from "../../context/Modal";
import Field from "../Field";
import GuestButton from "../Brand/GuestButton";

function LoginFormModal({ message }) {
  const dispatch = useDispatch();
  const { closeModal } = useModal();
  const [credential, setCredential] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await dispatch(login({ credential, password }));
      closeModal();
    } catch (err) {
      setError((await errorsFrom(err)).message);
    }
  };

  return (
    <>
      <h1>Log in</h1>
      <p className="muted">{message || "No account? The guest login has everything unlocked."}</p>
      <div style={{ marginTop: "1.25rem" }}>
        <GuestButton className="wide" onDone={closeModal}>
          Continue as guest
        </GuestButton>
      </div>
      <div className="divider">or use your account</div>
      <form className="form" onSubmit={submit}>
        <Field label="Username or email" value={credential} onChange={setCredential} autoComplete="username" required />
        <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" required />
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="button wide">Log in</button>
      </form>
    </>
  );
}

export default LoginFormModal;
