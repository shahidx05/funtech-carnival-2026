import GameLayout from "../../components/ui/GameLayout";
import BinaryFlash from "../../components/games/BinaryFlash";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function BinaryFlashPage() {
  const { participant } = useParticipant();
  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "binary-flash", result }); } catch { }
  };
  return (
    <GameLayout title="Binary Flash" accentColor="#f97316">
      <BinaryFlash accentColor="#f97316" onResult={handleResult} />
    </GameLayout>
  );
}
