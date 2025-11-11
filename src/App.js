// src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Game from "./pages/Game";
import ScoreboardPage from "./pages/Scoreboardpage";

export default function App() {
  return (
    <>
      {/* All routes for your app */}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/game" element={<Game />} />
        <Route path="/scoreboard" element={<ScoreboardPage />} />
      </Routes>
    </>
  );
}
