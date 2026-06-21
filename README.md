# Voiceprint

A multi-client social media caption generator for a marketing agency's social media
manager. Five hardcoded SMB clients, each with a distinct brand voice. Pick a client,
write a one-line brief, get a caption + hashtags in that client's voice.

Built with Next.js 14 (App Router), Tailwind, and Groq.

## Setup

```bash
npm install
npm run dev        # http://localhost:3000
```

Set one environment variable — your Groq key from https://console.groq.com/keys:

```
GROQ_API_KEY=...
```

- **Local:** put it in `.env.local` (gitignored — never committed).
- **Vercel:** add it as a project environment variable in the dashboard. No `.env` file is needed on the server.

### Deploy to Vercel

Import the repo and add `GROQ_API_KEY` as an environment variable. That's the only
secret the app needs.

## Scripts

| Script               | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | Local dev server                                 |
| `npm run build`      | Production build                                 |
| `npm run start`      | Run the production build                         |
| `npm run typecheck`  | `tsc --noEmit`                                   |
| `npm run selftest`   | Offline checks for the prompt builder + parser   |

## Architecture

Each client is a structured profile in `lib/clients.ts` (industry, voice, audience,
platform, hashtag rules, an anchor caption). `POST /api/generate` reads the profile
for `clientId`, builds a per-client **system prompt** from those fields plus hard
rules (max 3 sentences, never invent prices/dates, return JSON), and calls Groq via
the OpenAI SDK at Groq's base URL. One code path yields a different voice per client —
just prompt construction from a schema, no fine-tuning.

**Why JSON output.** The response has four fields (caption, hashtag list,
clarification flag, question). Free text would force the client to guess at
delimiters; JSON gives a typed contract so the UI renders hashtag chips and the
clarification banner reliably. `json_object` mode enforces it; on a parse failure
it retries once asking for raw JSON.

**Why `needsClarification`.** A one-line brief often lacks the fact that makes a
caption usable — a price, date, or product. Rather than hallucinate a
plausible-but-wrong number, the prompt has it set `needsClarification: true` and
return the one question it needs. The manager gets a draft plus a precise question,
not a fabricated date.

**Why Groq.** OpenAI-compatible, cheap and fast — matters for a high-volume tool.

## Project layout

```
app/
  api/generate/route.ts   POST handler: validate -> build prompt -> call Groq -> parse (retry once) -> respond
  page.tsx                Client UI: selector, brief, output, history (localStorage)
  layout.tsx, globals.css
components/
  ClientCard.tsx          Client selector card with accent color
  BriefInput.tsx          Textarea + generate button
  OutputCard.tsx          Tinted output card, hashtag chips, copy button, clarification banner
  HistoryList.tsx         Last 4 generations per client
lib/
  clients.ts              5 client profiles (source of truth for the voice)
  groq.ts                 Groq client, system prompt builder, JSON parser
scripts/selftest.mjs      Offline checks for the deterministic pipeline
```
