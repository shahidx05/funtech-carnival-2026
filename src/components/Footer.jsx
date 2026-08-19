export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer
      className="py-8 px-6 text-center"
      style={{
        background: "var(--color-magenta)",
        borderTop: "1px solid rgba(255,255,255,0.15)",
      }}
    >
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.9)" }}>
          © {year} FunTech Club, MITS Gwalior. All rights reserved.
        </p>

        <div className="flex items-center gap-5">
          {[
            { label: "Instagram", href: "https://www.instagram.com/funtech_club.mits?igsh=dDRicmw3aG15aDdh" },
            { label: "LinkedIn", href: "https://www.linkedin.com/in/funtech-mits-gwalior-27b9622b0" },
            { label: "X / Twitter", href: "https://x.com/funtechmits?t=pHn6w9fW1RnfgjmO0rHObw&s=08" },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium no-underline transition-colors duration-200"
              style={{ color: "rgba(255,255,255,0.85)" }}
              onMouseEnter={(e) => (e.target.style.color = "var(--color-yellow)")}
              onMouseLeave={(e) => (e.target.style.color = "rgba(255,255,255,0.85)")}
            >
              {link.label}
            </a>
          ))}
        </div>

        <p className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
          Built with ❤️ by the FunTech Dev Team <br />
          Made by Shahid Khan | <a href="https://linkedin.com/in/shahidx05" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-yellow)", textDecoration: "none" }}>LinkedIn</a> · <a href="https://github.com/shahidx05" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-yellow)", textDecoration: "none" }}>GitHub @shahidx05</a>
        </p>
      </div>
    </footer>
  );
}
