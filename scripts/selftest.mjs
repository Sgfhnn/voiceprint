// Lightweight sanity checks for the prompt builder and JSON parser.
// Run with: node scripts/selftest.mjs
// Does not call Groq — verifies the deterministic parts of the pipeline.

import { buildSystemPrompt, parseCaptionJSON } from "../lib/groq.ts";
import { clients } from "../lib/clients.ts";

let failures = 0;
function assert(cond, label) {
  if (cond) {
    console.log(`  ok  - ${label}`);
  } else {
    console.log(`  FAIL- ${label}`);
    failures++;
  }
}

// --- buildSystemPrompt ---
for (const c of clients) {
  const p = buildSystemPrompt(c);
  assert(p.includes(c.name), `prompt contains ${c.name}`);
  assert(p.includes(c.industry), `prompt contains ${c.industry}`);
  assert(p.includes(c.platform), `prompt contains ${c.platform}`);
  assert(p.includes(c.exampleCaption), `prompt contains ${c.id} anchor example`);
  assert(p.includes("JSON"), `prompt includes literal "JSON" word (${c.id})`);
  assert(/3 sentences/i.test(p), `prompt mentions the 3-sentence cap (${c.id})`);
  assert(/never invent/i.test(p), `prompt has the no-inventing rule (${c.id})`);
  assert(/needsClarification/i.test(p), `prompt has needsClarification rule (${c.id})`);
}

// --- parseCaptionJSON: happy path ---
{
  const r = parseCaptionJSON(
    JSON.stringify({
      caption: "Warm loaf, ready at 7.",
      hashtags: ["sourdough", "#brooklyn", "FridayBake"],
      needsClarification: false,
      clarificationQuestion: "",
    }),
  );
  assert(r.caption === "Warm loaf, ready at 7.", "parses caption");
  assert(JSON.stringify(r.hashtags) === JSON.stringify(["sourdough", "brooklyn", "FridayBake"]), "strips leading # from hashtags");
  assert(r.needsClarification === false, "parses needsClarification false");
  assert(r.clarificationQuestion === "", "parses empty clarificationQuestion");
}

// --- parseCaptionJSON: fenced markdown ---
{
  const r = parseCaptionJSON(
    "Here you go:\n```json\n" +
      JSON.stringify({ caption: "x", hashtags: ["a"], needsClarification: true, clarificationQuestion: "what time?" }) +
      "\n```\n",
  );
  assert(r.caption === "x", "strips ```json fences — caption");
  assert(r.needsClarification === true, "strips ```json fences — needsClarification");
  assert(r.clarificationQuestion === "what time?", "strips ```json fences — question");
}

// --- parseCaptionJSON: missing object throws ---
{
  let threw = false;
  try {
    parseCaptionJSON("no braces here at all");
  } catch {
    threw = true;
  }
  assert(threw, "throws when no JSON object present");
}

// --- parseCaptionJSON: missing caption throws ---
{
  let threw = false;
  try {
    parseCaptionJSON(JSON.stringify({ hashtags: ["a"] }));
  } catch {
    threw = true;
  }
  assert(threw, "throws when caption field missing");
}

// --- parseCaptionJSON: non-array hashtags tolerated ---
{
  const r = parseCaptionJSON(
    JSON.stringify({ caption: "x", hashtags: "not an array", needsClarification: false, clarificationQuestion: "" }),
  );
  assert(Array.isArray(r.hashtags) && r.hashtags.length === 0, "coerces non-array hashtags to []");
}

console.log(failures === 0 ? "\nALL PASS" : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
