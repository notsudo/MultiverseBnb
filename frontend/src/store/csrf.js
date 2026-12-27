// frontend/src/store/csrf.js
import Cookies from "js-cookie";

export async function csrfFetch(url, options = {}) {
  // set options.method to 'GET' if there is no method
  options.method = options.method || "GET";
  // set options.headers to an empty object if there is no headers
  options.headers = options.headers || {};

  // if the options.method is not 'GET', then set the "Content-Type" header to
  // "application/json", and set the "XSRF-TOKEN" header to the value of the
  // "XSRF-TOKEN" cookie
  if (options.method.toUpperCase() !== "GET") {
    if (options.headers["Content-Type"] === "multipart/form-data") {
      delete options.headers["Content-Type"];
    } else {
      options.headers["Content-Type"] =
        options.headers["Content-Type"] || "application/json";
    }
    options.headers["XSRF-Token"] = Cookies.get("XSRF-TOKEN");
  }
  // call the default window's fetch with the url and the options passed in
  const res = await window.fetch(url, options);

  // if the response status code is 400 or above, then throw an error with the
  // error being the response
  if (res.status >= 400) throw res;

  // if the response status code is under 400, then return the response to the
  // next promise chain
  return res;
}

export function restoreCSRF() {
  return csrfFetch("/api/csrf/restore");
}

// Turns whatever a thunk threw into { field: message }, always with a `message`.
export async function errorsFrom(err) {
  if (!(err instanceof Response)) {
    return { message: "Couldn't reach the server. Check your connection and try again." };
  }
  const data = await err.json().catch(() => ({}));
  const errors = data.errors || {};
  return {
    ...errors,
    message:
      errors.message ||
      Object.values(errors)[0] ||
      data.message ||
      "Something went wrong. Please try again.",
  };
}
