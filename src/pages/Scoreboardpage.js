import React, { useState, useEffect } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebaseConfig";
import "../styles.css";

export default function ScoreboardPage() {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    const fetchScores = async () => {
      const q = query(collection(db, "scores"), orderBy("score", "desc"));
      const data = await getDocs(q);
      setScores(data.docs.map((doc) => doc.data()));
    };
    fetchScores();
  }, []);

  return (
    <div className="scoreboard-page">
      <h2>🏆 Top Scores</h2>
      <ul>
        {scores.map((s, i) => (
          <li key={i}>
            {s.userEmail}: <b>{s.score}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
