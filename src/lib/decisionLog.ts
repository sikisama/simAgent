import type { DecisionLogEntry, NodeEntryRecord, ChoiceSelectedRecord, FeedbackAckRecord } from '@/types/decisionLog';
import { DecisionLogFrozenError } from '@/types/decisionLog';
import type { NodeType, Choice } from '@/types/scenario';

export type DecisionLog = {
  readonly entries: readonly DecisionLogEntry[];
  appendNodeEntry(nodeId: string, nodeType: NodeType): void;
  appendChoice(nodeId: string, choice: Choice): void;
  appendFeedbackAck(nodeId: string): void;
  freeze(): readonly DecisionLogEntry[];
  isFrozen(): boolean;
};

export function createDecisionLog(): DecisionLog {
  const buf: DecisionLogEntry[] = [];
  let frozen = false;

  function assertNotFrozen() {
    if (frozen) {
      throw new DecisionLogFrozenError();
    }
  }

  function nowISO(): string {
    return new Date().toISOString();
  }

  return {
    get entries() {
      return buf as readonly DecisionLogEntry[];
    },

    appendNodeEntry(nodeId: string, nodeType: NodeType) {
      assertNotFrozen();
      const entry: NodeEntryRecord = Object.freeze({
        kind: 'node-enter',
        nodeId,
        nodeType,
        enteredAt: nowISO(),
      });
      buf.push(entry);
    },

    appendChoice(nodeId: string, choice: Choice) {
      assertNotFrozen();
      const entry: ChoiceSelectedRecord = Object.freeze({
        kind: 'choice-selected',
        nodeId,
        nodeType: 'choice',
        enteredAt: nowISO(),
        choiceId: choice.id,
        choiceText: choice.text,
        selectedAt: nowISO(),
      });
      buf.push(entry);
    },

    appendFeedbackAck(nodeId: string) {
      assertNotFrozen();
      const entry: FeedbackAckRecord = Object.freeze({
        kind: 'feedback-ack',
        nodeId,
        nodeType: 'highlight',
        enteredAt: nowISO(),
        feedbackShown: true,
        acknowledgedAt: nowISO(),
      });
      buf.push(entry);
    },

    freeze(): readonly DecisionLogEntry[] {
      frozen = true;
      return Object.freeze([...buf]) as readonly DecisionLogEntry[];
    },

    isFrozen(): boolean {
      return frozen;
    },
  };
}
