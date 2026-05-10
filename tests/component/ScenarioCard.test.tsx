import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ScenarioCard from '@/features/catalog/ScenarioCard';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const baseScenario = {
  id: 'doubt-customer',
  title: '说服怀疑型客户',
  description: '客户王总对保险持怀疑态度，练习如何倾听、建立信任并完成推荐。',
  estimatedMinutes: 5,
  nodeCount: 8,
};

describe('ScenarioCard', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('renders title, description, metadata, and button', () => {
    render(<ScenarioCard scenario={baseScenario} />);

    expect(screen.getByText('说服怀疑型客户')).toBeInTheDocument();
    expect(screen.getByText(baseScenario.description)).toBeInTheDocument();
    expect(screen.getByText('8 个片段 · 约 5 分钟')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /开始训练/ })).toBeInTheDocument();
  });

  it('truncates title at 50 characters with ellipsis', () => {
    const longTitle = 'A'.repeat(60);
    render(
      <ScenarioCard scenario={{ ...baseScenario, title: longTitle }} />
    );

    const expectedTruncated = 'A'.repeat(50) + '…';
    expect(screen.getByText(expectedTruncated)).toBeInTheDocument();
  });

  it('does not truncate title at exactly 50 characters', () => {
    const exactTitle = 'B'.repeat(50);
    render(
      <ScenarioCard scenario={{ ...baseScenario, title: exactTitle }} />
    );

    expect(screen.getByText(exactTitle)).toBeInTheDocument();
  });

  it('applies line-clamp-2 to description', () => {
    render(<ScenarioCard scenario={baseScenario} />);

    const description = screen.getByText(baseScenario.description);
    expect(description).toHaveClass('line-clamp-2');
  });

  it('navigates to /training/{id} on button click', async () => {
    const user = userEvent.setup();
    render(<ScenarioCard scenario={baseScenario} />);

    const button = screen.getByRole('button', { name: /开始训练/ });
    await user.click(button);

    expect(mockPush).toHaveBeenCalledWith('/training/doubt-customer');
  });

  it('renders as a semantic article element', () => {
    render(<ScenarioCard scenario={baseScenario} />);

    expect(screen.getByRole('article')).toBeInTheDocument();
  });

  it('button has visible accessible text', () => {
    render(<ScenarioCard scenario={baseScenario} />);

    const button = screen.getByRole('button', { name: /开始训练/ });
    expect(button).toHaveTextContent('开始训练 →');
  });
});
