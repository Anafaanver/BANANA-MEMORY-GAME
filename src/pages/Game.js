// src/pages/Game.js
import React, { useState, useEffect, useRef } from "react";
import { auth, db } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  orderBy,
  query,
  limit,
} from "firebase/firestore";
import "../styles.css";
import Cookies from "js-cookie";


const BANANA_API = "https://marcconrad.com/uob/banana/api.php?out=json&base64=no";
const MAX_LEVEL = 5;

export default function Game() {
  const [question, setQuestion] = useState(null);
  const [solution, setSolution] = useState(null);
  const [options, setOptions] = useState([]);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [msg, setMsg] = useState("");
  const [theme, setTheme] = useState("tropical");
  const [gameOver, setGameOver] = useState(false);
  const [topScores, setTopScores] = useState([]);

  const timerRef = useRef(null);

  const fetchQuestion = async () => {
    setMsg("Loading...");
    try {
      const res = await fetch(BANANA_API);
      const data = await res.json();

      setQuestion(data.question);
      setSolution(Number(data.solution));

      const correct = Number(data.solution);
      const opts = new Set([correct]);

      while (opts.size < Math.min(3 + level, 6)) {
        opts.add(correct + Math.floor(Math.random() * 10 - 5));
      }

      setOptions([...opts].sort(() => Math.random() - 0.5));
      setMsg("");
      setTimeLeft(Math.max(10, 30 - level));

      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => (t > 0 ? t - 1 : 0));
      }, 1000);
    } catch (err) {
      setMsg("Failed to load question");
    }
  };
  useEffect(() => {
  const activeUser = Cookies.get("userSession");
  if (!activeUser) {
    window.location.href = "/";
    return;
  }
}, []);
// ⭐ Save score to session cookie whenever it changes
useEffect(() => {
  Cookies.set("lastScore", score);
}, [score]);

