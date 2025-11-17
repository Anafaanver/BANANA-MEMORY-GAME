// src/pages/Signup.js
import React, { useState } from "react";
import { createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebaseConfig";
import { Link, useNavigate } from "react-router-dom";
import "../styles.css";
import logo from "../assets/logo.png";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/game");
    } catch {
      setError("Signup failed. Try another email.");
    }
  };

  const googleSignup = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/game");
    } catch {
      setError("Google Sign-Up failed");
    }
  };

  return (
    <div className="auth-page">
      <img src={logo} alt="Game Logo" className="logo" />

      <h2>Sign Up</h2>

      <form onSubmit={handleSignup}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Create Account</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="social-login-box">

  <button className="social-btn google-style" onClick={googleSignup}>
    <img src={require("../assets/social/google.png")} alt="google" />
    Sign up with Google
  </button>
</div>


      <p>
        Already have an account? <Link to="/">Login</Link>
      </p>
    </div>
  );
}
