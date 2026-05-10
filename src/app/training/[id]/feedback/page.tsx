'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { fetchFeedback, type FeedbackResult } from '@/features/feedback/feedbackClient';
import { FeedbackView } from '@/features/feedback/FeedbackView';
import { DegradedSummary } from '@/features/feedback/DegradedSummary';
import type { DecisionLogEntry } from '@/types/decisionLog';

const MAX_RETRIES = 3;

export default function FeedbackPage() {
  const params = useParams();
  const scenarioId = params.id as string;

  const [result, setResult] = useState<FeedbackResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const doFetch = useCallback(async () => {
    setLoading(true);
    try {
      // Read decision log from sessionStorage
      const raw = typeof window !== 'undefined'
        ? sessionStorage.getItem(`decisionLog:${scenarioId}`)
        : null;
      
      if (!raw) {
        setResult({
          kind: 'degraded',
          reason: 'no_decision_log',
          data: { summary: '未找到决策记录。请重新开始训练。', strengths: [], improvements: [] },
        });
        return;
      }

      const decisionLog: DecisionLogEntry[] = JSON.parse(raw);
      const fetchResult = await fetchFeedback({ scenarioId, decisionLog });
      setResult(fetchResult);
    } catch {
      setResult({
        kind: 'degraded',
        reason: 'unexpected_error',
        data: { summary: '加载总评时发生错误。', strengths: [], improvements: [] },
      });
    } finally {
      setLoading(false);
    }
  }, [scenarioId]);

  // Auto-fetch on mount (R9.1: exactly once)
  useEffect(() => {
    doFetch();
  }, [doFetch]);

  const handleRetry = () => {
    if (retryCount < MAX_RETRIES) {
      setRetryCount(prev => prev + 1);
      doFetch();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">正在生成 AI 总评...</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">训练总评</h1>

      {result.kind === 'ok' ? (
        <FeedbackView data={result.data} />
      ) : (
        <DegradedSummary
          data={result.data}
          onRetry={handleRetry}
          retryDisabled={retryCount >= MAX_RETRIES}
        />
      )}

      <div className="mt-8">
        <a
          href="/"
          className="inline-flex items-center rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
          ← 返回目录
        </a>
      </div>
    </main>
  );
}
