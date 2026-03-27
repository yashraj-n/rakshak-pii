import { Resend } from 'resend';
import type { RiskLevel } from '@/lib/utils';

type RedactionSensitivity = 'conservative' | 'balanced' | 'aggressive';

interface AlertPayload {
  employeeName: string;
  employeeEmail: string;
  severity: RiskLevel;
  detectionType: string[];
  payload: string;
  status: string;
  companyName: string;
  reportEmails: string[];
}

/**
 * Determine whether an alert should fire given the company's sensitivity and
 * the log's severity level.
 *
 * conservative → only HIGH
 * balanced     → HIGH + MEDIUM
 * aggressive   → HIGH + MEDIUM + LOW
 */
export function shouldAlert(
  sensitivity: RedactionSensitivity,
  severity: RiskLevel,
): boolean {
  switch (sensitivity) {
    case 'conservative':
      return severity === 'HIGH';
    case 'balanced':
      return severity === 'HIGH' || severity === 'MEDIUM';
    case 'aggressive':
      return true;
    default:
      return severity === 'HIGH' || severity === 'MEDIUM';
  }
}

/**
 * Send a severity‑based alert email to all report emails.
 * Fire‑and‑forget – errors are logged but never thrown.
 */
export async function sendSeverityAlert(alert: AlertPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'onboarding@resend.dev';

  if (!apiKey || alert.reportEmails.length === 0) return;

  const resend = new Resend(apiKey);

  const severityColor =
    alert.severity === 'HIGH'
      ? '#E05252'
      : alert.severity === 'MEDIUM'
        ? '#E0B84C'
        : '#3FAF7A';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #0F1115; border-radius: 12px; padding: 32px; color: #EDEDED;">
      <h2 style="margin: 0 0 24px; font-size: 20px; color: #EDEDED;">
        🚨 PII Alert — <span style="color: ${severityColor};">${alert.severity}</span> Severity
      </h2>

      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #9AA0A6; width: 140px;">Employee</td>
          <td style="padding: 8px 0; color: #EDEDED; font-weight: 600;">${alert.employeeName} (${alert.employeeEmail})</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9AA0A6;">Company</td>
          <td style="padding: 8px 0; color: #EDEDED;">${alert.companyName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9AA0A6;">Severity</td>
          <td style="padding: 8px 0;"><span style="background: ${severityColor}20; color: ${severityColor}; padding: 2px 10px; border-radius: 6px; font-weight: 700; font-size: 12px; text-transform: uppercase;">${alert.severity}</span></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9AA0A6;">Detection Types</td>
          <td style="padding: 8px 0; color: #EDEDED;">${alert.detectionType.join(', ')}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9AA0A6;">Action</td>
          <td style="padding: 8px 0; color: #EDEDED; text-transform: capitalize;">${alert.status}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9AA0A6; vertical-align: top;">Payload</td>
          <td style="padding: 8px 0;">
            <div style="background: #1A1D24; border: 1px solid rgba(42,47,58,0.3); border-radius: 8px; padding: 12px; font-family: monospace; font-size: 13px; color: #9AA0A6; word-break: break-all;">
              ${alert.payload.length > 300 ? alert.payload.slice(0, 300) + '…' : alert.payload}
            </div>
          </td>
        </tr>
      </table>

      <p style="margin: 24px 0 0; font-size: 12px; color: #9AA0A6;">
        This alert was triggered by Rakshak PII Guard. Log in to your dashboard for full details.
      </p>
    </div>
  `;

  try {
    await resend.emails.send({
      from,
      to: alert.reportEmails,
      subject: `[${alert.severity}] PII Alert — ${alert.detectionType.join(', ')} detected from ${alert.employeeName}`,
      html,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Alert email failed';
    console.error('sendSeverityAlert failed', { message, to: alert.reportEmails });
  }
}
