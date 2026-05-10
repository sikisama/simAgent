import { validateScenarioWithGraph } from '../src/lib/scenarioValidator';
import doubtCustomer from '../src/data/scenarios/doubt-customer.json';

const scenarios = [
  { filename: 'doubt-customer.json', data: doubtCustomer },
];

let hasErrors = false;

for (const { filename, data } of scenarios) {
  const result = validateScenarioWithGraph(data);
  if (!result.ok) {
    const id = (data as any).id ?? filename;
    console.error(`❌ Scenario validation failed: ${id} — ${result.violation}`);
    hasErrors = true;
  } else {
    console.log(`✓ ${result.value.id} — valid`);
  }
}

if (hasErrors) {
  process.exit(1);
} else {
  console.log('\n✓ All scenarios valid.');
}
