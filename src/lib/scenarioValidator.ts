import { scenarioSchema } from './scenarioSchema';
import { resolveVideoUrl } from './resolveVideoUrl';
import { ValidationError } from './errors';
import type { Scenario, Node } from '@/types/scenario';

type ValidateOk = { ok: true; value: Scenario };
type ValidateFail = { ok: false; violation: string; nodeId?: string };

export type ValidateResult = ValidateOk | ValidateFail;

export function validateScenarioWithGraph(input: unknown): ValidateResult {
  // Stage 1: Zod schema validation
  const parsed = scenarioSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const nodeId = firstIssue.path.includes('nodes')
      ? String(firstIssue.path[firstIssue.path.indexOf('nodes') + 1])
      : undefined;
    return {
      ok: false,
      violation: `schema: ${firstIssue.message} at ${firstIssue.path.join('.')}`,
      nodeId,
    };
  }
  const scenario = parsed.data as Scenario;
  const nodeIds = new Set(scenario.nodes.map((n) => n.id));

  // Check node id uniqueness
  if (nodeIds.size !== scenario.nodes.length) {
    return { ok: false, violation: 'schema: duplicate node ids detected' };
  }

  // P3: startNodeId ∈ N(s)
  if (!nodeIds.has(scenario.startNodeId)) {
    return {
      ok: false,
      violation: `P3: startNodeId "${scenario.startNodeId}" not found in nodes`,
    };
  }

  for (const node of scenario.nodes) {
    // P2: all nextNodeId / choice.to ∈ N(s)
    if (node.nextNodeId && !nodeIds.has(node.nextNodeId)) {
      return {
        ok: false,
        violation: `P2: nextNodeId "${node.nextNodeId}" not found in nodes`,
        nodeId: node.id,
      };
    }
    if (node.choices) {
      for (const choice of node.choices) {
        if (!nodeIds.has(choice.to)) {
          return {
            ok: false,
            violation: `P2: choice.to "${choice.to}" not found in nodes`,
            nodeId: node.id,
          };
        }
      }
    }

    // P4: node type mutual exclusion
    const hasChoices = node.choices && node.choices.length > 0;
    const hasFeedback =
      typeof node.feedback === 'string' && node.feedback.length > 0;
    const hasNext = !!node.nextNodeId;
    const isEnding = !!node.isEnding;

    if (hasChoices && hasFeedback) {
      return {
        ok: false,
        violation: `P4: node has both choices and feedback`,
        nodeId: node.id,
      };
    }
    if (hasChoices && hasNext) {
      return {
        ok: false,
        violation: `P4: choice node should not have nextNodeId`,
        nodeId: node.id,
      };
    }
    if (hasChoices && isEnding) {
      return {
        ok: false,
        violation: `P4: choice node should not be ending`,
        nodeId: node.id,
      };
    }
    if (hasFeedback && !hasNext && !isEnding) {
      return {
        ok: false,
        violation: `P4: highlight node must have nextNodeId`,
        nodeId: node.id,
      };
    }

    // P5: non-Ending has successor
    if (!isEnding && !hasNext && !hasChoices) {
      return {
        ok: false,
        violation: `P5: non-ending node has no successor`,
        nodeId: node.id,
      };
    }

    // P7/P8: resolveVideoUrl must not throw
    try {
      resolveVideoUrl(scenario, node);
    } catch (e) {
      if (e instanceof ValidationError) {
        return { ok: false, violation: `P7/P8: ${e.message}`, nodeId: node.id };
      }
      throw e;
    }
  }

  return { ok: true, value: scenario };
}
