import { motion } from "framer-motion";
import { useFetch } from "../hooks/useFetch";
import { SectionLoader, ErrorCard } from "./ui/FetchStates";
import { getClubInfo } from "../services/api";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.1 } }),
};

export default function About() {
  const { data: club, loading, error, retry } = useFetch(getClubInfo);

  return (
    <section id="about" style={{ padding: "6rem 1.5rem", scrollMarginTop: "80px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Heading is always visible */}
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5 }}
          style={{ textAlign: "center", marginBottom: "3.5rem" }}
        >
          <h2 className="section-title">About FunTech</h2>
          <div style={{ width: "4rem", height: "4px", borderRadius: "9999px", background: "linear-gradient(to right, #d555d5, #85edfb)", margin: "0.75rem auto 1.5rem" }} />
        </motion.div>

        {loading && <SectionLoader label="Loading club info…" color="#d555d5" />}
        {error   && <ErrorCard message={error} onRetry={retry} color="#d555d5" />}

        {club && (
          <>
            <motion.p
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
              viewport={{ once: true }} transition={{ duration: 0.4 }}
              style={{ fontSize: "1.05rem", maxWidth: "700px", margin: "0 auto 3.5rem", lineHeight: 1.8, color: "rgba(255,255,255,0.7)", textAlign: "center" }}
            >
              {club.about}
            </motion.p>
          </>
        )}
      </div>

      <style>{`
      `}</style>
    </section>
  );
}
