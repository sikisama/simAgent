import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import FeedbackOverlay from '@/features/player/FeedbackOverlay';

describe('FeedbackOverlay', () => {
  it('renders feedback text and a "继续" button', () => {
    render(
      <FeedbackOverlay feedback="做得好！" onContinue={() => {}} />
    );
    expect(screen.getByText('做得好！')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '继续' })).toBeInTheDocument();
  });

  it('calls onContinue when the button is clicked', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    render(
      <FeedbackOverlay feedback="反馈内容" onContinue={onContinue} />
    );
    await user.click(screen.getByRole('button', { name: '继续' }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('disables the button when disabled=true', () => {
    render(
      <FeedbackOverlay feedback="反馈" disabled={true} onContinue={() => {}} />
    );
    expect(screen.getByRole('button', { name: '继续' })).toBeDisabled();
  });

  it('does not call onContinue when button is disabled', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    render(
      <FeedbackOverlay feedback="反馈" disabled={true} onContinue={onContinue} />
    );
    await user.click(screen.getByRole('button', { name: '继续' }));
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('renders a semi-transparent backdrop', () => {
    render(
      <FeedbackOverlay feedback="反馈" onContinue={() => {}} />
    );
    const backdrop = screen.getByRole('dialog');
    expect(backdrop).toHaveClass('bg-black/60');
  });

  it('button is keyboard-focusable and activatable', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    render(
      <FeedbackOverlay feedback="反馈" onContinue={onContinue} />
    );
    const button = screen.getByRole('button', { name: '继续' });
    button.focus();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});
