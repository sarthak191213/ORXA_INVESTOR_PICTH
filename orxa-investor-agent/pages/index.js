import { useState } from "react";
import Head from "next/head";
import InvestorCard from "../components/InvestorCard";

const ORXA_SNAPSHOT = [
  ["Company", "Orxa"],
  ["Sector", "AI / ML · Enterprise Agent Infrastructure"],
  ["Stage", "Pre-Seed → Seed"],
  ["Market", "$40B → $140B by 2030 (42% CAGR)"],
  ["Products", "Observability · Governance · Interop · Mesh"],
  ["GTM", "Open-source → Enterprise (Datadog model)"],
];

function Spinner({ size = 18, color = "var(--cyan)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none"
      style={{ animation: "spin 1s linear infinite", flexShrink: 0 }}>
      <circle cx="9" cy="9" r="7" stroke={`${color}33`} strokeWidth="2.5"/>
      <path d="M9 2a7 7 0 0 1 7 7" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

function LogLine({ msg, isActive }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 9, padding: "9px 14px",
      fontSize: 12.5, color: "#9ca3af",
      display: "flex", alignItems: "center", gap: 8,
      fontFamily: "var(--font-mono)",
      animation: "fadeUp 0.3s ease both"
    }}>
      {isActive && <Spinner size={14} />}
      {msg}
    </div>
  );
}

