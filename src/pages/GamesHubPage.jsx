import { useNavigate } from "react-router-dom";
import { RefreshCw, Users } from "lucide-react";
import { motion } from "framer-motion";
import GamesHub from "../components/GamesHub";
import { useParticipant } from "../context/ParticipantContext";

/**
 * Prominent "Switch User / New Participant" banner for stall staff.
 * Visible whenever someone is logged in — one click clears the session
 * so the next junior can register fresh on the same laptop.
 */
function SwitchUserBanner({ participant, onSwitch }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        maxWidth: "1200px", margin: "1.5rem auto 0", padding: "0 1.5rem",
      }}
    >
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem",
        padding: "0.875rem 1.25rem", borderRadius: "0.875rem",
        background: "rgba(133,237,251,0.07)", border: "1px solid rgba(133,237,251,0.2)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          <Users size={16} color="#85edfb" />
          <span style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.75)" }}>
            Playing as <strong style={{ color: "#85edfb" }}>{participant.name}</strong>
            <span style={{ color: "rgba(255,255,255,0.45)", marginLeft: "0.375rem" }}>
              · {participant.branch} · {participant.year} Year
            </span>
          </span>
        </div>
        <button
          id="games-switch-user-btn"
          onClick={onSwitch}
          style={{
            display: "flex", alignItems: "center", gap: "0.5rem",
            padding: "0.5rem 1.25rem", borderRadius: "9999px",
            fontSize: "0.8rem", fontWeight: 800, cursor: "pointer",
            background: "rgba(133,237,251,0.15)", border: "1px solid rgba(133,237,251,0.4)", color: "#85edfb",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(133,237,251,0.28)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(133,237,251,0.15)")}
        >
          <RefreshCw size={13} /> Switch User / New Participant
        </button>
      </div>
    </motion.div>
  );
}

export default function GamesHubPage() {
  const { participant, clearParticipant } = useParticipant();
  const navigate = useNavigate();

  const handleSwitch = () => {
    clearParticipant();
    navigate("/register");
  };

  return (
    <div style={{ minHeight: "calc(100vh - 128px)" }}>
      {participant && (
        <SwitchUserBanner participant={participant} onSwitch={handleSwitch} />
      )}
      <GamesHub />
    </div>
  );
}
