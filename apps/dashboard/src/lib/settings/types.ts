export type RedactionSensitivity = 'conservative' | 'balanced' | 'aggressive';

export interface Settings {
  reportEmails: string[];
  redactionSensitivity: RedactionSensitivity;
}

export interface SettingsResponse {
  success: true;
  settings: Settings;
}

export interface UpdateSettingsRequest {
  reportEmails?: string[];
  redactionSensitivity?: RedactionSensitivity;
}
