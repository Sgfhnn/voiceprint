import { NextResponse } from "next/server";
import { getClient } from "@/lib/clients";
import {
  buildSystemPrompt,
  getGroq,
  parseCaptionJSON,
  PRIMARY_MODEL,
  type CaptionResult,
} from "@/lib/groq";

export const runtime = "nodejs";

type GenerateBody = { clientId?: string; brief?: string };

// Limits to keep the endpoint cheap to abuse.
const MAX_CLIENT_ID_LEN = 64;
const MAX_BRIEF_LEN = 1000;

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function callModel(systemPrompt: string, brief: string, retry = false) {
  const messages: { role: "system" | "user"; content: string }[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: brief },
  ];

  if (retry) {
    // Second attempt: force the model to return raw JSON only, no fences/prose.
    messages.push({
      role: "system",
      content:
        "Your previous response could not be parsed as JSON. Respond with a raw JSON object only — no markdown, no code fences, no commentary before or after.",
    });
  }

  const completion = await getGroq().chat.completions.create({
    model: PRIMARY_MODEL,
    messages,
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  if (!raw) throw new Error("Empty response from model");
  return raw;
}

export async function POST(request: Request) {
  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return bad("Invalid JSON body.");
  }

  const { clientId, brief } = body;
  if (!clientId) return bad("clientId is required.");
  if (!brief || !brief.trim()) return bad("brief is required.");

  // Bounds-check inputs to cap token cost and avoid reflecting huge strings.
  if (clientId.length > MAX_CLIENT_ID_LEN) return bad("clientId is too long.");
  if (brief.length > MAX_BRIEF_LEN)
    return bad(`Brief is too long (max ${MAX_BRIEF_LEN} characters).`);

  const client = getClient(clientId);
  if (!client) return bad("Unknown client."); // don't echo raw clientId back

  // Input is now fully validated. A missing server key is a config fault,
  // not a user error — surface it only when we actually need to call the model.
  if (!process.env.GROQ_API_KEY) {
    return bad("Server is missing GROQ_API_KEY.", 500);
  }

  const systemPrompt = buildSystemPrompt(client);

  let raw: string;
  let result: CaptionResult;

  try {
    raw = await callModel(systemPrompt, brief);
  } catch (err) {
    console.error("Groq call failed", err);
    return NextResponse.json(
      { error: "Caption generation failed. Try again in a moment." },
      { status: 502 },
    );
  }

  try {
    result = parseCaptionJSON(raw);
  } catch {
    // Parse failed — retry once with a "raw JSON only" instruction.
    try {
      raw = await callModel(systemPrompt, brief, true);
      result = parseCaptionJSON(raw);
    } catch (err) {
      console.error("JSON parse failed after retry", err, "raw:", raw);
      return NextResponse.json(
        { error: "The model returned a malformed response. Please try again." },
        { status: 502 },
      );
    }
  }

  return NextResponse.json({ clientId, ...result });
}
