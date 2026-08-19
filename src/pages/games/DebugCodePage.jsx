import { useLocation } from "react-router-dom";
import GameLayout from "../../components/ui/GameLayout";
import DebugCode from "../../components/games/DebugCode";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function DebugCodePage() {
  const { participant } = useParticipant();
  const location = useLocation();
  const reviewEntry = location.state?.reviewEntry;

  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "debug-code", result }); } catch { }
  };
  return (
    <GameLayout title="Debug the Code" accentColor="#d555d5">
      <DebugCode accentColor="#d555d5" onResult={handleResult} reviewEntry={reviewEntry} />
    </GameLayout>
  );
}
