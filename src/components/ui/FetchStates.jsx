/**
 * Inline loading spinner — no layout shift, fits inside any section.
 * Uses a CSS keyframe animation via a <style> tag so we avoid Tailwind dependency.
 */
export function Spinner({ size = 32, color = "#d555d5" }) {
  return (
    <>
      <style>{`
        @keyframes ft-spin { to { transform: rotate(360deg); } }
        .ft-spinner { animation: ft-spin 0.8s linear infinite; }
      `}</style>
      <div
        className="ft-spinner"
        style={{
          width: size, height: size,
          borderRadius: "50%",
          border: `3px solid rgba(255,255,255,0.1)`,
          borderTopColor: color,
          display: "inline-block",
        }}
      />
    </>
  );
}

/**
 * Section-level loading placeholder — centred spinner with label.
 */
export function SectionLoader({ label = "Loading…", color = "#d555d5" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "4rem 1rem", gap: "1rem" }}>
      <Spinner size={40} color={color} />
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem" }}>{label}</p>
    </div>
  );
}

/**
 * Inline error card with a retry button — shows inside the section, not full-page.
 */
export function ErrorCard({ message, onRetry, color = "#d555d5" }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem",
      padding: "2.5rem 1.5rem", textAlign: "center",
      background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.25)",
      borderRadius: "0.75rem", maxWidth: "420px", margin: "0 auto",
    }}>
      <span style={{ fontSize: "2rem" }}>⚠️</span>
      <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.65)", lineHeight: 1.6 }}>
        {message || "Could not load data."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            padding: "0.5rem 1.5rem", borderRadius: "9999px", fontWeight: 700,
            fontSize: "0.875rem", cursor: "pointer", border: `1px solid ${color}`,
            background: "transparent", color,
            transition: "background 0.2s, color 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = color; e.currentTarget.style.color = "#0f1035"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = color; }}
        >↩ Retry</button>
      )}
    </div>
  );
}

/**
 * Compact inline error + retry for game components.
 */
export function InlineError({ message, onRetry, color = "#d555d5" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", padding: "1.5rem", textAlign: "center" }}>
      <p style={{ fontSize: "0.875rem", color: "#f87171" }}>⚠️ {message || "Failed to load."}</p>
      {onRetry && (
        <button onClick={onRetry}
          style={{ padding: "0.375rem 1rem", borderRadius: "9999px", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", border: `1px solid ${color}`, background: "transparent", color }}
        >Retry</button>
      )}
    </div>
  );
}
