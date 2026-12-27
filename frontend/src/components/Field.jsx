import { useId } from "react";

// Label, control and error wired together for screen readers.
const Field = ({ label, error, hint, as: Control = "input", onChange, ...props }) => {
  const id = useId();
  return (
    <label className="field">
      {label}
      {hint && <span className="field-hint">{hint}</span>}
      <Control
        {...props}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id : undefined}
      />
      {error && <span className="field-error" id={id}>{error}</span>}
    </label>
  );
};

export default Field;
