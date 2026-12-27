import { useState } from "react";
import { useDispatch } from "react-redux";
import { signup } from "../../store/session";
import { errorsFrom } from "../../store/csrf";
import { useModal } from "../../context/Modal";
import Field from "../Field";

const empty = { firstName: "", lastName: "", email: "", username: "", password: "", confirm: "" };

function SignupFormModal() {
  const dispatch = useDispatch();
  const { closeModal } = useModal();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});

  const bind = (name) => ({
    value: values[name],
    onChange: (value) => setValues((v) => ({ ...v, [name]: value })),
    error: errors[name],
    required: true,
  });

  const submit = async (e) => {
    e.preventDefault();
    if (values.password !== values.confirm) {
      return setErrors({ confirm: "The passwords don't match." });
    }
    setErrors({});
    try {
      await dispatch(signup(values));
      closeModal();
    } catch (err) {
      setErrors(await errorsFrom(err));
    }
  };

  const hasFieldError = Object.keys(empty).some((name) => errors[name]);

  return (
    <>
      <h1>Create an account</h1>
      <form className="form" onSubmit={submit} style={{ marginTop: "1.25rem" }}>
        <Field label="First name" autoComplete="given-name" {...bind("firstName")} />
        <Field label="Last name" autoComplete="family-name" {...bind("lastName")} />
        <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
        <Field label="Username" hint="At least 4 characters" minLength={4} maxLength={30} autoComplete="username" {...bind("username")} />
        <Field label="Password" hint="At least 6 characters" type="password" minLength={6} autoComplete="new-password" {...bind("password")} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...bind("confirm")} />
        {errors.message && !hasFieldError && <p className="field-error" role="alert">{errors.message}</p>}
        <button className="button primary wide">Sign up</button>
      </form>
    </>
  );
}

export default SignupFormModal;
