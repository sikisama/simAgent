import { describe, it, expect } from 'vitest';
import { validateScenarioWithGraph } from '@/lib/scenarioValidator';
import doubtCustomer from '@/data/scenarios/doubt-customer.json';

describe('doubt-customer.json seed scenario', () => {
  it('passes full validation (schema + graph checks P2-P5, P7, P8)', () => {
    const result = validateScenarioWithGraph(doubtCustomer);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe('doubt-customer');
      expect(result.value.nodes).toHaveLength(8);
    }
  });

  it('has correct structure metadata', () => {
    expect(doubtCustomer.title).toBe('说服怀疑型客户');
    expect(doubtCustomer.startNodeId).toBe('opening');
    expect(doubtCustomer.videoBasePath).toBe('/videos/doubt-customer/');
    expect(doubtCustomer.estimatedMinutes).toBe(5);
  });

  it('has OQ-1 and OQ-2 confirmed: listen and explain both point to trust', () => {
    const listen = doubtCustomer.nodes.find((n) => n.id === 'listen');
    const explain = doubtCustomer.nodes.find((n) => n.id === 'explain');
    expect(listen?.nextNodeId).toBe('trust');
    expect(explain?.nextNodeId).toBe('trust');
  });

  it('has exactly one ending node (close)', () => {
    const endings = doubtCustomer.nodes.filter((n) => n.isEnding === true);
    expect(endings).toHaveLength(1);
    expect(endings[0].id).toBe('close');
  });

  it('all paths terminate at close within 8 steps', () => {
    const nodeMap = new Map(doubtCustomer.nodes.map((n) => [n.id, n]));
    
    // Path 1: opening → doubt → listen → trust → recommend → close
    // Path 2: opening → doubt → listen → trust → more_needs → close
    // Path 3: opening → doubt → explain → trust → recommend → close
    // Path 4: opening → doubt → explain → trust → more_needs → close
    const strategies = [
      { doubt: 'A', trust: 'A' }, // listen → recommend
      { doubt: 'A', trust: 'B' }, // listen → more_needs
      { doubt: 'B', trust: 'A' }, // explain → recommend
      { doubt: 'B', trust: 'B' }, // explain → more_needs
    ];

    for (const strategy of strategies) {
      let current = doubtCustomer.startNodeId;
      let steps = 0;
      while (steps < 8) {
        const node = nodeMap.get(current)!;
        if (node.isEnding) break;
        if (node.choices && node.choices.length > 0) {
          const choiceId = (strategy as any)[node.id] as string;
          const choice = node.choices.find((c) => c.id === choiceId)!;
          current = choice.to;
        } else {
          current = node.nextNodeId!;
        }
        steps++;
      }
      expect(nodeMap.get(current)?.isEnding).toBe(true);
      expect(steps).toBeLessThanOrEqual(8);
    }
  });
});
