import { GoogleGenerativeAI } from "@google/generative-ai";

// Fallback system key
const SYSTEM_API_KEY = process.env.GEMINI_API_KEY || "";

const getAIClient = (userKey?: string) => {
  const key = (userKey && userKey !== "undefined" && userKey !== "null") ? userKey : SYSTEM_API_KEY;
  if (!key || key === "YOUR_API_KEY_HERE") {
    throw new Error("Gemini API key not configured. Please enter a valid key in Settings.");
  }
  return new GoogleGenerativeAI(key);
};

export const aiService = {
  /**
   * Summarizes a research paper based on its content or abstract.
   */
  async summarizePaper(content: string, userKey?: string) {
    try {
      const genAI = getAIClient(userKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `As a world-class academic researcher, summarize the following paper content. 
      Focus on: 1. Core Objective, 2. Methodology, 3. Key Findings, and 4. Limitations.
      Use professional, concise academic language.
      
      Paper Content:
      ${content}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      console.error("Gemini Summarization Error:", error);
      return error.message || "Error generating summary.";
    }
  },

  /**
   * Generates a structured slide deck (PPT) outline from a research topic.
   */
  async generatePPTOutline(topic: string, userKey?: string) {
    try {
      const genAI = getAIClient(userKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
      const prompt = `Create a professional 5-slide academic presentation outline for the topic: "${topic}".
      Return the response as a JSON array of objects with 'title' and 'bullets' (array of 3 points).
      Format: [{"title": "...", "bullets": ["...", "...", "..."]}, ...]`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (error) {
      console.error("Gemini PPT Generation Error:", error);
      return null;
    }
  },

  /**
   * Analyzes research gaps by comparing multiple paper titles/abstracts.
   */
  async analyzeResearchGaps(papers: string[], userKey?: string) {
    try {
      const genAI = getAIClient(userKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
      const prompt = `Analyze the following research papers and identify 3 potential research gaps or future directions for study:
      
      ${papers.join("\n---\n")}
      
      Provide actionable, high-level scientific directions.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini Gap Analysis Error:", error);
      return "Error analyzing research gaps.";
    }
  },

  /**
   * Translates academic text while preserving scientific context.
   */
  async translateText(text: string, targetLang: string, userKey?: string) {
    try {
      const genAI = getAIClient(userKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `Translate the following academic/scientific text into ${targetLang}. 
      Ensure that technical terms and scientific nomenclature are preserved or translated with high accuracy. 
      Maintain a professional, academic tone.
      
      Text:
      ${text}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      console.error("Gemini Translation Error:", error);
      return error.message || "Error translating text.";
    }
  },

  /**
   * Humanizes AI-generated or translated text to make it sound more natural.
   */
  async humanizeText(text: string, userKey?: string) {
    try {
      const genAI = getAIClient(userKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
      const prompt = `Rewrite the following text to sound more like it was written by a human academic expert. 
      Avoid common AI patterns, improve flow, and ensure it sounds natural while keeping the professional scientific content intact.
      
      Text:
      ${text}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      console.error("Gemini Humanize Error:", error);
      return error.message || "Error humanizing text.";
    }
  }
};
