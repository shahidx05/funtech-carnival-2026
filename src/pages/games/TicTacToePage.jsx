import GameLayout from "../../components/ui/GameLayout";
import TicTacToe from "../../components/games/TicTacToe";
import { useParticipant } from "../../context/ParticipantContext";
import { logGameHistory } from "../../services/api";

export default function TicTacToePage() {
  const { participant } = useParticipant();
  const handleResult = async (result) => {
    if (!participant?.participantId) return;
    const score = result.won ? 3 : result.draw ? 1 : 0;
    const finalResult = { ...result, score };
    try { await logGameHistory({ participantId: participant.participantId, gameType: "tic-tac-toe", result: finalResult }); } catch { }
  };
  return (
    <GameLayout title="Tic-Tac-Toe vs AI" accentColor="#4ade80">
      <TicTacToe accentColor="#4ade80" onResult={handleResult} />
    </GameLayout>
  );
}
