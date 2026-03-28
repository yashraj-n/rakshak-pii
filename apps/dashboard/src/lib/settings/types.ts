export type RedactionSensitivity = 'conservative' | 'balanced' | 'aggressive';

export type DigestFrequency = 'none' | '1h' | '6h' | '1d' | '1w';

export interface Settings {
  reportEmails: string[];
  redactionSensitivity: RedactionSensitivity;
  digestFrequency: DigestFrequency;
}

export interface SettingsResponse {
  success: true;
  settings: Settings;
}

export interface UpdateSettingsRequest {
  reportEmails?: string[];
  redactionSensitivity?: RedactionSensitivity;
  digestFrequency?: DigestFrequency;
}
