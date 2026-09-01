import { NextRequest, NextResponse } from "next/server";
import { executeHumanize, HumanizeOptions } from "@/lib/humanizer-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      text,
      mode = "academic",
      intensity = "medium",
      provider = "auto",
      model,
      customEndpoint,
      preserveCitations = true,
      preserveEquations = true
    } = body;

    // Retrieve user key from custom header or body
    const headerKey = req.headers.get("x-api-key");
    const apiKey = (headerKey && headerKey !== "undefined" && headerKey !== "null") ? headerKey : body.apiKey;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ error: "Text is required to humanize." }, { status: 400 });
    }

    const options: HumanizeOptions = {
      text,
      mode,
      intensity,
      provider,
      model,
      apiKey,
      customEndpoint,
      preserveCitations,
      preserveEquations
    };

    const humanizeResponse = await executeHumanize(options);

    return NextResponse.json(humanizeResponse);
  } catch (error: any) {
    console.error("Humanizer API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to humanize text." },
      { status: 500 }
    );
  }
}
