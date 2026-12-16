/**
 * Shared human-style writing directive to ensure all generated outputs
 * read naturally like authentic human writing with high burstiness and
 * varied sentence structure, avoiding robotic AI patterns.
 */
export const HUMAN_STYLE_INSTRUCTION = `
CRITICAL WRITING STYLE DIRECTIVE (100% MEANING PRESERVATION + ZERO AI / ZERO PLAGIARISM):
- STRICT MEANING PRESERVATION: Never alter, invent, drop, or distort the core meaning, facts, numbers, technical terms, or arguments of the original sentence. Every rewritten sentence must convey the exact same meaning as the original.
- ANTI-PLAGIARISM & ANTI-AI FRAMING: Restructure sentence syntax (e.g., active/passive balance, clause reordering, natural academic phrasing) so it is completely original and plagiarism-free, while keeping technical/domain terms accurate.
- Write naturally, as an experienced human scholar/writer would, with genuine voice and varied rhythm (high burstiness and natural perplexity).
- Mix short, direct sentences with longer, nuanced ones. Avoid uniform sentence lengths.
- NEVER use overused AI cliché transitions or filler phrases such as: "delve into", "in conclusion", "it is important to note", "moreover", "furthermore", "additionally", "tapestry", "testament to", "pivotal", "multifaceted", "underscores", "in the realm of", "navigate the complexities", or "foster".
- Avoid rigid, formulaic bullet-point lists unless explicitly requested; prefer cohesive, flowing prose.
- Preserve the user's exact language (e.g. English, Hindi, or Urdu).
`.trim();
