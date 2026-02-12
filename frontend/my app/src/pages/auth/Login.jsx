import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
import axios from "axios";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate()
  const handleSubmit = async (e) => {
  try {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password required");
      return;
    }

    const response = await axios.post(
      "http://localhost:5000/api/login",
      { email, password }
    );

    if (response.data.status) {
      localStorage.setItem("token", response.data.token);
      navigate("/dashboard");
    } else {
      setError(response.data.message);
    }

  } catch (error) {
    setError(error.response?.data?.message || "Login failed");
  }
};


  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1>Welcome Back</h1>
        <p>Login to continue</p>

        <form onSubmit={handleSubmit}>
          {error && <p className="error">{error}</p>}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="password-box">
            <input
              type={show ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </span>
          </div>

          <button type="submit">Login</button>
        </form>

        <div className="links">
            <Link to="/otp">Forgot password?</Link>
            <Link to="/signup">Create account</Link>
        </div>

      </div>
    </div>
  );
}