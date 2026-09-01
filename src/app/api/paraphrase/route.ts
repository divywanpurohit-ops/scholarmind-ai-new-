import { NextRequest, NextResponse } from "next/server";
import { executeParaphrase, ParaphraseOptions } from "@/lib/paraphraser-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      text,
      mode = "bypass",
      synonymLevel = "medium",
      provider = "auto",
      model,
      customEndpoint,
      freezeWords = []
    } = body;

    const headerKey = req.headers.get("x-api-key");
    const apiKey = (headerKey && headerKey !== "undefined" && headerKey !== "null") ? headerKey : body.apiKey;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ error: "Text is required to paraphrase." }, { status: 400 });
    }

    const options: ParaphraseOptions = {
      text,
      mode,
      synonymLevel,
      provider,
      model,
      apiKey,
      customEndpoint,
      freezeWords
    };

    const response = await executeParaphrase(options);
    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Paraphrase API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to paraphrase text." },
      { status: 500 }
    );
  }
}
