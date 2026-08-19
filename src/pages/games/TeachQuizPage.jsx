import { useLocation } from "react-router-dom";
import GameLayout from "../../components/ui/GameLayout";
import TeachQuiz from "../../components/games/TeachQuiz";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function TeachQuizPage() {
  const { participant } = useParticipant();
  const location = useLocation();
  const reviewEntry = location.state?.reviewEntry;

  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    try { await logGameHistory({ participantId: participant.participantId, gameType: "quiz-teach", result }); } catch { }
  };
  return (
    <GameLayout title="Tech Quiz" accentColor="#a78bfa" backTo="/games">
      <TeachQuiz accentColor="#a78bfa" onResult={handleResult} reviewEntry={reviewEntry} />
    </GameLayout>
  );
}
