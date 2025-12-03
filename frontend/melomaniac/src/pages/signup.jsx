import Logo from "../assets/logo.png";
import "../App.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi confirm password sebelum submit
    if (form.password !== form.confirmPassword) {
      setMessage("Password dan konfirmasi password tidak sama!");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/api/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password,
        }),
      });

      if (response.ok) {
        setMessage("User berhasil didaftarkan! Login sekarang.");
        navigate("/login"); // Or navigate("/home");
        setForm({ username: "", email: "", password: "", confirmPassword: "" });
      } else {
        const data = await response.json();
        setMessage("Error: " + (data.message || "Gagal daftar"));
      }
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-container-left">
        <h3>Welcome</h3>
        <form onSubmit={handleSubmit} className="signup-form">
          <input
            type="email"
            placeholder="Email"
            className="signup-input"
            value={form.email}
            onChange={handleChange}
            name="email"
            required
          />
          <input
            type="text"
            placeholder="Username"
            className="signup-input"
            value={form.username}
            onChange={handleChange}
            name="username"
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="signup-input"
            value={form.password}
            onChange={handleChange}
            name="password"
            required
          />
          <input
            type="password"
            placeholder="Confirm password"
            id="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="off"
            required
          />
          <button type="submit" className="signup-submit-button">
            Create Account
          </button>
        </form>
        {message && <p className="mt-4 text-center text-red-600">{message}</p>}
        <p>
          Already have an account?{" "}
          <Link to="/login" style={{ textDecoration: "underline" }}>
            Login here
          </Link>{" "}
        </p>
      </div>
      <div className="signup-container-right">
        <img src={Logo} className="logo" alt="Melomaniac logo" width={100} />
        <h3 className="tagline" style={{ color: "white" }}>
          When music meets poem
        </h3>
      </div>
    </div>
  );
};

export default Signup;
