import { useLocation } from "react-router-dom";
import GameLayout from "../../components/ui/GameLayout";
import GuessOutput from "../../components/games/GuessOutput";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function GuessOutputPage() {
  const { participant } = useParticipant();
  const location = useLocation();
  const reviewEntry = location.state?.reviewEntry;

  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "guess-output", result }); } catch { }
  };
  return (
    <GameLayout title="Guess the Output" accentColor="#85edfb">
      <GuessOutput accentColor="#85edfb" onResult={handleResult} reviewEntry={reviewEntry} />
    </GameLayout>
  );
}
