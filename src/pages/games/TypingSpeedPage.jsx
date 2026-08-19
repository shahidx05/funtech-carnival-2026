import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";
import GameLayout from "../../components/ui/GameLayout";
import SpeedTyping from "../../components/games/SpeedTyping";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function TypingSpeedPage() {
  const { participant } = useParticipant();
  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "typing-speed", result }); } catch { }
  };
  return (
    <GameLayout title="Speed Typing" accentColor="#ff6ecd">
      {/* Full leaderboard link */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
        <Link to="/games/typing-speed/leaderboard"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", fontSize: "0.8rem", fontWeight: 700, color: "#ffd600", textDecoration: "none" }}
        >
          <Trophy size={14} /> Full Leaderboard
        </Link>
      </div>
      <SpeedTyping accentColor="#ff6ecd" participantId={participant?.participantId} onResult={handleResult} />
    </GameLayout>
  );
}
