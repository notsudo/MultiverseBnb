import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import ScrollToTop from "./components/Scroll/ScrollToTop";
import { ModalProvider, Modal } from "./context/Modal";
import configureStore from "./store";
import { restoreCSRF } from "./store/csrf";

const store = configureStore();

// In production Express sets the XSRF-TOKEN cookie when it serves index.html.
if (import.meta.env.DEV) restoreCSRF();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ModalProvider>
      <Provider store={store}>
        <BrowserRouter>
          <ScrollToTop />
          <App />
          <Modal />
        </BrowserRouter>
      </Provider>
    </ModalProvider>
  </React.StrictMode>
);
