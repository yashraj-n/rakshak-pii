import {
  pipeline,
  env,
  TokenClassificationOutput,
} from "@huggingface/transformers";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { classifyAndLocate } from "@/lib/redactClassification";
import { inferenceSchema, type InferenceResponse } from "@yashrajn-cipathon/common";

type Pipe = (e: string) => Promise<TokenClassificationOutput>;
let _pipe: undefined | Pipe;

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.useFS = true;
env.localModelPath = path.resolve(process.cwd(), "models");
env.backends.onnx.executionProviders = ['coreml', 'cpu'];

async function getPipe() {
  if (_pipe) return _pipe;

  _pipe = (await pipeline(
    "token-classification",
    "piiranha-v1-detect-personal-information",
    {
      local_files_only: true,
      model_file_name: "model",
      subfolder: "",
    },
  )) as unknown as Pipe;

  return _pipe;
}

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

  const pipe = await getPipe();

  const result = await pipe(text);
  const { redacted, entities } = classifyAndLocate(text, result);
  const response: InferenceResponse = { redacted, entities };

  return NextResponse.json(response);
}
