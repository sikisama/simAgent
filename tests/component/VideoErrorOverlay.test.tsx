import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import VideoErrorOverlay from '@/features/player/VideoErrorOverlay';

describe('VideoErrorOverlay', () => {
  const defaultProps = {
    videoFile: 'opening.mp4',
    onRetry: vi.fn(),
    onSkip: vi.fn(),
  };

  it('displays the video error message with the video file name', () => {
    render(<VideoErrorOverlay {...defaultProps} />);
    expect(screen.getByText(/\[视频加载失败\] 视频: opening\.mp4/)).toBeInTheDocument();
  });

  it('renders a "重试" button that calls onRetry when clicked', async () => {
    const onRetry = vi.fn();
    render(<VideoErrorOverlay {...defaultProps} onRetry={onRetry} />);
    const retryBtn = screen.getByRole('button', { name: '重试' });
    await userEvent.click(retryBtn);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders a "跳过本节点" button that calls onSkip when clicked', async () => {
    const onSkip = vi.fn();
    render(<VideoErrorOverlay {...defaultProps} onSkip={onSkip} />);
    const skipBtn = screen.getByRole('button', { name: '跳过本节点' });
    await userEvent.click(skipBtn);
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('buttons are keyboard-accessible (Enter key triggers)', async () => {
    const onRetry = vi.fn();
    const onSkip = vi.fn();
    render(<VideoErrorOverlay {...defaultProps} onRetry={onRetry} onSkip={onSkip} />);

    const retryBtn = screen.getByRole('button', { name: '重试' });
    retryBtn.focus();
    await userEvent.keyboard('{Enter}');
    expect(onRetry).toHaveBeenCalledTimes(1);

    const skipBtn = screen.getByRole('button', { name: '跳过本节点' });
    skipBtn.focus();
    await userEvent.keyboard('{Enter}');
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('has role="alert" for screen reader announcement', () => {
    render(<VideoErrorOverlay {...defaultProps} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
