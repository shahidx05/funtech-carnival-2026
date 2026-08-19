import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2, History, Home, User, Menu, X, Trophy, RefreshCw } from "lucide-react";

import { useParticipant } from "../context/ParticipantContext";
import logoImg from "../assets/Funtech-logo.png";

const NAV_LINKS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/games", label: "Games", icon: Gamepad2 },
  { to: "/games/typing-speed/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/history", label: "History", icon: History },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { participant, clearParticipant, requireParticipant } = useParticipant();
  const navigate = useNavigate();

  const activeLinkStyle = { color: "#ffd600" };
  const baseLinkStyle = { color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: "0.875rem", fontWeight: 600, transition: "color 0.2s" };

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 50,
      backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      background: "rgba(15,16,53,0.85)",
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.5rem", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <img src={logoImg} alt="FunTech Logo" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover", border: "2px solid #85edfb" }} />
          <span style={{ fontFamily: "'Black Ops One',system-ui", fontSize: "1.125rem", color: "#fff", letterSpacing: "0.05em" }}>FunTech</span>
          <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#ffd600", background: "rgba(255,214,0,0.12)", border: "1px solid rgba(255,214,0,0.3)", borderRadius: "4px", padding: "1px 6px", letterSpacing: "0.05em" }}>2026</span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: "flex", alignItems: "center", gap: "2rem" }} className="nav-desktop">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"}
              style={({ isActive }) => ({ ...baseLinkStyle, ...(isActive ? activeLinkStyle : {}), display: "flex", alignItems: "center", gap: "0.375rem" })}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Participant badge / register CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }} className="nav-desktop">
          {participant ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.375rem 0.875rem", borderRadius: "9999px", background: "rgba(255,214,0,0.1)", border: "1px solid rgba(255,214,0,0.25)" }}>
                <User size={14} color="#ffd600" />
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#ffd600" }}>{participant.name}</span>
              </div>
              <button
                id="switch-user-btn"
                onClick={() => { clearParticipant(); navigate("/games"); }}
                title="Clear current player and start fresh — for the next person at the stall"
                style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.375rem 0.875rem", borderRadius: "9999px", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer", background: "rgba(133,237,251,0.1)", border: "1px solid rgba(133,237,251,0.35)", color: "#85edfb", transition: "background 0.2s" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(133,237,251,0.2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(133,237,251,0.1)")}
              >
                <RefreshCw size={12} /> Switch User
              </button>
            </div>
          ) : (
            <button onClick={() => requireParticipant(() => navigate("/games"))}
              style={{ padding: "0.5rem 1.25rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 700, border: "none", cursor: "pointer", background: "linear-gradient(135deg,#d555d5,#85edfb)", color: "#0f1035" }}
            >Start Playing</button>
          )}
        </div>


        {/* Mobile hamburger */}
        <button onClick={() => setOpen((o) => !o)} className="nav-mobile"
          style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", display: "none" }}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            className="nav-mobile"
            style={{ background: "rgba(15,16,53,0.97)", borderTop: "1px solid rgba(255,255,255,0.08)", padding: "1rem 1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}
                style={({ isActive }) => ({ ...baseLinkStyle, ...(isActive ? activeLinkStyle : {}), display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1rem" })}
              >
                <Icon size={16} />{label}
              </NavLink>
            ))}
            {participant ? (
              <button onClick={() => { clearParticipant(); navigate("/games"); setOpen(false); }}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: "9999px", fontWeight: 700, cursor: "pointer", background: "rgba(133,237,251,0.1)", border: "1px solid rgba(133,237,251,0.35)", color: "#85edfb" }}
              >
                <RefreshCw size={14} /> Switch User / New Participant
              </button>
            ) : (
              <button onClick={() => requireParticipant(() => { navigate("/games"); setOpen(false); })}
                style={{ padding: "0.625rem 1.25rem", borderRadius: "9999px", fontWeight: 700, border: "none", cursor: "pointer", background: "linear-gradient(135deg,#d555d5,#85edfb)", color: "#0f1035", textAlign: "center" }}
              >Start Playing</button>
            )}

          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-mobile  { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
