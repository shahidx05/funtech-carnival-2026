import { motion } from "framer-motion";
import logo from "../assets/Funtech-logo.png";
import whatsappQr from "../assets/whatsapp_qr.png";
import instaQr from "../assets/insta_qr.png";

const scrollTo = (id) => {
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
};

export default function JoinSection() {
  return (
    <section id="join" style={{
      padding: "6rem 1.5rem",
      textAlign: "center",
      scrollMarginTop: "80px",
      background: "linear-gradient(180deg, transparent 0%, rgba(26,16,69,0.8) 100%)",
    }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.55 }}
        >
          <div style={{
            width: "8rem", height: "8rem", borderRadius: "50%", margin: "0 auto 2rem",
            display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
            background: "linear-gradient(135deg, rgba(213,85,213,0.3), rgba(133,237,251,0.2))",
            border: "1px solid rgba(213,85,213,0.3)", boxShadow: "0 0 40px rgba(213,85,213,0.2)",
          }}>
            <img src={logo} alt="FunTech Logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>

          <h2 className="section-title">Become a Member!</h2>
          <div style={{ width: "4rem", height: "4px", borderRadius: "9999px", background: "linear-gradient(to right, #d555d5, #ffd600)", margin: "0.75rem auto 1.5rem" }} />

          <p style={{ fontSize: "1.1rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.75rem", lineHeight: 1.7 }}>
            Sign up and be part of a tech-loving community at FunTech Club.
          </p>
          <p style={{ fontSize: "0.95rem", color: "rgba(255,255,255,0.6)", marginBottom: "2.5rem", lineHeight: 1.7 }}>
            Whether you're a first-year just finding your footing or a seasoned coder — there's a place for you here. Come for the workshops, stay for the friends.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "1rem", marginBottom: "3rem" }}>
            <motion.a id="join-cta-btn"
              href="https://forms.gle/your-form-link" target="_blank" rel="noopener noreferrer"
              className="btn-primary" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.97 }}
            >🎉 Join the Club</motion.a>
            <motion.button id="join-games-btn" className="btn-secondary"
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.97 }}
              onClick={() => scrollTo("#games")}
            >🎮 Try Our Games</motion.button>
          </div>

          {/* QR Codes */}
          <div style={{ display: "flex", justifyContent: "center", gap: "2.5rem", flexWrap: "wrap" }}>
            <motion.div whileHover={{ scale: 1.05 }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: "130px", height: "130px", background: "#fff", padding: "0.5rem", borderRadius: "0.75rem", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
                <img src={whatsappQr} alt="WhatsApp QR" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>Join WhatsApp</span>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: "130px", height: "130px", background: "#fff", padding: "0.5rem", borderRadius: "0.75rem", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
                <img src={instaQr} alt="Instagram QR" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>Follow Instagram</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
