import doubtCustomer from './doubt-customer.json';
import { validateScenarioWithGraph } from '@/lib/scenarioValidator';
import { structuredError } from '@/lib/errorLogger';
import type { Scenario } from '@/types/scenario';

const RAW_SCENARIOS = [doubtCustomer] as const;

export const scenarioRegistry: Scenario[] = RAW_SCENARIOS
  .map((raw) => {
    const result = validateScenarioWithGraph(raw);
    if (!result.ok) {
      structuredError({
        scenarioId: (raw as any).id ?? 'N/A',
        errorType: 'scenario_validation',
        errorMessage: result.violation,
      });
      return null;
    }
    return result.value;
  })
  .filter((s): s is Scenario => s !== null)
  .sort((a, b) => a.id.localeCompare(b.id));
