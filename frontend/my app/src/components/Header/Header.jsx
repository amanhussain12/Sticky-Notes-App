import "./header.css"
import { AuthContext } from "../../context/AuthContext.jsx"

const Header = ({ onMenu }) => {
  const { logout } = AuthContext()

  return (
    <header className="top-header">
      <button className="menu-btn" onClick={onMenu}>☰</button>
      <h2>Sticky Notes</h2>
      <button className="logout-btn" onClick={logout}>Logout</button>
    </header>
  )
}

export default Header
