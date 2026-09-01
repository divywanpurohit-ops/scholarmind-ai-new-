import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/lib/ai-service";

export async function POST(req: NextRequest) {
  try {
    const { text, targetLang, mode } = await req.json();
    const userKey = req.headers.get("x-api-key") || undefined;

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    if (mode === "humanize") {
      const result = await aiService.humanizeText(text, userKey);
      return NextResponse.json({ result });
    } else {
      const result = await aiService.translateText(text, targetLang || "Hindi", userKey);
      return NextResponse.json({ result });
    }
  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
