'use client';

import { useReducer, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { playerReducer, type PlayerState, type PlayerAction } from './playerReducer';
import { createDecisionLog, type DecisionLog } from '@/lib/decisionLog';
import { scenarioRegistry } from '@/data/scenarios';
import { classifyNode } from '@/types/scenario';
import type { Choice, Node } from '@/types/scenario';
import { structuredError } from '@/lib/errorLogger';

export type UseTrainingPlayerReturn = {
  state: PlayerState;
  currentNode: Node | null;
  dispatch: (action: PlayerAction) => void;
  handleChoicePick: (choice: Choice) => void;
  handleFeedbackAck: () => void;
  handleVideoEnded: () => void;
  handleVideoError: (reason: 'resource' | 'timeout') => void;
  handleVideoSkip: () => void;
};

export function useTrainingPlayer(scenarioId: string): UseTrainingPlayerReturn {
  const router = useRouter();
  const logRef = useRef<DecisionLog>(createDecisionLog());
  const endedHandledRef = useRef(false);

  const [state, dispatch] = useReducer(playerReducer, {
    kind: 'LOADING',
    scenarioId,
  } as PlayerState);

  // Load scenario on mount
  useEffect(() => {
    const scenario = scenarioRegistry.find(s => s.id === scenarioId);
    if (!scenario) {
      dispatch({ type: 'LOAD_FAIL', kind: 'scenario-load-failed', detail: `Scenario "${scenarioId}" not found` });
      return;
    }
    dispatch({ type: 'LOAD_OK', scenario });
  }, [scenarioId]);

  // Handle state transitions that need side effects
  useEffect(() => {
    if (state.kind === 'PLAYING' && !endedHandledRef.current) {
      // Append node entry on first entry to this node
      const log = logRef.current;
      if (!log.isFrozen()) {
        const scenario = state.scenario;
        const node = scenario.nodes.find(n => n.id === state.currentNodeId);
        if (node) {
          const nodeType = classifyNode(node);
          // Only append if this is a new node (not a replay)
          const lastEntry = log.entries[log.entries.length - 1];
          if (!lastEntry || lastEntry.nodeId !== state.currentNodeId || lastEntry.kind !== 'node-enter') {
            log.appendNodeEntry(state.currentNodeId, nodeType);
          }
        }
      }
    }

    if (state.kind === 'AUTO_ADVANCING') {
      // The reducer transitions AUTO_ADVANCING to PLAYING on any action,
      // so we dispatch a synthetic VIDEO_ENDED to trigger the transition.
      // Actually the reducer handles AUTO_ADVANCING by immediately returning PLAYING
      // for any action. We need to trigger a re-render with the new state.
      dispatch({ type: 'VIDEO_ENDED' });
    }

    if (state.kind === 'ENDED' && !endedHandledRef.current) {
      endedHandledRef.current = true;
      const frozenLog = logRef.current.freeze();
      // Store in sessionStorage for the feedback page
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(`decisionLog:${scenarioId}`, JSON.stringify(frozenLog));
      }
      // Navigate to feedback page within 1s (R2.4)
      setTimeout(() => {
        router.push(`/training/${scenarioId}/feedback`);
      }, 500);
    }

    if (state.kind === 'ERROR') {
      structuredError({
        scenarioId,
        nodeId: 'nodeId' in state ? state.nodeId : undefined,
        errorType: state.errorKind,
        errorMessage: state.detail,
      });
    }
  }, [state, scenarioId, router]);

  const currentNode = (() => {
    if (state.kind === 'PLAYING' || state.kind === 'AWAITING_CHOICE' || state.kind === 'SHOWING_FEEDBACK') {
      return state.scenario.nodes.find(n => n.id === state.currentNodeId) ?? null;
    }
    return null;
  })();

  const handleChoicePick = useCallback((choice: Choice) => {
    if (state.kind === 'AWAITING_CHOICE' && !state.locked) {
      const log = logRef.current;
      if (!log.isFrozen()) {
        log.appendChoice(state.currentNodeId, choice);
      }
      dispatch({ type: 'CHOICE_PICKED', choice });
    }
  }, [state]);

  const handleFeedbackAck = useCallback(() => {
    if (state.kind === 'SHOWING_FEEDBACK' && !state.locked) {
      const log = logRef.current;
      if (!log.isFrozen()) {
        log.appendFeedbackAck(state.currentNodeId);
      }
      dispatch({ type: 'FEEDBACK_ACK' });
    }
  }, [state]);

  const handleVideoEnded = useCallback(() => {
    dispatch({ type: 'VIDEO_ENDED' });
  }, []);

  const handleVideoError = useCallback((reason: 'resource' | 'timeout') => {
    dispatch({ type: 'VIDEO_ERROR', reason });
  }, []);

  const handleVideoSkip = useCallback(() => {
    dispatch({ type: 'VIDEO_SKIP' });
  }, []);

  return {
    state,
    currentNode,
    dispatch,
    handleChoicePick,
    handleFeedbackAck,
    handleVideoEnded,
    handleVideoError,
    handleVideoSkip,
  };
}
