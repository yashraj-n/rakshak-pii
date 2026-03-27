import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

/**
 * Detection types mapped to their severity level.
 * The highest severity found across all detection types wins.
 */
const HIGH_SEVERITY_TYPES = new Set([
  // NER model – financial / government IDs / secrets
  'ACCOUNTNUM',
  'CREDITCARDNUMBER',
  'DRIVERLICENSENUM',
  'IDCARDNUM',
  'SOCIALNUM',
  'TAXNUM',
  'PASSWORD',
  // Regex rules – government IDs
  'PANCARD',
  // Regex rules – API keys & secrets
  'API_KEY_ANTHROPIC',
  'API_KEY_OPENAI',
  'API_KEY_GROQ',
  'API_KEY_STRIPE',
  'API_KEY_GOOGLE',
  'API_KEY_AWS_ACCESS',
  'API_KEY_GITHUB',
  'API_KEY_GITLAB',
  'API_KEY_SLACK',
  'API_KEY_NPM',
  'API_KEY_GENERIC',
  'JWT_TOKEN',
  // Regex rules – internal infrastructure
  'IPV4_INTERNAL',
  'IPV6_INTERNAL',
]);

const MEDIUM_SEVERITY_TYPES = new Set([
  // NER model – contact / identity
  'EMAIL',
  'TELEPHONENUM',
  'DATEOFBIRTH',
  'STREET',
  'ZIPCODE',
  'USERNAME',
  // Regex rules – external infrastructure
  'IPV4_EXTERNAL',
  'IPV6_EXTERNAL',
]);

// Everything else (GIVENNAME, SURNAME, CITY, BUILDINGNUM, etc.) falls to LOW.

/**
 * Compute the risk / severity level from an array of detection types.
 * Returns the highest severity found among all types.
 */
export function computeRiskLevel(detectionTypes: string[]): RiskLevel {
  let level: RiskLevel = 'LOW';

  for (const dt of detectionTypes) {
    const upper = dt.toUpperCase();
    if (HIGH_SEVERITY_TYPES.has(upper)) return 'HIGH';  // short-circuit
    if (MEDIUM_SEVERITY_TYPES.has(upper)) level = 'MEDIUM';
  }

  return level;
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  HIGH: '#E05252',
  MEDIUM: '#E0B84C',
  LOW: '#3FAF7A',
};
