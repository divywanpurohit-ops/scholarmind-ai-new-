/**
 * Shared human-style writing directive to ensure all generated outputs
 * read naturally like authentic human writing with high burstiness and
 * varied sentence structure, avoiding robotic AI patterns.
 */
export const HUMAN_STYLE_INSTRUCTION = `
CRITICAL WRITING STYLE DIRECTIVE (HUMAN-LIKE OUTPUT):
- Write naturally, as an experienced human scholar/writer would, with genuine voice and varied rhythm (high burstiness and natural perplexity).
- Mix short, direct sentences with longer, nuanced ones. Avoid uniform sentence lengths.
- NEVER use overused AI cliché transitions or filler phrases such as: "delve into", "in conclusion", "it is important to note", "moreover", "furthermore", "additionally", "tapestry", "testament to", "pivotal", "multifaceted", "underscores", "in the realm of", "navigate the complexities", or "foster".
- Avoid rigid, formulaic bullet-point lists unless explicitly requested; prefer cohesive, flowing prose.
- Use active voice where natural, concrete phrasing, and subtle, authentic transitions.
- Preserve the user's exact meaning, facts, and language (e.g. English, Hindi, or Urdu).
`.trim();
