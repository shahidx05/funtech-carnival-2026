import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Skull, Flame, Snowflake, ArrowUp, ArrowDown, CheckCircle, User } from "lucide-react";
import { useParticipant } from "../../context/ParticipantContext";

const DIFFICULTIES = [
  { label: "Easy", min: 1, max: 20, attempts: 7 },
  { label: "Medium", min: 1, max: 100, attempts: 7 },
  { label: "Hard", min: 1, max: 500, attempts: 9 },
  { label: "Insane", min: 1, max: 1000, attempts: 10 },
];

function Hint({ guess, target }) {
  if (target === undefined || target === null) return null;
  const diff = Math.abs(guess - target);
  if (guess < target) {
    if (diff > 100) return <><span style={{marginRight:"4px"}}>Much higher</span><Flame size={14} /><Flame size={14} /></>;
    if (diff > 30) return <><span style={{marginRight:"4px"}}>Higher</span><Flame size={14} /></>;
    return <><span style={{marginRight:"4px"}}>Just a bit higher</span><ArrowUp size={14} /></>;
  } else {
    if (diff > 100) return <><span style={{marginRight:"4px"}}>Much lower</span><Snowflake size={14} /><Snowflake size={14} /></>;
    if (diff > 30) return <><span style={{marginRight:"4px"}}>Lower</span><Snowflake size={14} /></>;
    return <><span style={{marginRight:"4px"}}>Just a bit lower</span><ArrowDown size={14} /></>;
  }
}

