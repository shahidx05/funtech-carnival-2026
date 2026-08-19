import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Lightbulb, ArrowRight, RefreshCw, Trophy, Meh, User, Hash, BookOpen } from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { Spinner, InlineError } from "../ui/FetchStates";
import { getOutputSnippets } from "../../services/api";
import { useParticipant } from "../../context/ParticipantContext";

const LANGUAGES = ["JavaScript", "Python", "C++", "Java"];

export default function GuessOutput({ accentColor = "#85edfb", onResult, reviewEntry }) {
  const { participant, requireParticipant } = useParticipant();
  const [language, setLanguage] = useState(reviewEntry ? reviewEntry.result.language : "JavaScript");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState(reviewEntry ? (reviewEntry.result.answers || []) : []); // {correct, selected, answer, code}
  const [done, setDone] = useState(!!reviewEntry);
  const [fetchKey, setFetchKey] = useState(0);
  const [startTime, setStartTime] = useState(null);

  const fetchFn = useCallback(() => getOutputSnippets(language), [language, fetchKey]); // eslint-disable-line
  const { data, loading, error, retry } = useFetch(fetchFn, [language, fetchKey]);

  const snippets = data || [];
  const current = snippets[index];
  const score = answers.filter((a) => a.correct).length;

  const handleLanguageChange = (lang) => {
    requireParticipant(() => {
      setLanguage(lang);
      setIndex(0); setSelected(null); setRevealed(false); setAnswers([]); setDone(false);
      setFetchKey((k) => k + 1);
      setStartTime(Date.now());
    });
  };

  const handleSelect = (i) => {
    requireParticipant(() => {
      if (revealed || !current) return;
      setSelected(i);
      setRevealed(true);
    });
  };

  const handleNext = () => {
    const isCorrect = selected === current.answer;
    const newAnswers = [...answers, { correct: isCorrect, selected, answer: current.answer, code: current.code }];
    setAnswers(newAnswers);
    const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;

    if (index + 1 >= snippets.length) {
      setDone(true);
      onResult?.({
        score: newAnswers.filter((a) => a.correct).length,
        total: snippets.length,
        language,
        answers: newAnswers,
        timeTaken: elapsed
      });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    }
  };

  const handleReplay = () => {
    setIndex(0); setSelected(null); setRevealed(false); setAnswers([]); setDone(false);
    setFetchKey((k) => k + 1);
    setStartTime(Date.now());
  };

  // ── Results Screen ──────────────────────────────────────────────
  if (done) {
    const pct = Math.round((score / snippets.length) * 100);
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", padding: "1rem 0 0.5rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "0.75rem" }}>
            {pct >= 60 ? <Trophy size={56} color="#ffd600" /> : <Meh size={56} color="#f87171" />}
          </div>
          <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: accentColor, fontSize: "1.4rem", margin: 0 }}>
            {pct >= 80 ? "Excellent!" : pct >= 60 ? "Good job!" : "Keep practicing!"}
          </h3>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            {language} · {score}/{snippets.length} correct ({pct}%)
          </p>
        </div>

        {/* Participant card */}
        {(reviewEntry ? reviewEntry.participant : participant) && (() => {
          const displayParticipant = reviewEntry ? reviewEntry.participant : participant;
          return (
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
          );
        })()}

        {/* Per-question review */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
            Question Review
          </div>
          {answers.map((a, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.625rem 0.875rem", borderRadius: "0.625rem", fontSize: "0.8rem",
              background: a.correct ? "rgba(74,222,128,0.08)" : "rgba(248,113,113,0.08)",
              border: `1px solid ${a.correct ? "#4ade8030" : "#f8717130"}`,
            }}>
              {a.correct ? <Check size={16} color="#4ade80" style={{ flexShrink: 0 }} /> : <X size={16} color="#f87171" style={{ flexShrink: 0 }} />}
              <code style={{ flex: 1, color: "rgba(255,255,255,0.7)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {a.code?.split("\n")[0] || `Q${i + 1}`}
              </code>
              <span style={{ fontWeight: 700, color: a.correct ? "#4ade80" : "#f87171", flexShrink: 0 }}>
                {a.correct ? "Correct" : "Wrong"}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", width: "100%" }}>
          {reviewEntry ? (
            <Link to="/history" style={{ flex: 1, textDecoration: "none" }}>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: "rgba(255,255,255,0.08)", color: "#fff", border: `1px solid ${accentColor}40` }}
              >
                Back to History
              </motion.button>
            </Link>
          ) : (
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={handleReplay}
              style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
            >
              <RefreshCw size={16} /> Play Again
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  }

  // ── Game Screen ─────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Language tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
        {LANGUAGES.map((lang) => (
          <button key={lang} id={`output-lang-${lang.replace(/\+/g, "p").toLowerCase()}`}
            onClick={() => handleLanguageChange(lang)}
            style={{
              padding: "0.375rem 1rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
              background: language === lang ? accentColor : "transparent",
              color: language === lang ? "#0f1035" : accentColor,
              border: `1px solid ${accentColor}`,
            }}
          >{lang}</button>
        ))}
        {snippets.length > 0 && (
          <span style={{ marginLeft: "auto", fontSize: "0.875rem", fontWeight: 700, color: accentColor }}>
            {index + 1}/{snippets.length} · Score: {score}
          </span>
        )}
      </div>

      {loading && <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}><Spinner color={accentColor} /></div>}
      {error && <InlineError message={error} onRetry={retry} color={accentColor} />}

      {!loading && !error && current && (
        <AnimatePresence mode="wait">
          <motion.div key={current._id || index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
            {/* Progress bar */}
            <div style={{ width: "100%", height: "5px", borderRadius: "9999px", background: "rgba(255,255,255,0.08)", overflow: "hidden", marginBottom: "1rem" }}>
              <div style={{ width: `${((index) / snippets.length) * 100}%`, height: "100%", borderRadius: "9999px", background: accentColor, transition: "width 0.3s" }} />
            </div>

            <p style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem", color: "rgba(255,255,255,0.55)" }}>
              What does this code output?
            </p>
            <pre className="code-block" style={{ marginBottom: "1rem" }}>{current.code}</pre>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              {current.options.map((opt, i) => {
                const isCorrect = i === current.answer;
                let bg = "rgba(255,255,255,0.06)", border = "rgba(255,255,255,0.1)", color = "#fff";
                if (revealed) {
                  if (isCorrect) { bg = "rgba(74,222,128,0.15)"; border = "#4ade80"; color = "#4ade80"; }
                  else if (i === selected) { bg = "rgba(248,113,113,0.15)"; border = "#f87171"; color = "#f87171"; }
                }
                return (
                  <motion.button key={i} whileHover={!revealed ? { scale: 1.02 } : {}} whileTap={!revealed ? { scale: 0.98 } : {}}
                    onClick={() => handleSelect(i)} disabled={revealed}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", borderRadius: "0.75rem", fontSize: "0.875rem", textAlign: "left", fontFamily: "'Courier New',monospace", fontWeight: 500, cursor: revealed ? "default" : "pointer", border: `1px solid ${border}`, background: bg, color }}
                  >
                    <span>{opt}</span>
                    {revealed && isCorrect && <Check size={18} />}
                    {revealed && !isCorrect && i === selected && <X size={18} />}
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence>
              {revealed && current.explanation && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                  style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", marginTop: "1rem", padding: "1rem", borderRadius: "0.75rem", fontSize: "0.875rem", background: "rgba(133,237,251,0.08)", border: "1px solid rgba(133,237,251,0.2)", color: "rgba(255,255,255,0.7)" }}
                >
                  <Lightbulb size={18} color={accentColor} style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span>{current.explanation}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {revealed && (
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={handleNext}
                style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", marginTop: "1rem", width: "100%", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
              >
                {index + 1 < snippets.length ? <>Next <ArrowRight size={18} /></> : <>See Results <Trophy size={18} /></>}
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {!loading && !error && !current && snippets.length === 0 && (
        <div style={{ textAlign: "center", padding: "2rem", color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" }}>
          <BookOpen size={36} color={accentColor} style={{ margin: "0 auto 0.75rem", display: "block" }} />
          Click a language above to start!
        </div>
      )}
    </div>
  );
}
