import { createContext, useContext, useState, useCallback } from "react";
import RegistrationModal from "../components/RegistrationModal";

const ParticipantContext = createContext(null);

const STORAGE_KEY = "funtech_participant";

/**
 * Persists { participantId, name, branch, year } in context + localStorage.
 * Components that need the current participant call useParticipant().
 */
export function ParticipantProvider({ children }) {
  const [participant, setParticipantState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [onSuccessCb, setOnSuccessCb] = useState(null);

  const setParticipant = useCallback((data) => {
    setParticipantState(data);
    if (data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const clearParticipant = useCallback(() => setParticipant(null), [setParticipant]);

  const requireParticipant = useCallback((onSuccess) => {
    if (participant?.participantId) {
      onSuccess();
    } else {
      setOnSuccessCb(() => onSuccess);
      setModalOpen(true);
    }
  }, [participant]);

  const handleModalSuccess = (data) => {
    setParticipant(data);
    setModalOpen(false);
    if (onSuccessCb) {
      onSuccessCb();
      setOnSuccessCb(null);
    }
  };

  const handleModalCancel = () => {
    setModalOpen(false);
    setOnSuccessCb(null);
  };

  return (
    <ParticipantContext.Provider value={{ participant, setParticipant, clearParticipant, requireParticipant }}>
      {children}
      <RegistrationModal 
        isOpen={modalOpen} 
        onSuccess={handleModalSuccess} 
        onCancel={handleModalCancel} 
      />
    </ParticipantContext.Provider>
  );
}

export function useParticipant() {
  const ctx = useContext(ParticipantContext);
  if (!ctx) throw new Error("useParticipant must be used inside <ParticipantProvider>");
  return ctx;
}
