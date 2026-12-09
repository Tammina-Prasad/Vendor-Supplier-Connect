import { useState } from "react";
import { Link } from "react-router-dom";

import "../styles/auth.css";

import {
  login
} from "../services/authService";

function Login() {

  const [error, setError] = useState("");

  const [form, setForm] =
  useState({

    email: "",
    password: ""

  });

  const handleChange =
  (e) => {

    setForm({

      ...form,

      [e.target.name]:
      e.target.value

    });

  };

  const handleSubmit =
  async (e) => {

    e.preventDefault();
    setError("");

    try {

      const response =
      await login(form);

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "role",
        response.data.role
      );

      alert(
        "Login Successful"
      );

      if (
        response.data.role ===
        "ADMIN"
      ) {

        window.location.href =
        "/admin";

      }
      else if (
        response.data.role ===
        "SUPPLIER"
      ) {

        window.location.href =
        "/supplier-dashboard";

      }
      else if (
        response.data.role ===
        "VENDOR"
      ) {

        window.location.href =
        "/vendor-dashboard";

      }

    }
    catch (err) {

      setError(err.response?.data?.message || "Login failed. Please try again.");

    }

  };

  return (

    <div className="auth-container">

      <div className="auth-card">

        <h2 className="auth-title">

          Welcome Back

        </h2>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          <label className="auth-field">
            Email Address
            <input
              className="auth-input"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </label>

          <label className="auth-field">
            Password
            <input
              className="auth-input"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
            />
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button
            className="auth-btn"
            type="submit"
          >

            Login

          </button>

        </form>

        <p className="auth-footer">
          New here? <Link to="/vendor-register">Register as a vendor</Link>
          {" or "}
          <Link to="/supplier-register">join as a supplier</Link>.
        </p>

      </div>

    </div>

  );

}

export default Login;