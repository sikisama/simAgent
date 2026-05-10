'use client';

import React from 'react';
import type { Choice } from '@/types/scenario';

export type ChoiceOverlayProps = {
  choices: Choice[];
  disabled?: boolean;
  onPick: (choice: Choice) => void;
};

export function ChoiceOverlay({ choices, disabled, onPick }: ChoiceOverlayProps) {
  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/60"
      role="region"
      aria-label="选项选择"
    >
      <div className="flex w-full max-w-md flex-col gap-3 px-4">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            aria-label={choice.text}
            disabled={disabled}
            onClick={() => onPick(choice)}
            className="w-full rounded-lg bg-white px-6 py-4 text-left text-base font-medium text-gray-900 shadow-md transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {choice.text}
          </button>
        ))}
      </div>
    </div>
  );
}
