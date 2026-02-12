import "./sidebar.css"

const Sidebar = ({ open, toggle }) => {
  return (
    <div className={`sidebar ${open ? "open" : ""}`}>
      <h2 className="logo">StickyNotes</h2>

      <ul>
        <li className="active">Notes</li>
        <li>Profile</li>
        <li>Logout</li>
      </ul>

      <span className="close-btn" onClick={toggle}>×</span>
    </div>
  )
}

export default Sidebar