// ⭐ Save level to session cookie whenever it changes
useEffect(() => {
  Cookies.set("lastLevel", level);
}, [level]);


  useEffect(() => {
    if (!gameOver) fetchQuestion();
    return () => clearInterval(timerRef.current);
  }, [level, gameOver]);

  useEffect(() => {
    if (level > MAX_LEVEL) {
      setGameOver(true);
      clearInterval(timerRef.current);
    }
  }, [level]);
  

  // Load Top Scores at Game Over
  useEffect(() => {
    if (!gameOver) return;

    const loadScores = async () => {
      const q = query(collection(db, "scores"), orderBy("score", "desc"), limit(20));
      const snap = await getDocs(q);
      setTopScores(snap.docs.map((doc) => doc.data()));
    };
    loadScores();
  }, [gameOver]);

  const choose = (v, i) => {
    if (gameOver) return;

    if (v === solution) {
      setMsg("Correct✅!");
      setScore((s) => s + 10 * level + timeLeft);

      setTimeout(() => setLevel((l) => l + 1), 500);
    } else {
      setMsg("Wrong❌! Try again...");
      setScore((s) => Math.max(0, s - 2));

      const card = document.getElementById(`card-${i}`);
      card.classList.add("flip");
      setTimeout(() => card.classList.remove("flip"), 600);
    }
  };

  const saveScore = async () => {
    if (!auth.currentUser) return setMsg("Login to save score");

    await addDoc(collection(db, "scores"), {
      userEmail: auth.currentUser.email,
      score,
      level: Math.min(level, MAX_LEVEL),
      createdAt: serverTimestamp(),
    });

    setMsg("Score saved!");
  };

  const showAnswersTemporarily = () => {
    document.querySelectorAll(".flip-inner").forEach((card) => {
      card.classList.add("show-answer");
    });
    setTimeout(() => {
      document.querySelectorAll(".flip-inner").forEach((card) => {
        card.classList.remove("show-answer");
      });
    }, 2000);
  };

  return (
    <div className={`game-container ${theme}`}>

      {/* TOP BAR */}
      <div className="controls">
        <div><b>Level:</b> {Math.min(level, MAX_LEVEL)}</div>
        <div><b>Score:</b> {score}</div>

        <div className="timer">
          <div
            className="timer-bar"
            style={{ width: `${(timeLeft / 30) * 100}%` }}
          ></div>
          <span>{timeLeft}s</span>
        </div>

        <div>
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="tropical">🌴 Tropical</option>
            <option value="neon">💜 Neon</option>
            <option value="dark">🌑 Dark</option>
            <option value="pastel">🌸 Pastel</option>
          </select>

          <button
  onClick={() => {
    Cookies.remove("userSession");
    Cookies.remove("loggedInAt");
    signOut(auth);
  }}
>
  Logout
</button>

        </div>
      </div>

      {/* Hide puzzle when game over */}
      {!gameOver && question && (
        <img src={question} alt="banana" className="question-img" />
      )}

      {/* GAME OVER SCREEN */}
      {gameOver ? (
        <div className="scoreboard-end">
          <h2>🎉 Game Over!</h2>

          <p>Your Final Score: <b>{score}</b></p>     
          <p>You Reached Level: <b>{Math.min(level - 1, MAX_LEVEL)}</b></p>
          {/* SESSION INFO BOX */}
    <div
      style={{
        background: "rgba(255,255,255,0.85)",
        padding: "15px",
        borderRadius: "12px",
        margin: "20px auto",
        maxWidth: "300px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
        fontSize: "15px",
        fontWeight: "600"
      }}
    >
      <h3 style={{ marginBottom: "10px" }}>📌 Last Session Info</h3>
      <p>👤 User: <b>{Cookies.get("userSession")}</b></p>
      <p>⭐ Previous Score: <b>{Cookies.get("lastScore") || "0"}</b></p>
      <p>🎯 Highest Level: <b>{Cookies.get("lastLevel") || "0"}</b></p>
      <p>⏱ Logged In At: <b>{Cookies.get("loggedInAt")?.slice(0, 19) || "N/A"}</b></p>
    </div>

<h3 style={{ marginTop: 20, marginBottom: 10, color: "#333" }}>
  🏆 Top Players
</h3>


          {topScores.length === 0 ? (
            <p>No scores yet</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, marginTop: 15 }}>
  {topScores.map((s, i) => {
    const medal =
      i === 0 ? "🥇" :
      i === 1 ? "🥈" :
      i === 2 ? "🥉" : `#${i + 1}`;

    return (
      <li
        key={i}
        style={{
          padding: "8px 12px",
          margin: "6px 0",
          background: "rgba(255,255,255,0.8)",
          borderRadius: "10px",
          fontWeight: "600",
          display: "flex",
          justifyContent: "space-between",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)"
        }}
      >
        <span>{medal} {s.userEmail}</span>
        <span style={{ color: "#e67e00" }}>{s.score}</span>
      </li>
    );
  })}
</ul>

          )}

          <div className="actions">
            <button
              onClick={() => {
                setLevel(1);
                setScore(0);
                setGameOver(false);
              }}
            >
              Play Again
            </button>

            <button onClick={saveScore}>Save Score</button>
          </div>
        </div>
      ) : (
        <>
          <div className="cards">
            {options.map((o, i) => (
              <div
                key={i}
                id={`card-${i}`}
                className="flip-card"
                onClick={() => choose(o, i)}
              >
                <div className="flip-inner">
                  <div className="flip-front">?</div>
                  <div className="flip-back">{o}</div>
                </div>
              </div>
            ))}
          </div>

          <p className="message">{msg}</p>

          <div className="actions">
            <button onClick={() => fetchQuestion()}>Next</button>
            <button onClick={showAnswersTemporarily}>Flip Again</button>
            <button onClick={saveScore}>Save Score</button>
          </div>
        </>
      )}
    </div>
  );
}
