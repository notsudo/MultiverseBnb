import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import "./Modal.css";

const ModalContext = createContext();

export function ModalProvider({ children }) {
  const [modalContent, setModalContent] = useState(null);
  const value = useMemo(
    () => ({ modalContent, setModalContent, closeModal: () => setModalContent(null) }),
    [modalContent]
  );
  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
}

export const useModal = () => useContext(ModalContext);

// A native <dialog> gives us the focus trap, Escape to close and focus return.
export function Modal() {
  const { modalContent, closeModal } = useModal();
  const ref = useRef();

  useEffect(() => {
    if (modalContent && !ref.current.open) ref.current.showModal();
    if (!modalContent && ref.current.open) ref.current.close();
  }, [modalContent]);

  return (
    <dialog
      ref={ref}
      className="modal"
      onClose={closeModal}
      onMouseDown={(e) => e.target === ref.current && closeModal()}
    >
      <div className="modal-body">
        <button type="button" className="icon-button modal-close" onClick={closeModal} aria-label="Close">
          <X size={20} />
        </button>
        {modalContent}
      </div>
    </dialog>
  );
}
