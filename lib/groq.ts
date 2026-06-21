import OpenAI from "openai";
import type { ClientProfile } from "./clients";

// Groq is OpenAI-compatible. We point the OpenAI SDK at Groq's base URL.
// The key is read from env at request time and never shipped to the client.
// We construct lazily because Next.js evaluates route modules at build time,
// when env is not populated — the real "missing key" check lives in the route.
export const PRIMARY_MODEL = "llama-3.3-70b-versatile";
// Fallback that supports Groq's stricter json_schema structured-output mode.
export const FALLBACK_MODEL = "moonshotai/kimi-k2-instruct-0905";

let _groq: OpenAI | null = null;

export function getGroq(): OpenAI {
  if (_groq) return _groq;
  _groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY ?? "",
    baseURL: "https://api.groq.com/openai/v1",
  });
  return _groq;
}

export const CAPTION_JSON_SCHEMA = {
  type: "object",
  properties: {
    caption: { type: "string", description: "The social media caption in the client's voice." },
    hashtags: {
      type: "array",
      items: { type: "string" },
      description: "Hashtags without the leading #, ready to render as chips.",
    },
    needsClarification: {
      type: "boolean",
      description: "True if a key detail is missing from the brief and guessing would be risky.",
    },
    clarificationQuestion: {
      type: "string",
      description: "If needsClarification is true, the single question to ask the user. Empty string otherwise.",
    },
  },
  required: ["caption", "hashtags", "needsClarification", "clarificationQuestion"],
} as const;

// Build a per-client system prompt from the structured profile.
// Exported for testability and so the route stays thin.
export function buildSystemPrompt(client: ClientProfile): string {
  return [
    `You are the social media voice for "${client.name}", a ${client.industry} posting on ${client.platform}.`,
    ``,
    `## Brand voice`,
    client.voiceDescription,
    ``,
    `## Audience`,
    client.audience,
    ``,
    `## Anchor example (match this tone and rhythm)`,
    `"${client.exampleCaption}"`,
    ``,
    `## Hashtag rules`,
    client.hashtagStyle,
    ``,
    `## Hard rules`,
    `- Write ONLY the caption text and hashtags. Never mention that you are an AI or that these are guidelines.`,
    `- Maximum 3 sentences unless the brief explicitly asks for more.`,
    `- Never invent prices, dates, percentages, or product names that are not present in the brief. If a specific number or fact is needed and missing, do not guess.`,
    `- If a key detail needed for a useful post is missing from the brief, set needsClarification to true and put a single, specific question in clarificationQuestion. Still produce a best-effort caption. Do NOT invent the missing detail.`,
    `- Hashtags in the "hashtags" array must NOT include the leading "#" character.`,
    ``,
    `## Output`,
    `Respond with a single JSON object (the word JSON is intentional — it is required).`,
    `Schema:`,
    `{`,
    `  "caption": string,`,
    `  "hashtags": string[],`,
    `  "needsClarification": boolean,`,
    `  "clarificationQuestion": string  // empty unless needsClarification is true`,
    `}`,
  ].join("\n");
}

export type CaptionResult = {
  caption: string;
  hashtags: string[];
  needsClarification: boolean;
  clarificationQuestion: string;
};

// Best-effort JSON extraction: handles ```json fences and stray text.
export function parseCaptionJSON(raw: string): CaptionResult {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("No JSON object found in model response");
  }

  const jsonSlice = cleaned.slice(start, end + 1);
  const parsed = JSON.parse(jsonSlice);

  if (typeof parsed.caption !== "string") {
    throw new Error("Missing or invalid 'caption' field");
  }

  const hashtags = Array.isArray(parsed.hashtags)
    ? parsed.hashtags
        .map((h: unknown) => (typeof h === "string" ? h : String(h)))
        .map((h: string) => h.replace(/^#+/, "").trim())
        .filter(Boolean)
    : [];

  return {
    caption: parsed.caption,
    hashtags,
    needsClarification: Boolean(parsed.needsClarification),
    clarificationQuestion:
      typeof parsed.clarificationQuestion === "string" ? parsed.clarificationQuestion : "",
  };
}
