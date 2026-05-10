'use client';

import React from 'react';

type FeedbackOverlayProps = {
  feedback: string;
  disabled?: boolean;
  onContinue: () => void;
};

export default function FeedbackOverlay({
  feedback,
  disabled = false,
  onContinue,
}: FeedbackOverlayProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/60"
      role="dialog"
      aria-label="反馈信息"
    >
      <div className="mx-4 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <p className="mb-4 whitespace-pre-wrap text-base text-gray-800">
          {feedback}
        </p>
        <button
          type="button"
          onClick={onContinue}
          disabled={disabled}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          继续
        </button>
      </div>
    </div>
  );
}
