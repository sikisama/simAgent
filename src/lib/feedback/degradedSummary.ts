import type { DecisionLogEntry } from '@/types/decisionLog';
import type { FeedbackResponse } from '@/types/feedback';

export function synthesize(log: readonly DecisionLogEntry[]): FeedbackResponse {
  const lines: string[] = [];

  for (const entry of log) {
    switch (entry.kind) {
      case 'node-enter':
        lines.push(`进入节点: ${entry.nodeId} (${entry.nodeType})`);
        break;
      case 'choice-selected':
        lines.push(`在 ${entry.nodeId} 节点选择了 ${entry.choiceId}: ${entry.choiceText}`);
        break;
      case 'feedback-ack':
        lines.push(`在 ${entry.nodeId} 节点阅读了系统反馈`);
        break;
    }
  }

  const summary = lines.length > 0
    ? `训练已完成。以下是你的决策路径摘要：\n${lines.join('\n')}`
    : '训练已完成，但未记录到决策数据。';

  return {
    summary,
    strengths: [],
    improvements: [],
  };
}
