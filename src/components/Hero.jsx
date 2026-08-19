import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Gamepad2, ChevronRight, Zap } from "lucide-react";
import { useParticipant } from "../context/ParticipantContext";

/* Floating orbs — animated background accent, paused by prefers-reduced-motion */
function FloatingOrbs({ reduced }) {
  const orbs = [
    { size: 340, top: "-80px", left: "-80px", color: "#d555d5", dur: 18 },
    { size: 260, bottom: "-60px", right: "5%",  color: "#85edfb", dur: 22 },
    { size: 180, top: "40%",  right: "-40px",  color: "#ffd600", dur: 15 },
  ];
  return (
    <>
      {orbs.map((o, i) => (
        <div key={i} style={{
          position: "absolute", width: o.size, height: o.size, borderRadius: "50%",
          background: `radial-gradient(circle, ${o.color}18, transparent 70%)`,
          top: o.top, left: o.left, bottom: o.bottom, right: o.right,
          animation: reduced ? "none" : `float-orb ${o.dur}s ease-in-out infinite alternate`,
          pointerEvents: "none",
        }} />
      ))}
    </>
  );
}

/* Animated grid lines — subtle tech feel */
function GridLines() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", opacity: 0.04 }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(133,237,251,1) 1px, transparent 1px), linear-gradient(90deg, rgba(133,237,251,1) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }} />
    </div>
  );
}

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
  hidden:  {},
};
const item = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Hero() {
  const reduced = useReducedMotion();
  const { participant, requireParticipant } = useParticipant();
  const navigate = useNavigate();

  return (
    <section style={{
      position: "relative", overflow: "hidden",
      minHeight: "calc(100vh - 64px)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "5rem 1.5rem 6rem",
      background: "linear-gradient(160deg, #0f1035 0%, #1a1045 50%, #0f1035 100%)",
    }}>
      <FloatingOrbs reduced={reduced} />
      <GridLines />

      {/* Event badge */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "2rem",
          padding: "0.4rem 1.25rem", borderRadius: "9999px",
          background: "rgba(255,214,0,0.1)", border: "1px solid rgba(255,214,0,0.3)",
        }}
      >
        <Zap size={14} color="#ffd600" />
        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#ffd600", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Club Carnival 2026 — FunTech Induction
        </span>
      </motion.div>

      {/* Main headline */}
      <motion.div variants={stagger} initial="hidden" animate="visible"
        style={{ textAlign: "center", maxWidth: "820px", display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        <motion.h1 variants={item}
          style={{ fontFamily: "'Black Ops One', system-ui", fontSize: "clamp(2.25rem, 6vw, 4.5rem)", lineHeight: 1.1, margin: 0 }}
        >
          <span style={{ color: "#fff" }}>Welcome,</span>{" "}
          <span style={{ background: "linear-gradient(135deg, #d555d5, #85edfb)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Freshers!
          </span>
        </motion.h1>

        <motion.p variants={item}
          style={{ fontSize: "clamp(1rem, 2.5vw, 1.25rem)", color: "rgba(255,255,255,0.65)", lineHeight: 1.7, maxWidth: "620px", margin: "0 auto" }}
        >
          This is <strong style={{ color: "#85edfb" }}>FunTech's orientation stall</strong> at Club Carnival 2026.
          Play interactive tech games, explore what we do, and join a community where coding feels like a game — not homework.
        </motion.p>

        {/* CTAs */}
        <motion.div variants={item} style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.5rem" }}>
          <button onClick={() => requireParticipant(() => navigate("/games"))}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.875rem 2rem", borderRadius: "9999px", fontSize: "1rem", fontWeight: 800, border: "none", cursor: "pointer", background: "linear-gradient(135deg,#d555d5,#85edfb)", color: "#0f1035" }}
          >
            <Gamepad2 size={18} />
            {participant ? "Start Playing" : "Start Playing"}
          </button>
          <Link to="/games"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.875rem 1.75rem", borderRadius: "9999px", fontSize: "1rem", fontWeight: 700, textDecoration: "none", color: "rgba(255,255,255,0.8)", border: "1px solid rgba(255,255,255,0.2)" }}
          >
            See all games <ChevronRight size={16} />
          </Link>
        </motion.div>


      </motion.div>

      {/* Scroll indicator */}
      {!reduced && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
          style={{ position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.375rem" }}
        >
          <span style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Scroll</span>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}
            style={{ width: "1.5px", height: "28px", background: "linear-gradient(#d555d5, transparent)", borderRadius: "9999px" }}
          />
        </motion.div>
      )}

      <style>{`@keyframes float-orb { from { transform: translate(0,0) scale(1); } to { transform: translate(20px,30px) scale(1.06); } }`}</style>
    </section>
  );
}
