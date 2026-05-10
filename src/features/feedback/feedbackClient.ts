import type { FeedbackResponse } from '@/types/feedback';
import type { DecisionLogEntry } from '@/types/decisionLog';
import { feedbackResponseSchema } from '@/types/feedback';
import { synthesize } from '@/lib/feedback/degradedSummary';

export type FeedbackRequest = {
  scenarioId: string;
  decisionLog: readonly DecisionLogEntry[];
  locale?: string;
};

export type FeedbackResult =
  | { kind: 'ok'; data: FeedbackResponse }
  | { kind: 'degraded'; reason: string; data: FeedbackResponse };

export async function fetchFeedback(
  req: FeedbackRequest,
  opts?: { signal?: AbortSignal }
): Promise<FeedbackResult> {
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenarioId: req.scenarioId,
        decisionLog: req.decisionLog,
        locale: req.locale ?? 'zh-CN',
      }),
      signal: opts?.signal ?? AbortSignal.timeout(20_000),
    });

    if (response.status === 429) {
      return {
        kind: 'degraded',
        reason: 'rate_limited',
        data: synthesize(req.decisionLog),
      };
    }

    if (!response.ok) {
      return {
        kind: 'degraded',
        reason: `http_${response.status}`,
        data: synthesize(req.decisionLog),
      };
    }

    const json = await response.json();
    const parsed = feedbackResponseSchema.safeParse(json);
    if (!parsed.success) {
      return {
        kind: 'degraded',
        reason: 'invalid_response_shape',
        data: synthesize(req.decisionLog),
      };
    }

    return { kind: 'ok', data: parsed.data };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'network_error';
    return {
      kind: 'degraded',
      reason,
      data: synthesize(req.decisionLog),
    };
  }
}
