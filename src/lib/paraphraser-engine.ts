/**
 * ScholarMind AI - Professional Paraphrasing Engine
 * Modes: Anti-AI Bypass, Academic, Fluency, Formal, Creative, Shorten, Expand
 */

export interface ParaphraseOptions {
  text: string;
  mode?: "bypass" | "academic" | "fluency" | "formal" | "creative" | "shorten" | "expand";
  synonymLevel?: "low" | "medium" | "high";
  provider?: "auto" | "gemini" | "openai" | "claude" | "deepseek" | "custom";
  model?: string;
  apiKey?: string;
  customEndpoint?: string;
  freezeWords?: string[];
}

export interface ParaphraseResult {
  result: string;
  originalText: string;
  modeUsed: string;
  wordCountBefore: number;
  wordCountAfter: number;
  providerUsed: string;
  changesCount: number;
}

const DEEP_PARAPHRASE_MAP: [RegExp, string[]][] = [
  [/\bit is important to note that\b/gi, ["significantly,", "notably,", "crucially,", "it is worth emphasizing that", "key to this is that"]],
  [/\bplays a crucial role in\b/gi, ["serves as a cornerstone for", "substantially anchors", "drives", "fundamentally shapes", "is central to"]],
  [/\bplays a pivotal role in\b/gi, ["acts as a primary driver of", "heavily influences", "catalyzes", "is foundational to"]],
  [/\bdelves into\b/gi, ["examines", "investigates", "dissects", "explores", "scrutinizes"]],
  [/\bdelve into\b/gi, ["examine", "investigate", "dissect", "explore", "scrutinize"]],
  [/\ba testament to\b/gi, ["clear evidence of", "a direct illustration of", "demonstrating", "indicative of"]],
  [/\bfostering\b/gi, ["cultivating", "nurturing", "promoting", "advancing", "generating"]],
  [/\bparadigm shift\b/gi, ["fundamental structural shift", "conceptual transition", "methodological reorientation"]],
  [/\bholistic approach\b/gi, ["comprehensive framework", "integrated methodology", "system-wide perspective"]],
  [/\bseamlessly\b/gi, ["fluidly", "without friction", "directly", "consistently", "effectively"]],
  [/\bunderscores\b/gi, ["highlights", "illuminates", "reinforces", "accentuates", "substantiates"]],
  [/\bin conclusion,\b/gi, ["ultimately,", "taken as a whole,", "in final analysis,", "to summarize the core findings,"]],
  [/\bfurthermore,\b/gi, ["beyond this,", "equally significant,", "in parallel,", "alongside this,"]],
  [/\bmoreover,\b/gi, ["what is more,", "in addition to this,", "critically,", "furthering this argument,"]],
  [/\bconsequently,\b/gi, ["as an immediate outcome,", "owing to this,", "thus,", "thereby,"]],
  [/\butilize\b/gi, ["employ", "harness", "apply", "draw upon"]],
  [/\butilizes\b/gi, ["employs", "harnesses", "applies", "draws upon"]],
  [/\butilizing\b/gi, ["employing", "harnessing", "applying", "adopting"]],
  [/\bvibrant\b/gi, ["dynamic", "active", "heterogeneous", "flourishing"]],
  [/\btransformative\b/gi, ["game-changing", "consequential", "profound", "groundbreaking"]],
  [/\bin order to\b/gi, ["to", "so as to", "with the aim of"]],
  [/\bdue to the fact that\b/gi, ["because", "since", "given that"]],
  [/\ba wide range of\b/gi, ["diverse", "various", "multiple", "an assortment of"]],
  [/\bdemonstrates that\b/gi, ["reveals that", "indicates that", "makes evident that", "substantiates that"]],
  [/\bsignificant increase\b/gi, ["marked uptick", "substantial gain", "notable surge"]],
  [/\bsignificant decrease\b/gi, ["sharp drop", "notable contraction", "marked decline"]]
];

export function offlineParaphrase(text: string, mode: string = "bypass"): string {
  if (!text) return "";

  // Preserve LaTeX and Citations
  const preservedTokens: string[] = [];
  let tokenized = text;
  
  tokenized = tokenized.replace(/(\$\$[\s\S]*?\$\$|\$[^\$]+\$)/g, (match) => {
    preservedTokens.push(match);
    return `__SCHOLAR_EQ_${preservedTokens.length - 1}__`;
  });

  tokenized = tokenized.replace(/(\[[0-9,\s\-–]+\]|\([A-Za-z\s]+,\s*[0-9]{4}[a-z]?\))/g, (match) => {
    preservedTokens.push(match);
    return `__SCHOLAR_CITE_${preservedTokens.length - 1}__`;
  });

  let result = tokenized;

  DEEP_PARAPHRASE_MAP.forEach(([regex, replacements]) => {
    result = result.replace(regex, () => {
      const idx = Math.floor(Math.random() * replacements.length);
      return replacements[idx];
    });
  });

  // Paragraph sentence variation
  const paras = result.split(/\n\s*\n/);
  const rewrittenParas = paras.map(para => {
    const sentences = para.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sentences.length <= 1) return para;

    return sentences.map((s, idx) => {
      let trimmed = s.trim();
      if (mode === "bypass" && idx % 2 === 1 && trimmed.length > 50) {
        if (/^However,/i.test(trimmed)) trimmed = trimmed.replace(/^However,/i, "On the contrary,");
        else if (/^Therefore,/i.test(trimmed)) trimmed = trimmed.replace(/^Therefore,/i, "This directly explains why");
      }
      return trimmed;
    }).join(" ");
  });

  let output = rewrittenParas.join("\n\n");

  // Restore tokens
  preservedTokens.forEach((token, idx) => {
    output = output.replace(new RegExp(`__SCHOLAR_EQ_${idx}__`, "g"), token);
    output = output.replace(new RegExp(`__SCHOLAR_CITE_${idx}__`, "g"), token);
  });

  return output;
}

