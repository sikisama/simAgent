'use client';

import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';

export type VideoPlayerProps = {
  src: string;
  autoplay: boolean;
  controlsDisabled: boolean;
  onEnded: () => void;
  onError: (err: 'resource' | 'timeout') => void;
  customerLine?: string;
};

export type VideoPlayerHandle = {
  play: () => void;
  pause: () => void;
  replay: () => void;
  seekTo: (t: number) => void;
};

const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  function VideoPlayer({ src, autoplay, controlsDisabled, onEnded, onError, customerLine }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [showAutoplayButton, setShowAutoplayButton] = useState(false);
    const endedFiredRef = useRef(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const canplayFiredRef = useRef(false);

    // Reset state when src changes
    useEffect(() => {
      endedFiredRef.current = false;
      canplayFiredRef.current = false;
      setShowAutoplayButton(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);

      // Start 15s timeout for canplay
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        if (!canplayFiredRef.current) {
          onError('timeout');
        }
      }, 15000);

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };
    }, [src, onError]);

    // Attempt autoplay when video is ready
    const handleCanPlay = useCallback(() => {
      canplayFiredRef.current = true;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const video = videoRef.current;
      if (!video) return;

      setDuration(video.duration);

      if (autoplay && !isPlaying) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              setShowAutoplayButton(false);
            })
            .catch(() => {
              // Autoplay blocked by browser policy
              setShowAutoplayButton(true);
              setIsPlaying(false);
            });
        }
      }
    }, [autoplay, isPlaying]);

    // Video event listeners
    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const handleTimeUpdate = () => {
        setCurrentTime(video.currentTime);
      };

      const handleDurationChange = () => {
        setDuration(video.duration);
      };

      const handleEnded = () => {
        if (!endedFiredRef.current) {
          endedFiredRef.current = true;
          setIsPlaying(false);
          onEnded();
        }
      };

      const handlePlay = () => {
        setIsPlaying(true);
      };

      const handlePause = () => {
        setIsPlaying(false);
      };

      const handleError = () => {
        onError('resource');
      };

      video.addEventListener('timeupdate', handleTimeUpdate);
      video.addEventListener('durationchange', handleDurationChange);
      video.addEventListener('ended', handleEnded);
      video.addEventListener('play', handlePlay);
      video.addEventListener('pause', handlePause);
      video.addEventListener('error', handleError);

      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('durationchange', handleDurationChange);
        video.removeEventListener('ended', handleEnded);
        video.removeEventListener('play', handlePlay);
        video.removeEventListener('pause', handlePause);
        video.removeEventListener('error', handleError);
      };
    }, [src, onEnded, onError]);

    // Keyboard shortcuts
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (controlsDisabled) return;

        const video = videoRef.current;
        if (!video) return;

        // Ignore if focus is on an input/textarea/button (except our own controls)
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

        switch (e.code) {
          case 'Space': {
            e.preventDefault();
            if (video.paused) {
              video.play();
            } else {
              video.pause();
            }
            break;
          }
          case 'ArrowLeft': {
            e.preventDefault();
            const newTime = Math.max(0, video.currentTime - 5);
            video.currentTime = newTime;
            break;
          }
          case 'ArrowRight': {
            e.preventDefault();
            const newTime = Math.min(video.duration || 0, video.currentTime + 5);
            video.currentTime = newTime;
            break;
          }
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }, [controlsDisabled]);

    // Imperative handle for testing
    useImperativeHandle(ref, () => ({
      play: () => {
        videoRef.current?.play();
      },
      pause: () => {
        videoRef.current?.pause();
      },
      replay: () => {
        const video = videoRef.current;
        if (video) {
          endedFiredRef.current = false;
          video.currentTime = 0;
          video.play();
        }
      },
      seekTo: (t: number) => {
        const video = videoRef.current;
        if (video) {
          const clamped = Math.max(0, Math.min(t, video.duration || 0));
          video.currentTime = clamped;
        }
      },
    }));

    const handleAutoplayClick = () => {
      const video = videoRef.current;
      if (video) {
        video.play().then(() => {
          setIsPlaying(true);
          setShowAutoplayButton(false);
        }).catch(() => {
          // Still blocked, keep button visible
        });
      }
    };

    const handleTogglePlay = () => {
      if (controlsDisabled) return;
      const video = videoRef.current;
      if (!video) return;
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
    };

    const handleReplay = () => {
      if (controlsDisabled) return;
      const video = videoRef.current;
      if (video) {
        endedFiredRef.current = false;
        video.currentTime = 0;
        video.play();
      }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (controlsDisabled) return;
      const video = videoRef.current;
      if (!video) return;
      const t = parseFloat(e.target.value);
      const clamped = Math.max(0, Math.min(t, video.duration || 0));
      video.currentTime = clamped;
      setCurrentTime(clamped);
    };

    const formatTime = (seconds: number): string => {
      if (!isFinite(seconds) || isNaN(seconds)) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
      <div className="relative w-full h-full bg-black flex flex-col">
        {/* Video element */}
        <div className="relative flex-1 min-h-0">
          <video
            ref={videoRef}
            src={src}
            className="w-full h-full object-contain"
            playsInline
            onCanPlay={handleCanPlay}
          />

          {/* Autoplay blocked button */}
          {showAutoplayButton && (
            <button
              onClick={handleAutoplayClick}
              className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-lg font-medium cursor-pointer z-10"
              aria-label="开始播放"
            >
              <span className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                开始播放
              </span>
            </button>
          )}

          {/* Customer line subtitle */}
          {customerLine && (
            <div
              className="absolute bottom-12 left-1/2 -translate-x-1/2 max-w-[80%] px-4 py-2 bg-black/70 text-white text-center text-sm rounded pointer-events-none"
              aria-live="polite"
            >
              {customerLine}
            </div>
          )}
        </div>

        {/* Custom controls */}
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-900 text-white" role="toolbar" aria-label="视频播放控件">
          {/* Play/Pause toggle */}
          <button
            onClick={handleTogglePlay}
            disabled={controlsDisabled}
            className="px-3 py-1 rounded text-sm font-medium bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label={isPlaying ? '暂停' : '继续'}
          >
            {isPlaying ? '暂停' : '继续'}
          </button>

          {/* Replay button */}
          <button
            onClick={handleReplay}
            disabled={controlsDisabled}
            className="px-3 py-1 rounded text-sm font-medium bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="重播"
          >
            重播
          </button>

          {/* Progress bar */}
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            disabled={controlsDisabled}
            className="flex-1 h-2 rounded-lg appearance-none bg-gray-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="播放进度"
            aria-valuemin={0}
            aria-valuemax={duration || 0}
            aria-valuenow={currentTime}
            aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
          />

          {/* Time display */}
          <span className="text-xs text-gray-300 whitespace-nowrap min-w-[80px] text-right">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
      </div>
    );
  }
);

export default VideoPlayer;
