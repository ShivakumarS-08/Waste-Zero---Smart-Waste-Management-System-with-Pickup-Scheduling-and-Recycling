import "../styles/modal.css";

function Modal({ isOpen, onClose, title, children }) {

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">

      <div className="modal-box">

        <h3>{title}</h3>

        <div className="modal-content">
          {children}
        </div>

        <button
          className="modal-close-btn"
          onClick={onClose}
        >
          Close
        </button>

      </div>

    </div>
  );
}

export default Modal;