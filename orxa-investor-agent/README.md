# Orxa Investor Agent

AI-powered investor finder + pitch generator for Orxa. Uses **Exa** for live web search and **Claude** for investor matching and personalized pitch writing. Keys are server-side only — never exposed to the browser.

## How it works

```
Browser → Next.js API route → Exa (find investors) → Claude (rank + pitch) → Browser
```

1. Exa searches the live web for enterprise AI / infra investors
2. Claude ranks them against Orxa's profile and generates matches
3. For each investor, Exa pulls live intel, Claude writes a tailored cold email

---

## Deploy to Vercel (5 minutes)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "orxa investor agent"
gh repo create orxa-investor-agent --private --push --source=.
```

### 2. Import to Vercel

Go to [vercel.com/new](https://vercel.com/new) → Import your GitHub repo → Deploy

### 3. Add environment variables

In Vercel dashboard → Settings → Environment Variables, add:

| Variable | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Your key from [console.anthropic.com](https://console.anthropic.com) |
| `EXA_API_KEY` | Your key from [dashboard.exa.ai](https://dashboard.exa.ai) |

Redeploy after adding variables.

### 4. (Optional) Add custom domain

Vercel dashboard → Settings → Domains → Add `investors.orxa.ai`

Then add a CNAME record in your DNS:
```
investors.orxa.ai → cname.vercel-dns.com
```

---

## Run locally

```bash
cp .env.example .env.local
# Fill in your API keys in .env.local

npm install
npm run dev
# Open http://localhost:3000
```

---

## Stack

- **Next.js 14** — framework + API routes
- **Exa** — neural web search for live investor data
- **Anthropic Claude Sonnet 4.6** — investor matching + pitch generation
- **Vercel** — hosting (free tier works)
