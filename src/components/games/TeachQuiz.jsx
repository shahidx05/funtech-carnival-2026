import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Lightbulb, ArrowRight, Flag } from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { Spinner, InlineError } from "../ui/FetchStates";
import { getQuizQuestions } from "../../services/api";
import { useParticipant } from "../../context/ParticipantContext";
import { QuizResultScreen } from "./QuizResultScreen";

function QuizGame({ questions, accentColor, onResult, onReplay, reviewEntry }) {
  const { requireParticipant } = useParticipant();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState(reviewEntry ? (reviewEntry.result.answers || []) : []); // {correct}
  const [done, setDone] = useState(!!reviewEntry);
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    if (!reviewEntry) setStartTime(Date.now());
  }, [reviewEntry]);

  const current = questions[index];
  const score = answers.filter((a) => a.correct).length;

  const handleSelect = (i) => {
    requireParticipant(() => {
      if (revealed) return;
      setSelected(i);
      setRevealed(true);
    });
  };

  const handleNext = () => {
    const isCorrect = selected === current.answer;
    const newAnswers = [...answers, { correct: isCorrect }];
    setAnswers(newAnswers);
    const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;

    if (index + 1 >= questions.length) {
      setDone(true);
      onResult?.({
        score: newAnswers.filter((a) => a.correct).length,
        total: questions.length,
        questions,
        answers: newAnswers,
        timeTaken: elapsed
      });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    }
  };

  const restart = () => {
    setIndex(0); setSelected(null); setRevealed(false); setAnswers([]); setDone(false);
  };

  if (done) {
    return (
      <QuizResultScreen
        score={score}
        total={questions.length}
        accentColor={accentColor}
        answers={answers}
        questions={questions}
        onReplay={onReplay || restart}
        isReview={!!reviewEntry}
        reviewParticipant={reviewEntry?.participant}
      />
    );
  }

  if (!current) {
    return <div style={{ textAlign: "center", padding: "2rem", color: "rgba(255,255,255,0.5)" }}>No questions available right now. Please try again later.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
        <span style={{ color: "rgba(255,255,255,0.65)" }}>Question {index + 1} of {questions.length}</span>
        <span style={{ color: accentColor }}>Score: {score}</span>
      </div>
      <div style={{ width: "100%", height: "6px", borderRadius: "9999px", background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${((index + 1) / questions.length) * 100}%`, height: "100%", borderRadius: "9999px", background: accentColor, transition: "width 0.3s" }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={current._id || index} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <p style={{ fontSize: "1rem", fontWeight: 600, lineHeight: 1.6 }}>{current.question}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            {current.options.map((opt, i) => {
              const isCorrect = i === current.answer;
              let bg = "rgba(255,255,255,0.06)", border = "rgba(255,255,255,0.1)", color = "#fff";
              if (revealed) {
                if (isCorrect) { bg = "rgba(74,222,128,0.15)"; border = "#4ade80"; color = "#4ade80"; }
                else if (i === selected) { bg = "rgba(248,113,113,0.15)"; border = "#f87171"; color = "#f87171"; }
              }
              return (
                <motion.button key={i} whileHover={!revealed ? { scale: 1.02, x: 4 } : {}} whileTap={!revealed ? { scale: 0.98 } : {}}
                  onClick={() => handleSelect(i)} disabled={revealed}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", borderRadius: "0.75rem", fontSize: "0.875rem", textAlign: "left", fontWeight: 500, cursor: revealed ? "default" : "pointer", border: `1px solid ${border}`, background: bg, color }}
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
                style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", padding: "1rem", borderRadius: "0.75rem", fontSize: "0.875rem", background: `${accentColor}12`, border: `1px solid ${accentColor}30`, color: "rgba(255,255,255,0.7)" }}
              >
                <Lightbulb size={18} color={accentColor} style={{ flexShrink: 0, marginTop: "2px" }} />
                <span>{current.explanation}</span>
              </motion.div>
            )}
          </AnimatePresence>
          {revealed && (
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={handleNext}
              style={{ display: "inline-flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
            >
              {index + 1 < questions.length ? <>Next <ArrowRight size={18} /></> : <>See Results <Flag size={18} /></>}
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function TeachQuiz({ accentColor = "#ffd600", onResult, reviewEntry }) {
  const [fetchKey, setFetchKey] = useState(0);
  const fetchFn = useCallback(() => getQuizQuestions("teach"), [fetchKey]); // eslint-disable-line
  const { data, loading, error, retry } = useFetch(fetchFn, [fetchKey]);

  const questions = reviewEntry ? (reviewEntry.result.questions || []) : (data || []);

  if (loading && !reviewEntry) return <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}><Spinner color={accentColor} /></div>;
  if (error && !reviewEntry) return <InlineError message={error} onRetry={retry} color={accentColor} />;

  return <QuizGame key={fetchKey} questions={questions} accentColor={accentColor} onResult={onResult} onReplay={() => setFetchKey((k) => k + 1)} reviewEntry={reviewEntry} />;
}
