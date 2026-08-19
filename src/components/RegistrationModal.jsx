import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { registerParticipant } from "../services/api";

const BRANCHES = [
  "Computer Science & Engineering",
  "Information Technology",
  "Artificial Intelligence(AI) and Data Science",
  "Artificial Intelligence and Machine Learning",
  "Computer Science and Design",
  "Computer Science and Business Systems",
  "Artificial Intelligence(AI)",
  "Computer Science and Technology",
  "Information Technology(Artificial Intelligence and Robotics)",
  "Internet of Things(IoT)",
  "Electronics & Telecommunication Engineering",
  "Electronics Engineering",
  "Electrical Engineering",
  "Electrical and Computer Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Mathematics and Computing",
  "B. Architecture",
  "Other"
];
const YEARS = ["1st", "2nd", "3rd", "4th"];

export default function RegistrationModal({ isOpen, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({ name: "", branch: "Computer Science & Engineering", year: "1st" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChange = (e) => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await registerParticipant(formData);
      onSuccess(data);
    } catch (err) {
      setError(err.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: "rgba(15,16,53,0.8)", backdropFilter: "blur(6px)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          style={{
            background: "#1a1045", border: "1px solid rgba(133,237,251,0.2)",
            padding: "2rem", borderRadius: "1.25rem", width: "100%", maxWidth: "400px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)", position: "relative"
          }}
        >
          <button onClick={onCancel} style={{
            position: "absolute", top: "1rem", right: "1rem",
            background: "transparent", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer"
          }}>
            <X size={20} />
          </button>
          <h2 style={{ margin: "0 0 0.5rem 0", color: "#fff", fontFamily: "'Black Ops One', system-ui" }}>Who's Playing?</h2>
          <p style={{ margin: "0 0 1.5rem 0", color: "rgba(255,255,255,0.6)", fontSize: "0.875rem" }}>
            Enter your details quickly before you start!
          </p>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>Name</label>
              <input
                type="text" name="name"
                value={formData.name} onChange={handleChange}
                style={{ padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.2)", color: "#fff", outline: "none" }}
                placeholder="e.g. Jane Doe"
                autoFocus
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>Branch</label>
              <select
                name="branch" value={formData.branch} onChange={handleChange}
                style={{ padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.2)", color: "#fff", outline: "none" }}
              >
                {BRANCHES.map(b => <option key={b} value={b} style={{ color: "#000" }}>{b}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>Year</label>
              <select
                name="year" value={formData.year} onChange={handleChange}
                style={{ padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.2)", color: "#fff", outline: "none" }}
              >
                {YEARS.map(y => <option key={y} value={y} style={{ color: "#000" }}>{y}</option>)}
              </select>
            </div>
            {error && <div style={{ color: "#f87171", fontSize: "0.875rem" }}>{error}</div>}
            <button
              type="submit" disabled={loading}
              style={{
                marginTop: "0.5rem", padding: "0.875rem", borderRadius: "0.75rem",
                background: "linear-gradient(135deg, #d555d5, #85edfb)", color: "#0f1035",
                fontWeight: 700, fontSize: "1rem", border: "none", cursor: loading ? "not-allowed" : "pointer"
              }}
            >
              {loading ? "Starting..." : "Start Game"}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
