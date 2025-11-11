import React, { useState, useEffect, useRef } from "react";
import { auth, db } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import "../styles.css";

const BANANA_API = "https://marcconrad.com/uob/banana/api.php?out=json&base64=no";

export default function Game() {
  const [question, setQuestion] = useState(null);
  const [solution, setSolution] = useState(null);
  const [options, setOptions] = useState([]);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [msg, setMsg] = useState("");
  const [theme, setTheme] = useState("tropical");
  const timerRef = useRef(null);

  const fetchQuestion = async () => {
    setMsg("Loading...");
    try {
      const res = await fetch(BANANA_API);
      const data = await res.json();
      console.log("API Response:", data);

      setQuestion(data.question);
      setSolution(Number(data.solution));

      const correct = Number(data.solution);
      const opts = new Set([correct]);
      while (opts.size < 3 + level) {
        opts.add(correct + Math.floor(Math.random() * 10 - 5));
      }

      setOptions([...opts].sort(() => Math.random() - 0.5));
      setMsg("");
      setTimeLeft(Math.max(10, 30 - level));

      // reset timer
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => (t > 0 ? t - 1 : 0));
      }, 1000);

      // 👇 Flip cards automatically to show answers for 2 seconds
      setTimeout(() => {
        document.querySelectorAll(".flip-card .flip-inner").forEach((card) => {
          card.classList.add("show-answer");
        });
        setTimeout(() => {
          document.querySelectorAll(".flip-card .flip-inner").forEach((card) => {
            card.classList.remove("show-answer");
          });
        }, 2000); // show answers for 2 seconds
      }, 500); // wait until cards render

    } catch (err) {
      console.error("Fetch failed:", err);
      setMsg("Failed to load question");
    }
  };

  useEffect(() => {
    fetchQuestion();
    return () => clearInterval(timerRef.current);
  }, [level]);

  const choose = (v, i) => {
    if (v === solution) {
      setMsg("✅ Correct!");
      setScore((s) => s + 10 * level + timeLeft);
      setTimeout(() => setLevel((l) => l + 1), 800);
    } else {
      setMsg("❌ Wrong! Try again...");
      setScore((s) => Math.max(0, s - 2));
      const card = document.getElementById(`card-${i}`);
      card.classList.add("flip");
      setTimeout(() => card.classList.remove("flip"), 600);
    }
  };

  const saveScore = async () => {
    if (!auth.currentUser) {
      setMsg("Login to save score");
      return;
    }
    await addDoc(collection(db, "scores"), {
      userEmail: auth.currentUser.email,
      score,
      level,
      createdAt: serverTimestamp(),
    });
    setMsg("💾 Score saved!");
  };

  return (
    <div className={`game-container ${theme}`}>
      <div className="controls">
        <div><b>Level:</b> {level}</div>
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
          <button onClick={() => signOut(auth)}>Logout</button>
        </div>
      </div>

      {question && <img src={question} alt="banana" className="question-img" />}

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
        <button onClick={fetchQuestion}>Next</button>
        <button onClick={saveScore}>Save Score</button>
      </div>
    </div>
  );
}
