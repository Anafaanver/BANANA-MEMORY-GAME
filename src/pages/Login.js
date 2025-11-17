// src/pages/Login.js
import React, { useState } from "react";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, googleProvider, db } from "../firebaseConfig";
import { useNavigate, Link } from "react-router-dom";
import "../styles.css";
import {
  doc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [otpShown, setOtpShown] = useState(null); // for demo fallback
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const navigate = useNavigate();

  // After password sign-in, we call sendOtpFor2FA to email the OTP.
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const user = cred.user;
      // generate and send OTP -> triggers 2FA flow
      await sendOtpFor2FA(user.uid, email);
      setAwaitingOtp(true);
      setOtpShown(null);
    } catch (err) {
      console.error(err);
      setError("Invalid email or password");
    }
  };

  // Google login - we treat as already verified and bypass OTP by default.
  const handleGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      // mark login record (optional)
      await addDoc(collection(db, "logins"), {
        userEmail: user.email,
        method: "google",
        createdAt: serverTimestamp(),
      });
      navigate("/game");
    } catch (err) {
      console.error(err);
      setError("Google sign-in failed");
    }
  };

  // Generate OTP, store in Firestore, call Cloud Function to email it
  async function sendOtpFor2FA(uid, toEmail) {
    // generate 6-digit code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // store OTP in Firestore for verification (expires in 5 minutes)
    const expiresAt = Date.now() + 5 * 60 * 1000; // ms
    try {
      await addDoc(collection(db, "otps"), {
        uid,
        email: toEmail,
        otp,
        expiresAt,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Failed to store OTP:", err);
    }

    // Try to notify via serverless function (you must deploy and set URL in .env)
    // e.g. REACT_APP_OTP_FUNCTION_URL=https://us-central1-.../sendOtp
    const otpFunctionUrl = process.env.REACT_APP_OTP_FUNCTION_URL;
    if (otpFunctionUrl) {
      try {
        await fetch(otpFunctionUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: toEmail, otp }),
        });
        return;
      } catch (err) {
        console.warn("OTP function call failed, falling back to demo:", err);
      }
    }

    // FALLBACK: for local testing (demo-only) show OTP on-screen
    // In production you must deploy the email function and remove this fallback.
    setOtpShown(otp);
  }

  // Verify OTP entered by user
  const handleVerifyOtp = async () => {
    setError("");
    try {
      // Query Firestore otps collection for matching OTP and not expired
      // A simple client-side query: fetch all otps for user email and check
      const qUrl = `/api/check-otp?email=${encodeURIComponent(email)}&otp=${otpInput}`;
      // if you implement a backend endpoint to verify, call it here.
      // Simple client-only verification:
      const { getDocs, collection, query, where, orderBy, limit } = await import("firebase/firestore");
      const { db } = await import("../firebaseConfig");
      const q = query(
        collection(db, "otps"),
        where("email", "==", email),
        where("otp", "==", otpInput)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setError("Invalid OTP");
        return;
      }
      // check expiry
      const docData = snap.docs[snap.docs.length - 1].data();
      if (Date.now() > docData.expiresAt) {
        setError("OTP expired");
        return;
      }
      // OTP valid => proceed to game
      navigate("/game");
    } catch (err) {
      console.error("OTP verify failed:", err);
      setError("OTP verification failed");
    }
  };

  return (
    <div className="auth-page">
      <h2>Login</h2>
      {!awaitingOtp ? (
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
      ) : (
        <div>
          <p>Enter the 6-digit code sent to your email.</p>
          <input
            type="text"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            placeholder="123456"
          />
          <button onClick={handleVerifyOtp}>Verify OTP</button>
          <p style={{ fontSize: 13, color: "#555", marginTop: 8 }}>
            Didn't get it? You can request again by logging in again.
          </p>
          {otpShown && (
            <p style={{ color: "orange" }}>
              Demo OTP (no email function deployed): <b>{otpShown}</b>
            </p>
          )}
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <button onClick={handleGoogle}>Sign in with Google</button>
      </div>

      {error && <p className="error">{error}</p>}
      <p>
        Don’t have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
}
