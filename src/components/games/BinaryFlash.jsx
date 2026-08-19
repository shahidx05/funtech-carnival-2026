import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Hash, Trophy, ThumbsUp, Dumbbell, Check, X, RefreshCw } from "lucide-react";
import { useParticipant } from "../../context/ParticipantContext";

const CHALLENGE_DURATION = 8;
const CHALLENGES_PER_ROUND = 8;

function makeChallenge() {
  const toBinary = Math.random() > 0.5;
  if (toBinary) {
    const dec = Math.floor(Math.random() * 128) + 1;
    return { type: "dec→bin", question: `${dec}`, answer: dec.toString(2), hint: "decimal → binary" };
  } else {
    const bits = Math.floor(Math.random() * 7) + 3;
    let dec = 0;
    while (dec === 0) dec = Math.floor(Math.random() * Math.pow(2, bits));
    return { type: "bin→dec", question: dec.toString(2).padStart(bits, "0"), answer: String(dec), hint: "binary → decimal" };
  }
}

export default function BinaryFlash({ accentColor = "#ff00ff", onResult }) {
  const [phase, setPhase] = useState("idle");
  const [challenges, setChallenges] = useState([]);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(CHALLENGE_DURATION);
  const [results, setResults] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const rafRef = useRef(null);
  const inputRef = useRef(null);

  const { requireParticipant } = useParticipant();

  const startGame = useCallback(() => {
    requireParticipant(() => {
      const batch = Array.from({ length: CHALLENGES_PER_ROUND }, makeChallenge);
      setChallenges(batch); setIndex(0); setInput(""); setTimeLeft(CHALLENGE_DURATION); setResults([]); setPhase("playing");
      setStartTime(Date.now());
    });
  }, [requireParticipant]);

  const advanceChallenge = useCallback((correct, given, currentIndex, currentChallenges) => {
    cancelAnimationFrame(rafRef.current);
    const ch = currentChallenges[currentIndex];
    if (!ch) return;
    
    setResults((prev) => {
      const updatedResults = [...prev, { correct, given, answer: ch.answer, question: ch.question, type: ch.type }];
      const next = currentIndex + 1;
      if (next >= CHALLENGES_PER_ROUND) { 
        setPhase("summary"); 
        const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
        onResult?.({
          correct: updatedResults.filter((r) => r.correct).length,
          score: updatedResults.filter((r) => r.correct).length,
          total: CHALLENGES_PER_ROUND,
          timeTaken: elapsed
        }); 
      }
      else { 
        setIndex(next); setInput(""); setTimeLeft(CHALLENGE_DURATION); 
      }
      return updatedResults;
    });
  }, [onResult, startTime]);

  useEffect(() => {
    if (phase !== "playing") { cancelAnimationFrame(rafRef.current); return; }
    inputRef.current?.focus();
    let lastTick = performance.now();
    let remaining = CHALLENGE_DURATION;

    const tick = (now) => {
      remaining = Math.max(0, remaining - (now - lastTick) / 1000);
      lastTick = now;
      setTimeLeft(remaining);
      if (remaining <= 0) { advanceChallenge(false, "—", index, challenges); return; }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, index]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (e) => {
    e?.preventDefault();
    const ch = challenges[index];
    if (!ch) return;
    const trimmed = input.trim().replace(/^0+(?=.)/, "");
    advanceChallenge(trimmed === ch.answer, input.trim() || "—", index, challenges);
  };

  const currentChallenge = challenges[index];
  const correct = results.filter((r) => r.correct).length;

  if (phase === "idle") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem", textAlign: "center" }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "0.5rem" }}>
        <Zap size={64} color={accentColor} />
      </div>
      <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: accentColor, fontSize: "1.25rem" }}>Binary Flash Challenge</h3>
      <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.6 }}>
        Convert binary↔decimal against the clock.<br />
        <strong style={{ color: accentColor }}>{CHALLENGE_DURATION}s</strong> per question · {CHALLENGES_PER_ROUND} questions per round.
      </p>
      <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem", textAlign: "left", width: "100%", maxWidth: "280px", fontSize: "0.875rem", color: "rgba(255,255,255,0.65)" }}>
        <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", margin: 0 }}>
          <Hash size={16} /> <strong style={{ color: "#fff" }}>Decimal → Binary:</strong> 5 → 101
        </p>
        <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", margin: 0 }}>
          <Zap size={16} /> <strong style={{ color: "#fff" }}>Binary → Decimal:</strong> 1010 → 10
        </p>
      </div>
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={startGame}
        className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: accentColor }}
      >
        Start Challenge <Zap size={18} />
      </motion.button>
    </div>
  );

  if (phase === "summary") {
    const pct = Math.round((correct / CHALLENGES_PER_ROUND) * 100);
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "0.5rem" }}>
            {pct >= 80 ? <Trophy size={56} color="#ffd600" /> : pct >= 50 ? <ThumbsUp size={56} color="#4ade80" /> : <Dumbbell size={56} color="#f87171" />}
          </div>
          <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: accentColor, fontSize: "1.25rem" }}>{correct}/{CHALLENGES_PER_ROUND} Correct!</h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem", maxHeight: "13rem", overflowY: "auto" }}>
          {results.map((r, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.375rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.8rem",
              background: r.correct ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)", border: `1px solid ${r.correct ? "#4ade8040" : "#f8717140"}`
            }}>
              <span style={{ color: "rgba(255,255,255,0.65)" }}>{r.type === "dec→bin" ? `${r.question} → bin` : `${r.question} → dec`}</span>
              <span style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: r.correct ? "#4ade80" : "#f87171" }}>
                {r.correct ? <Check size={14} /> : <X size={14} />} {r.correct ? r.answer : `${r.given} (${r.answer})`}
              </span>
            </div>
          ))}
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={startGame}
          style={{ display: "inline-flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
        >Play Again <RefreshCw size={18} /></motion.button>
      </motion.div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
        <span style={{ color: "rgba(255,255,255,0.65)" }}>Q {index + 1}/{CHALLENGES_PER_ROUND}</span>
        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: accentColor }}><Check size={14} /> {correct} correct</span>
      </div>
      <div style={{ width: "100%", height: "8px", borderRadius: "9999px", background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${(timeLeft / CHALLENGE_DURATION) * 100}%`, height: "100%", borderRadius: "9999px", background: timeLeft < 3 ? "#f87171" : accentColor, transition: "background 0.3s" }} />
      </div>
      <div style={{ textAlign: "right", fontSize: "0.875rem", fontWeight: 700, color: timeLeft < 3 ? "#f87171" : accentColor }}>{Math.ceil(timeLeft)}s</div>

      <AnimatePresence mode="wait">
        {currentChallenge && (
          <motion.div key={index} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem", textAlign: "center" }}
          >
            <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "rgba(255,255,255,0.65)" }}>{currentChallenge.hint}</p>
            <div style={{
              padding: "1.25rem 2rem", borderRadius: "1rem", fontSize: "2rem", fontWeight: 700, fontFamily: "'Courier New',monospace",
              background: "rgba(255,255,255,0.06)", border: `2px solid ${accentColor}40`, color: "#fff", letterSpacing: "0.1em"
            }}
            >{currentChallenge.question}</div>
            <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.75rem", width: "100%", maxWidth: "280px" }}>
              <input ref={inputRef} id="binary-input" type="text" value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Your answer…" autoComplete="off"
                style={{
                  flex: 1, padding: "0.75rem 1rem", borderRadius: "0.75rem", background: "rgba(255,255,255,0.08)", border: `1px solid ${accentColor}40`,
                  color: "#fff", fontFamily: "'Courier New',monospace", fontSize: "1.1rem", fontWeight: 700, textAlign: "center", outline: "none"
                }}
              />
              <motion.button type="submit" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                style={{ padding: "0.75rem 1.25rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
              >Go</motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
