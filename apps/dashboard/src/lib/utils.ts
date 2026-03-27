import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export function computeRiskLevel(probability: number): RiskLevel {
  if (probability >= 71) return 'HIGH';
  if (probability >= 41) return 'MEDIUM';
  return 'LOW';
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  HIGH: '#E05252',
  MEDIUM: '#E0B84C',
  LOW: '#3FAF7A',
};
