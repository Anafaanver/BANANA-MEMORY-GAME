// src/pages/Login.js
import React, { useState } from "react";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebaseConfig";
import { useNavigate, Link } from "react-router-dom";
import "../styles.css";
import logo from "../assets/logo.png";
import Cookies from "js-cookie";


export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);

// Create cookie session
Cookies.set("userSession", auth.currentUser.email, { expires: 1 }); 
Cookies.set("loggedInAt", new Date().toISOString(), { expires: 1 });

navigate("/game");

    } catch {
      setError("Invalid email or password");
    }
  };

  const googleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/game");
    } catch (err) {
      setError("Google Sign-In failed");
    }
  };

  return (
    <div className="auth-page">
      <img src={logo} alt="Game Logo" className="logo" />

      <h2>Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="social-login-box">

  {/* Google Button */}
  <button className="social-btn google-style" onClick={googleLogin}>
    <img src={require("../assets/social/google.png")} alt="google" />
    Sign in with Google
  </button>

 
</div>

      <p>
        Don’t have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
}
