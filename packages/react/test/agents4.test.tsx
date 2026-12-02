import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatMessage } from '@legend-ui/react';
import { ContextPortability } from '../../../patterns/examples/agents/ContextPortability';
import { ErrorRecovery } from '../../../patterns/examples/agents/ErrorRecovery';
import { HumanHandoff } from '../../../patterns/examples/agents/HumanHandoff';
import { MemoryManagement } from '../../../patterns/examples/agents/MemoryManagement';
import { SelfCorrection } from '../../../patterns/examples/agents/SelfCorrection';

describe('ChatMessage, colleague', () => {
  it('is another person: no AI mark and no AiLabel', () => {
    render(
      <ChatMessage kind="colleague" name="Maya Chen" status="Platform on call">
        Restoring it now.
      </ChatMessage>,
    );
    const message = screen.getByRole('article');
    expect(message.hasAttribute('data-ai')).toBe(false);
    expect(message.className).toContain('lgd-chat-message--colleague');
    expect(within(message).queryByText('generated')).toBeNull();
  });
});

describe('agent simulations, when it goes wrong or hands over', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const advance = (ms: number) => {
    for (let passed = 0; passed < ms; passed += 50) act(() => void vi.advanceTimersByTime(50));
  };
  const states = (name: string) =>
    within(screen.getByRole('list', { name })).getAllByRole('listitem').map((item) => item.querySelector('.lgd-run-log__state')!.textContent);
  const RUN = 'Report the cost of unowned resources';

  it('Error recovery: retries are counted and capped, then the agent hands over', () => {
    render(<ErrorRecovery play />);
    advance(2100);
    expect(states(RUN)).toEqual(['Done', 'Retry 2 of 3', 'Next']);
    advance(5000);
    expect(states(RUN)).toEqual(['Done', 'Failed 3 times', 'Next']);
    expect(screen.getByRole('alert').textContent).toContain('The cost report failed 3 times');
    fireEvent.click(screen.getByRole('button', { name: "Use yesterday's figures" }));
    expect(states(RUN)).toEqual(['Done', 'Done with fallback', 'Done']);
    expect(screen.getByText(/Used yesterday's cost report, saved at 09:00/)).toBeTruthy();
  });

  it('Error recovery: the fallback strategy never asks, and the stop strategy asks at once', () => {
    render(<ErrorRecovery />);
    fireEvent.click(screen.getByRole('radio', { name: 'Use the last saved result, and say so' }));
    advance(6000);
    expect(states(RUN)).toEqual(['Done', 'Done with fallback', 'Done']);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Stop and ask me straight away' }));
    advance(6000);
    expect(states(RUN)).toEqual(['Done', 'Failed', 'Next']);
    fireEvent.click(screen.getByRole('button', { name: 'Stop here' }));
    expect(states(RUN)).toEqual(['Done', 'Failed', 'Skipped']);
  });

  it('Self-correction: the failed check stays failed, the fix is named, and applying still waits', () => {
    render(<SelfCorrection play />);
    advance(3000);
    expect(screen.queryByText('What the agent corrected')).toBeNull();
    advance(6000);
    expect(states('Draft the change that records the owner')).toEqual(['Done', 'Failed', 'Corrected itself', 'Done', 'Waits for you']);
    expect(screen.getByText('What the agent corrected')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('It is not applied');
  });

  it('Human handoff: a named person takes over with the summary, and the assistant steps back', () => {
    render(<HumanHandoff play />);
    expect(screen.queryByText('What Maya Chen was sent')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Talk to a person' }));
    expect(screen.getByText('Handing over')).toBeTruthy();
    advance(2100);
    const maya = screen.getAllByRole('article').at(-1)!;
    expect(maya.textContent).toContain('Maya Chen');
    expect(maya.hasAttribute('data-ai')).toBe(false);
    expect(screen.getByRole('textbox', { name: 'Message Maya Chen' })).toBeTruthy();
    expect(screen.getByText('What Maya Chen was sent')).toBeTruthy();
  });

  it('Context portability: private things are opt-in and the button counts what will go', () => {
    render(<ContextPortability />);
    expect((screen.getByRole('checkbox', { name: 'Your saved memories' }) as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole('checkbox', { name: '2 files' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send 3 things to Tracker' }));
    expect(screen.getByRole('status').textContent).toBe(
      'Sent the summary and 2 more to Tracker as PLAT-482. Nothing else left this app, and your saved memories stayed here.',
    );
  });

  it('Memory management: an inferred memory is not used until kept, and Forget can be undone', () => {
    render(<MemoryManagement />);
    expect(screen.getByText(/The assistant uses the 2 memories you have kept\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(screen.getByText(/The assistant uses the 3 memories you have kept\./)).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Forget' })[0]);
    expect(screen.queryByText('Prefers a formal tone for client emails')).toBeNull();
    expect(screen.getByText('Forgotten: Prefers a formal tone for client emails')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getAllByText('Prefers a formal tone for client emails').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('switch', { name: 'Remember things between chats' }));
    expect(screen.getByText(/Off\. The memories below are kept but not used/)).toBeTruthy();
  });
});
