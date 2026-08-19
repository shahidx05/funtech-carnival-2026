import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Hash, Code2, Bug, Keyboard, Grid3x3, Binary, BookOpen, Smile, ChevronRight } from "lucide-react";

const GAMES = [
  { id: "guess-number", title: "Guess the Number",   icon: Hash,      color: "#ffd600",  route: "/games/guess-number", desc: "Can you find the secret number in as few guesses as possible?" },
  { id: "guess-output", title: "Guess the Output",   icon: Code2,     color: "#85edfb",  route: "/games/guess-output", desc: "Read the code snippet — what does it print?" },
  { id: "debug-code",   title: "Debug the Code",     icon: Bug,       color: "#d555d5",  route: "/games/debug-code",   desc: "Spot the bug hidden in real code. Fix it before time runs out." },
  { id: "typing-speed", title: "Speed Typing",       icon: Keyboard,  color: "#ff6ecd",  route: "/games/typing-speed", desc: "How fast can you type? Race to the top of the leaderboard!" },
  { id: "tic-tac-toe",  title: "Tic-Tac-Toe vs AI",  icon: Grid3x3,  color: "#4ade80",  route: "/games/tic-tac-toe",  desc: "Beat our minimax AI at tic-tac-toe. Easier said than done." },
  { id: "binary-flash", title: "Binary Flash",       icon: Binary,    color: "#f97316",  route: "/games/binary-flash", desc: "Convert binary numbers to decimal at lightning speed." },
  { id: "quiz-teach",   title: "Tech Quiz",          icon: BookOpen,  color: "#a78bfa",  route: "/quiz/teach",         desc: "Test your CS knowledge across algorithms, web, and systems." },
  { id: "quiz-funny",   title: "Dev Jokes Quiz",     icon: Smile,     color: "#fb923c",  route: "/quiz/funny",         desc: "The funniest programming jokes — disguised as a quiz." },
];

const stagger = { visible: { transition: { staggerChildren: 0.06 } }, hidden: {} };
const card    = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function GamesHub() {
  return (
    <section id="games" style={{ padding: "6rem 1.5rem", scrollMarginTop: "80px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}
          style={{ textAlign: "center", marginBottom: "3.5rem" }}
        >
          <h2 className="section-title">Games Hub</h2>
          <div style={{ width: "4rem", height: "4px", borderRadius: "9999px", background: "linear-gradient(to right, #d555d5, #85edfb)", margin: "0.75rem auto 1rem" }} />
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.95rem", maxWidth: "520px", margin: "0 auto" }}>
            Eight games, one goal — make tech feel fun. Register once, then play any game.
          </p>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}
          className="games-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.25rem" }}
        >
          {GAMES.map(({ id, title, icon: Icon, color, route, desc }) => (
            <motion.div key={id} variants={card} whileHover={{ y: -8, boxShadow: `0 0 24px ${color}30` }}>
              <Link to={route} style={{ textDecoration: "none", display: "block", height: "100%" }}>
                <div className="glass-card" style={{ padding: "1.5rem", height: "100%", display: "flex", flexDirection: "column", gap: "0.875rem", cursor: "pointer" }}>
                  <div style={{ width: "3rem", height: "3rem", borderRadius: "0.75rem", display: "flex", alignItems: "center", justifyContent: "center", background: `${color}18`, border: `1px solid ${color}35` }}>
                    <Icon size={22} color={color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontFamily: "'Black Ops One',system-ui", fontSize: "0.95rem", color: "#fff", margin: "0 0 0.375rem" }}>{title}</h3>
                    <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", lineHeight: 1.55, margin: 0 }}>{desc}</p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.8rem", fontWeight: 700, color }}>
                    Play now <ChevronRight size={14} />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 1100px) { .games-grid { grid-template-columns: repeat(3,1fr) !important; } }
        @media (max-width:  768px) { .games-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (max-width:  480px) { .games-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
