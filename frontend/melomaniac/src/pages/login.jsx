import Logo from "../assets/logo.png";
import "../App.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";


const Login = () => {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });
    const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };
  
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        setMessage("Login berhasil!");
        navigate("/home");
      } else {
        setMessage(data.message || "Login gagal");
      }
    } catch (err) {
      setMessage("Terjadi kesalahan saat login");
    }
  };

  return (
    <div className="login-container">
      <div className="login-container-left">
        <img src={Logo} className="logo" alt="Melomaniac logo" width={100} />
        <h3 className="tagline">
          When music meets poem
        </h3>
      </div>
      <div className="login-container-right">
        <h3>Welcome Back</h3>
        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            className="login-input"
             value={form.username}
              onChange={handleChange}
              required
          />
          <input
            type="password"
            placeholder="Password"
            className="login-input"
             value={form.password}
              onChange={handleChange}
              required
              name="password"
          />
          <button type="submit" className="login-submit-button">
            Login
          </button>
        </form>
        {message && <p className="message">{message}</p>}
        <p>
          Doesn't have an account?{" "}
          <Link to="/signup" style={{ textDecoration: "underline" }}>
            Create here
          </Link>{" "}
        </p>
      </div>
    </div>
  );
};

export default Login;