export default function Home() {
  const [investors, setInvestors] = useState([]);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pitches, setPitches] = useState({});
  const [pitchLoading, setPitchLoading] = useState(null);
  const [error, setError] = useState(null);
  const [log, setLog] = useState([]);
  const [done, setDone] = useState(false);

  const addLog = (msg) => setLog((prev) => [...prev, msg]);

  const findInvestors = async () => {
    setLoading(true);
    setError(null);
    setLog([]);
    setInvestors([]);
    setSources([]);
    setDone(false);

    try {
      addLog("🔍 Analyzing Orxa's profile…");
      await new Promise((r) => setTimeout(r, 400));
      addLog("🌐 Exa searching for enterprise AI infra investors…");

      const res = await fetch("/api/find-investors", { method: "POST" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "API error");

      addLog("🧠 Claude ranking and matching to Orxa…");
      await new Promise((r) => setTimeout(r, 300));

      setInvestors(data.investors || []);
      setSources(data.sources || []);
      addLog(`✅ Found ${data.investors?.length || 0} matched investors!`);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generatePitch = async (investor) => {
    setPitchLoading(investor.name);
    try {
      const res = await fetch("/api/generate-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ investor }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Pitch error");
      setPitches((prev) => ({ ...prev, [investor.name]: data.pitch }));
    } catch (err) {
      console.error(err);
    } finally {
      setPitchLoading(null);
    }
  };

  const reset = () => {
    setDone(false);
    setInvestors([]);
    setSources([]);
    setPitches({});
    setLog([]);
    setError(null);
  };

  const pitchedCount = Object.keys(pitches).length;

  return (
    <>
      <Head>
        <title>Orxa · Investor Agent</title>
        <meta name="description" content="AI-powered investor finder and pitch generator for Orxa" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>" />
      </Head>

      <main style={{ minHeight: "100vh", padding: "32px 16px" }}>
        <div style={{ maxWidth: 740, margin: "0 auto" }}>

          {/* ── Header ─────────────────────────────────────────── */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ marginBottom: 10 }}>
              <span style={{
                background: "rgba(0,212,255,0.1)",
                border: "1px solid rgba(0,212,255,0.25)",
                borderRadius: 99, padding: "5px 14px",
                fontFamily: "var(--font-mono)", fontSize: 11,
                color: "var(--cyan)", letterSpacing: "0.1em", textTransform: "uppercase",
                display: "inline-flex", alignItems: "center", gap: 7
              }}>
                <span style={{
                  display: "inline-block", width: 6, height: 6, borderRadius: "50%",
                  background: "var(--cyan)", animation: "blink 2s ease infinite"
                }} />
                Orxa · Investor Agent
              </span>
            </div>

            <h1 style={{
              fontFamily: "var(--font-display)", fontSize: "clamp(24px, 4vw, 36px)",
              fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: 10
            }}>
              Find investors for{" "}
              <span style={{ color: "var(--cyan)" }}>Orxa.</span>
            </h1>

            <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6, maxWidth: 520 }}>
              Pre-loaded with your pitch deck. Exa searches the live web for matching VCs and angels.
              Claude ranks them and generates personalized cold emails — all server-side, keys never exposed.
            </p>
          </div>

          {/* ── Startup Snapshot ───────────────────────────────── */}
          <div style={{
            background: "rgba(0,212,255,0.04)",
            border: "1px solid rgba(0,212,255,0.12)",
            borderRadius: 14, padding: "16px 20px", marginBottom: 24
          }}>
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: 10,
              color: "var(--cyan)", letterSpacing: "0.12em",
              textTransform: "uppercase", marginBottom: 14
            }}>
              Startup Profile · Pre-loaded from Pitch Deck
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "10px 24px"
            }}>
              {ORXA_SNAPSHOT.map(([k, v]) => (
                <div key={k}>
                  <div style={{
                    fontFamily: "var(--font-mono)", fontSize: 10,
                    color: "#4b6a8a", textTransform: "uppercase", letterSpacing: "0.08em"
                  }}>{k}</div>
                  <div style={{ fontSize: 13, color: "#c4d1e8", marginTop: 3 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── CTA / Log ──────────────────────────────────────── */}
          {!done && (
            <div style={{ marginBottom: 24 }}>
              {log.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                  {log.map((l, i) => (
                    <LogLine key={i} msg={l} isActive={loading && i === log.length - 1} />
                  ))}
                </div>
              )}

              {error && (
                <div style={{
                  background: "rgba(255,107,43,0.08)",
                  border: "1px solid rgba(255,107,43,0.2)",
                  borderRadius: 10, padding: "12px 16px",
                  color: "var(--orange)", fontSize: 13, marginBottom: 16,
                  fontFamily: "var(--font-mono)"
                }}>
                  ⚠️ {error}
                </div>
              )}

              <button
                onClick={findInvestors}
                disabled={loading}
                style={{
                  width: "100%",
                  background: loading
                    ? "rgba(255,255,255,0.03)"
                    : "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(0,212,255,0.05))",
                  border: `1px solid ${loading ? "rgba(255,255,255,0.07)" : "rgba(0,212,255,0.35)"}`,
                  color: loading ? "#4b5563" : "var(--cyan)",
                  borderRadius: 12, padding: "14px",
                  fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15,
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  transition: "all 0.2s", letterSpacing: 0.3
                }}
              >
                {loading ? <><Spinner /> Agent is searching…</> : "✦ Find Investors for Orxa →"}
              </button>
            </div>
          )}

          {/* ── Results ────────────────────────────────────────── */}
          {done && (
            <div>
              <div style={{
                display: "flex", alignItems: "center",
                justifyContent: "space-between", marginBottom: 16
              }}>
                <div>
                  <div style={{
                    fontFamily: "var(--font-display)", fontWeight: 800,
                    fontSize: 17, color: "var(--text)"
                  }}>
                    {investors.length} Investor Matches
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>
                    {pitchedCount > 0
                      ? `${pitchedCount} pitch${pitchedCount > 1 ? "es" : ""} generated`
                      : "Click ✦ Pitch Me to generate a cold email for each"}
                  </div>
                </div>
                <button onClick={reset} style={{
                  background: "none",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 9, padding: "7px 14px",
                  color: "var(--muted)", cursor: "pointer",
                  fontSize: 12, fontFamily: "var(--font-mono)"
                }}>
                  ↩ reset
                </button>
              </div>

              {investors.map((inv) => (
                <InvestorCard
                  key={inv.name}
                  investor={inv}
                  onPitch={generatePitch}
                  pitchLoading={pitchLoading}
                  pitch={pitches[inv.name]}
                />
              ))}

              {/* Sources */}
              {sources.length > 0 && (
                <details style={{ marginTop: 20 }}>
                  <summary style={{
                    fontFamily: "var(--font-mono)", fontSize: 11,
                    color: "#4b5563", cursor: "pointer", letterSpacing: "0.06em"
                  }}>
                    {sources.length} sources from Exa ↓
                  </summary>
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                    {sources.map((s, i) => (
                      <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
                        style={{
                          fontSize: 11, color: "var(--muted)",
                          fontFamily: "var(--font-mono)",
                          textDecoration: "none", display: "block",
                          padding: "4px 0"
                        }}>
                        ↗ {s.title || s.url}
                      </a>
                    ))}
                  </div>
                </details>
              )}

              <div style={{
                textAlign: "center", marginTop: 24,
                fontFamily: "var(--font-mono)", fontSize: 11, color: "#2a3550"
              }}>
                powered by exa search · claude sonnet 4.6 · built for orxa
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
