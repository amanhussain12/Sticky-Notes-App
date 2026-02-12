import "./notecard.css"

const NoteCard = ({ title, content }) => {
  return (
    <div className="note-card">
      <h3>{title}</h3>
      <p>{content}</p>

      <div className="note-actions">
        <button>Edit</button>
        <button className="delete">Delete</button>
      </div>
    </div>
  )
}

export default NoteCard
