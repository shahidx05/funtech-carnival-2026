import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, Keyboard, RefreshCw } from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { Spinner, InlineError } from "../ui/FetchStates";
import { getLeaderboard, submitScore } from "../../services/api";
import { useParticipant } from "../../context/ParticipantContext";

const SENTENCES = [
  "The quick brown fox jumps over the lazy dog and keeps running through the forest.",
  "Programming is the art of telling another human what one wants the computer to do.",
  "Technology is best when it brings people together and makes learning fun for everyone.",
  "In software development the best code is code that is simple clear and easy to read.",
  "FunTech club is where curious minds meet cool projects hackathons and great friends.",
  "A good programmer is someone who always looks both ways before crossing a one way street.",
  "First solve the problem then write the code and always remember to have fun doing it.",
];

const DURATION = 30;

function computeStats(typed, target) {
  const typedWords = typed.trim().split(/\s+/).filter(Boolean);
  const targetWords = target.trim().split(/\s+/);
  let correct = 0;
  typedWords.forEach((w, i) => { if (w === targetWords[i]) correct++; });
  const wpm = Math.round((typedWords.length / DURATION) * 60);
  const accuracy = typedWords.length > 0 ? Math.round((correct / typedWords.length) * 100) : 0;
  return { wpm, accuracy };
}

/**
 * @param {{ accentColor?: string, participantId?: string, onResult?: Function }} props
 */
