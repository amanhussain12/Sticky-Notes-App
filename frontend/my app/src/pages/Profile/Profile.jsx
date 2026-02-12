import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import "./profile.css";

export default function Profile() {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <p className="profile-loading">Loading profile...</p>;
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-avatar">
          <img
            src={`https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff`}
            alt="Profile"
          />
        </div>

        <h2>{user.name}</h2>
        <p className="profile-email">{user.email}</p>

        <div className="profile-info">
          <div>
            <span>Age</span>
            <p>{user.age}</p>
          </div>

          <div>
            <span>Status</span>
            <p className={user.isVerified ? "verified" : "not-verified"}>
              {user.isVerified ? "Verified ✅" : "Not Verified ❌"}
            </p>
          </div>
        </div>

        <button className="edit-btn" disabled>
          Edit Profile (Coming Soon)
        </button>
      </div>
    </div>
  );
}
