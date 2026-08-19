import { useLocation } from "react-router-dom";
import GameLayout from "../../components/ui/GameLayout";
import FunnyQuiz from "../../components/games/FunnyQuiz";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function FunnyQuizPage() {
  const { participant } = useParticipant();
  const location = useLocation();
  const reviewEntry = location.state?.reviewEntry;

  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "quiz-funny", result }); } catch { }
  };
  return (
    <GameLayout title="Dev Jokes Quiz" accentColor="#fb923c" backTo="/games">
      <FunnyQuiz accentColor="#fb923c" onResult={handleResult} reviewEntry={reviewEntry} />
    </GameLayout>
  );
}
