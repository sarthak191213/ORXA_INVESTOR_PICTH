import Anthropic from "@anthropic-ai/sdk";
import Exa from "exa-js";
import { ORXA } from "../../lib/orxa";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const exa = new Exa(process.env.EXA_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { investor } = req.body;
  if (!investor?.name) return res.status(400).json({ error: "Investor name required" });

  try {
    // ── Step 1: Use Exa to find current intel on this specific investor ───────
    let investorIntel = "";
    try {
      const exaResult = await exa.searchAndContents(
        `${investor.name} venture capital portfolio investments 2024 2025 enterprise AI`,
        {
          numResults: 3,
          useAutoprompt: true,
          type: "neural",
          text: { maxCharacters: 1000 },
        }
      );
      investorIntel = exaResult.results
        .map((r) => `${r.title}\n${r.text?.slice(0, 600) || ""}`)
        .join("\n\n---\n\n");
    } catch (e) {
      // Non-fatal — continue without live intel
      console.warn("Exa intel fetch failed for", investor.name, e.message);
    }

    // ── Step 2: Generate the pitch ────────────────────────────────────────────
    const prompt = `You are an expert startup pitch writer. Write a compelling, personalized cold email pitch for ORXA targeting this specific investor.

STARTUP: ${ORXA.name}
TAGLINE: ${ORXA.tagline}

THE PROBLEM: 86% of enterprise AI agent pilots never reach production — not because the agents are bad, but because there's no infrastructure around them.

THE SOLUTION (4-phase roadmap):
1. Agent Observability — "Datadog for agents" (Phase 1, shipping first)
2. Agent Governance — "Okta for agents" (Phase 2, compliance/identity/audit)  
3. Agent Interoperability — "MuleSoft for agents" (Phase 3, cross-vendor context)
4. Orxa Mesh Cloud — Full agentic mesh via the Plexus (Phase 4)

MARKET: ${ORXA.market}. 40% of Fortune 1000 already running agents today.
TIMING: Cloudflare launched network-layer mesh April 2026 — application-layer control plane is wide open.
GTM: ${ORXA.gtm}
TRACTION: Launching open-source, first enterprise pilots in progress.
ASK: ${ORXA.ask}

TARGET INVESTOR: ${investor.name} (${investor.type})
THEIR FOCUS: ${investor.focus}
KNOWN PORTFOLIO: ${investor.portfolio?.join(", ") || "N/A"}
WHY THEY FIT: ${investor.why}

${investorIntel ? `LIVE INTEL FROM EXA ABOUT THIS INVESTOR:\n${investorIntel}\n` : ""}

Write a cold email pitch with:
- Subject: compelling, specific, references their portfolio or thesis
- Para 1 (2-3 sentences): Hook — the problem, why now, why this is the moment. Reference something specific about their portfolio if relevant.
- Para 2 (2-3 sentences): What Orxa is, the traction signal, the market timing
- Para 3 (1-2 sentences): Specific ask and why you're reaching out to THIS investor in particular

~160 words total. Tone: founder-to-investor, confident, direct. No "I hope this email finds you well." No fluff.`;

    const completion = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 600,
      messages: [{ role: "user", content: prompt }],
    });

    const pitch = completion.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return res.status(200).json({ pitch });
  } catch (err) {
    console.error("generate-pitch error:", err);
    return res.status(500).json({ error: err.message });
  }
}
