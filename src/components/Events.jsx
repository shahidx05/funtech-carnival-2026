import { motion } from "framer-motion";
import { useFetch } from "../hooks/useFetch";
import { SectionLoader, ErrorCard } from "./ui/FetchStates";
import { getEvents } from "../services/api";

const TAG_COLORS = {
  Workshop:  { bg: "rgba(133,237,251,0.15)", border: "#85edfb", text: "#85edfb" },
  Hackathon: { bg: "rgba(255,214,0,0.15)",   border: "#ffd600", text: "#ffd600" },
  Community: { bg: "rgba(213,85,213,0.15)",  border: "#d555d5", text: "#d555d5" },
  Talk:      { bg: "rgba(255,255,255,0.1)",  border: "rgba(255,255,255,0.4)", text: "#ffffff" },
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default function Events() {
  const { data: events, loading, error, retry } = useFetch(getEvents);

  return (
    <section id="events" style={{
      padding: "6rem 1.5rem", scrollMarginTop: "80px",
      background: "linear-gradient(180deg, transparent 0%, rgba(26,16,69,0.6) 50%, transparent 100%)",
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5 }}
          style={{ textAlign: "center", marginBottom: "3.5rem" }}
        >
          <h2 className="section-title">Upcoming Events</h2>
          <div style={{ width: "4rem", height: "4px", borderRadius: "9999px", background: "linear-gradient(to right, #ffd600, #d555d5)", margin: "0.75rem auto 0" }} />
        </motion.div>

        {loading && <SectionLoader label="Loading events…" color="#ffd600" />}
        {error   && <ErrorCard message={error} onRetry={retry} color="#ffd600" />}

        {events && (
          <div className="events-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem" }}>
            {events.map((event, i) => {
              const tagStyle = TAG_COLORS[event.tag] || TAG_COLORS.Talk;
              return (
                <motion.article
                  key={event._id || event.id}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45, delay: i * 0.08 }}
                  whileHover={{ y: -8, boxShadow: "0 0 20px rgba(213,85,213,0.35)" }}
                  className="glass-card"
                  style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
                    <span style={{ fontSize: "2.5rem" }}>{event.icon}</span>
                    <span style={{
                      fontSize: "0.75rem", fontWeight: 700, padding: "0.25rem 0.625rem", borderRadius: "9999px", whiteSpace: "nowrap",
                      background: tagStyle.bg, border: `1px solid ${tagStyle.border}`, color: tagStyle.text,
                    }}>{event.tag}</span>
                  </div>
                  <h3 style={{ fontFamily: "'Black Ops One', system-ui", color: "#ffd600", fontSize: "1.1rem" }}>{event.title}</h3>
                  <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.65)", lineHeight: 1.6 }}>{event.blurb}</p>
                  <div style={{ marginTop: "auto", paddingTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                    <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)" }}>📅 {formatDate(event.date)}</span>
                    <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)" }}>📍 {event.location}</span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) { .events-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (max-width: 600px) { .events-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
