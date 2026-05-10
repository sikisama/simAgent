'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export type ScenarioCardProps = {
  scenario: {
    id: string;
    title: string;
    description: string;
    estimatedMinutes: number;
    nodeCount: number;
  };
};

function truncateTitle(title: string, maxLength = 50): string {
  if (title.length <= maxLength) return title;
  return title.slice(0, maxLength) + '…';
}

export default function ScenarioCard({ scenario }: ScenarioCardProps) {
  const router = useRouter();

  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <h2 className="text-lg font-semibold text-gray-900">
        {truncateTitle(scenario.title)}
      </h2>

      <p className="mt-2 text-sm text-gray-600 line-clamp-2">
        {scenario.description}
      </p>

      <p className="mt-3 text-xs text-gray-500">
        {scenario.nodeCount} 个片段 · 约 {scenario.estimatedMinutes} 分钟
      </p>

      <button
        type="button"
        onClick={() => router.push(`/training/${scenario.id}`)}
        className="mt-4 inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        开始训练 →
      </button>
    </article>
  );
}
