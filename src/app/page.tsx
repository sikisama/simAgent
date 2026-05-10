import { scenarioRegistry } from '@/data/scenarios';
import CatalogClient from '@/features/catalog/CatalogClient';

export default function ScenarioCatalogPage() {
  // Pass the pre-validated registry to the client component
  const scenarios = scenarioRegistry.map(s => ({
    id: s.id,
    title: s.title,
    description: s.description,
    estimatedMinutes: s.estimatedMinutes,
    nodeCount: s.nodes.length,
  }));

  return <CatalogClient scenarios={scenarios} />;
}
