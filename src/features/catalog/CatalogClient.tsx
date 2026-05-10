'use client';

import ScenarioCard from './ScenarioCard';
import { EmptyState } from './EmptyState';

type CatalogScenario = {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  nodeCount: number;
};

type CatalogClientProps = {
  scenarios: CatalogScenario[];
};

export default function CatalogClient({ scenarios }: CatalogClientProps) {
  if (scenarios.length === 0) {
    return <EmptyState />;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">销售训练</h1>
        <p className="mt-1 text-gray-600">选择情景，开始练习</p>
      </header>
      <ul className="space-y-4" role="list">
        {scenarios.map(scenario => (
          <li key={scenario.id}>
            <ScenarioCard scenario={scenario} />
          </li>
        ))}
      </ul>
    </main>
  );
}
