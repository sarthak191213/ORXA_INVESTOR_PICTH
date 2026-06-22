import Exa from "exa-js";
import { invokeClaudeBedrock } from "../../lib/bedrock";
import { ORXA } from "../../lib/orxa";

const exa = new Exa(process.env.EXA_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const searchQueries = [
      "seed stage VC fund enterprise AI infrastructure agent observability governance 2024 2025",
      "venture capital investors backing agentic AI developer tools enterprise infrastructure seed",
      "VC fund portfolio Datadog HashiCorp Confluent Temporal enterprise infrastructure",
    ];

    const exaResults = await Promise.all(
      searchQueries.map((query) =>
        exa.searchAndContents(query, {
          numResults: 10,
          useAutoprompt: true,
          type: "neural",
          text: { maxCharacters: 800 },
        })
      )
    );

    const allResults = exaResults
      .flatMap((r) => r.results)
      .filter((r, i, arr) => arr.findIndex((x) => x.url === r.url) === i)
      .slice(0, 12);

    const exaContext = allResults
      .map((r) => `SOURCE: ${r.url}\nTITLE: ${r.title}\n${r.text?.slice(0, 600) || ""}`)
      .join("\n\n---\n\n");

    const systemPrompt = `You are an expert startup investor research agent specializing in enterprise AI, infrastructure, and developer tools.

You have been given real web search results from Exa about investors. Use this data to identify the BEST matching investors for the startup profile provided.

Return ONLY valid JSON, no markdown, no explanation, exactly this format:
{
  "investors": [
    {
      "name": "Fund or investor name",
      "type": "VC Fund | Angel | Accelerator | Corporate VC",
      "stage": "Pre-Seed | Seed | Series A",
      "focus": "Their specific focus areas in 1 sentence",
      "portfolio": ["Company1", "Company2", "Company3"],
      "region": "North America | Europe | Global | etc",
      "website": "https://...",
      "why": "Exactly why they match Orxa in 1 specific sentence referencing their portfolio"
    }
  ]
}

Return AS MANY relevant investors as you can find — do not limit yourself. Include every genuinely relevant match. Prioritize: seed-stage, enterprise infra focus, developer-led GTM believers, AI/ML tooling investors.
`;

    const userMessage = `STARTUP PROFILE:
Name: ${ORXA.name}
What it does: ${ORXA.description}
Sector: ${ORXA.sector}
Stage: ${ORXA.stage}
Market: ${ORXA.market}
GTM: ${ORXA.gtm}
Differentiator: ${ORXA.differentiator}
Comparable companies: ${ORXA.comparables.join(", ")}
Competitors: ${ORXA.competitors.join(", ")}
Ask: ${ORXA.ask}

REAL WEB DATA FROM EXA:
${exaContext}

Identify every relevant investor for Orxa — return as many strong matches as possible, do not cap the list. Return only JSON.
`;

    const completion = await invokeClaudeBedrock({
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
      max_tokens: 4000,
    });

    const rawText = completion.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    const cleaned = rawText.replace(/```json|```/gi, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*"investors"[\s\S]*\}/);

    if (!jsonMatch) {
      return res.status(500).json({ error: "Failed to parse investor data", raw: rawText.slice(0, 300) });
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return res.status(200).json({
      investors: parsed.investors || [],
      sources: allResults.map((r) => ({ title: r.title, url: r.url })),
    });
  } catch (err) {
    console.error("find-investors error:", err);
    return res.status(500).json({ error: err.message });
  }
}