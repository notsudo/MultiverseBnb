import { useLoad } from "../../utils/useLoad";
import Notice from "../Notice";
import "./Manage.css";

const ManagePage = ({ title, thunk, count, emptyTitle, emptyText, emptyAction, children }) => {
  const { loading, error, reload } = useLoad(thunk);

  return (
    <main id="main" className="page manage" aria-busy={loading}>
      <h1>{title}</h1>
      {error ? (
        <Notice title="The portal didn't open" action={<button className="button" onClick={reload}>Try again</button>}>{error}</Notice>
      ) : count ? (
        children
      ) : (
        !loading && <Notice title={emptyTitle} action={emptyAction}>{emptyText}</Notice>
      )}
    </main>
  );
};

export default ManagePage;
