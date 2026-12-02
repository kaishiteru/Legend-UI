import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RunLog } from '@legend-ui/react';
import { AutonomyBudget } from '../../../patterns/examples/agents/AutonomyBudget';
import { AutonomyModes } from '../../../patterns/examples/agents/AutonomyModes';
import { HumanInTheLoop } from '../../../patterns/examples/agents/HumanInTheLoop';
import { PerActionAutonomy } from '../../../patterns/examples/agents/PerActionAutonomy';
import { ToolUse } from '../../../patterns/examples/agents/ToolUse';

describe('RunLog', () => {
  it('is an ordered list that writes each state, marks the current step and shows results only when settled', () => {
    render(
      <RunLog
        label="Claim vol-0a31f2"
        steps={[
          { id: 'a', label: 'Find who created it', state: 'done', tool: 'CloudTrail', input: 'resource = vol-0a31f2', output: 'd.okafor' },
          { id: 'b', label: 'Draft a note', state: 'now', output: 'not yet' },
          { id: 'c', label: 'Send the note', state: 'approval', stateLabel: 'Will ask you', action: <button>Approve</button> },
        ]}
      />,
    );
    const steps = within(screen.getByRole('list', { name: 'Claim vol-0a31f2' })).getAllByRole('listitem');
    expect(steps[0].textContent).toBe('Find who created itDoneCloudTrailresource = vol-0a31f2Result: d.okafor');
    expect(steps[1].getAttribute('aria-current')).toBe('step');
    expect(steps[1].textContent).toBe('Draft a noteNow');
    expect(steps[2].textContent).toContain('Will ask you');
    expect(within(steps[2]).getByRole('button', { name: 'Approve' })).toBeTruthy();
  });
});

describe('agent simulations, essentials', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  // Each step schedules the next after React renders, so time moves on a little at a time.
  const advance = (ms: number) => {
    for (let passed = 0; passed < ms; passed += 50) act(() => void vi.advanceTimersByTime(50));
  };
  const states = (name: string) =>
    within(screen.getByRole('list', { name })).getAllByRole('listitem').map((item) => item.querySelector('.lgd-run-log__state')!.textContent);

  it('Tool use: the answer is written only after the last tool comes back', () => {
    render(<ToolUse play />);
    advance(1000);
    expect(states('Tools used for this answer')).toEqual(['Done', 'Now', 'Next']);
    expect(screen.queryByText(/\$19,140 a year/)).toBeNull();
    advance(12000);
    expect(states('Tools used for this answer')).toEqual(['Done', 'Done', 'Done']);
    expect(screen.getByText(/\$19,140 a year/)).toBeTruthy();
  });

  it('Human in the loop: the agent waits at the send step, and sends only what was approved', () => {
    render(<HumanInTheLoop />);
    advance(5000);
    expect(states('Claim vol-0a31f2')).toEqual(['Done', 'Done', 'Needs approval', 'Next']);
    fireEvent.click(screen.getByRole('button', { name: 'Send to Dana Okafor' }));
    advance(3000);
    expect(states('Claim vol-0a31f2')).toEqual(['Done', 'Done', 'Done', 'Done']);
    expect(screen.getByRole('status').textContent).toContain('as you approved it');
  });

  it('Human in the loop: declining skips the step and sends nothing', () => {
    render(<HumanInTheLoop />);
    fireEvent.click(screen.getByRole('button', { name: "Don't send" }));
    advance(3000);
    expect(states('Claim vol-0a31f2')).toEqual(['Done', 'Done', 'Skipped', 'Done']);
    expect(screen.getByRole('status').textContent).toContain('Nothing was sent.');
  });

  it('Suggest, ask first, act: each mode stops in a different place, and none sends unasked', () => {
    render(<AutonomyModes />);
    expect(states('Claim vol-0a31f2')).toEqual(['Done', 'Done', 'Needs approval', 'Next']);
    fireEvent.click(screen.getByRole('radio', { name: 'Suggest' }));
    advance(5000);
    expect(states('Claim vol-0a31f2')).toEqual(['Suggested', 'Next', 'Next', 'Next']);
    fireEvent.click(screen.getByRole('radio', { name: 'Act' }));
    advance(8000);
    expect(states('Claim vol-0a31f2')).toEqual(['Done', 'Done', 'Done', 'Needs approval']);
  });

  it('Autonomy budgets: the agent stops itself at the cap and goes on only when allowed more', () => {
    render(<AutonomyBudget play />);
    advance(15000);
    expect(screen.getByText('Agent stopped at its limit')).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Actions used' }).getAttribute('aria-valuetext')).toBe('20 of 20');
    expect(screen.getByText(/20 of 42 owners were asked\. 22 are left\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Allow 10 more actions and 5 minutes' }));
    advance(15000);
    expect(screen.getByRole('meter', { name: 'Actions used' }).getAttribute('aria-valuetext')).toBe('30 of 30');
  });

  it('Per-action autonomy: the preview follows the settings, and deleting can never be allowed', () => {
    render(<PerActionAutonomy />);
    expect(states('Claim vol-0a31f2, previewed')).toEqual(['Runs by itself', 'Will ask you', 'Will ask you', 'Blocked']);
    fireEvent.change(screen.getByRole('combobox', { name: 'Add or change tags' }), { target: { value: 'always' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Read resources and logs' }), { target: { value: 'never' } });
    expect(states('Claim vol-0a31f2, previewed')).toEqual(['Blocked', 'Runs by itself', 'Will ask you', 'Blocked']);
    const messages = screen.getByRole('combobox', { name: 'Send messages to people' });
    expect(within(messages).queryByRole('option', { name: 'Always allow' })).toBeNull();
    expect((screen.getByRole('combobox', { name: 'Delete resources' }) as HTMLSelectElement).disabled).toBe(true);
  });
});
