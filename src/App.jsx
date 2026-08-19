import { Routes, Route, Navigate } from "react-router-dom";
import { useParticipant } from "./context/ParticipantContext";

// Layout
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import HomePage from "./pages/HomePage";
import GamesHubPage from "./pages/GamesHubPage";
import HistoryPage from "./pages/HistoryPage";
import TypingLeaderboardPage from "./pages/TypingLeaderboardPage";

// Game pages
import GuessNumberPage from "./pages/games/GuessNumberPage";
import GuessOutputPage from "./pages/games/GuessOutputPage";
import DebugCodePage from "./pages/games/DebugCodePage";
import TypingSpeedPage from "./pages/games/TypingSpeedPage";
import TicTacToePage from "./pages/games/TicTacToePage";
import BinaryFlashPage from "./pages/games/BinaryFlashPage";
import TeachQuizPage from "./pages/games/TeachQuizPage";
import FunnyQuizPage from "./pages/games/FunnyQuizPage";

export default function App() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f1035", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/games" element={<GamesHubPage />} />

          {/* Protected game routes */}
          <Route path="/games/guess-number" element={<GuessNumberPage />} />
          <Route path="/games/guess-output" element={<GuessOutputPage />} />
          <Route path="/games/debug-code" element={<DebugCodePage />} />
          <Route path="/games/typing-speed" element={<TypingSpeedPage />} />
          <Route path="/games/tic-tac-toe" element={<TicTacToePage />} />
          <Route path="/games/binary-flash" element={<BinaryFlashPage />} />
          <Route path="/quiz/teach" element={<TeachQuizPage />} />
          <Route path="/quiz/funny" element={<FunnyQuizPage />} />

          {/* Standalone pages */}
          <Route path="/games/typing-speed/leaderboard" element={<TypingLeaderboardPage />} />
          <Route path="/history" element={<HistoryPage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
