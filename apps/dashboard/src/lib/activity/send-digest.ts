import { Resend } from 'resend';

interface LogEntry {
  id: string;
  employeeId: string;
  severity: string;
  detectionType: string[];
  status: string;
  type: string;
  createdAt: Date;
}

interface EmployeeInfo {
  id: string;
  name: string;
  email: string;
}

interface DigestPayload {
  companyName: string;
  reportEmails: string[];
  logs: LogEntry[];
  employees: EmployeeInfo[];
  windowLabel: string;
}

/** Duration in ms for each digest frequency. */
export const FREQUENCY_MS: Record<string, number> = {
  '1h': 3_600_000,
  '6h': 21_600_000,
  '1d': 86_400_000,
  '1w': 604_800_000,
};

export const FREQUENCY_LABEL: Record<string, string> = {
  '1h': 'past 1 hour',
  '6h': 'past 6 hours',
  '1d': 'past 24 hours',
  '1w': 'past 7 days',
};

/**
 * Send a digest email summarising all PII incidents in a time window.
 * Includes: totals, severity breakdown, top offenders, top detection types.
 */
export async function sendDigestEmail(digest: DigestPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'onboarding@resend.dev';

  if (!apiKey || digest.reportEmails.length === 0) return;

  const resend = new Resend(apiKey);

  const total = digest.logs.length;
  const highCount = digest.logs.filter((l) => l.severity === 'HIGH').length;
  const mediumCount = digest.logs.filter((l) => l.severity === 'MEDIUM').length;
  const lowCount = digest.logs.filter((l) => l.severity === 'LOW').length;
  const blockedCount = digest.logs.filter((l) => l.status === 'blocked').length;
  const allowedCount = total - blockedCount;

  /* ── Top offenders (most incidents per employee) ── */
  const empCounts = new Map<string, number>();
  for (const log of digest.logs) {
    empCounts.set(log.employeeId, (empCounts.get(log.employeeId) ?? 0) + 1);
  }
  const empMap = new Map(digest.employees.map((e) => [e.id, e]));
  const topOffenders = [...empCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => {
      const emp = empMap.get(id);
      return { name: emp?.name ?? 'Unknown', email: emp?.email ?? '', count };
    });

  /* ── Most compromised (most HIGH-severity incidents) ── */
  const empHighCounts = new Map<string, number>();
  for (const log of digest.logs) {
    if (log.severity === 'HIGH') {
      empHighCounts.set(log.employeeId, (empHighCounts.get(log.employeeId) ?? 0) + 1);
    }
  }
  const topCompromised = [...empHighCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => {
      const emp = empMap.get(id);
      return { name: emp?.name ?? 'Unknown', email: emp?.email ?? '', count };
    });

  /* ── Top detection types ── */
  const dtCounts = new Map<string, number>();
  for (const log of digest.logs) {
    for (const dt of log.detectionType) {
      dtCounts.set(dt, (dtCounts.get(dt) ?? 0) + 1);
    }
  }
  const topDetectionTypes = [...dtCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  /* ── Build HTML ── */
  const offenderRows = topOffenders
    .map(
      (o, i) =>
        `<tr>
          <td style="padding:6px 12px;color:#9AA0A6;">${i + 1}.</td>
          <td style="padding:6px 12px;color:#EDEDED;font-weight:600;">${o.name}</td>
          <td style="padding:6px 12px;color:#9AA0A6;">${o.email}</td>
          <td style="padding:6px 12px;color:#EDEDED;text-align:right;font-weight:700;">${o.count}</td>
        </tr>`,
    )
    .join('');

  const compromisedRows = topCompromised
    .map(
      (o, i) =>
        `<tr>
          <td style="padding:6px 12px;color:#9AA0A6;">${i + 1}.</td>
          <td style="padding:6px 12px;color:#EDEDED;font-weight:600;">${o.name}</td>
          <td style="padding:6px 12px;color:#9AA0A6;">${o.email}</td>
          <td style="padding:6px 12px;color:#E05252;text-align:right;font-weight:700;">${o.count} HIGH</td>
        </tr>`,
    )
    .join('');

  const dtBadges = topDetectionTypes
    .map(
      ([dt, count]) =>
        `<span style="display:inline-block;background:rgba(198,168,94,0.1);color:#C6A85E;border:1px solid rgba(198,168,94,0.2);padding:3px 10px;border-radius:6px;font-size:12px;font-weight:600;margin:3px 4px;">${dt} (${count})</span>`,
    )
    .join('');

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:620px;margin:0 auto;background:#0F1115;border-radius:16px;padding:36px;color:#EDEDED;">
      <h2 style="margin:0 0 6px;font-size:22px;color:#EDEDED;">
        📊 PII Incident Digest
      </h2>
      <p style="margin:0 0 28px;font-size:13px;color:#9AA0A6;">
        ${digest.companyName} — ${digest.windowLabel}
      </p>

      <!-- KPI row -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
        <tr>
          <td style="text-align:center;padding:16px;background:#1A1D24;border-radius:12px 0 0 12px;">
            <div style="font-size:28px;font-weight:800;color:#EDEDED;">${total}</div>
            <div style="font-size:11px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Total</div>
          </td>
          <td style="text-align:center;padding:16px;background:#1A1D24;">
            <div style="font-size:28px;font-weight:800;color:#E05252;">${highCount}</div>
            <div style="font-size:11px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">High</div>
          </td>
          <td style="text-align:center;padding:16px;background:#1A1D24;">
            <div style="font-size:28px;font-weight:800;color:#E0B84C;">${mediumCount}</div>
            <div style="font-size:11px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Medium</div>
          </td>
          <td style="text-align:center;padding:16px;background:#1A1D24;">
            <div style="font-size:28px;font-weight:800;color:#3FAF7A;">${lowCount}</div>
            <div style="font-size:11px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Low</div>
          </td>
          <td style="text-align:center;padding:16px;background:#1A1D24;border-radius:0 12px 12px 0;">
            <div style="font-size:28px;font-weight:800;color:#EDEDED;">${blockedCount}<span style="color:#9AA0A6;font-size:14px;">/${total}</span></div>
            <div style="font-size:11px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Blocked</div>
          </td>
        </tr>
      </table>

      ${
        topOffenders.length > 0
          ? `
      <!-- Top offenders -->
      <h3 style="font-size:13px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Top Offenders (Most Incidents)</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;background:#1A1D24;border-radius:10px;overflow:hidden;">
        ${offenderRows}
      </table>`
          : ''
      }

      ${
        topCompromised.length > 0
          ? `
      <!-- Most compromised -->
      <h3 style="font-size:13px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Most Compromised (HIGH Severity)</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;background:#1A1D24;border-radius:10px;overflow:hidden;">
        ${compromisedRows}
      </table>`
          : ''
      }

      ${
        topDetectionTypes.length > 0
          ? `
      <!-- Top detection types -->
      <h3 style="font-size:13px;color:#9AA0A6;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Top Detection Types</h3>
      <div style="margin-bottom:24px;">${dtBadges}</div>`
          : ''
      }

      <p style="margin:28px 0 0;font-size:11px;color:#9AA0A6;">
        This digest was generated by Rakshak PII Guard. ${allowedCount > 0 ? `⚠️ ${allowedCount} incident(s) were allowed through.` : '✅ All incidents were blocked.'}
        Log in to your dashboard for full details.
      </p>
    </div>
  `;

  try {
    await resend.emails.send({
      from,
      to: digest.reportEmails,
      subject: `[Digest] ${total} PII incident${total !== 1 ? 's' : ''} — ${digest.windowLabel} — ${digest.companyName}`,
      html,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Digest email failed';
    console.error('sendDigestEmail failed', { message, to: digest.reportEmails });
  }
}
