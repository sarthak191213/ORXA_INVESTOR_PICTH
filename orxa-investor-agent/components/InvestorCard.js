import { useState } from "react";

const TYPE_COLORS = {
  "VC Fund": "#00d4ff",
  "Angel": "#ff6b2b",
  "Accelerator": "#7c3aed",
  "Corporate VC": "#f59e0b",
};

export default function InvestorCard({ investor, onPitch, pitchLoading, pitch }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const color = TYPE_COLORS[investor.type] || "#00d4ff";
  const isLoading = pitchLoading === investor.name;

  const handleCopy = () => {
    navigator.clipboard.writeText(pitch);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.025)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 14,
      padding: "18px 20px",
      marginBottom: 12,
      animation: "fadeUp 0.4s ease both",
      transition: "border-color 0.2s",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15, color: "var(--text)" }}>
              {investor.name}
            </span>
            {investor.website && (
              <a href={investor.website} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 11, color: "var(--muted)", fontFamily: "var(--font-mono)", textDecoration: "none" }}>
                ↗
              </a>
            )}
            <span style={{
              background: `${color}18`, color, border: `1px solid ${color}33`,
              borderRadius: 20, padding: "2px 9px", fontSize: 11, fontWeight: 700,
              fontFamily: "var(--font-mono)"
            }}>{investor.type}</span>
            <span style={{
              background: "rgba(255,255,255,0.05)", color: "var(--muted)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20, padding: "2px 9px", fontSize: 11,
              fontFamily: "var(--font-mono)"
            }}>{investor.stage}</span>
          </div>

          <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 8, lineHeight: 1.5 }}>
            {investor.focus}
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {investor.portfolio?.slice(0, 4).map((p, i) => (
              <span key={i} style={{
                background: "rgba(255,255,255,0.04)", color: "#9ca3af",
                borderRadius: 6, padding: "2px 8px", fontSize: 11,
                border: "1px solid rgba(255,255,255,0.06)"
              }}>{p}</span>
            ))}
            {investor.region && (
              <span style={{
                background: "rgba(0,212,255,0.08)", color: "var(--cyan)",
                borderRadius: 6, padding: "2px 8px", fontSize: 11,
                border: "1px solid rgba(0,212,255,0.15)"
              }}>📍 {investor.region}</span>
            )}
          </div>

          {investor.why && (
            <div style={{ marginTop: 8, fontSize: 12, color: "var(--cyan)", opacity: 0.8, fontStyle: "italic" }}>
              ✦ {investor.why}
            </div>
          )}
        </div>

        <button
          onClick={() => onPitch(investor)}
          disabled={isLoading}
          style={{
            background: isLoading ? "rgba(255,255,255,0.04)" : "rgba(0,212,255,0.1)",
            color: isLoading ? "#4b5563" : "var(--cyan)",
            border: `1px solid ${isLoading ? "rgba(255,255,255,0.07)" : "rgba(0,212,255,0.3)"}`,
            borderRadius: 10, padding: "8px 16px",
            fontWeight: 700, fontSize: 12,
            cursor: isLoading ? "not-allowed" : "pointer",
            whiteSpace: "nowrap", minWidth: 110,
            display: "flex", alignItems: "center", gap: 6,
            fontFamily: "var(--font-mono)", flexShrink: 0,
            transition: "all 0.2s"
          }}
        >
          {isLoading ? (
            <>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ animation: "spin 1s linear infinite" }}>
                <circle cx="7" cy="7" r="6" stroke="rgba(0,212,255,0.2)" strokeWidth="2"/>
                <path d="M7 1a6 6 0 0 1 6 6" stroke="var(--cyan)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Crafting…
            </>
          ) : pitch ? "↺ Re-pitch" : "✦ Pitch Me"}
        </button>
      </div>

      {/* Pitch section */}
      {pitch && (
        <div style={{ marginTop: 14, borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10,
              color: "var(--cyan)", letterSpacing: "0.1em", textTransform: "uppercase"
            }}>
              ✦ Pitch for {investor.name}
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={handleCopy} style={{
                background: copied ? "rgba(0,212,255,0.15)" : "none",
                border: "1px solid rgba(0,212,255,0.2)", borderRadius: 6,
                padding: "3px 10px", fontSize: 11,
                color: copied ? "var(--cyan)" : "var(--muted)",
                cursor: "pointer", fontFamily: "var(--font-mono)",
                transition: "all 0.2s"
              }}>
                {copied ? "✓ copied" : "copy"}
              </button>
              <button onClick={() => setOpen(o => !o)} style={{
                background: "none", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 6, padding: "3px 10px", fontSize: 11,
                color: "var(--muted)", cursor: "pointer", fontFamily: "var(--font-mono)"
              }}>
                {open ? "collapse" : "expand"}
              </button>
            </div>
          </div>

          <div style={{
            background: "rgba(0,212,255,0.03)",
            border: "1px solid rgba(0,212,255,0.1)",
            borderRadius: 10, padding: "14px 16px",
            fontSize: 13, color: "#c4d1e8", lineHeight: 1.8,
            maxHeight: open ? "none" : 100,
            overflow: "hidden", position: "relative"
          }}>
            <pre style={{ margin: 0, fontFamily: "var(--font-body)", whiteSpace: "pre-wrap" }}>{pitch}</pre>
            {!open && (
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0, height: 40,
                background: "linear-gradient(transparent, rgba(7,9,15,0.97))"
              }} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
