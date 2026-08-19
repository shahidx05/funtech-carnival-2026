import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Bot, Skull, Handshake, Lightbulb } from "lucide-react";
import { useParticipant } from "../../context/ParticipantContext";

const checkWinner = (board) => {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return null;
};

const minimax = (board, isMax) => {
  const winner = checkWinner(board);
  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (board.every(Boolean)) return 0;
  if (isMax) {
    let best = -Infinity;
    board.forEach((_, i) => { if (!board[i]) { board[i] = "O"; best = Math.max(best, minimax(board, false)); board[i] = null; } });
    return best;
  } else {
    let best = Infinity;
    board.forEach((_, i) => { if (!board[i]) { board[i] = "X"; best = Math.min(best, minimax(board, true)); board[i] = null; } });
    return best;
  }
};

const bestMove = (board) => {
  let bestVal = -Infinity, move = -1;
  board.forEach((_, i) => { if (!board[i]) { board[i] = "O"; const v = minimax(board, false); board[i] = null; if (v > bestVal) { bestVal = v; move = i; } } });
  return move;
};

const findWinLine = (b, p) => {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  return lines.find(([a, c, d]) => b[a] === p && b[c] === p && b[d] === p) || null;
};

const EMPTY = Array(9).fill(null);

export default function TicTacToe({ accentColor = "#d555d5", onResult }) {
  const [board, setBoard] = useState(EMPTY);
  const [status, setStatus] = useState("playing");
  const [winnerLine, setWinnerLine] = useState(null);
  const [startTime, setStartTime] = useState(Date.now());
  const { requireParticipant } = useParticipant();

  const handleClick = useCallback((i) => {
    requireParticipant(() => {
      if (board[i] || status !== "playing") return;
      const nb = [...board]; nb[i] = "X";
      const w = checkWinner(nb);
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      if (w === "X") { setBoard(nb); setStatus("won"); setWinnerLine(findWinLine(nb, "X")); onResult?.({ won: true, draw: false, timeTaken: elapsed }); return; }
      if (nb.every(Boolean)) { setBoard(nb); setStatus("draw"); onResult?.({ won: false, draw: true, timeTaken: elapsed }); return; }
      const ai = bestMove(nb); nb[ai] = "O";
      const aw = checkWinner(nb);
      setBoard(nb);
      if (aw === "O") { setStatus("lost"); setWinnerLine(findWinLine(nb, "O")); onResult?.({ won: false, draw: false, timeTaken: elapsed }); }
      else if (nb.every(Boolean)) { setStatus("draw"); onResult?.({ won: false, draw: true, timeTaken: elapsed }); }
    });
  }, [board, status, requireParticipant, startTime]);

  const reset = () => { setBoard(EMPTY); setStatus("playing"); setWinnerLine(null); setStartTime(Date.now()); };

  const cellStyle = (i) => {
    const isWin = winnerLine?.includes(i);
    return {
      background: isWin ? `${accentColor}30` : board[i] ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)",
      border: `2px solid ${isWin ? accentColor : "rgba(255,255,255,0.1)"}`,
      boxShadow: isWin ? `0 0 12px ${accentColor}80` : "none",
      color: board[i] === "X" ? "#85edfb" : accentColor,
      fontSize: "2rem", fontFamily: "'Black Ops One',system-ui",
      cursor: board[i] || status !== "playing" ? "default" : "pointer",
      aspectRatio: "1/1", borderRadius: "0.75rem",
      display: "flex", alignItems: "center", justifyContent: "center",
      width: "100%",
    };
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}>
      <AnimatePresence mode="wait">
        <motion.div key={status} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}
          style={{ textAlign: "center" }}
        >
          {status === "playing" && <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.65)" }}>You are <strong style={{ color: "#85edfb" }}>X</strong> · AI is <strong style={{ color: accentColor }}>O</strong> · Your turn</p>}
          {status === "won" && <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", fontFamily: "'Black Ops One',system-ui", color: "#4ade80", fontSize: "1.25rem" }}><Trophy size={20} /> You Win!</p>}
          {status === "lost" && <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", fontFamily: "'Black Ops One',system-ui", color: "#f87171", fontSize: "1.1rem" }}><Bot size={18} /> AI Wins! <span style={{ fontSize: "0.9rem", opacity: 0.8 }}>(Minimax never loses <Skull size={14} style={{ display: "inline", verticalAlign: "middle" }} />)</span></p>}
          {status === "draw" && <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", fontFamily: "'Black Ops One',system-ui", color: "#ffd600", fontSize: "1.25rem" }}><Handshake size={20} /> It's a Draw!</p>}
        </motion.div>
      </AnimatePresence>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.5rem", width: "min(280px,100%)" }}>
        {board.map((cell, i) => (
          <motion.button key={i} id={`ttt-cell-${i}`} onClick={() => handleClick(i)}
            whileHover={!cell && status === "playing" ? { scale: 1.06 } : {}}
            whileTap={!cell && status === "playing" ? { scale: 0.94 } : {}}
            style={cellStyle(i)}
          >
            <AnimatePresence>
              {cell && (
                <motion.span key={cell + i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                  {cell}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>

      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} onClick={reset}
        className="btn-primary" style={{ background: accentColor }}
      >New Game</motion.button>
      <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem", fontSize: "0.75rem", textAlign: "center", color: "rgba(255,255,255,0.5)" }}>
        <Lightbulb size={14} color={accentColor} />
        Tip: Try to draw! The AI uses minimax and cannot be beaten.
      </p>
    </div>
  );
}
