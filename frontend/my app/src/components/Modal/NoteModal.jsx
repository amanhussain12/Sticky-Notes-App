import "./modal.css"

const Modal = ({ close }) => {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Add Note</h3>

        <input placeholder="Title" />
        <textarea placeholder="Write note..."></textarea>

        <div className="modal-actions">
          <button onClick={close}>Cancel</button>
          <button className="save">Save</button>
        </div>
      </div>
    </div>
  )
}

export default Modal
