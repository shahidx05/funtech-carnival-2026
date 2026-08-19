/**
 * API service layer — Phase 4
 * Added: registerParticipant, logGameHistory, getParticipantHistory
 * Updated: submitScore accepts participantId
 */

import { clubData }        from "../data/club.js";
import { eventsData }      from "../data/events.js";
import { leaderboardData } from "../data/leaderboard.js";
import { quizQuestions }   from "../data/quizQuestions.js";
import { debugSnippets }   from "../data/debugSnippets.js";
import { outputSnippets }  from "../data/outputSnippets.js";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";
const BASE_URL  = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path, opts = {}) {
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  const res = await fetch(`${BASE_URL}${path}`, { ...opts, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try { const body = await res.json(); if (body.error) message = body.error; } catch { /* noop */ }
    throw new Error(message);
  }
  return res.json();
}

const delay = (ms = 100) => new Promise((r) => setTimeout(r, ms));
let _mockLeaderboard = [...leaderboardData];

// ─── Club ─────────────────────────────────────────────────────────────────────
export async function getClubInfo() {
  if (USE_MOCKS) { await delay(); return { ...clubData }; }
  return request("/club");
}

// ─── Events ───────────────────────────────────────────────────────────────────
export async function getEvents() {
  if (USE_MOCKS) { await delay(); return [...eventsData]; }
  return request("/events");
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────
export async function getLeaderboard(gameType = "typing-speed") {
  if (USE_MOCKS) { await delay(); return [..._mockLeaderboard].sort((a, b) => b.wpm - a.wpm); }
  return request(`/leaderboard?gameType=${gameType}&limit=50`);
}

/**
 * @param {{ participantId?: string, name?: string, wpm: number, accuracy: number }} entry
 */
export async function submitScore(entry) {
  if (USE_MOCKS) {
    await delay();
    const newEntry = { id: `lb-${Date.now()}`, name: entry.name || "Anonymous", ...entry, date: new Date().toISOString().split("T")[0] };
    _mockLeaderboard = [..._mockLeaderboard, newEntry];
    return { success: true, entry: newEntry };
  }
  return request("/leaderboard", { method: "POST", body: JSON.stringify(entry) });
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────
export async function getQuizQuestions(type = "all") {
  if (USE_MOCKS) {
    await delay();
    if (type === "all") return [...quizQuestions];
    return quizQuestions.filter((q) => q.type === type);
  }
  const query = type !== "all" ? `?type=${type}` : "";
  return request(`/quiz-questions${query}`);
}

// ─── Debug Snippets ───────────────────────────────────────────────────────────
export async function getDebugSnippets(language = "all") {
  if (USE_MOCKS) {
    await delay();
    if (language === "all") return [...debugSnippets];
    return debugSnippets.filter((s) => s.language.toLowerCase() === language.toLowerCase());
  }
  // Backend stores lowercase ("javascript"), frontend may pass "JavaScript" — normalise here
  const langKey = language === "all" ? "all" : language.toLowerCase().replace("c++", "cpp");
  const query = langKey !== "all" ? `?language=${encodeURIComponent(langKey)}` : "";
  return request(`/debug-snippets${query}`);
}

// ─── Output Snippets ──────────────────────────────────────────────────────────
export async function getOutputSnippets(language = "all") {
  if (USE_MOCKS) {
    await delay();
    if (language === "all") return [...outputSnippets];
    return outputSnippets.filter((s) => s.language === language);
  }
  const query = language !== "all" ? `?language=${encodeURIComponent(language)}` : "";
  return request(`/output-snippets${query}`);
}

// ─── Participants (Phase 4) ────────────────────────────────────────────────────
/**
 * @param {{ name: string, branch: string, year: string }} data
 * @returns {Promise<{ participantId: string, name: string, branch: string, year: string }>}
 */
export async function registerParticipant(data) {
  if (USE_MOCKS) {
    await delay();
    return { participantId: `mock-${Date.now()}`, ...data };
  }
  return request("/participants", { method: "POST", body: JSON.stringify(data) });
}

// ─── Game History (Phase 4) ───────────────────────────────────────────────────
/**
 * @param {{ participantId: string, gameType: string, result: object }} payload
 */
export async function logGameHistory(payload) {
  if (USE_MOCKS) { await delay(); return { success: true }; }
  return request("/game-history", { method: "POST", body: JSON.stringify(payload) });
}

export async function getGlobalHistory(page = 1, limit = 10) {
  if (USE_MOCKS) { await delay(); return { history: [], currentPage: 1, totalPages: 1, totalEntries: 0 }; }
  return request(`/game-history?page=${page}&limit=${limit}`);
}

/**
 * @param {string} participantId
 * @returns {Promise<{ participant: object, history: Array }>}
 */
export async function getParticipantHistory(participantId) {
  if (USE_MOCKS) { await delay(); return { participant: {}, history: [] }; }
  return request(`/game-history/${participantId}`);
}

// ─── Debug Code Runner (Phase Fix 2) ─────────────────────────────────────────
/**
 * Proxy to Judge0 CE via our own backend. Never call ce.judge0.com directly.
 * @param {{ sourceCode: string, language: "javascript"|"python"|"cpp"|"java" }} payload
 * @returns {Promise<{ stdout: string|null, stderr: string|null, compileOutput: string|null, status: string|null }>}
 */
export async function runCode(payload) {
  // No mock mode — always calls the real backend proxy (requires server up)
  return request("/debug/run", { method: "POST", body: JSON.stringify(payload) });
}

