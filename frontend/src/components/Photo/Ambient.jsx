import { useState } from "react";
import { resized } from "./Photo";

// The photo's own colours, blurred, as light behind a .scene. A tiny copy is enough.
const Ambient = ({ src }) => {
  const [failed, setFailed] = useState("");
  if (!/^https?:/.test(src || "") || failed === src) return null;
  return (
    <img
      key={src}
      className="ambient"
      src={resized(src, 64)}
      alt=""
      onError={() => setFailed(src)}
    />
  );
};

export default Ambient;
