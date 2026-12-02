import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BlastRadius } from '../../../patterns/examples/agents/BlastRadius';
import { CostEstimate } from '../../../patterns/examples/agents/CostEstimate';
import { ReversibilityMarking } from '../../../patterns/examples/agents/ReversibilityMarking';
import { SandboxPreview } from '../../../patterns/examples/agents/SandboxPreview';
import { TimeDelayed } from '../../../patterns/examples/agents/TimeDelayed';

describe('agent simulations, before it acts', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const advance = (ms: number) => {
    for (let passed = 0; passed < ms; passed += 50) act(() => void vi.advanceTimersByTime(50));
  };
  const states = (name: string) =>
    within(screen.getByRole('list', { name })).getAllByRole('listitem').map((item) => item.querySelector('.lgd-run-log__state')!.textContent);

  it('Cost estimate: the button carries the amount, over the cap it is refused, and the real cost is reported', () => {
    render(<CostEstimate />);
    expect(screen.getByRole('meter').getAttribute('aria-valuetext')).toBe('$0.42 of $2.00');
    fireEvent.click(screen.getByRole('radio', { name: 'All 12' }));
    expect(screen.getByText('This is about $0.84 over your cap')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Run for about $2.84' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: '1 account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Run for about $0.14' }));
    advance(5000);
    expect(screen.getByRole('status').textContent).toBe('Finished. It cost $0.13, inside the estimate of $0.10 to $0.20.');
  });

  it('Sandbox preview: the dry run changes nothing, and the real run does what was previewed', () => {
    render(<SandboxPreview />);
    expect(states('Record the owner of vol-0a31f2')).toEqual(['Would run', 'Would run', 'Would run']);
    expect(screen.queryByText(/Tag added/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Run these 3 steps for real' }));
    advance(5000);
    expect(states('Record the owner of vol-0a31f2')).toEqual(['Done', 'Done', 'Done']);
    expect(screen.getByRole('status').textContent).toContain('as previewed');
  });

  it('Blast radius: the sentence, the marked tiles and the button always agree', () => {
    const { container } = render(<BlastRadius />);
    const marked = () => container.querySelectorAll('.lgd-status-tile--caution').length;
    expect(screen.getByText('This will archive 15 of 24 volumes in 2 accounts, worth $2,952 a month. The other 9 are left alone.')).toBeTruthy();
    expect(marked()).toBe(15);
    expect(screen.getByRole('button', { name: 'Archive 15 volumes' })).toBeTruthy();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '110' } });
    expect(screen.getByText(/^This will archive 3 of 24 volumes in 1 account,/)).toBeTruthy();
    expect(marked()).toBe(3);
    expect(screen.getByRole('button', { name: 'Archive 3 volumes' })).toBeTruthy();
  });

  it('Reversibility marking: what can’t be undone is opt-in and confirmed by name', () => {
    render(<ReversibilityMarking />);
    const snapshots = screen.getByRole('checkbox', { name: 'Delete its 4 old snapshots' }) as HTMLInputElement;
    expect(snapshots.checked).toBe(false);
    expect(screen.getByText("Can't be undone")).toBeTruthy();
    expect(screen.getByText('2 chosen. All of them can be undone.')).toBeTruthy();
    fireEvent.click(snapshots);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with 3 actions' }));
    expect(screen.getByRole('alertdialog', { name: 'Delete 4 snapshots of vol-0a31f2?' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete 4 snapshots' }));
    expect(screen.getByText('Ran 3 actions.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
  });

  it('Time-delayed execution: Cancel works during the wait, and time running out sends', () => {
    render(<TimeDelayed play />);
    fireEvent.click(screen.getByRole('button', { name: 'Send to Dana Okafor' }));
    advance(3000);
    expect(screen.getByRole('meter', { name: 'Time left to cancel' }).getAttribute('aria-valuetext')).toBe('7 s');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel sending' }));
    advance(12000);
    expect(screen.getByText('Cancelled. Nothing was sent.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Send to Dana Okafor' }));
    advance(11000);
    expect(screen.getByText(/Sent to Dana Okafor in #payments/)).toBeTruthy();
  });
});
