import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, Smile, Meh, Check, X, User, RefreshCw } from "lucide-react";
import { useParticipant } from "../../context/ParticipantContext";

/** Shared results screen: shows participant card + per-question score summary */
export function QuizResultScreen({ score, total, accentColor, answers, questions, onReplay, reviewParticipant, isReview }) {
  const { participant } = useParticipant();
  const displayParticipant = reviewParticipant || participant;
  const pct = Math.round((score / total) * 100);
  const EmojiIcon = pct >= 70 ? Trophy : pct >= 40 ? Smile : Meh;
  const msg = pct >= 70 ? "Excellent work!" : pct >= 40 ? "Good effort!" : "Keep practicing!";

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
    >
      {/* Score header */}
      <div style={{ textAlign: "center", padding: "1rem 0 0.5rem" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "0.75rem" }}>
          <EmojiIcon size={56} color={accentColor} />
        </div>
        <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: accentColor, fontSize: "1.4rem", margin: 0 }}>{msg}</h3>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
          {score}/{total} correct ({pct}%)
        </p>
      </div>

      {/* Participant card */}
      {displayParticipant && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem 1.25rem", borderRadius: "0.875rem", background: `${accentColor}12`, border: `1px solid ${accentColor}30` }}>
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
      )}

      {/* Per-question review */}
      {answers && questions && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
            Question Review
          </div>
          {answers.map((a, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.625rem 0.875rem", borderRadius: "0.625rem", fontSize: "0.8rem",
              background: a.correct ? "rgba(74,222,128,0.08)" : "rgba(248,113,113,0.08)",
              border: `1px solid ${a.correct ? "#4ade8030" : "#f8717130"}`,
            }}>
              {a.correct
                ? <Check size={15} color="#4ade80" style={{ flexShrink: 0, marginTop: "2px" }} />
                : <X size={15} color="#f87171" style={{ flexShrink: 0, marginTop: "2px" }} />}
              <span style={{ flex: 1, color: "rgba(255,255,255,0.7)", lineHeight: 1.4 }}>
                {questions[i]?.question || `Q${i + 1}`}
              </span>
              <span style={{ fontWeight: 700, color: a.correct ? "#4ade80" : "#f87171", flexShrink: 0 }}>
                {a.correct ? "✓" : "✗"}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {isReview ? (
        <Link to="/history" style={{ textDecoration: "none", width: "100%" }}>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", width: "100%", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: "rgba(255,255,255,0.08)", color: "#fff", border: `1px solid ${accentColor}40` }}
          >
            Back to History
          </motion.button>
        </Link>
      ) : (
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={onReplay}
          style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
        >
          <RefreshCw size={16} /> Play Again
        </motion.button>
      )}
    </motion.div>
  );
}
