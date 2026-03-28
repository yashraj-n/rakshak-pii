import {
  pipeline,
  env,
  type TokenClassificationOutput,
  type TextClassificationOutput,
} from "@huggingface/transformers";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { classifyAndLocate } from "@/lib/redactClassification";
import { inferenceSchema, type InferenceResponse } from "@yashrajn-cipathon/common";

type PiiPipe = (e: string) => Promise<TokenClassificationOutput>;
type CodePipe = (e: string) => Promise<TextClassificationOutput>;

let _piiPipe: PiiPipe | undefined;
let _codePipe: CodePipe | undefined;

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.useFS = true;
env.localModelPath = path.resolve(process.cwd(), "models");
env.backends.onnx.executionProviders = ['coreml', 'cpu'];

async function getPiiPipe(): Promise<PiiPipe> {
  if (_piiPipe) return _piiPipe;

  _piiPipe = (await pipeline(
    "token-classification",
    "piiranha-v1-detect-personal-information",
    {
      local_files_only: true,
      model_file_name: "model",
      subfolder: "",
    },
  )) as unknown as PiiPipe;

  return _piiPipe;
}

async function getCodePipe(): Promise<CodePipe> {
  if (_codePipe) return _codePipe;

  _codePipe = (await pipeline(
    "text-classification",
    "CodeBERTa-language-id",
    {
      local_files_only: true,
      model_file_name: "model",
      subfolder: "",
    },
  )) as unknown as CodePipe;

  return _codePipe;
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

  const [piiPipe, codePipe] = await Promise.all([getPiiPipe(), getCodePipe()]);

  let codeDetection: { label: string; score: number } | undefined;
  const [piiResult, codeResult] = await Promise.all([
    piiPipe(text),
    codePipe(text).catch((err: unknown) => {
      console.error('CodeBERTa pipeline failed:', err);
      return undefined;
    }),
  ]);

  if (codeResult) {
    const top = Array.isArray(codeResult) ? codeResult[0] : codeResult;
    if (top && typeof top.label === 'string' && typeof top.score === 'number') {
      codeDetection = { label: top.label, score: top.score };
    }
  }

  const { redacted, entities } = classifyAndLocate(text, piiResult, codeDetection);
  const response: InferenceResponse = { redacted, entities };

  return NextResponse.json(response);
}
