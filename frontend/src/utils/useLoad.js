import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { errorsFrom } from "../store/csrf";

// Runs a thunk on mount and whenever `key` changes; reports loading and errors.
export const useLoad = (thunk, key) => {
  const dispatch = useDispatch();
  const [state, setState] = useState({ loading: true, error: "", status: 0 });

  const load = useCallback(() => {
    let current = true;
    setState({ loading: true, error: "", status: 0 });
    dispatch(thunk(key))
      .then(() => current && setState({ loading: false, error: "", status: 200 }))
      .catch(async (err) => {
        const { message } = await errorsFrom(err);
        if (current) setState({ loading: false, error: message, status: err.status });
      });
    return () => {
      current = false;
    };
  }, [dispatch, thunk, key]);

  useEffect(() => load(), [load]);
  return { ...state, reload: load };
};
