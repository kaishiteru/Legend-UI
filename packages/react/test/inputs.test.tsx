import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ChatInput, Kbd, Menu } from '@legend-ui/react';
import { ContextChips } from '../../../patterns/examples/inputs/ContextChips';
import { MultimodalInput } from '../../../patterns/examples/inputs/MultimodalInput';
import { PromptStarters } from '../../../patterns/examples/inputs/PromptStarters';
import { SmartAutocomplete, completionFor } from '../../../patterns/examples/inputs/SmartAutocomplete';
import { ToolSwitching } from '../../../patterns/examples/inputs/ToolSwitching';

describe('Kbd', () => {
  it('is a native kbd element', () => {
    const { container } = render(<Kbd>Tab</Kbd>);
    expect(container.querySelector('kbd.lgd-kbd')?.textContent).toBe('Tab');
  });
});

describe('Menu', () => {
  const items = [
    { id: 'ask', label: 'Ask', detail: 'Answers from what is known.' },
    { id: 'web', label: 'Search the web' },
    { id: 'chats', label: 'My other chats', disabled: true },
  ];

  it('opens from its button, moves with the arrow keys and picks an action', () => {
    const onPick = vi.fn();
    render(<Menu label="Add context" items={items} onPick={onPick} />);
    const button = screen.getByRole('button', { name: 'Add context' });
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button);
    const menu = screen.getByRole('menu', { name: 'Add context' });
    const [first, second] = within(menu).getAllByRole('menuitem');
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(second);
    // The disabled item is skipped, so the next step wraps to the top.
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(first);
    fireEvent.click(second);
    expect(onPick).toHaveBeenCalledWith('web');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('refuses a disabled item and stays open', () => {
    const onPick = vi.fn();
    render(<Menu label="Add context" items={items} onPick={onPick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add context' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'My other chats' }));
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeTruthy();
  });

  it('with a value, shows the choice on the button and marks it in the list', () => {
    render(<Menu label="Tool" items={items} value="web" onPick={() => {}} />);
    const button = screen.getByRole('button', { name: 'Tool: Search the web' });
    fireEvent.click(button);
    const chosen = screen.getByRole('menuitemradio', { name: 'Search the web' });
    expect(chosen.getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(chosen);
    expect(screen.getByRole('menuitemradio', { name: /^Ask/ }).getAttribute('aria-checked')).toBe('false');
  });
});

describe('ChatInput, attachments and completion', () => {
  function Example({ onDismiss }: { onDismiss?: () => void }) {
    const [draft, setDraft] = useState('Who owns vol');
    return <ChatInput label="Ask" value={draft} onChange={setDraft} onSend={() => {}} completion={draft === 'Who owns vol' ? '-0a31f2' : undefined} onCompletionDismiss={onDismiss} attachments={<span>main.tf</span>} />;
  }

  it('shows what goes with the message above the text', () => {
    const { container } = render(<Example />);
    expect(container.querySelector('.lgd-chat-input__attachments')?.textContent).toBe('main.tf');
  });

  it('announces a completion, and Tab at the end of the text accepts it', () => {
    const { container } = render(<Example />);
    const box = screen.getByRole('textbox', { name: 'Ask' }) as HTMLTextAreaElement;
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('Suggestion: Who owns vol-0a31f2. Press Tab to accept, Escape to dismiss.');
    expect(container.querySelector('.lgd-chat-input__ghost')?.textContent).toBe('Who owns vol-0a31f2');
    box.setSelectionRange(box.value.length, box.value.length);
    const tab = fireEvent.keyDown(box, { key: 'Tab' });
    expect(tab).toBe(false); // The key was taken.
    expect(box.value).toBe('Who owns vol-0a31f2');
    // With nothing offered any more, Tab is left alone so focus can move on.
    expect(fireEvent.keyDown(box, { key: 'Tab' })).toBe(true);
  });

  it('leaves Tab alone when the caret is not at the end, and Escape dismisses', () => {
    const onDismiss = vi.fn();
    render(<Example onDismiss={onDismiss} />);
    const box = screen.getByRole('textbox', { name: 'Ask' }) as HTMLTextAreaElement;
    box.setSelectionRange(0, 0);
    expect(fireEvent.keyDown(box, { key: 'Tab' })).toBe(true);
    expect(box.value).toBe('Who owns vol');
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe('input simulations, the composer', () => {
  it('Tool switching: the tool is chosen before sending and says where the question goes', () => {
    render(<ToolSwitching play />);
    expect(screen.getByText('Uses the last scan. Nothing leaves Terra One.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tool: Ask' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: /^Search the web/ }));
    expect(screen.getByText(/Your question leaves Terra One/)).toBeTruthy();
    const box = screen.getByRole('textbox', { name: 'Search the web' });
    fireEvent.change(box, { target: { value: 'EBS pricing when unattached' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(within(screen.getAllByRole('article')[0]).getByText('Search the web')).toBeTruthy();
  });

  it('Multimodal input: every attachment can be removed, and the answer names what it read', () => {
    render(<MultimodalInput />);
    expect(screen.getByText('2 files go with this message. The assistant reads all of each one.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove access-log.csv, 24 KB' }));
    expect(screen.getByText('1 file goes with this message. The assistant reads all of each one.')).toBeTruthy();
    vi.useFakeTimers();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
    // Sources are named once the answer is whole.
    for (let step = 0; step < 100; step += 1) act(() => void vi.advanceTimersByTime(50));
    vi.useRealTimers();
    const [question, answer] = screen.getAllByRole('article');
    expect(question.textContent).toContain('bucket-policy.png');
    expect(within(answer).getByText('bucket-policy.png')).toBeTruthy();
    expect(within(answer).queryByText('access-log.csv')).toBeNull();
  });

  it('Context chips: the chips are the whole context, and the menu holds what is left', () => {
    render(<ContextChips />);
    expect(screen.getByText('The assistant will read 2 sources, and nothing else.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove CloudTrail, last 30 days' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add context' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toContain('CloudTrail, last 30 daysWho created and changed it.');
    expect(screen.getByRole('menuitem', { name: /My other chats/ }).getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByRole('menuitem', { name: /^main\.tf/ }));
    vi.useFakeTimers();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
    // The answer arrives a word at a time.
    for (let step = 0; step < 100; step += 1) act(() => void vi.advanceTimersByTime(50));
    vi.useRealTimers();
    expect(screen.getAllByRole('article')[1].textContent).toContain('Add CloudTrail to see who created it.');
  });

  it('Prompt starters: a starter fills the box without sending, and they step aside after the first message', () => {
    render(<PromptStarters />);
    fireEvent.click(screen.getByRole('button', { name: 'Who most likely owns vol-0a31f2?' }));
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(box.value).toBe('Who most likely owns vol-0a31f2?');
    expect(screen.queryByRole('log')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Change it or press Send.');
    fireEvent.click(screen.getByRole('button', { name: 'Show others' }));
    expect(screen.getByRole('button', { name: 'Which resources are public?' })).toBeTruthy();
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(screen.queryByRole('group', { name: 'Try one' })).toBeNull();
  });

  it('Smart autocomplete: completes only to one real thing, never a guess', () => {
    expect(completionFor('Who owns vol')).toEqual({ rest: '-0a31f2', kind: 'resource' });
    expect(completionFor('Ask da')).toEqual({ rest: 'na Okafor', kind: 'person' });
    // One letter is too little, an unknown word matches nothing, and a finished name has nothing left to add.
    expect(completionFor('v')).toBeNull();
    expect(completionFor('Who owns xyz')).toBeNull();
    expect(completionFor('Who owns vol-0a31f2')).toBeNull();
    render(<SmartAutocomplete />);
    expect(screen.getByText('Completes to a resource in your workspace. Keep typing to ignore it.')).toBeTruthy();
  });
});
