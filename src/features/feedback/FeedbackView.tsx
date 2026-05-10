'use client';

import type { FeedbackResponse } from '@/types/feedback';

type FeedbackViewProps = {
  data: FeedbackResponse;
};

export function FeedbackView({ data }: FeedbackViewProps) {
  const { summary, strengths, improvements, score } = data;

  return (
    <section aria-label="AI 总评" className="space-y-6">
      {score !== undefined && (
        <div className="flex items-center justify-center">
          <p className="text-4xl font-bold text-gray-900">
            得分: <span className="text-blue-600">{score}</span>
            <span className="text-2xl font-normal text-gray-500">/100</span>
          </p>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">总结</h2>
        <p className="text-gray-700 leading-relaxed">{summary}</p>
      </div>

      {strengths.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">优势</h2>
          <ul className="space-y-1">
            {strengths.map((item, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-700">
                <span className="text-green-600 shrink-0" aria-hidden="true">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {improvements.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">改进建议</h2>
          <ul className="space-y-1">
            {improvements.map((item, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-700">
                <span className="text-orange-500 shrink-0" aria-hidden="true">→</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
