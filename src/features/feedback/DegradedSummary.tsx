'use client';

import type { FeedbackResponse } from '@/types/feedback';

type DegradedSummaryProps = {
  data: FeedbackResponse;
  onRetry: () => void;
  retryDisabled: boolean;
};

export function DegradedSummary({ data, onRetry, retryDisabled }: DegradedSummaryProps) {
  return (
    <section aria-label="降级总结" className="space-y-4">
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <p className="text-sm font-medium text-yellow-800">
          AI 总评暂时不可用，以下为本地生成的决策路径摘要。
        </p>
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <p className="whitespace-pre-wrap text-gray-700">{data.summary}</p>
      </div>

      <button
        type="button"
        onClick={onRetry}
        disabled={retryDisabled}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        重试 AI 总评
      </button>

      {retryDisabled && (
        <p className="text-sm text-gray-500">已达最大重试次数</p>
      )}
    </section>
  );
}
