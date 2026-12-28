import { LogoMark } from "./Brand/Logo";

// Empty, error and signed-out states share one shape.
const Notice = ({ title, children, action }) => (
  <div className="notice" role="status">
    <LogoMark />
    <h2>{title}</h2>
    {children && <p className="muted">{children}</p>}
    {action}
  </div>
);

export default Notice;
