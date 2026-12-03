// Transactional email helpers using Cloudflare Email Sending (send_email binding).
// Stripe Managed Payments sends receipts and invoices; our buyer email only delivers the private report link.
import type { Plan } from './request.ts';

export const DEFAULT_FROM_EMAIL = 'hello@mentiontally.com';
export const DEFAULT_ALERT_EMAIL = 'hello@mentiontally.com';

const esc = (s: string) => s
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export type ReportEmailInput = {
  from?: string;
  to: string;
  brand: string;
  domain: string;
  plan: Plan;
  reportUrl: string;
};

export async function sendReportEmail(binding: SendEmail, input: ReportEmailInput): Promise<void> {
  const fromEmail = input.from || DEFAULT_FROM_EMAIL;
  const reportName = input.plan === 'beat' ? 'Beat Them report' : 'AI visibility repair report';
  const subject = `Your MentionTally ${reportName} for ${input.domain}`;
  const text = [
    `Your MentionTally ${reportName} for ${input.brand} (${input.domain}) is ready.`,
    '',
    'Open your private report:',
    input.reportUrl,
    '',
    'Anyone with this private link can view the report, so keep it with your team. The link stays online for 12 months.',
    '',
    'If anything looks wrong or you have questions, reply to this email.',
    '',
    'MentionTally',
  ].join('\n');

  const html = [
    '<div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;max-width:560px;margin:0 auto;color:#111;line-height:1.5">',
    `<p>Your MentionTally ${esc(reportName)} for <strong>${esc(input.brand)}</strong> (${esc(input.domain)}) is ready.</p>`,
    `<p style="margin:24px 0"><a href="${esc(input.reportUrl)}" style="display:inline-block;background:#1f6f3d;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600">Open your report</a></p>`,
    `<p style="font-size:14px;color:#444">Or copy this private link:<br><a href="${esc(input.reportUrl)}" style="color:#1f6f3d;word-break:break-all">${esc(input.reportUrl)}</a></p>`,
    '<p style="font-size:13px;color:#666">Anyone with this link can view the report, so share it only with your team. It stays online for 12 months.</p>',
    '<p style="font-size:13px;color:#666">Reply to this email if anything looks wrong.</p>',
    '</div>',
  ].join('');

  await binding.send({
    from: { name: 'MentionTally', email: fromEmail },
    to: input.to,
    replyTo: fromEmail,
    subject,
    text,
    html,
  });
}

export type FailureAlertInput = {
  from?: string;
  to?: string;
  subject?: string;
  orderId: number | string;
  sessionId: string;
  error: string;
  domain?: string;
  brand?: string;
  email?: string;
  plan?: string;
  checkId?: string | null;
  reportId?: string | null;
};

export async function sendFailureAlert(binding: SendEmail, input: FailureAlertInput): Promise<void> {
  const fromEmail = input.from || DEFAULT_FROM_EMAIL;
  const toEmail = input.to || DEFAULT_ALERT_EMAIL;
  const lines = [
    'MentionTally report delivery alert.',
    '',
    `Order ID: ${input.orderId}`,
    `Stripe Session: ${input.sessionId}`,
    ...(input.domain ? [`Domain: ${input.domain}`] : []),
    ...(input.brand ? [`Brand: ${input.brand}`] : []),
    ...(input.plan ? [`Plan: ${input.plan}`] : []),
    ...(input.email ? [`Buyer email: ${input.email}`] : []),
    ...(input.checkId ? [`Check ID: ${input.checkId}`] : []),
    ...(input.reportId ? [`Uploaded report ID: ${input.reportId}`] : []),
    '',
    `Error: ${input.error}`,
  ];

  await binding.send({
    from: { name: 'MentionTally Alerts', email: fromEmail },
    to: toEmail,
    subject: input.subject || `[MentionTally] Report delivery failed for order #${input.orderId}`,
    text: lines.join('\n'),
  });
}
