import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, ArrowLeft, Keyboard, Hash, Code2, Bug, Binary, Grid3x3, BookOpen, Smile, RefreshCw, ChevronUp, ChevronDown } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { SectionLoader, ErrorCard } from "../components/ui/FetchStates";
import { getLeaderboard } from "../services/api";

function formatDate(iso) {
  try { return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
  catch { return "—"; }
}

const MEDAL = ["🥇", "🥈", "🥉"];

const GAMES = [
  { id: "typing-speed", label: "Speed Typing", icon: Keyboard, color: "#ff6ecd" },
  { id: "guess-number", label: "Guess Number", icon: Hash,     color: "#ffd600" },
  { id: "guess-output", label: "Guess Output", icon: Code2,    color: "#85edfb" },
  { id: "debug-code",   label: "Debug Code",   icon: Bug,      color: "#d555d5" },
  { id: "binary-flash", label: "Binary Flash", icon: Binary,   color: "#f97316" },
  { id: "tic-tac-toe",  label: "Tic-Tac-Toe",  icon: Grid3x3,  color: "#4ade80" },
  { id: "quiz-teach",   label: "Tech Quiz",    icon: BookOpen, color: "#a78bfa" },
  { id: "quiz-funny",   label: "Jokes Quiz",   icon: Smile,    color: "#fb923c" },
];

function formatScore(gameId, score) {
  switch (gameId) {
    case "guess-number":
      return score > 0 ? `${100 - score} attempts` : "Lost";
    case "debug-code":
      return `${score}/3 solved`;
    case "tic-tac-toe":
      return score === 3 ? "Won" : score === 1 ? "Draw" : "Lost";
    case "typing-speed":
      return `${score} WPM`;
    default:
      const total = gameId === "binary-flash" ? 8 : 5;
      return `${score}/${total} correct`;
  }
}

export default function TypingLeaderboardPage() {
  const [activeTab, setActiveTab] = useState("typing-speed");
  const [sortKey, setSortKey]     = useState("score");
  const [sortDir, setSortDir]     = useState("desc");

  // typing-speed legacy fallback uses 'wpm' for sorting
  const actualSortKey = activeTab === "typing-speed" && sortKey === "score" ? "wpm" : sortKey;

  const fetchFn = useCallback(() => getLeaderboard(activeTab), [activeTab]);
  const { data, loading, error, retry } = useFetch(fetchFn, [activeTab]);

  const activeMeta = GAMES.find((g) => g.id === activeTab) || GAMES[0];

  const sorted = data
    ? [...data].sort((a, b) => {
        // Tie-breaker check
        let valA = a[actualSortKey];
        let valB = b[actualSortKey];

        // If sorting by score/wpm and they are equal, do tie-breaker on timeTaken/accuracy
        if (actualSortKey === "score" || actualSortKey === "wpm") {
          if (valA === valB) {
            if (activeTab === "typing-speed") {
              // accuracy DESC
              return b.accuracy - a.accuracy;
            } else {
              // timeTaken ASC
              return a.timeTaken - b.timeTaken;
            }
          }
        }
        
        return sortDir === "desc" ? valB - valA : valA - valB;
      })
    : [];

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => d === "desc" ? "asc" : "desc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return null;
    return sortDir === "desc" ? <ChevronDown size={14} /> : <ChevronUp size={14} />;
  };

  const thStyle = (col) => ({
    padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.8rem", fontWeight: 700,
    color: sortKey === col ? activeMeta.color : "rgba(255,255,255,0.5)",
    cursor: col ? "pointer" : "default", whiteSpace: "nowrap", userSelect: "none",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  });

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      style={{ maxWidth: "950px", margin: "0 auto", padding: "2.5rem 1.5rem 5rem" }}
    >
      {/* Back nav */}
      <Link to="/games"
        style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: 600, color: "rgba(255,255,255,0.5)", textDecoration: "none", marginBottom: "2rem" }}
      >
        <ArrowLeft size={16} /> Back to Games Hub
      </Link>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem", display: "flex", alignItems: "center", justifyContent: "center", background: `${activeMeta.color}15`, border: `1px solid ${activeMeta.color}40`, transition: "all 0.3s" }}>
            <Trophy size={20} color={activeMeta.color} />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Black Ops One',system-ui", fontSize: "1.75rem", margin: 0, color: activeMeta.color, transition: "color 0.3s" }}>Leaderboards</h1>
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", margin: 0 }}>Review top players — Club Carnival 2026</p>
          </div>
        </div>
        <button onClick={retry} style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.5rem 1rem", borderRadius: "9999px", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Game Tabs selection */}
      <div style={{ display: "flex", gap: "0.5rem", overflowX: "auto", paddingBottom: "0.75rem", marginBottom: "1.5rem", scrollbarWidth: "thin" }}>
        {GAMES.map((game) => {
          const Icon = game.icon;
          const isActive = activeTab === game.id;
          return (
            <button
              key={game.id}
              onClick={() => { setActiveTab(game.id); setSortKey(game.id === "typing-speed" ? "score" : "score"); }}
              style={{
                display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.5rem 1rem", borderRadius: "9999px", fontSize: "0.85rem", fontWeight: isActive ? 700 : 500, border: "none", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.25s",
                background: isActive ? game.color : "rgba(255,255,255,0.05)",
                color: isActive ? "#0f1035" : "rgba(255,255,255,0.7)",
                border: `1px solid ${isActive ? "transparent" : "rgba(255,255,255,0.1)"}`
              }}
            >
              <Icon size={14} /> {game.label}
            </button>
          );
        })}
      </div>

      {loading && <SectionLoader label="Loading leaderboard…" color={activeMeta.color} />}
      {error   && <ErrorCard message={error} onRetry={retry} color={activeMeta.color} />}

      {!loading && !error && sorted.length > 0 && (
        <div className="glass-card" style={{ overflow: "hidden", padding: 0 }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                  <th style={{ ...thStyle(null), width: "3.5rem" }}>#</th>
                  <th style={thStyle(null)}>Name</th>
                  <th style={thStyle(null)}>Branch</th>
                  <th style={thStyle("score")} onClick={() => toggleSort("score")}>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>Score <SortIcon col="score" /></span>
                  </th>
                  {activeTab === "typing-speed" ? (
                    <th style={thStyle("accuracy")} onClick={() => toggleSort("accuracy")}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>Accuracy <SortIcon col="accuracy" /></span>
                    </th>
                  ) : (
                    <th style={thStyle("timeTaken")} onClick={() => toggleSort("timeTaken")}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>Time Taken <SortIcon col="timeTaken" /></span>
                    </th>
                  )}
                  <th style={thStyle(null)}>Date</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((entry, i) => (
                  <motion.tr key={entry._id || entry.id || i}
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: i === 0 ? `${activeMeta.color}0a` : "transparent" }}
                  >
                    <td style={{ padding: "0.875rem 1rem", fontWeight: 700, color: i < 3 ? activeMeta.color : "rgba(255,255,255,0.4)", fontSize: "0.9rem" }}>
                      {i < 3 ? MEDAL[i] : i + 1}
                    </td>
                    <td style={{ padding: "0.875rem 1rem", fontWeight: 600, fontSize: "0.9rem" }}>{entry.name || "—"}</td>
                    <td style={{ padding: "0.875rem 1rem", fontSize: "0.8rem", color: "rgba(255,255,255,0.55)" }}>{entry.branch || "—"}</td>
                    <td style={{ padding: "0.875rem 1rem", fontWeight: 800, color: activeMeta.color, fontSize: "1rem" }}>
                      {formatScore(activeTab, activeTab === "typing-speed" ? entry.wpm : entry.score)}
                    </td>
                    {activeTab === "typing-speed" ? (
                      <td style={{ padding: "0.875rem 1rem", color: "#4ade80", fontWeight: 700 }}>
                        {entry.accuracy}%
                      </td>
                    ) : (
                      <td style={{ padding: "0.875rem 1rem", color: "#4ade80", fontWeight: 700 }}>
                        {entry.timeTaken !== undefined && entry.timeTaken !== 9999 ? `${entry.timeTaken}s` : "—"}
                      </td>
                    )}
                    <td style={{ padding: "0.875rem 1rem", fontSize: "0.8rem", color: "rgba(255,255,255,0.4)" }}>
                      {formatDate(entry.date || entry.playedAt)}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "0.875rem 1rem", borderTop: "1px solid rgba(255,255,255,0.06)", fontSize: "0.8rem", color: "rgba(255,255,255,0.4)" }}>
            {sorted.length} {sorted.length === 1 ? "player" : "players"} total
          </div>
        </div>
      )}

      {!loading && !error && sorted.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
          <Trophy size={48} color="rgba(255,255,255,0.15)" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "rgba(255,255,255,0.4)" }}>No scores yet — be the first to establish a score!</p>
          <Link to={`/games`} style={{ display: "inline-block", marginTop: "1rem", padding: "0.625rem 1.5rem", borderRadius: "9999px", background: activeMeta.color, color: "#0f1035", fontWeight: 700, textDecoration: "none" }}>Go to Games Hub</Link>
        </div>
      )}
    </motion.div>
  );
}
