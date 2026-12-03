// Post-payment delivery Workflow (geox.md 2.0.4, point 6):
//   (a) ask the Railway service to run mentiontally-repair-report and upload the folder to R2 under a 128-bit id;
//   (b) email the private /r/<id>/ link to the buyer via Cloudflare Email Sending;
//   (c) mark the order delivered in D1.
// Each step retries separately. After a final failure, alert hello@mentiontally.com.
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import { NonRetryableError } from 'cloudflare:workflows';
import { isCheckId, newCheckId, type ReportQuestion } from './check.ts';
import { sendFailureAlert, sendReportEmail } from './email.ts';
import type { Plan } from './request.ts';

export type ReportWorkflowParams = {
  orderId: number;
  sessionId: string;
};

export type ReportDonePayload = {
  attempt?: number;
  ok: boolean;
  reportId?: string;
  error?: string;
};

type LoadedOrder = {
  id: number;
  brand: string;
  domain: string;
  email: string;
  plan: Plan;
  checkId: string | null;
  reportId: string | null;
  alreadyDelivered: boolean;
  questions: ReportQuestion[];
};

const MAX_REPORT_ATTEMPTS = 3;

async function dispatchReport(
  engineUrl: string | undefined,
  engineSecret: string | undefined,
  payload: {
    workflowId: string;
    attempt: number;
    reportId: string;
    domain: string;
    brand: string;
    questions: ReportQuestion[];
    beat: boolean;
  },
): Promise<void> {
  if (!engineUrl || !engineSecret) throw new NonRetryableError('ENGINE_URL or ENGINE_SECRET is not configured');
  const res = await fetch(`${engineUrl.replace(/\/+$/, '')}/report`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${engineSecret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 202) return;
  const detail = await res.text().catch(() => '');
  if (res.status >= 400 && res.status < 500 && res.status !== 429) {
    throw new NonRetryableError(`Engine rejected report (${res.status}): ${detail.slice(0, 200)}`);
  }
  throw new Error(`Engine returned ${res.status}: ${detail.slice(0, 200)}`);
}

export class ReportWorkflow extends WorkflowEntrypoint<Env, ReportWorkflowParams> {
  async run(event: Readonly<WorkflowEvent<ReportWorkflowParams>>, step: WorkflowStep) {
    const { orderId, sessionId } = event.payload;
    let loadedOrder: LoadedOrder | null = null;
    let uploadedReportId: string | null = null;

    try {
      loadedOrder = await step.do('load-order', {
        retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' },
        timeout: '30 seconds',
      }, async (): Promise<LoadedOrder> => {
        const order = await this.env.DB.prepare(
          'SELECT id, brand, domain, email, plan, check_id, report_id, paid_at, delivered_at FROM requests WHERE id = ?'
        ).bind(orderId).first<{
          id: number;
          brand: string;
          domain: string;
          email: string;
          plan: string;
          check_id: string | null;
          report_id: string | null;
          paid_at: string | null;
          delivered_at: string | null;
        }>();
        if (!order) throw new NonRetryableError(`Order #${orderId} not found`);
        if (!order.paid_at) throw new NonRetryableError(`Order #${orderId} is not marked paid`);
        if (order.plan !== 'repair' && order.plan !== 'beat') {
          throw new NonRetryableError(`Order #${orderId} has unsupported plan "${order.plan}"`);
        }

        const check = order.check_id
          ? await this.env.DB.prepare('SELECT domain, brand, report_questions FROM checks WHERE id = ?')
            .bind(order.check_id).first<{ domain: string; brand: string | null; report_questions: string | null }>()
          : null;

        let questions: ReportQuestion[] = [];
        if (check?.report_questions) {
          try {
            const parsed = JSON.parse(check.report_questions);
            if (Array.isArray(parsed)) {
              questions = parsed.filter((q): q is ReportQuestion => Boolean(q && typeof q.question === 'string' && q.question.trim()));
            }
          } catch {
            questions = [];
          }
        }
        if (!order.delivered_at && !order.report_id && questions.length === 0) {
          throw new NonRetryableError(`Order #${orderId} has no report_questions on check ${order.check_id ?? 'none'}`);
        }

        return {
          id: order.id,
          brand: check?.brand || order.brand,
          domain: check?.domain || order.domain,
          email: order.email,
          plan: order.plan,
          checkId: order.check_id,
          reportId: order.report_id,
          alreadyDelivered: Boolean(order.delivered_at),
          questions,
        };
      });

      if (loadedOrder.alreadyDelivered) {
        return { status: 'already_delivered', reportId: loadedOrder.reportId };
      }

      // Step (a): generate the report on Railway and upload the report folder into R2 under a random 128-bit id.
      // One reportId and one workflowId dedup key per order: if attempt 1 is still queued/running on Railway when a
      // retry fires, Railway deduplicates on workflowId instead of starting a second paid scan, and any attempt's
      // report_done event wakes the current wait.
      uploadedReportId = loadedOrder.reportId;
      if (!uploadedReportId) {
        const targetReportId = await step.do('init-report-id', async () => newCheckId());
        let lastError = 'Report generation failed';
        for (let attempt = 1; attempt <= MAX_REPORT_ATTEMPTS; attempt++) {
          const state = await step.do(`start-report-${attempt}`, {
            retries: { limit: 3, delay: '15 seconds', backoff: 'exponential' },
            timeout: '30 seconds',
          }, async (): Promise<'uploaded' | 'dispatched'> => {
            if (attempt > 1 && await this.env.REPORTS.head(`${targetReportId}/index.html`)) {
              return 'uploaded';
            }
            await dispatchReport(this.env.ENGINE_URL, this.env.ENGINE_SECRET, {
              workflowId: event.instanceId,
              attempt,
              reportId: targetReportId,
              domain: loadedOrder!.domain,
              brand: loadedOrder!.brand,
              questions: loadedOrder!.questions,
              beat: loadedOrder!.plan === 'beat',
            });
            return 'dispatched';
          });

          if (state === 'uploaded') {
            uploadedReportId = targetReportId;
            break;
          }

          try {
            const done = await step.waitForEvent<ReportDonePayload>(`wait-report-${attempt}`, {
              type: 'report_done',
              timeout: '45 minutes',
            });
            if (done.payload?.ok) {
              const id = done.payload.reportId && isCheckId(done.payload.reportId) ? done.payload.reportId : targetReportId;
              const verified = await step.do(`verify-report-${attempt}`, {
                retries: { limit: 2, delay: '5 seconds' },
                timeout: '15 seconds',
              }, async () => Boolean(await this.env.REPORTS.head(`${id}/index.html`)));
              if (verified) {
                uploadedReportId = id;
                break;
              }
              lastError = `Engine reported success but ${id}/index.html is missing in R2`;
            } else {
              lastError = done.payload?.error || 'Engine reported failure';
            }
          } catch (err) {
            lastError = err instanceof Error ? err.message : 'Timed out waiting for report engine';
          }

          if (attempt < MAX_REPORT_ATTEMPTS) {
            await step.sleep(`retry-report-${attempt}`, attempt === 1 ? '1 minute' : '3 minutes');
          }
        }

        if (!uploadedReportId) throw new NonRetryableError(lastError);

        await step.do('record-report', {
          retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' },
          timeout: '30 seconds',
        }, async () => {
          await this.env.DB.prepare("UPDATE requests SET report_id = ?, status = 'scanned', error = NULL WHERE id = ? AND status != 'sent'")
            .bind(uploadedReportId, loadedOrder!.id).run();
        });
      }

      // Step (b): email the private report link to the buyer via Cloudflare Email Sending.
      const siteUrl = (this.env.SITE_URL || 'https://mentiontally.com').replace(/\/+$/, '');
      const reportUrl = `${siteUrl}/r/${uploadedReportId}/`;
      await step.do('email-buyer', {
        retries: { limit: 5, delay: '30 seconds', backoff: 'exponential' },
        timeout: '30 seconds',
      }, async () => {
        await sendReportEmail(this.env.EMAIL, {
          from: this.env.REPORT_FROM_EMAIL,
          to: loadedOrder!.email,
          brand: loadedOrder!.brand,
          domain: loadedOrder!.domain,
          plan: loadedOrder!.plan,
          reportUrl,
        });
      });

      // Step (c): mark the order delivered in D1.
      await step.do('mark-delivered', {
        retries: { limit: 5, delay: '10 seconds', backoff: 'exponential' },
        timeout: '30 seconds',
      }, async () => {
        await this.env.DB.prepare("UPDATE requests SET status = 'sent', report_id = ?, delivered_at = datetime('now'), error = NULL WHERE id = ?")
          .bind(uploadedReportId, loadedOrder!.id).run();
      });

      return { status: 'delivered', reportId: uploadedReportId };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await step.do('record-failure', {
        retries: { limit: 2, delay: '5 seconds' },
        timeout: '15 seconds',
      }, async () => {
        await this.env.DB.prepare('UPDATE requests SET error = ? WHERE id = ?')
          .bind(message.slice(0, 500), orderId).run();
      }).catch(() => {});

      await step.do('alert-failure', {
        retries: { limit: 3, delay: '30 seconds', backoff: 'exponential' },
        timeout: '30 seconds',
      }, async () => {
        await sendFailureAlert(this.env.EMAIL, {
          from: this.env.REPORT_FROM_EMAIL,
          to: this.env.ALERT_EMAIL,
          orderId,
          sessionId,
          error: message,
          domain: loadedOrder?.domain,
          brand: loadedOrder?.brand,
          email: loadedOrder?.email,
          plan: loadedOrder?.plan,
          checkId: loadedOrder?.checkId,
          reportId: uploadedReportId ?? loadedOrder?.reportId,
        });
      });

      throw error;
    }
  }
}