export default function GuessNumber({ accentColor = "#ffd600", onResult, reviewEntry }) {
  const [difficulty, setDifficulty] = useState(reviewEntry ? { label: reviewEntry.result.difficulty, min: reviewEntry.result.min || 1, max: reviewEntry.result.max || 100 } : null);
  const [secret, setSecret] = useState(reviewEntry ? reviewEntry.result.secret : null);
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(reviewEntry ? reviewEntry.result.attempts : 0);
  const [maxAttempts, setMaxAttempts] = useState(reviewEntry ? reviewEntry.result.attempts : 0);
  const [history, setHistory] = useState(reviewEntry ? (reviewEntry.result.history || []) : []);
  const [status, setStatus] = useState(reviewEntry ? (reviewEntry.result.won ? "won" : "lost") : "idle");
  const [startTime, setStartTime] = useState(null);

  const { participant, requireParticipant } = useParticipant();

  const startGame = (diff) => {
    requireParticipant(() => {
      const s = Math.floor(Math.random() * (diff.max - diff.min + 1)) + diff.min;
      setDifficulty(diff); setSecret(s); setAttempts(0);
      setMaxAttempts(diff.attempts); setHistory([]); setGuess(""); setStatus("playing");
      setStartTime(Date.now());
    });
  };

  const handleGuess = () => {
    const num = parseInt(guess, 10);
    if (isNaN(num) || num < difficulty.min || num > difficulty.max) return;
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;

    if (num === secret) {
      const newHistory = [...history, { guess: num, result: "correct" }];
      setHistory(newHistory);
      setStatus("won");
      onResult?.({
        won: true,
        attempts: newAttempts,
        difficulty: difficulty.label,
        secret,
        min: difficulty.min,
        max: difficulty.max,
        history: newHistory,
        score: Math.max(0, 100 - newAttempts),
        timeTaken: elapsed
      });
    } else if (newAttempts >= maxAttempts) {
      const newHistory = [...history, { guess: num, result: "wrong" }];
      setHistory(newHistory);
      setStatus("lost");
      onResult?.({
        won: false,
        attempts: newAttempts,
        difficulty: difficulty.label,
        secret,
        min: difficulty.min,
        max: difficulty.max,
        history: newHistory,
        score: 0,
        timeTaken: elapsed
      });
    } else {
      setHistory((h) => [...h, { guess: num, result: "wrong" }]);
    }
    setGuess("");
  };

  const reset = () => { setStatus("idle"); setDifficulty(null); setHistory([]); };

  const s = { display: "flex", flexDirection: "column", gap: "1.25rem" };

  if (status === "idle") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem" }}>
      <p style={{ color: "rgba(255,255,255,0.65)" }}>Choose a difficulty to start:</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", width: "100%", maxWidth: "260px" }}>
        {DIFFICULTIES.map((d) => (
          <motion.button key={d.label} id={`guess-diff-${d.label.toLowerCase()}`}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}
            onClick={() => startGame(d)}
            style={{ padding: "0.75rem 1rem", borderRadius: "0.75rem", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
          >
            {d.label}<div style={{ fontSize: "0.75rem", fontWeight: 400, opacity: 0.7 }}>{d.min}–{d.max}</div>
          </motion.button>
        ))}
      </div>
    </div>
  );

  if (status === "won" || status === "lost") return (
    <AnimatePresence mode="wait">
      <motion.div key={status} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}
        style={{ display: "flex", flexDirection: "column", gap: "1.25rem", textAlign: "center", width: "100%" }}
      >
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "0.5rem" }}>
          {status === "won" ? <Trophy size={64} color="#ffd600" /> : <Skull size={64} color="#d555d5" />}
        </div>
        <h3 style={{ fontFamily: "'Black Ops One', system-ui", color: status === "won" ? "#ffd600" : "#d555d5", fontSize: "1.5rem" }}>
          {status === "won" ? "You got it!" : "Game Over!"}
        </h3>
        <p style={{ color: "rgba(255,255,255,0.65)" }}>
          {status === "won" ? `You found ${secret} in ${attempts} attempt${attempts !== 1 ? "s" : ""}!` : `The number was ${secret}. Better luck next time!`}
        </p>

        {/* Participant card */}
        {(reviewEntry ? reviewEntry.participant : participant) && (() => {
          const displayParticipant = reviewEntry ? reviewEntry.participant : participant;
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem 1.25rem", borderRadius: "0.875rem", background: `${accentColor}12`, border: `1px solid ${accentColor}30`, textAlign: "left" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", fontWeight: 700, color: accentColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                <User size={14} /> Player Info
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.375rem 1.5rem", fontSize: "0.875rem" }}>
                <span style={{ color: "rgba(255,255,255,0.5)" }}>Name</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{displayParticipant.name}</span>
                <span style={{ color: "rgba(255,255,255,0.5)" }}>Branch</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{displayParticipant.branch}</span>
                <span style={{ color: "rgba(255,255,255,0.5)" }}>Year</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{displayParticipant.year}</span>
              </div>
            </div>
          );
        })()}

        {/* Guesses list review */}
        {history.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "100%", maxHeight: "12rem", overflowY: "auto", textAlign: "left" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Guess History</div>
            {history.map((h, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 1rem", borderRadius: "0.5rem", fontSize: "0.875rem", background: h.result === "correct" ? "rgba(0,255,100,0.06)" : "rgba(213,85,213,0.06)", border: `1px solid ${h.result === "correct" ? "#00ff6420" : "#d555d520"}` }}>
                <span>Guess {i + 1}: <strong style={{ color: accentColor }}>{h.guess}</strong></span>
                <span style={{ display: "flex", alignItems: "center", color: h.result === "correct" ? "#4ade80" : "#d555d5", fontSize: "0.8rem" }}>
                  {h.result === "correct" ? "Correct!" : <Hint guess={h.guess} target={secret} />}
                </span>
              </div>
            ))}
          </div>
        )}

        {reviewEntry ? (
          <Link to="/history" style={{ textDecoration: "none", width: "100%" }}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", width: "100%", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: "rgba(255,255,255,0.08)", color: "#fff", border: `1px solid ${accentColor}40` }}
            >
              Back to History
            </motion.button>
          </Link>
        ) : (
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} onClick={reset}
            className="btn-primary" style={{ background: accentColor }}
          >Play Again</motion.button>
        )}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <div style={s}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "rgba(255,255,255,0.65)" }}>
        <span>Range: <strong style={{ color: accentColor }}>{difficulty.min} – {difficulty.max}</strong></span>
        <span>Attempts: <strong style={{ color: attempts >= maxAttempts - 2 ? "#ff00ff" : accentColor }}>{attempts}/{maxAttempts}</strong></span>
      </div>
      
      {/* Legend Container */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.1)", padding: "0.75rem 1rem", borderRadius: "0.75rem", fontSize: "0.8rem", color: "rgba(255,255,255,0.7)" }}>
        <div style={{ fontWeight: 700, color: accentColor, marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.75rem" }}>Hint Guide</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "0.375rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span><strong>Much higher / lower</strong> <Flame size={12} color="#d555d5"/> <Snowflake size={12} color="#85edfb"/></span>
            <span>More than 100 away</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span><strong>Higher / lower</strong> <Flame size={12} color="#d555d5"/> <Snowflake size={12} color="#85edfb"/></span>
            <span>More than 30 away</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span><strong>Just a bit higher / lower</strong> <ArrowUp size={12} color="#ffd600"/> <ArrowDown size={12} color="#ffd600"/></span>
            <span>Within 30! (Very close)</span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <input id="guess-number-input" type="number" min={difficulty.min} max={difficulty.max}
          value={guess} onChange={(e) => setGuess(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleGuess()}
          placeholder={`${difficulty.min}–${difficulty.max}`}
          style={{ flex: 1, padding: "0.75rem 1rem", borderRadius: "0.75rem", background: "rgba(255,255,255,0.08)", border: `1px solid ${accentColor}40`, color: "#fff", fontSize: "1.1rem", fontWeight: 700, textAlign: "center", outline: "none" }}
        />
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} onClick={handleGuess}
          style={{ padding: "0.75rem 1.5rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
        >Guess</motion.button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "13rem", overflowY: "auto" }}>
        {[...history].reverse().map((h, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 1rem", borderRadius: "0.5rem", fontSize: "0.875rem",
              background: h.result === "correct" ? "rgba(0,255,100,0.12)" : "rgba(213,85,213,0.12)",
              border: `1px solid ${h.result === "correct" ? "#00ff6440" : "#d555d540"}`,
            }}
          >
            <span>Guessed: <strong style={{ color: accentColor }}>{h.guess}</strong></span>
            <span style={{ display: "flex", alignItems: "center", color: h.result === "correct" ? "#4ade80" : "#d555d5" }}>
              {h.result === "correct" ? <><CheckCircle size={14} style={{ marginRight: "6px" }} /> Correct!</> : <Hint guess={h.guess} target={secret} />}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