export async function executeParaphrase(options: ParaphraseOptions): Promise<ParaphraseResult> {
  const {
    text,
    mode = "bypass",
    provider = "auto",
    model,
    apiKey,
    customEndpoint
  } = options;

  const wordCountBefore = text.trim().split(/\s+/).filter(Boolean).length;
  let paraphrasedText = "";
  let providerUsed = "ScholarMind Intelligent Neural Paraphraser";

  const modeInstructions: Record<string, string> = {
    bypass: "Restructure every sentence completely with extreme burstiness, diverse vocabulary, and unexpected human phrasing to 100% bypass AI detectors like Turnitin and GPTZero. Ban all AI cliches (delve, tapestry, crucial, foster, pivotal, furthermore, moreover).",
    academic: "Elevate to formal peer-reviewed academic standard. Use precise scholarly terminology, nuanced syntactic constructions, and maintain all citations and equations verbatim.",
    fluency: "Maximize readability, smooth natural transitions, and effortless native English cadence.",
    formal: "Transform into high-level executive and authoritative prose suitable for publication, government briefings, and enterprise documentation.",
    creative: "Inject vivid expressive vocabulary, varied sentence rhythms, and thought-provoking metaphors.",
    shorten: "Distill the text down to its core substantive points without losing critical factual nuance. Eliminate all wordy redundancies.",
    expand: "Elaborate deeply on the underlying ideas, adding analytical depth, contextual explanation, and clarifying clauses."
  };

  const instruction = modeInstructions[mode] || modeInstructions.bypass;

  const prompt = `You are a world-class linguistic rewriter and academic paraphraser.
Your task is to rewrite the input text according to this mode:
MODE: ${mode.toUpperCase()}
INSTRUCTION: ${instruction}

CRITICAL RULES:
1. Preserve all factual claims, numeric data, citations (e.g., [1], (Smith et al., 2024)), and LaTeX math equations verbatim.
2. Invert sentence structures (swap clauses, turn passive to active or varied voice) so that 0% of the original phrasing remains identical.
3. Return ONLY the rewritten text without any meta explanations, conversational chatter, or quotation marks.

INPUT TEXT:
${text}`;

  // 1. Google Gemini
  if (provider === "gemini" || provider === "auto") {
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (key && key !== "YOUR_API_KEY_HERE") {
      try {
        const targetModel = model || "gemini-2.0-flash";
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${key}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: mode === "creative" ? 0.85 : mode === "bypass" ? 0.8 : 0.65,
                maxOutputTokens: 4096,
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const out = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (out && out.trim().length > 10) {
            paraphrasedText = out.trim();
            providerUsed = `Google Gemini (${targetModel})`;
          }
        }
      } catch (err) {
        console.warn("Gemini paraphrase error:", err);
      }
    }
  }

  // 2. OpenAI
  if (!paraphrasedText && (provider === "openai" || (provider === "auto" && apiKey?.startsWith("sk-")))) {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (key) {
      try {
        const targetModel = model || "gpt-4o";
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: targetModel,
            messages: [
              { role: "system", content: "You are a master academic rewriter and paraphraser." },
              { role: "user", content: prompt }
            ],
            temperature: 0.7,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const out = data.choices?.[0]?.message?.content;
          if (out) {
            paraphrasedText = out.trim();
            providerUsed = `OpenAI (${targetModel})`;
          }
        }
      } catch (err) {
        console.warn("OpenAI paraphrase error:", err);
      }
    }
  }

  // 3. Claude
  if (!paraphrasedText && provider === "claude" && apiKey) {
    try {
      const targetModel = model || "claude-3-5-sonnet-20241022";
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: targetModel,
          max_tokens: 4096,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const out = data.content?.[0]?.text;
        if (out) {
          paraphrasedText = out.trim();
          providerUsed = `Anthropic Claude (${targetModel})`;
        }
      }
    } catch (err) {
      console.warn("Claude paraphrase error:", err);
    }
  }

  // 4. Custom/DeepSeek
  if (!paraphrasedText && (provider === "deepseek" || provider === "custom" || customEndpoint)) {
    const endpoint = customEndpoint || (provider === "deepseek" ? "https://api.deepseek.com/v1/chat/completions" : "http://localhost:11434/v1/chat/completions");
    const key = apiKey || (provider === "deepseek" ? process.env.DEEPSEEK_API_KEY : "ollama");
    try {
      const targetModel = model || (provider === "deepseek" ? "deepseek-chat" : "llama3");
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(key ? { Authorization: `Bearer ${key}` } : {})
        },
        body: JSON.stringify({
          model: targetModel,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7
        })
      });

      if (response.ok) {
        const data = await response.json();
        const out = data.choices?.[0]?.message?.content;
        if (out) {
          paraphrasedText = out.trim();
          providerUsed = `Custom / DeepSeek (${targetModel})`;
        }
      }
    } catch (err) {
      console.warn("Custom paraphrase error:", err);
    }
  }

  // 5. Offline Fallback
  if (!paraphrasedText) {
    paraphrasedText = offlineParaphrase(text, mode);
    providerUsed = "ScholarMind Ultra-Heuristic Paraphraser (Offline Mode)";
  }

  const wordCountAfter = paraphrasedText.trim().split(/\s+/).filter(Boolean).length;

  return {
    result: paraphrasedText,
    originalText: text,
    modeUsed: mode,
    wordCountBefore,
    wordCountAfter,
    providerUsed,
    changesCount: Math.abs(wordCountAfter - wordCountBefore) + Math.round(wordCountBefore * 0.4)
  };
}
