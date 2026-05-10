'use client';

import { useTrainingPlayer } from './useTrainingPlayer';
import VideoPlayer from './VideoPlayer';
import { ChoiceOverlay } from './ChoiceOverlay';
import FeedbackOverlay from './FeedbackOverlay';
import VideoErrorOverlay from './VideoErrorOverlay';
import { resolveVideoUrl } from '@/lib/resolveVideoUrl';
import { useState } from 'react';

type TrainingPlayerProps = {
  scenarioId: string;
};

export function TrainingPlayer({ scenarioId }: TrainingPlayerProps) {
  const {
    state,
    currentNode,
    handleChoicePick,
    handleFeedbackAck,
    handleVideoEnded,
    handleVideoError,
    handleVideoSkip,
  } = useTrainingPlayer(scenarioId);

  const [videoError, setVideoError] = useState<'resource' | 'timeout' | null>(null);
  const [choiceLocked, setChoiceLocked] = useState(false);
  const [feedbackLocked, setFeedbackLocked] = useState(false);

  // Reset locks when node changes
  const nodeId = currentNode?.id;
  const [lastNodeId, setLastNodeId] = useState<string | null>(null);
  if (nodeId && nodeId !== lastNodeId) {
    setLastNodeId(nodeId);
    setChoiceLocked(false);
    setFeedbackLocked(false);
    setVideoError(null);
  }

  if (state.kind === 'LOADING') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-600">加载中...</p>
      </div>
    );
  }

  if (state.kind === 'ERROR') {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 px-4">
        <p className="text-center text-red-600">
          情景数据错误：{state.detail}
          {state.nodeId && ` (节点: ${state.nodeId})`}
        </p>
        <a
          href="/"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          返回目录
        </a>
      </div>
    );
  }

  if (state.kind === 'ENDED') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-600">训练完成，正在跳转到总评...</p>
      </div>
    );
  }

  if (!currentNode) {
    return null;
  }

  const scenario = state.scenario;
  const videoSrc = resolveVideoUrl(scenario, currentNode);
  const isOverlayVisible = state.kind === 'AWAITING_CHOICE' || state.kind === 'SHOWING_FEEDBACK';

  const onVideoError = (reason: 'resource' | 'timeout') => {
    setVideoError(reason);
    handleVideoError(reason);
  };

  const onRetryVideo = () => {
    setVideoError(null);
  };

  const onSkipNode = () => {
    setVideoError(null);
    if (state.kind === 'AWAITING_CHOICE') {
      // Already showing choices, no-op
    } else {
      handleVideoEnded(); // Simulate ended event
    }
  };

  const onChoicePick = (choice: any) => {
    if (!choiceLocked) {
      setChoiceLocked(true);
      handleChoicePick(choice);
    }
  };

  const onFeedbackContinue = () => {
    if (!feedbackLocked) {
      setFeedbackLocked(true);
      handleFeedbackAck();
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <VideoPlayer
        src={videoSrc}
        autoplay={true}
        controlsDisabled={isOverlayVisible}
        onEnded={handleVideoEnded}
        onError={onVideoError}
        customerLine={currentNode.customerLine}
      />

      {videoError && (
        <VideoErrorOverlay
          videoFile={currentNode.videoFile}
          onRetry={onRetryVideo}
          onSkip={onSkipNode}
        />
      )}

      {state.kind === 'AWAITING_CHOICE' && currentNode.choices && (
        <ChoiceOverlay
          choices={currentNode.choices}
          disabled={choiceLocked}
          onPick={onChoicePick}
        />
      )}

      {state.kind === 'SHOWING_FEEDBACK' && currentNode.feedback && (
        <FeedbackOverlay
          feedback={currentNode.feedback}
          disabled={feedbackLocked}
          onContinue={onFeedbackContinue}
        />
      )}
    </div>
  );
}
