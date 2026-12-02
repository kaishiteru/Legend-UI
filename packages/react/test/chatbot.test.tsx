import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatMessage, ChatSuggestions } from '@legend-ui/react';
import { FollowUpChips } from '../../../patterns/examples/chatbot/FollowUpChips';
import { InterruptResume } from '../../../patterns/examples/chatbot/InterruptResume';
import { Streaming } from '../../../patterns/examples/chatbot/Streaming';

describe('ChatMessage, streaming and status', () => {
  it('wraps text in a paragraph and says it is still being written', () => {
    const { container } = render(
      <ChatMessage kind="ai" name="Assistant" pending status="Paused">
        Dana Okafor created
      </ChatMessage>,
    );
    const message = screen.getByRole('article');
    expect(message.getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('.lgd-chat-message__body > p')?.textContent).toBe('Dana Okafor created');
    expect(within(message).getByText('Still writing…').className).toBe('lgd-visually-hidden');
    expect(within(message).getByText('Paused')).toBeTruthy();
  });
});

describe('ChatSuggestions', () => {
  it('is a named group of buttons that each send their whole text', () => {
    const onPick = vi.fn();
    render(<ChatSuggestions label="Ask next" items={['Who owns db-replica-7?', 'List them by cost']} onPick={onPick} />);
    const group = screen.getByRole('group', { name: 'Ask next' });
    expect(within(group).getAllByRole('button')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'List them by cost' }));
    expect(onPick).toHaveBeenCalledWith('List them by cost');
  });

  it('renders nothing when there is nothing to suggest', () => {
    const { container } = render(<ChatSuggestions label="Ask next" items={[]} onPick={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});

describe('chatbot simulations', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const answer = () => screen.getAllByRole('article').at(-1)!;
  // Each word schedules the next after React renders, so time moves on one word at a time.
  const tick = (ms: number) => {
    for (let passed = 0; passed < ms; passed += 15) act(() => void vi.advanceTimersByTime(15));
  };

  it('Streaming: at rest the answer is whole; played, it arrives in words and Stop keeps what was written', () => {
    const { unmount } = render(<Streaming />);
    expect(answer().textContent).toContain('nothing reads from it now.');
    expect(within(answer()).getByText('Sources')).toBeTruthy();
    unmount();

    render(<Streaming play />);
    expect(answer().getAttribute('aria-busy')).toBe('true');
    tick(45 * 6);
    const partial = answer().querySelector('p')!.textContent!;
    expect(partial.length).toBeGreaterThan(0);
    expect(partial).not.toContain('nothing reads from it now.');
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    tick(2000);
    expect(answer().querySelector('p')!.textContent).toBe(partial);
    expect(within(answer()).getByText('Stopped')).toBeTruthy();
    expect(within(answer()).queryByText('Sources')).toBeNull();
  });

  it('Interrupt and resume: Continue carries on from the same word', () => {
    render(<InterruptResume />);
    const before = answer().querySelector('p')!.textContent!;
    expect(within(answer()).getByText('Paused')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    tick(60 * 200);
    const after = answer().querySelector('p')!.textContent!;
    expect(after.startsWith(before)).toBe(true);
    expect(after).toContain('can be archived.');
    expect(within(answer()).queryByText('Paused')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
  });

  it('Follow-up chips: a chip is sent as the person’s message and then leaves the list', () => {
    render(<FollowUpChips />);
    fireEvent.click(screen.getByRole('button', { name: 'Which one should I look at first?' }));
    expect(screen.queryByRole('group', { name: 'Ask next' })).toBeNull();
    tick(45 * 200);
    expect(screen.getAllByRole('article').at(-2)!.textContent).toContain('Which one should I look at first?');
    expect(answer().textContent).toContain('db-replica-7. It costs the most');
    const chips = within(screen.getByRole('group', { name: 'Ask next' })).getAllByRole('button');
    expect(chips.map((chip) => chip.textContent)).not.toContain('Which one should I look at first?');
    expect(chips).toHaveLength(2);
  });
});
