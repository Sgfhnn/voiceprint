// Five hardcoded SMB client profiles, each with a distinct brand voice.
// This is the source of truth that the system prompt is built from server-side.

export type ClientProfile = {
  id: string;
  name: string;
  industry: string;
  voiceTag: string; // short label shown on the card
  voiceDescription: string; // 2-3 sentences: tone, rhythm, what to avoid
  audience: string;
  platform: "Instagram" | "Facebook" | "LinkedIn";
  hashtagStyle: string; // rules for hashtag count/mix
  exampleCaption: string; // anchor example to match tone against
  accent: string; // tailwind-friendly hex accent for UI tinting
};

export const clients: ClientProfile[] = [
  {
    id: "maple-loaf",
    name: "Maple & Loaf Bakery",
    industry: "Artisan Bakery",
    voiceTag: "Warm & homey",
    voiceDescription:
      "Warm, cozy, and sensory. Short inviting sentences that evoke smell and taste. Never clinical or salesy. Use gentle exclamations sparingly and always sound like the owner behind the counter.",
    audience: "Neighborhood regulars and weekend treat-seekers",
    platform: "Instagram",
    hashtagStyle: "4-6 hashtags: mix of local (#brooklyn) and food (#sourdough). Avoid spammy generic tags.",
    exampleCaption:
      "The sourdough is out of the oven and the kitchen smells like a Sunday morning. Come grab a warm loaf before the regulars clear the rack. See you at the counter.",
    accent: "#b45309", // amber-700
  },
  {
    id: "iron-spur",
    name: "Iron Spur Fitness",
    industry: "Strength Gym",
    voiceTag: "Bold & motivating",
    voiceDescription:
      "Punchy, confident, and motivational. Short hard-hitting sentences with strong verbs. No soft hedges, no apologies, no over-explaining. Speak to someone who already showed up and wants to be pushed.",
    audience: "Lifters and people chasing a personal record",
    platform: "Instagram",
    hashtagStyle: "3-5 hashtags, gym-focused (#legday #strength) with one motivational tag. Keep it tight.",
    exampleCaption:
      "Legs don't lie and neither does the bar. Three sets, no excuses. Walk in soft, walk out stronger. Let's get to work.",
    accent: "#dc2626", // red-600
  },
  {
    id: "north-studio",
    name: "North & Pixel Studio",
    industry: "Interior Design",
    voiceTag: "Calm & refined",
    voiceDescription:
      "Calm, refined, and quietly aspirational. Measured, elegant sentences with thoughtful pacing. Never shouty, never slangy, never pushy. Describe materials, light, and proportion the way a designer would to a client.",
    audience: "Homeowners planning a renovation",
    platform: "Instagram",
    hashtagStyle: "3-4 tasteful tags, design-focused (#interiordesign #materiality). Avoid trending gimmick tags.",
    exampleCaption:
      "Oak, plaster, and a north-facing window. A palette that lets the architecture breathe. Small rooms feel generous when the materials are honest.",
    accent: "#0f766e", // teal-700
  },
  {
    id: "ridgeline",
    name: "Ridgeline Outfitters",
    industry: "Outdoor Gear Shop",
    voiceTag: "Rugged & direct",
    voiceDescription:
      "Rugged, direct, and outdoorsy. Short practical sentences that sound like a trail guide. No hype, no buzzwords, no fluff. Respect the gear and the people who use it.",
    audience: "Backpackers, climbers, and weekend hikers",
    platform: "Facebook",
    hashtagStyle: "4-6 hashtags, outdoors-focused (#trailready #optoutside) plus one gear tag. Mix broad and niche.",
    exampleCaption:
      "Three days on the trail, one pack that held up. Waterproof zips, no complaints. If you're headed out this weekend, we've got you fitted.",
    accent: "#15803d", // green-700
  },
  {
    id: "wildstem",
    name: "Wildstem Florals",
    industry: "Flower Shop",
    voiceTag: "Romantic & airy",
    voiceDescription:
      "Romantic, airy, and seasonal. Flowing sentences with soft imagery tied to flowers and occasions. Never corporate, never loud, never transactional. Sound like a florist leaving a handwritten note.",
    audience: "Couples, event planners, and gift-givers",
    platform: "Instagram",
    hashtagStyle: "3-5 hashtags, floral/seasonal (#seasonalblooms #peonies). Avoid generic flower-spam tags.",
    exampleCaption:
      "Peonies are back and they're blushing everywhere this week. A loose bunch for the table, a small posy for a friend. Come by while the season is this generous.",
    accent: "#be185d", // pink-700
  },
];

export function getClient(id: string): ClientProfile | undefined {
  return clients.find((c) => c.id === id);
}
