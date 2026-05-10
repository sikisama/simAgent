import OpenAI from 'openai';
import type { DecisionLogEntry } from '@/types/decisionLog';
import { feedbackResponseSchema, type FeedbackResponse } from '@/types/feedback';

let _openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return _openai;
}

export type GenerateFeedbackInput = {
  scenarioId: string;
  decisionLog: readonly DecisionLogEntry[];
  locale?: string;
};

export async function generateFeedback(
  input: GenerateFeedbackInput
): Promise<FeedbackResponse> {
  const locale = input.locale ?? 'zh-CN';
  const logSummary = input.decisionLog
    .map((entry) => {
      switch (entry.kind) {
        case 'node-enter':
          return `[进入] ${entry.nodeId} (${entry.nodeType})`;
        case 'choice-selected':
          return `[选择] 在 ${entry.nodeId} 选了 ${entry.choiceId}: ${entry.choiceText}`;
        case 'feedback-ack':
          return `[反馈] 在 ${entry.nodeId} 阅读了系统反馈`;
      }
    })
    .join('\n');

  const systemPrompt = locale === 'zh-CN'
    ? `你是一位资深销售培训教练。根据学员在模拟训练中的决策路径，给出总评。返回 JSON 格式：{ "summary": "总体评价", "strengths": ["做得好的点"], "improvements": ["需要改进的点"], "score": 0-100 }`
    : `You are a senior sales training coach. Based on the trainee's decision path in the simulation, provide feedback. Return JSON: { "summary": "overall assessment", "strengths": ["good points"], "improvements": ["areas to improve"], "score": 0-100 }`;

  const userPrompt = `情景ID: ${input.scenarioId}\n\n决策路径:\n${logSummary}`;

  const response = await getOpenAIClient().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 1000,
  }, {
    signal: AbortSignal.timeout(20_000),
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('Empty response from GPT-4o');
  }

  const parsed = JSON.parse(content);
  const validated = feedbackResponseSchema.parse(parsed);
  return validated;
}
