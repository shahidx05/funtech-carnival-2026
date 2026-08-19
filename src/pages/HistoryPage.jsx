import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { History, Hash, Code2, Bug, Keyboard, Grid3x3, Binary, BookOpen, Smile, Clock, ChevronRight, Gamepad2 } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { SectionLoader, ErrorCard } from "../components/ui/FetchStates";
import { useParticipant } from "../context/ParticipantContext";
import { getGlobalHistory } from "../services/api";

const GAME_META = {
  "guess-number": { label: "Guess the Number", icon: Hash,     color: "#ffd600",  route: "/games/guess-number" },
  "guess-output": { label: "Guess the Output", icon: Code2,    color: "#85edfb",  route: "/games/guess-output" },
  "debug-code":   { label: "Debug the Code",   icon: Bug,      color: "#d555d5",  route: "/games/debug-code"   },
  "typing-speed": { label: "Speed Typing",     icon: Keyboard, color: "#ff6ecd",  route: "/games/typing-speed" },
  "tic-tac-toe":  { label: "Tic-Tac-Toe",     icon: Grid3x3,  color: "#4ade80",  route: "/games/tic-tac-toe"  },
  "binary-flash": { label: "Binary Flash",     icon: Binary,   color: "#f97316",  route: "/games/binary-flash" },
  "quiz-teach":   { label: "Tech Quiz",        icon: BookOpen, color: "#a78bfa",  route: "/quiz/teach"         },
  "quiz-funny":   { label: "Dev Jokes Quiz",   icon: Smile,    color: "#fb923c",  route: "/quiz/funny"         },
};

function resultSummary(gameType, result) {
  if (!result) return "—";
  switch (gameType) {
    case "guess-number": return result.won ? `Won in ${result.attempts} guess${result.attempts !== 1 ? "es" : ""}` : `Lost after ${result.attempts} guesses`;
    case "guess-output": return `Score ${result.score}/${result.total} · ${result.language}`;
    case "debug-code":   return `${result.solved}/${result.total} solved · ${result.language}`;
    case "typing-speed": return `${result.wpm} WPM · ${result.accuracy}% accuracy`;
    case "tic-tac-toe":  return result.draw ? "Draw" : result.won ? "Won vs AI" : "Lost to AI";
    case "binary-flash": return `${result.correct}/${result.total} correct`;
    case "quiz-teach":
    case "quiz-funny":   return `${result.score}/${result.total} correct`;
    default: return JSON.stringify(result);
  }
}

function formatTime(iso) {
  try { return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  catch { return "—"; }
}

export default function HistoryPage() {
  const { participant } = useParticipant();
  const [page, setPage] = useState(1);
  const limit = 10;

  const fetchFn = useCallback(() => getGlobalHistory(page, limit), [page]);
  const { data, loading, error, retry } = useFetch(fetchFn, [page]);

  const history = data?.history || [];
  const totalPages = data?.totalPages || 1;
  const currentPage = data?.currentPage || 1;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      style={{ maxWidth: "800px", margin: "0 auto", padding: "2.5rem 1.5rem 5rem" }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(213,85,213,0.12)", border: "1px solid rgba(213,85,213,0.3)" }}>
            <History size={20} color="#d555d5" />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Black Ops One',system-ui", fontSize: "1.75rem", margin: 0, color: "#d555d5" }}>Activity Feed</h1>
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", margin: 0 }}>
              Live feed of all games being played!
            </p>
          </div>
        </div>
        <Link to="/games"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", padding: "0.5rem 1.25rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 700, textDecoration: "none", background: "linear-gradient(135deg,#d555d5,#85edfb)", color: "#0f1035" }}
        >
          <Gamepad2 size={14} /> Play More
        </Link>
      </div>

      {loading && <SectionLoader label="Loading your history…" color="#d555d5" />}
      {error   && <ErrorCard message={error} onRetry={retry} color="#d555d5" />}

      {!loading && !error && history.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
          <History size={56} color="rgba(255,255,255,0.1)" style={{ margin: "0 auto 1.25rem", display: "block" }} />
          <h3 style={{ fontFamily: "'Black Ops One',system-ui", color: "rgba(255,255,255,0.4)", marginBottom: "0.5rem" }}>Nothing here yet</h3>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>You haven't played any games yet — head to the games hub!</p>
          <Link to="/games" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1.75rem", borderRadius: "9999px", fontWeight: 700, textDecoration: "none", background: "linear-gradient(135deg,#d555d5,#85edfb)", color: "#0f1035" }}>
            <Gamepad2 size={16} /> Go to Games Hub
          </Link>
        </div>
      )}

      {!loading && history.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          {history.map((entry, i) => {
            const meta = GAME_META[entry.gameType] || { label: entry.gameType, icon: Gamepad2, color: "#fff", route: "/games" };
            const Icon = meta.icon;
            return (
              <motion.div key={entry._id || i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <Link to={meta.route} state={{ reviewEntry: entry }} style={{ textDecoration: "none", display: "block" }}>
                  <div className="glass-card" style={{ padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "1rem", transition: "background 0.2s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = `${meta.color}08`)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                  >
                    <div style={{ width: "2.25rem", height: "2.25rem", flexShrink: 0, borderRadius: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", background: `${meta.color}15` }}>
                      <Icon size={16} color={meta.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.875rem", color: meta.color }}>
                        {meta.label}
                        <span style={{ fontWeight: 400, color: "rgba(255,255,255,0.5)", marginLeft: "0.5rem" }}>
                          by {entry.participant?.name || "Anonymous"}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)", marginTop: "0.125rem" }}>{resultSummary(entry.gameType, entry.result)}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.75rem", color: "rgba(255,255,255,0.35)", flexShrink: 0 }}>
                      <Clock size={12} />
                      {formatTime(entry.playedAt)}
                    </div>
                    <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
                  </div>
                </Link>
              </motion.div>
            );
          })}

          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", marginTop: "2rem" }}>
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                style={{
                  padding: "0.5rem 1rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.06)", color: page <= 1 ? "rgba(255,255,255,0.3)" : "#fff",
                  cursor: page <= 1 || loading ? "not-allowed" : "pointer", fontWeight: 600, fontSize: "0.875rem"
                }}
              >
                Previous
              </button>
              <span style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.6)" }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                style={{
                  padding: "0.5rem 1rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.06)", color: page >= totalPages ? "rgba(255,255,255,0.3)" : "#fff",
                  cursor: page >= totalPages || loading ? "not-allowed" : "pointer", fontWeight: 600, fontSize: "0.875rem"
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
