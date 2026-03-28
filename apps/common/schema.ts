import { z } from "zod";

export const inferenceSchema = z.object({
  text: z.string(),
  action: z.enum(["type", "paste"]),
  url: z.string(),
});

export type InferenceSchema = z.infer<typeof inferenceSchema>;

export const imageInferenceRequestSchema = z.object({
  image: z.string(), // base64 encoded image or data URL
});

export type ImageInferenceRequest = z.infer<typeof imageInferenceRequestSchema>;

export const pdfInferenceRequestSchema = z.object({
  pdf: z.string(), // base64 encoded PDF or data URL
});

export type PdfInferenceRequest = z.infer<typeof pdfInferenceRequestSchema>;

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type InferenceResponseEntity = {
  word: string;
  entity: string;
  score: number;
  start: number;
  end: number;
  severity: SeverityLevel;
};

export type InferenceResponse = {
  redacted: string;
  entities: InferenceResponseEntity[];
};
