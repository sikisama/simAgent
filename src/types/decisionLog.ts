import { NodeType } from './scenario';

type BaseEntry = {
  nodeId: string; // 1–50
  nodeType: NodeType;
  enteredAt: string; // ISO 8601 UTC，毫秒精度
};

export type NodeEntryRecord = BaseEntry & { kind: 'node-enter' };

export type ChoiceSelectedRecord = BaseEntry & {
  kind: 'choice-selected';
  nodeType: 'choice';
  choiceId: 'A' | 'B' | 'C';
  choiceText: string; // 1–100
  selectedAt: string; // ISO 8601 UTC
};

export type FeedbackAckRecord = BaseEntry & {
  kind: 'feedback-ack';
  nodeType: 'highlight';
  feedbackShown: true;
  acknowledgedAt: string; // ISO 8601 UTC
};

export type DecisionLogEntry =
  | NodeEntryRecord
  | ChoiceSelectedRecord
  | FeedbackAckRecord;

export class DecisionLogFrozenError extends Error {
  constructor(message = 'Cannot append to a frozen decision log') {
    super(message);
    this.name = 'DecisionLogFrozenError';
  }
}
