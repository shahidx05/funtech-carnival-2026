import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Gamepad2 } from "lucide-react";

/**
 * Shared wrapper for all game pages.
 * Provides: back button, title, consistent padding, entrance animation.
 */
export default function GameLayout({ title, accentColor = "#d555d5", backTo = "/games", backLabel = "Games Hub", children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ maxWidth: "860px", margin: "0 auto", padding: "2rem 1.5rem 4rem" }}
    >
      {/* Back navigation */}
      <Link
        to={backTo}
        style={{
          display: "inline-flex", alignItems: "center", gap: "0.5rem",
          fontSize: "0.875rem", fontWeight: 600, color: "rgba(255,255,255,0.55)",
          textDecoration: "none", marginBottom: "1.75rem",
          transition: "color 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}
      >
        <ArrowLeft size={16} />
        {backLabel}
      </Link>

      {/* Game title */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem" }}>
        <div style={{
          width: "2.5rem", height: "2.5rem", borderRadius: "0.625rem", display: "flex",
          alignItems: "center", justifyContent: "center",
          background: `${accentColor}22`, border: `1px solid ${accentColor}40`,
        }}>
          <Gamepad2 size={18} color={accentColor} />
        </div>
        <h1 style={{
          fontFamily: "'Black Ops One', system-ui", fontSize: "1.75rem",
          background: `linear-gradient(135deg, ${accentColor}, #fff)`,
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          margin: 0,
        }}>{title}</h1>
      </div>

      {/* Game content card */}
      <div className="glass-card" style={{ padding: "1.75rem" }}>
        {children}
      </div>
    </motion.div>
  );
}
