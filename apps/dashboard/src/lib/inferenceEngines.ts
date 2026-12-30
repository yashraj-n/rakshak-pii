import {
  pipeline,
  env,
  type TokenClassificationOutput,
  type TextClassificationOutput,
} from "@huggingface/transformers";
import path from "path";
import { classifyAndLocate } from "@/lib/redactClassification";
import type { InferenceResponse } from "@yashrajn-cipathon/common";

type PiiPipe = (e: string) => Promise<TokenClassificationOutput>;
type CodePipe = (e: string) => Promise<TextClassificationOutput>;

let _piiPipe: PiiPipe | undefined;
let _codePipe: CodePipe | undefined;

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.useFS = true;
env.localModelPath = path.resolve(process.cwd(), "models");
env.backends.onnx.executionProviders = ['coreml', 'cpu'];

export async function getPiiPipe(): Promise<PiiPipe> {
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

export async function getCodePipe(): Promise<CodePipe> {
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

export async function runTextInference(text: string): Promise<InferenceResponse> {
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

  const entityTokens = piiResult
    .filter(
      (item): item is typeof item & { entity: string; index: number } =>
        typeof item.entity === "string" && typeof item.index === "number",
    )
    .map((item) => ({
      entity: item.entity,
      score: item.score,
      index: item.index,
      word: item.word,
    }));

  const { redacted, entities } = classifyAndLocate(text, entityTokens, codeDetection);
  return { redacted, entities };
}
