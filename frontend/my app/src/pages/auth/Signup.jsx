import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./signup.css";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    age: "",
    email: "",
    password: "",
  });

  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { name, age, email, password } = form;

    if (!name || !age || !email || !password) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/signup", form);

      if (res.data.status) {
        setSuccess(res.data.message);
        setTimeout(() => {
          navigate("/otp-verify", { state: { email } });
        }, 1500);
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-wrapper">
      <div className="signup-card">
        <h1 className="signup-h1">Create Account</h1>

        <form onSubmit={handleSubmit}>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            onChange={handleChange}
          />

          <input
            type="number"
            name="age"
            placeholder="Age"
            onChange={handleChange}
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={handleChange}
          />

          <div className="password-box">
            <input
              type={show ? "text" : "password"}
              name="password"
              placeholder="Password"
              onChange={handleChange}
            />
            <span onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </span>
          </div>

          <button disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="links">
          <Link to="/">Already have an account?</Link>
        </div>
      </div>
    </div>
  );
}
