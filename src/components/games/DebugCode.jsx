import { useState, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Editor from "@monaco-editor/react";
import { useFetch } from "../../hooks/useFetch";
import { Spinner, InlineError } from "../ui/FetchStates";
import { getDebugSnippets, runCode, logGameHistory } from "../../services/api";
import { useParticipant } from "../../context/ParticipantContext";
import { Bug, Play, RefreshCw, CheckCircle, AlertCircle, Terminal, Trophy, ArrowRight, User, X } from "lucide-react";

// Map display language labels → Judge0 language keys
const LANG_DISPLAY = ["JavaScript", "Python", "C++", "Java"];
const LANG_KEY = {
  JavaScript: "javascript",
  Python:     "python",
  "C++":      "cpp",
  Java:       "java",
};
const MONACO_LANG = {
  JavaScript: "javascript",
  Python:     "python",
  "C++":      "cpp",
  Java:       "java",
};

const TOTAL_SNIPPETS = 3;

function OutputPanel({ running, result, won, expectedOutput }) {
  if (running) return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem", color: "rgba(255,255,255,0.65)", fontSize: "0.875rem" }}>
      <Spinner size={18} color="#d555d5" /> Running your code against Judge0…
    </div>
  );

  if (!result) return (
    <div style={{ padding: "1rem", fontSize: "0.85rem", color: "rgba(255,255,255,0.35)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <Terminal size={15} /> Output will appear here after you run your code.
    </div>
  );

  const { stdout, stderr, compileOutput, status } = result;
  const hasError = compileOutput || stderr;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "0.75rem" }}>
      {status && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.75rem", fontWeight: 700,
          color: won ? "#4ade80" : hasError ? "#f87171" : "rgba(255,255,255,0.55)" }}>
          {won ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
          {status}
        </div>
      )}
      {compileOutput && (
        <div>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#f97316", marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Compile Output</div>
          <pre style={{ fontSize: "0.8rem", color: "#fca5a5", background: "rgba(249,115,22,0.08)", padding: "0.75rem", borderRadius: "0.5rem", overflow: "auto", margin: 0, border: "1px solid rgba(249,115,22,0.2)" }}>{compileOutput}</pre>
        </div>
      )}
      {stderr && !compileOutput && (
        <div>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#f87171", marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Error</div>
          <pre style={{ fontSize: "0.8rem", color: "#fca5a5", background: "rgba(248,113,113,0.08)", padding: "0.75rem", borderRadius: "0.5rem", overflow: "auto", margin: 0, border: "1px solid rgba(248,113,113,0.2)" }}>{stderr}</pre>
        </div>
      )}
      {stdout !== null && stdout !== undefined && (
        <div>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: won ? "#4ade80" : "rgba(255,255,255,0.5)", marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Output</div>
          <pre style={{ fontSize: "0.875rem", color: won ? "#4ade80" : "#e2e8f0", background: won ? "rgba(74,222,128,0.07)" : "rgba(255,255,255,0.04)", padding: "0.75rem", borderRadius: "0.5rem", overflow: "auto", margin: 0, border: `1px solid ${won ? "rgba(74,222,128,0.25)" : "rgba(255,255,255,0.08)"}` }}>{stdout || "(no output)"}</pre>
          {!won && expectedOutput && stdout && (
            <div style={{ marginTop: "0.5rem", fontSize: "0.75rem", color: "rgba(255,255,255,0.45)" }}>
              Expected: <code style={{ color: "#ffd600" }}>{expectedOutput}</code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DebugCode({ accentColor = "#d555d5", onResult, reviewEntry }) {
  const { participant, requireParticipant } = useParticipant();
  const [language, setLanguage] = useState(reviewEntry ? (LANG_DISPLAY.find(l => LANG_KEY[l] === reviewEntry.result.language) || "C++") : "C++");
  const [snippetIndex, setSnippetIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [runError, setRunError] = useState(null);
  const [won, setWon] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [results, setResults] = useState(reviewEntry ? (reviewEntry.result.results || []) : []); // [{title, solved, attempts}]
  const [allDone, setAllDone] = useState(!!reviewEntry);
  const [fetchKey, setFetchKey] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const editorRef = useRef(null);

  const fetchFn = useCallback(() => getDebugSnippets(language), [language, fetchKey]); // eslint-disable-line
  const { data, loading, error, retry } = useFetch(fetchFn, [language, fetchKey]);

  const snippets = data || [];
  const current = snippets[snippetIndex] || null;
  const solvedCount = results.filter((r) => r.solved).length;

  const resetState = () => { setRunResult(null); setRunError(null); setWon(false); setAttempts(0); };

  const handleLanguageChange = (lang) => {
    requireParticipant(() => {
      setLanguage(lang); setSnippetIndex(0); resetState();
      setResults([]); setAllDone(false); setFetchKey((k) => k + 1);
      setStartTime(Date.now());
    });
  };

  const handleReset = () => {
    if (editorRef.current && current) editorRef.current.setValue(current.buggyCode);
    resetState();
  };

  const handleSkip = () => {
    const newResults = [...results, { title: current?.title || `Snippet ${snippetIndex + 1}`, solved: false, attempts }];
    setResults(newResults);
    const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
    if (snippetIndex + 1 >= TOTAL_SNIPPETS || snippetIndex + 1 >= snippets.length) {
      setAllDone(true);
      onResult?.({
        score: newResults.filter((r) => r.solved).length,
        solved: newResults.filter((r) => r.solved).length,
        total: newResults.length,
        language: LANG_KEY[language],
        results: newResults,
        timeTaken: elapsed
      });
    } else {
      setSnippetIndex((i) => i + 1);
      resetState();
    }
  };

  const handleRun = async () => {
    requireParticipant(async () => {
      if (running || !current) return;
      const sourceCode = editorRef.current?.getValue?.() ?? current.buggyCode;
      if (!sourceCode.trim()) return;

      setRunning(true); setRunError(null); setRunResult(null);
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      try {
        const result = await runCode({ sourceCode, language: LANG_KEY[language] });
        setRunResult(result);

        const expectedTrimmed = (current.expectedOutput || "").trim();
        const actualTrimmed   = (result.stdout || "").trim();
        const isWin = expectedTrimmed.length > 0 && actualTrimmed === expectedTrimmed;

        if (isWin) {
          setWon(true);
          if (participant?.participantId) {
            try {
              await logGameHistory({
                participantId: participant.participantId,
                gameType: "debug-code",
                result: { language: LANG_KEY[language], attempts: newAttempts, solved: true },
              });
            } catch { /* silent */ }
          }
        }
      } catch (err) {
        setRunError(err.message || "Couldn't run your code — please try again.");
      } finally {
        setRunning(false);
      }
    });
  };

  const handleNextProblem = () => {
    const newResults = [...results, { title: current?.title || `Snippet ${snippetIndex + 1}`, solved: won, attempts }];
    setResults(newResults);
    const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
    if (snippetIndex + 1 >= TOTAL_SNIPPETS || snippetIndex + 1 >= snippets.length) {
      setAllDone(true);
      onResult?.({
        score: newResults.filter((r) => r.solved).length,
        solved: newResults.filter((r) => r.solved).length,
        total: newResults.length,
        language: LANG_KEY[language],
        results: newResults,
        timeTaken: elapsed
      });
    } else {
      setSnippetIndex((i) => i + 1);
      resetState();
    }
  };

  const handleReplay = () => {
    setSnippetIndex(0); resetState(); setResults([]); setAllDone(false);
    setFetchKey((k) => k + 1);
    setStartTime(Date.now());
  };

  // ── All Done / Results Screen ───────────────────────────────────
  if (allDone) {
    const pct = Math.round((solvedCount / results.length) * 100);
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", padding: "1rem 0 0.5rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "0.75rem" }}>
            {pct >= 67 ? <Trophy size={56} color="#ffd600" /> : <Bug size={56} color="#d555d5" />}
          </div>
          <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: accentColor, fontSize: "1.4rem", margin: 0 }}>
            {pct === 100 ? "Perfect Debugger!" : pct >= 67 ? "Nice debugging!" : "Keep practicing!"}
          </h3>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            {language} · {solvedCount}/{results.length} bugs fixed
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

        {/* Problem review */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
            Bug Review
          </div>
          {results.map((r, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.625rem 0.875rem", borderRadius: "0.625rem", fontSize: "0.875rem",
              background: r.solved ? "rgba(74,222,128,0.08)" : "rgba(248,113,113,0.08)",
              border: `1px solid ${r.solved ? "#4ade8030" : "#f8717130"}`,
            }}>
              {r.solved ? <CheckCircle size={16} color="#4ade80" style={{ flexShrink: 0 }} /> : <X size={16} color="#f87171" style={{ flexShrink: 0 }} />}
              <span style={{ flex: 1, color: "rgba(255,255,255,0.75)" }}>{r.title}</span>
              <span style={{ fontWeight: 700, fontSize: "0.8rem", color: r.solved ? "#4ade80" : "#f87171", flexShrink: 0 }}>
                {r.solved ? `Fixed (${r.attempts} attempt${r.attempts !== 1 ? "s" : ""})` : "Not fixed"}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        {reviewEntry ? (
          <Link to="/history" style={{ textDecoration: "none", width: "100%" }}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", width: "100%", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: "rgba(255,255,255,0.08)", color: "#fff", border: `1px solid ${accentColor}40` }}
            >
              Back to History
            </motion.button>
          </Link>
        ) : (
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={handleReplay}
            style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.75rem", fontWeight: 700, border: "none", cursor: "pointer", background: accentColor, color: "#0f1035" }}
          >
            <RefreshCw size={16} /> Try New Problems
          </motion.button>
        )}
      </motion.div>
    );
  }

  // ── Game Screen ─────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Language tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
        {LANG_DISPLAY.map((lang) => (
          <button key={lang} onClick={() => handleLanguageChange(lang)}
            style={{ padding: "0.375rem 1rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
              background: language === lang ? accentColor : "transparent",
              color: language === lang ? "#0f1035" : accentColor,
              border: `1px solid ${accentColor}`,
            }}
          >{lang}</button>
        ))}
        {snippets.length > 0 && (
          <span style={{ marginLeft: "auto", fontSize: "0.8rem", fontWeight: 700, color: accentColor }}>
            Problem {snippetIndex + 1}/{Math.min(TOTAL_SNIPPETS, snippets.length)}
          </span>
        )}
      </div>

      {loading && <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}><Spinner color={accentColor} /></div>}
      {error && <InlineError message={error} onRetry={retry} color={accentColor} />}

      {!loading && !error && current && (
        <>
          {/* Snippet info */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Bug size={15} color={accentColor} />
            <span style={{ fontSize: "0.875rem", fontWeight: 600, color: accentColor }}>{current.title}</span>
            <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "rgba(255,255,255,0.45)" }}>
              Attempts: {attempts}
            </span>
          </div>

          <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.55)", margin: "0 0 -0.5rem" }}>
            Fix the bug in the editor below, then click <strong style={{ color: accentColor }}>Run Code</strong> to test.
          </p>

          {/* Monaco Editor */}
          <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${won ? "rgba(74,222,128,0.4)" : "rgba(255,255,255,0.1)"}` }}>
            <Editor
              height="220px"
              language={MONACO_LANG[language]}
              defaultValue={current.buggyCode}
              key={`${language}-${snippetIndex}-${fetchKey}`}
              theme="vs-dark"
              onMount={(editor) => { editorRef.current = editor; }}
              options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, lineNumbers: "on", tabSize: 2, wordWrap: "on", automaticLayout: true, readOnly: won }}
            />
          </div>

          {/* Action bar */}
          <div style={{ display: "flex", gap: "0.625rem", flexWrap: "wrap" }}>
            <motion.button id="debug-run-btn"
              whileHover={running ? {} : { scale: 1.04 }} whileTap={running ? {} : { scale: 0.97 }}
              onClick={handleRun} disabled={running || won}
              style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: "0.75rem", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: running || won ? "not-allowed" : "pointer",
                background: won ? "rgba(74,222,128,0.2)" : running ? `${accentColor}40` : accentColor,
                color: won ? "#4ade80" : "#0f1035",
              }}
            >
              {running ? <><Spinner size={14} color="#0f1035" /> Running…</> : won ? <><CheckCircle size={14} /> Solved!</> : <><Play size={14} /> Run Code</>}
            </motion.button>

            {!won && (
              <button onClick={handleReset}
                style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.625rem 1rem", borderRadius: "0.75rem", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)" }}
              >
                <RefreshCw size={13} /> Reset
              </button>
            )}

            <button onClick={handleSkip}
              style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.625rem 1rem", borderRadius: "0.75rem", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }}
            >
              Skip →
            </button>
          </div>

          {runError && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1rem", borderRadius: "0.625rem", background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.25)", fontSize: "0.875rem", color: "#f87171" }}>
              <AlertCircle size={15} /> {runError}
              <button onClick={handleRun} style={{ marginLeft: "auto", padding: "0.25rem 0.75rem", borderRadius: "9999px", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", background: "none", border: "1px solid #f87171", color: "#f87171" }}>Retry</button>
            </div>
          )}

          {/* Output panel */}
          <div style={{ borderRadius: "0.75rem", border: `1px solid ${won ? "rgba(74,222,128,0.3)" : "rgba(255,255,255,0.08)"}`, background: "rgba(0,0,0,0.25)", minHeight: "80px" }}>
            <OutputPanel running={running} result={runResult} won={won} expectedOutput={current.expectedOutput} />
          </div>

          {/* Win → next problem */}
          <AnimatePresence>
            {won && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ padding: "1.25rem", borderRadius: "0.75rem", background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.3)", textAlign: "center" }}
              >
                <div style={{ display: "flex", justifyContent: "center", marginBottom: "0.5rem" }}>
                  <Trophy size={40} color="#4ade80" />
                </div>
                <p style={{ fontWeight: 700, color: "#4ade80", marginBottom: "0.25rem" }}>Bug fixed! Code runs correctly.</p>
                <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.55)", marginBottom: "0.875rem" }}>Solved in {attempts} attempt{attempts !== 1 ? "s" : ""}.</p>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={handleNextProblem}
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", padding: "0.625rem 1.5rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 700, cursor: "pointer", background: "#4ade80", color: "#0f1035", border: "none" }}
                >
                  {snippetIndex + 1 < Math.min(TOTAL_SNIPPETS, snippets.length) ? <>Next Bug <ArrowRight size={14} /></> : <>See Results <Trophy size={14} /></>}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hint after first run */}
          {(runResult || won) && current.explanation && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", fontSize: "0.85rem", background: `${accentColor}10`, border: `1px solid ${accentColor}25`, color: "rgba(255,255,255,0.7)" }}
            >
              <strong style={{ color: accentColor }}>Hint: </strong>{current.explanation}
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
