import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../styles/auth.css";

import {
  registerVendor
} from "../services/authService";

function VendorRegister() {

  const navigate =
  useNavigate();

  const [error, setError] = useState("");

  const [form, setForm] =
  useState({

    name: "",

    email: "",

    password: "",

    shopName: "",

    phone: ""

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

      await registerVendor(
        form
      );

      alert(
        "Vendor Registrationed Successfully"
      );

      navigate(
        "/login"
      );

    }
    catch (err) {

      setError(err.response?.data?.message || "Registration failed. Please try again.");

    }

  };

  return (

    <div className="auth-container">

      <div className="auth-card">

        <h2 className="auth-title">
          Vendor Registration
        </h2>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          <label className="auth-field">
            Full Name
            <input
              className="auth-input"
              name="name"
              value={form.name}
              onChange={handleChange}
            />
          </label>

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

          <label className="auth-field">
            Shop Name
            <input
              className="auth-input"
              name="shopName"
              value={form.shopName}
              onChange={handleChange}
            />
          </label>

          <label className="auth-field">
            Phone Number
            <input
              className="auth-input"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button
            className="auth-btn"
            type="submit"
          >
            Register
          </button>

        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>

      </div>

    </div>

  );

}

export default VendorRegister;