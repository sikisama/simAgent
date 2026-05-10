import type { Scenario, Choice, Node } from '@/types/scenario';
import type { DecisionLogEntry } from '@/types/decisionLog';
import { classifyNode } from '@/types/scenario';

export type PlayerErrorKind =
  | 'scenario-load-failed'
  | 'scenario-load-timeout'
  | 'start-node-missing'
  | 'scenario-data-invalid'
  | 'dangling-reference';

export type PlayerState =
  | { kind: 'LOADING'; scenarioId: string }
  | { kind: 'PLAYING'; scenario: Scenario; currentNodeId: string }
  | { kind: 'AUTO_ADVANCING'; scenario: Scenario; fromNodeId: string; toNodeId: string }
  | { kind: 'AWAITING_CHOICE'; scenario: Scenario; currentNodeId: string; locked: boolean }
  | { kind: 'SHOWING_FEEDBACK'; scenario: Scenario; currentNodeId: string; locked: boolean }
  | { kind: 'ENDED'; scenario: Scenario; lastNodeId: string; frozenLog: readonly DecisionLogEntry[] }
  | { kind: 'ERROR'; scenarioId: string; errorKind: PlayerErrorKind; detail: string; nodeId?: string };

export type PlayerAction =
  | { type: 'LOAD_OK'; scenario: Scenario }
  | { type: 'LOAD_FAIL'; kind: PlayerErrorKind; detail: string }
  | { type: 'VIDEO_ENDED' }
  | { type: 'CHOICE_PICKED'; choice: Choice }
  | { type: 'FEEDBACK_ACK' }
  | { type: 'VIDEO_ERROR'; reason: 'resource' | 'timeout' }
  | { type: 'VIDEO_SKIP' };

function getNode(scenario: Scenario, nodeId: string): Node | undefined {
  return scenario.nodes.find(n => n.id === nodeId);
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (state.kind) {
    case 'LOADING': {
      if (action.type === 'LOAD_OK') {
        const scenario = action.scenario;
        const startNode = getNode(scenario, scenario.startNodeId);
        if (!startNode) {
          return {
            kind: 'ERROR',
            scenarioId: scenario.id,
            errorKind: 'start-node-missing',
            detail: `startNodeId "${scenario.startNodeId}" not found in nodes`,
          };
        }
        return { kind: 'PLAYING', scenario, currentNodeId: scenario.startNodeId };
      }
      if (action.type === 'LOAD_FAIL') {
        return {
          kind: 'ERROR',
          scenarioId: state.scenarioId,
          errorKind: action.kind,
          detail: action.detail,
        };
      }
      return state;
    }

    case 'PLAYING': {
      if (action.type === 'VIDEO_ENDED') {
        const node = getNode(state.scenario, state.currentNodeId);
        if (!node) {
          return {
            kind: 'ERROR',
            scenarioId: state.scenario.id,
            errorKind: 'dangling-reference',
            detail: `current node "${state.currentNodeId}" not found`,
            nodeId: state.currentNodeId,
          };
        }
        const nodeType = classifyNode(node);
        switch (nodeType) {
          case 'ending':
            return { kind: 'ENDED', scenario: state.scenario, lastNodeId: state.currentNodeId, frozenLog: [] };
          case 'choice':
            return { kind: 'AWAITING_CHOICE', scenario: state.scenario, currentNodeId: state.currentNodeId, locked: false };
          case 'highlight':
            return { kind: 'SHOWING_FEEDBACK', scenario: state.scenario, currentNodeId: state.currentNodeId, locked: false };
          case 'normal': {
            if (!node.nextNodeId) {
              return {
                kind: 'ERROR',
                scenarioId: state.scenario.id,
                errorKind: 'dangling-reference',
                detail: `normal node "${node.id}" has no nextNodeId`,
                nodeId: node.id,
              };
            }
            const nextNode = getNode(state.scenario, node.nextNodeId);
            if (!nextNode) {
              return {
                kind: 'ERROR',
                scenarioId: state.scenario.id,
                errorKind: 'dangling-reference',
                detail: `nextNodeId "${node.nextNodeId}" not found`,
                nodeId: node.id,
              };
            }
            return { kind: 'AUTO_ADVANCING', scenario: state.scenario, fromNodeId: state.currentNodeId, toNodeId: node.nextNodeId };
          }
        }
      }
      if (action.type === 'VIDEO_ERROR') {
        return state; // Video error is handled by overlay, state stays PLAYING
      }
      return state;
    }

    case 'AUTO_ADVANCING': {
      // This state is transient — the hook will immediately dispatch to PLAYING
      return { kind: 'PLAYING', scenario: state.scenario, currentNodeId: state.toNodeId };
    }

    case 'AWAITING_CHOICE': {
      if (action.type === 'CHOICE_PICKED' && !state.locked) {
        const choice = action.choice;
        const targetNode = getNode(state.scenario, choice.to);
        if (!targetNode) {
          return {
            kind: 'ERROR',
            scenarioId: state.scenario.id,
            errorKind: 'dangling-reference',
            detail: `choice.to "${choice.to}" not found`,
            nodeId: state.currentNodeId,
          };
        }
        return { kind: 'PLAYING', scenario: state.scenario, currentNodeId: choice.to };
      }
      if (action.type === 'VIDEO_SKIP') {
        // Already showing choices, skip is a no-op
        return state;
      }
      return state;
    }

    case 'SHOWING_FEEDBACK': {
      if (action.type === 'FEEDBACK_ACK' && !state.locked) {
        const node = getNode(state.scenario, state.currentNodeId);
        if (!node) {
          return {
            kind: 'ERROR',
            scenarioId: state.scenario.id,
            errorKind: 'dangling-reference',
            detail: `current node "${state.currentNodeId}" not found`,
            nodeId: state.currentNodeId,
          };
        }
        if (node.isEnding) {
          return { kind: 'ENDED', scenario: state.scenario, lastNodeId: state.currentNodeId, frozenLog: [] };
        }
        if (!node.nextNodeId) {
          return {
            kind: 'ERROR',
            scenarioId: state.scenario.id,
            errorKind: 'dangling-reference',
            detail: `highlight node "${node.id}" has no nextNodeId and is not ending`,
            nodeId: node.id,
          };
        }
        const nextNode = getNode(state.scenario, node.nextNodeId);
        if (!nextNode) {
          return {
            kind: 'ERROR',
            scenarioId: state.scenario.id,
            errorKind: 'dangling-reference',
            detail: `nextNodeId "${node.nextNodeId}" not found`,
            nodeId: node.id,
          };
        }
        return { kind: 'PLAYING', scenario: state.scenario, currentNodeId: node.nextNodeId };
      }
      if (action.type === 'VIDEO_SKIP') {
        return state;
      }
      return state;
    }

    case 'ENDED':
    case 'ERROR':
      return state;

    default:
      return state;
  }
}