export default function SpeedTyping({ accentColor = "#ff6ecd", participantId, onResult }) {
  const [phase, setPhase] = useState("idle");
  const [sentence, setSentence] = useState("");
  const [typed, setTyped] = useState("");
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [submitState, setSubmitState] = useState("idle");
  const [submitError, setSubmitError] = useState(null);
  const [boardRefreshKey, setBoardRefreshKey] = useState(0);
  const intervalRef = useRef(null);
  const inputRef = useRef(null);

  const boardFn = useCallback(() => getLeaderboard(), [boardRefreshKey]); // eslint-disable-line
  const { data: leaderboard, loading: boardLoading, error: boardError, retry: boardRetry } = useFetch(boardFn, [boardRefreshKey]);

  const { requireParticipant } = useParticipant();

  const startGame = () => {
    requireParticipant(() => {
      const s = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
      setSentence(s); setTyped(""); setTimeLeft(DURATION);
      setWpm(0); setAccuracy(0);
      setSubmitState("idle"); setSubmitError(null);
      setPhase("playing");
    });
  };

  useEffect(() => {
    if (phase !== "playing") return;
    inputRef.current?.focus();
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(intervalRef.current); setPhase("done"); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase]);

  const handleTyping = (e) => {
    const val = e.target.value;
    setTyped(val);
    const stats = computeStats(val, sentence);
    setWpm(stats.wpm); setAccuracy(stats.accuracy);
  };

  useEffect(() => {
    if (phase !== "done") return;
    const stats = computeStats(typed, sentence);
    setWpm(stats.wpm); setAccuracy(stats.accuracy);
    // Fire onResult callback
    onResult?.({ wpm: stats.wpm, accuracy: stats.accuracy });
  }, [phase]); // eslint-disable-line

  const handleSubmit = async () => {
    if (submitState === "submitting") return;
    const nameToUse = playerName.trim();
    // If we have a participantId, name is pulled server-side — no local name needed
    if (!participantId && !nameToUse) { setSubmitError("Please enter your name."); return; }
    setSubmitState("submitting"); setSubmitError(null);
    try {
      await submitScore({ participantId, name: nameToUse || undefined, wpm, accuracy });
      setSubmitState("done");
      setBoardRefreshKey((k) => k + 1);
    } catch (err) {
      setSubmitState("error");
      setSubmitError(err.message);
    }
  };

  const renderSentence = () =>
    sentence.split("").map((char, i) => {
      const tc = typed[i];
      const color = tc === undefined ? "rgba(255,255,255,0.45)" : tc === char ? "#4ade80" : "#f87171";
      return <span key={i} style={{ color, fontWeight: tc !== undefined ? 600 : 400 }}>{char}</span>;
    });

  if (phase === "idle") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem", textAlign: "center", padding: "1rem 0" }}>
      <Keyboard size={48} color={accentColor} />
      <p style={{ color: "rgba(255,255,255,0.65)" }}>Type the sentence as fast as you can in <strong style={{ color: accentColor }}>30 seconds</strong>.</p>
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={startGame}
        style={{ padding: "0.875rem 2rem", borderRadius: "9999px", fontWeight: 800, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
      >Start Typing Test</motion.button>
    </div>
  );

  if (phase === "playing") return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: "1.75rem", fontWeight: 700, fontFamily: "'Black Ops One',system-ui", color: timeLeft <= 10 ? "#f87171" : accentColor }}>{timeLeft}s</div>
        <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.875rem" }}>
          <span style={{ color: "rgba(255,255,255,0.65)" }}>WPM: <strong style={{ color: accentColor }}>{wpm}</strong></span>
          <span style={{ color: "rgba(255,255,255,0.65)" }}>Acc: <strong style={{ color: "#4ade80" }}>{accuracy}%</strong></span>
        </div>
      </div>
      <div style={{ width: "100%", height: "6px", borderRadius: "9999px", background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${(timeLeft / DURATION) * 100}%`, height: "100%", borderRadius: "9999px", background: accentColor, transition: "width 1s linear" }} />
      </div>
      <div style={{ padding: "1rem", borderRadius: "0.75rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "'Courier New',monospace", fontSize: "1rem", lineHeight: 2 }}>
        {renderSentence()}
      </div>
      <textarea ref={inputRef} id="typing-input" value={typed} onChange={handleTyping} rows={3}
        placeholder="Start typing here…"
        style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "0.75rem", background: "rgba(255,255,255,0.07)", border: `1px solid ${accentColor}40`, color: "#fff", fontFamily: "'Courier New',monospace", fontSize: "0.875rem", resize: "none", outline: "none" }}
      />
    </div>
  );

  // Done phase
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="glass-card" style={{ padding: "1.5rem", textAlign: "center" }}
      >
        <Trophy size={36} color="#ffd600" style={{ margin: "0 auto 0.75rem", display: "block" }} />
        <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: accentColor, fontSize: "1.25rem", marginBottom: "0.75rem" }}>Time's Up!</h3>
        <div style={{ display: "flex", justifyContent: "center", gap: "3rem" }}>
          <div><div style={{ fontSize: "2rem", fontWeight: 700, color: accentColor }}>{wpm}</div><div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.65)" }}>WPM</div></div>
          <div><div style={{ fontSize: "2rem", fontWeight: 700, color: "#4ade80" }}>{accuracy}%</div><div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.65)" }}>Accuracy</div></div>
        </div>
      </motion.div>

      {/* Submit score */}
      {submitState === "idle" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          {!participantId && (
            <input id="typing-name-input" type="text" value={playerName}
              onChange={(e) => { setPlayerName(e.target.value); setSubmitError(null); }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()} placeholder="Your name (max 20 chars)" maxLength={20}
              style={{ padding: "0.625rem 1rem", borderRadius: "0.75rem", background: "rgba(255,255,255,0.08)", border: `1px solid ${accentColor}40`, color: "#fff", outline: "none" }}
            />
          )}
          {submitError && <p style={{ fontSize: "0.8rem", color: "#f87171" }}>{submitError}</p>}
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={handleSubmit}
            style={{ padding: "0.75rem", borderRadius: "9999px", fontWeight: 800, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
          >{participantId ? "Save to Leaderboard" : "Submit Score"}</motion.button>
        </div>
      )}
      {submitState === "submitting" && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", padding: "0.5rem" }}>
          <Spinner size={20} color={accentColor} />
          <span style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.65)" }}>Saving…</span>
        </div>
      )}
      {submitState === "done" && <p style={{ textAlign: "center", fontSize: "0.875rem", color: "#4ade80" }}>Score saved! See you on the leaderboard.</p>}
      {submitState === "error" && <InlineError message={submitError} onRetry={() => setSubmitState("idle")} color={accentColor} />}

      {/* Top-5 teaser */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.625rem" }}>
          <h4 style={{ fontFamily: "'Black Ops One',system-ui", color: "#ffd600", fontSize: "0.875rem", margin: 0 }}>Top 5</h4>
          <Link to="/games/typing-speed/leaderboard" style={{ fontSize: "0.75rem", fontWeight: 700, color: accentColor, textDecoration: "none", display: "flex", alignItems: "center", gap: "0.25rem" }}>
            <Trophy size={12} /> Full Leaderboard
          </Link>
        </div>
        {boardLoading && <div style={{ display: "flex", justifyContent: "center", padding: "0.75rem" }}><Spinner size={20} color="#ffd600" /></div>}
        {boardError && <InlineError message={boardError} onRetry={boardRetry} color="#ffd600" />}
        {leaderboard && leaderboard.slice(0, 5).map((entry, i) => (
          <div key={entry._id || entry.id} style={{
            display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem 0.875rem", borderRadius: "0.625rem", fontSize: "0.875rem", marginBottom: "0.375rem",
            background: i === 0 ? "rgba(255,214,0,0.08)" : "rgba(255,255,255,0.04)"
          }}>
            <span style={{ width: "1.5rem", textAlign: "center", fontWeight: 700, color: i < 3 ? "#ffd600" : "rgba(255,255,255,0.5)" }}>{i + 1}</span>
            <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.name}</span>
            <span style={{ fontWeight: 700, color: accentColor }}>{entry.wpm} WPM</span>
          </div>
        ))}
      </div>

      <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={startGame}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, cursor: "pointer", background: "rgba(255,255,255,0.08)", color: "#fff", border: `1px solid ${accentColor}40` }}
      ><RefreshCw size={16} /> Try Again</motion.button>
    </div>
  );
}
