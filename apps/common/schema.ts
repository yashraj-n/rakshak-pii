import { z } from "zod";

export const inferenceSchema = z.object({
  text: z.string(),
  action: z.enum(["type", "paste"]),
  url: z.string(),
});

export type InferenceSchema = z.infer<typeof inferenceSchema>;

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
