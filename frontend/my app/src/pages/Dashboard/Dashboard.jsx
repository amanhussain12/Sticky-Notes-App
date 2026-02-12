import { useState , useEffect } from "react"
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import NoteCard from "../../components/NoteCard/NoteCard.jsx";
import Modal from "../../components/Modal/NoteModal.jsx";
import Header from "../../components/Header/Header.jsx";
import { useNavigate } from "react-router-dom";
import API from "../../services/api.js";
import "./dashboard.css"

const Dashboard = () => {

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

useEffect(() => {
  API.get("/me")
    .then((res) => {
      console.log("Authenticated user:", res.data.user);
    })
    .catch(() => {
      localStorage.removeItem("token");
      navigate("/");
    });
}, []);


  return (
    <div className="dashboard">
      <Sidebar open={sidebarOpen} toggle={() => setSidebarOpen(false)} />
        <Header onMenu={() => setSidebarOpen(true)} />


      <div className="main">
        <header>
          <button className="menu" onClick={() => setSidebarOpen(true)}>☰</button>
          <h2>My Notes</h2>
          <button className="add" onClick={() => setShowModal(true)}>+ Add</button>
        </header>

        <div className="notes-grid">
          <NoteCard title="Meeting" content="Project discussion notes" />
          <NoteCard title="Todo" content="Learn React & Backend" />
        </div>
      </div>

      {showModal && <Modal close={() => setShowModal(false)} />}
    </div>
  )
}

export default Dashboard
