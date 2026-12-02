import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AgentStatus } from '@legend-ui/react';
import { AmbientPresence } from '../../../patterns/examples/agents/AmbientPresence';
import { AutonomousMode } from '../../../patterns/examples/agents/AutonomousMode';
import { Checkpoints } from '../../../patterns/examples/agents/Checkpoints';
import { EscalationThresholds } from '../../../patterns/examples/agents/EscalationThresholds';
import { Orchestration } from '../../../patterns/examples/agents/Orchestration';

describe('AgentStatus', () => {
  it('is a group named by the agent, with the state written and announced', () => {
    render(
      <AgentStatus label="Ops agent" state="waiting" action={<button>Review</button>}>
        Waiting for you to approve a message.
      </AgentStatus>,
    );
    const group = screen.getByRole('group', { name: 'Ops agent' });
    const state = within(group).getByText('Needs you');
    expect(state.getAttribute('aria-live')).toBe('polite');
    expect(within(group).getByText('Waiting for you to approve a message.').className).toBe('lgd-agent-status__detail');
    expect(within(group).getByRole('button', { name: 'Review' })).toBeTruthy();
  });

  it('keeps the detail for screen readers in the small size', () => {
    render(
      <AgentStatus size="sm" label="Ops agent" state="idle" stateLabel="Finished">
        Its last run finished at 09:40.
      </AgentStatus>,
    );
    expect(screen.getByText('Finished')).toBeTruthy();
    expect(screen.getByText('Its last run finished at 09:40.').className).toBe('lgd-visually-hidden');
  });
});

describe('agent simulations, while it runs', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const advance = (ms: number) => {
    for (let passed = 0; passed < ms; passed += 50) act(() => void vi.advanceTimersByTime(50));
  };
  const states = (name: string) =>
    within(screen.getByRole('list', { name })).getAllByRole('listitem').map((item) => item.querySelector('.lgd-run-log__state')!.textContent);

  it('Autonomous mode: the bar says it is not asking, and Stop holds the count where it is', () => {
    render(<AutonomousMode play />);
    expect(screen.getByText('Working without asking')).toBeTruthy();
    advance(2000);
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    const stopped = screen.getByRole('group', { name: 'Ops agent' }).textContent;
    expect(stopped).toContain('Stopped by you');
    advance(5000);
    expect(screen.getByRole('group', { name: 'Ops agent' }).textContent).toBe(stopped);
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    advance(30000);
    expect(screen.getByText('Finished')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
  });

  it('Ambient presence: only "Needs you" offers a button', () => {
    render(<AmbientPresence />);
    const chip = () => screen.getByRole('group', { name: 'Ops agent' });
    expect(within(chip()).getByText('Needs you')).toBeTruthy();
    expect(within(chip()).getByRole('button', { name: 'Review' })).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Working' }));
    expect(within(chip()).getByText('Working')).toBeTruthy();
    expect(within(chip()).queryByRole('button')).toBeNull();
  });

  it('Escalation thresholds: the agent acts alone under the line and asks one at a time above it', () => {
    render(<EscalationThresholds />);
    expect(states('Archive idle resources')).toEqual(['Done', 'Done', 'Needs approval', 'Next']);
    expect(screen.getByText('$412 a month, over your $100 line')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Approve this one' }));
    advance(3000);
    expect(states('Archive idle resources')).toEqual(['Done', 'Done', 'Done', 'Needs approval']);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1500' } });
    advance(8000);
    expect(states('Archive idle resources')).toEqual(['Done', 'Done', 'Done', 'Done']);
    expect(screen.getByText('With the line at $1,500, the agent archives 4 of 4 by itself and asks about 0.')).toBeTruthy();
  });

  it('Checkpoints: restoring says what changed, can be undone, and never claims to unsend', () => {
    render(<Checkpoints />);
    expect(screen.getByText("2 notes to owners. A restore can't unsend them.")).toBeTruthy();
    const rows = within(screen.getByRole('list', { name: 'Checkpoints' })).getAllByRole('listitem');
    fireEvent.click(within(rows[1]).getByRole('button', { name: 'Restore here' }));
    expect(screen.getByText('14 of 42 resources carry an owner tag')).toBeTruthy();
    expect(screen.getByText('Restored to "After tagging Payments". 28 tags removed.')).toBeTruthy();
    expect(within(rows[1]).getByRole('button', { name: 'You are here' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('42 of 42 resources carry an owner tag')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Name a checkpoint for this state' }), { target: { value: 'After tagging everything' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save checkpoint' }));
    expect(within(screen.getByRole('list', { name: 'Checkpoints' })).getAllByRole('listitem')).toHaveLength(4);
  });

  it('Orchestration: one status for the team, and the team waits where an agent would send', () => {
    render(<Orchestration play />);
    advance(400);
    expect(screen.getByRole('group', { name: 'Ownership team' }).textContent).toContain('The Scout agent is working');
    advance(5000);
    expect(states('Ownership team')).toEqual(['Done', 'Done', 'Needs approval']);
    expect(within(screen.getByRole('group', { name: 'Ownership team' })).getByText('Needs you')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: "Don't send" }));
    advance(2000);
    expect(states('Ownership team')).toEqual(['Done', 'Done', 'Skipped']);
  });
});
