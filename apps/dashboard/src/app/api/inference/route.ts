import { NextRequest, NextResponse } from "next/server";
import { inferenceSchema } from "@yashrajn-cipathon/common";
import { runTextInference } from "@/lib/inferenceEngines";

export async function POST(request: NextRequest) {
  let text = "";
  try {
    const body = await request.json();
    const { text: _text } = inferenceSchema.parse(body);
    text = _text;
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid request body",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 400 },
    );
  }

  const response = await runTextInference(text);
  return NextResponse.json(response);
}
