import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ChoiceOverlay } from '@/features/player/ChoiceOverlay';
import type { Choice } from '@/types/scenario';

const mockChoices: Choice[] = [
  { id: 'A', text: 'A. 先听听王总朋友的经历', to: 'listen' },
  { id: 'B', text: 'B. 直接介绍产品优势', to: 'explain' },
  { id: 'C', text: 'C. 询问客户的顾虑', to: 'trust' },
];

describe('ChoiceOverlay', () => {
  it('renders all choice buttons with correct text', () => {
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} onPick={onPick} />);

    for (const choice of mockChoices) {
      const button = screen.getByRole('button', { name: choice.text });
      expect(button).toBeInTheDocument();
      expect(button).toHaveTextContent(choice.text);
    }
  });

  it('renders a semi-transparent dark backdrop', () => {
    const onPick = vi.fn();
    const { container } = render(<ChoiceOverlay choices={mockChoices} onPick={onPick} />);

    const backdrop = container.firstElementChild as HTMLElement;
    expect(backdrop.className).toContain('bg-black/60');
  });

  it('calls onPick with the correct choice when clicked', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} onPick={onPick} />);

    const button = screen.getByRole('button', { name: mockChoices[1].text });
    await user.click(button);

    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenCalledWith(mockChoices[1]);
  });

  it('disables all buttons when disabled=true', () => {
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} disabled={true} onPick={onPick} />);

    const buttons = screen.getAllByRole('button');
    for (const button of buttons) {
      expect(button).toBeDisabled();
    }
  });

  it('does not call onPick when disabled and clicked', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} disabled={true} onPick={onPick} />);

    const button = screen.getByRole('button', { name: mockChoices[0].text });
    await user.click(button);

    expect(onPick).not.toHaveBeenCalled();
  });

  it('buttons are keyboard-focusable and activatable with Enter', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} onPick={onPick} />);

    await user.tab();
    const firstButton = screen.getByRole('button', { name: mockChoices[0].text });
    expect(firstButton).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledWith(mockChoices[0]);
  });

  it('buttons are activatable with Space', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} onPick={onPick} />);

    await user.tab();
    await user.keyboard(' ');
    expect(onPick).toHaveBeenCalledWith(mockChoices[0]);
  });

  it('renders with a single choice', () => {
    const onPick = vi.fn();
    const singleChoice: Choice[] = [{ id: 'A', text: 'A. 唯一选项', to: 'next' }];
    render(<ChoiceOverlay choices={singleChoice} onPick={onPick} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(1);
  });

  it('provides aria-label on each button matching choice text', () => {
    const onPick = vi.fn();
    render(<ChoiceOverlay choices={mockChoices} onPick={onPick} />);

    for (const choice of mockChoices) {
      const button = screen.getByRole('button', { name: choice.text });
      expect(button).toHaveAttribute('aria-label', choice.text);
    }
  });
});
