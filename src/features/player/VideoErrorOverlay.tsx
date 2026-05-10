'use client';

import React from 'react';

type VideoErrorOverlayProps = {
  videoFile: string;
  onRetry: () => void;
  onSkip: () => void;
};

export default function VideoErrorOverlay({ videoFile, onRetry, onSkip }: VideoErrorOverlayProps) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20"
      role="alert"
      aria-live="assertive"
    >
      <p className="text-white text-lg mb-6 text-center px-4">
        [视频加载失败] 视频: {videoFile}
      </p>
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-black"
        >
          重试
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 focus:ring-offset-black"
        >
          跳过本节点
        </button>
      </div>
    </div>
  );
}
