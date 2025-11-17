// src/pages/Scoreboardpage.js
import React, { useState, useEffect } from "react";
import { collection, getDocs, orderBy, query, limit } from "firebase/firestore";
import { db } from "../firebaseConfig";
import "../styles.css";

export default function ScoreboardPage() {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    const fetchScores = async () => {
      try {
        const q = query(collection(db, "scores"), orderBy("score", "desc"), limit(20));
        const data = await getDocs(q);
        setScores(data.docs.map((doc) => doc.data()));
      } catch (err) {
        console.error("Failed to load scores:", err);
      }
    };
    fetchScores();
  }, []);

  return (
    <div className="scoreboard-page">
      <h2>🏆 Top Scores</h2>
      <ul>
        {scores.length === 0 ? <li>No scores yet</li> : scores.map((s, i) => (
          <li key={i}>
            {s.userEmail}: <b>{s.score}</b> <span style={{color:"#666"}}>({s.level} lvl)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
