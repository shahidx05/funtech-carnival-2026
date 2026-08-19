import { useLocation } from "react-router-dom";
import GameLayout from "../../components/ui/GameLayout";
import GuessNumber from "../../components/games/GuessNumber";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function GuessNumberPage() {
  const { participant } = useParticipant();
  const location = useLocation();
  const reviewEntry = location.state?.reviewEntry;

  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "guess-number", result }); }
    catch { /* silently swallow — don't break game flow */ }
  };

  return (
    <GameLayout title="Guess the Number" accentColor="#ffd600">
      <GuessNumber accentColor="#ffd600" onResult={handleResult} reviewEntry={reviewEntry} />
    </GameLayout>
  );
}
