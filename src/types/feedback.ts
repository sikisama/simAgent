import { z } from 'zod';

// DecisionLogEntry schema for validation (reusable)
export const decisionLogEntrySchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('node-enter'),
    nodeId: z.string().min(1).max(50),
    nodeType: z.enum(['normal', 'choice', 'highlight', 'ending']),
    enteredAt: z.string(),
  }),
  z.object({
    kind: z.literal('choice-selected'),
    nodeId: z.string().min(1).max(50),
    nodeType: z.literal('choice'),
    enteredAt: z.string(),
    choiceId: z.enum(['A', 'B', 'C']),
    choiceText: z.string().min(1).max(100),
    selectedAt: z.string(),
  }),
  z.object({
    kind: z.literal('feedback-ack'),
    nodeId: z.string().min(1).max(50),
    nodeType: z.literal('highlight'),
    enteredAt: z.string(),
    feedbackShown: z.literal(true),
    acknowledgedAt: z.string(),
  }),
]);
export type DecisionLogEntryInput = z.infer<typeof decisionLogEntrySchema>;

export const feedbackRequestSchema = z.object({
  scenarioId: z.string().min(1).max(50),
  decisionLog: z.array(decisionLogEntrySchema).min(1).max(200),
  locale: z.enum(['zh-CN', 'en-US']).default('zh-CN').optional(),
});
export type FeedbackRequest = z.infer<typeof feedbackRequestSchema>;

export const feedbackResponseSchema = z.object({
  summary: z.string().min(1).max(1000),
  strengths: z.array(z.string().min(1).max(300)).max(10),
  improvements: z.array(z.string().min(1).max(300)).max(10),
  score: z.number().int().min(0).max(100).optional(),
});
export type FeedbackResponse = z.infer<typeof feedbackResponseSchema>;

export const feedbackErrorSchema = z.union([
  z.object({ error: z.literal('invalid_request'), details: z.string() }),
  z.object({ error: z.literal('ai_unavailable'), retryAfterSeconds: z.literal(30) }),
  z.object({ error: z.literal('rate_limited'), retryAfterSeconds: z.number().int().positive() }),
]);
export type FeedbackError = z.infer<typeof feedbackErrorSchema>;
