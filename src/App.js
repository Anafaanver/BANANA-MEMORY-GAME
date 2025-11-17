// src/App.js
import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Game from "./pages/Game";
import ScoreboardPage from "./pages/Scoreboardpage";
import { auth } from "./firebaseConfig";

export default function App() {
  const navigate = useNavigate();
  const [initialChecked, setInitialChecked] = useState(false);

  useEffect(() => {
  const unsub = auth.onAuthStateChanged((user) => {
    setInitialChecked(true);
    if (!user) {
      navigate("/signup"); // <-- show signup first instead of login
    } else {
      // If user is logged in, stay on current page or go to game
      if (window.location.pathname === "/") navigate("/game");
    }
  });
  return () => unsub();
}, []);


  if (!initialChecked) return null; // simple loading until auth checked

  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/game" element={<Game />} />
        <Route path="/scoreboard" element={<ScoreboardPage />} />
      </Routes>
    </>
  );
}
