import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ChatInput, CommandBar } from '@legend-ui/react';
import { CommandBarPattern } from '../../../patterns/examples/inputs/CommandBarPattern';
import { ContextMentions, mentionedIn, mentionsFor } from '../../../patterns/examples/inputs/ContextMentions';
import { PredictiveType, endingFor } from '../../../patterns/examples/inputs/PredictiveType';
import { SlashCommands, commandsFor } from '../../../patterns/examples/inputs/SlashCommands';

describe('ChatInput, suggestions', () => {
  const list = [
    { id: 'owner', label: '/owner', detail: 'Who owns a resource' },
    { id: 'cost', label: '/cost' },
  ];

  function Example({ onSend, onDismiss }: { onSend: () => void; onDismiss?: () => void }) {
    const [draft, setDraft] = useState('/');
    return (
      <ChatInput
        label="Ask"
        value={draft}
        onChange={setDraft}
        onSend={onSend}
        suggestions={draft === '/' ? list : []}
        suggestionsLabel="Commands"
        onSuggestionPick={(id) => setDraft(`/${id} `)}
        onSuggestionsDismiss={onDismiss}
      />
    );
  }

  it('is a listbox tied to the text, moved through with the arrow keys while focus stays put', () => {
    render(<Example onSend={() => {}} />);
    const box = screen.getByRole('textbox', { name: 'Ask' });
    const options = within(screen.getByRole('listbox', { name: 'Commands' })).getAllByRole('option');
    expect(box.getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id);
    expect(box.getAttribute('aria-activedescendant')).toBe(options[0].id);
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(box.getAttribute('aria-activedescendant')).toBe(options[1].id);
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(box.getAttribute('aria-activedescendant')).toBe(options[0].id);
    expect(screen.getByText('Commands: 2 choices. Arrow keys to move, Enter to choose, Escape to close.')).toBeTruthy();
  });

  it('Enter picks from the list and does not send; once the list is gone, Enter sends', () => {
    const onSend = vi.fn();
    render(<Example onSend={onSend} />);
    const box = screen.getByRole('textbox', { name: 'Ask' }) as HTMLTextAreaElement;
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('/cost ');
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(box.hasAttribute('aria-activedescendant')).toBe(false);
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSend).toHaveBeenCalledOnce();
  });

  it('a press picks too, and Escape asks to close the list', () => {
    const onDismiss = vi.fn();
    render(<Example onSend={() => {}} onDismiss={onDismiss} />);
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('option', { name: /^\/owner/ }));
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('/owner ');
  });
});

describe('CommandBar', () => {
  const groups = [
    { heading: 'Go to', items: [{ id: 'vol', label: 'vol-0a31f2', detail: 'EBS volume' }, { id: 'cost', label: 'Cost report' }] },
    { heading: 'Actions', items: [{ id: 'scan', label: 'Start a scan', shortcut: 'Ctrl S' }] },
  ];

  function Example({ onPick }: { onPick: (id: string, query: string) => void }) {
    const [open, setOpen] = useState(true);
    return (
      <CommandBar open={open} onClose={() => setOpen(false)} label="Search" groups={groups} onPick={onPick} fallback={{ id: 'ask', label: (query) => `Ask: "${query}"` }} />
    );
  }

  it('filters as you type, moves with the arrow keys and runs the marked item on Enter', () => {
    const onPick = vi.fn();
    render(<Example onPick={onPick} />);
    const field = screen.getByRole('combobox', { name: 'Search' });
    expect(document.activeElement).toBe(field);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(screen.getByRole('group', { name: 'Actions' })).toBeTruthy();
    fireEvent.change(field, { target: { value: 'sc' } });
    // "Start a scan" matches, and the fallback is offered after it.
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Start a scanCtrl S', 'Ask: "sc"']);
    fireEvent.keyDown(field, { key: 'ArrowDown' });
    expect(field.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1].id);
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onPick).toHaveBeenCalledWith('scan', 'sc');
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('says so when nothing matches and there is nothing to fall back on', () => {
    render(<CommandBar open onClose={() => {}} label="Search" groups={groups} onPick={() => {}} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'zzz' } });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toBe('Nothing matches. Try a shorter word.');
    expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe('false');
  });
});

describe('input simulations, typing shortcuts', () => {
  it('Slash commands: the list narrows, an unknown command is called out, and a pick does not send', () => {
    expect(commandsFor('/').map((command) => command.id)).toEqual(['owner', 'cost', 'explain', 'draft']);
    expect(commandsFor('/co').map((command) => command.id)).toEqual(['cost']);
    expect(commandsFor('/cost vol')).toEqual([]);
    expect(commandsFor('what / means')).toEqual([]);
    render(<SlashCommands />);
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('/owner ');
    expect(screen.queryByRole('log')).toBeNull();
    expect(screen.getByText('/owner takes a resource: type its name, then press Enter.')).toBeTruthy();
    fireEvent.change(box, { target: { value: '/delete' } });
    expect(screen.getByText(/There is no command called \/delete\./)).toBeTruthy();
  });

  it('Context mentions: a mention becomes a chip, and only real things count', () => {
    expect(mentionsFor('Check @ma').map((thing) => thing.id)).toEqual(['main.tf', 'cost-report-march.csv']);
    expect(mentionsFor('mail me@example')).toEqual([]);
    expect(mentionedIn('Does @main.tf define @vol-0a31f2?').map((thing) => thing.id)).toEqual(['vol-0a31f2', 'main.tf']);
    expect(mentionedIn('Ask @nobody about @main.tfx')).toEqual([]);
    const { container } = render(<ContextMentions />);
    const chips = () => [...container.querySelectorAll('.lgd-chat-input__attachments .lgd-tag')].map((chip) => chip.textContent);
    expect(chips()).toEqual(['main.tf']);
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('Does @main.tf still define @vol-0a31f2 ');
    expect(chips()).toEqual(['vol-0a31f2', 'main.tf']);
    expect(screen.getByText(/The assistant will read the 2 things you mentioned\./)).toBeTruthy();
  });

  it('Predictive type: a guess needs a few characters, follows the typing, and can be turned off', () => {
    expect(endingFor('Who')).toBe('');
    expect(endingFor('Who owns')).toBe(' vol-0a31f2?');
    expect(endingFor('Who owns vol')).toBe('-0a31f2?');
    expect(endingFor('Who owns the')).toBe('');
    const { container } = render(<PredictiveType />);
    expect(container.querySelector('.lgd-chat-input__ghost')?.textContent).toBe('Who owns vol-0a31f2?');
    fireEvent.click(screen.getByRole('switch', { name: 'Suggest the rest of my sentence as I type' }));
    expect(container.querySelector('.lgd-chat-input__ghost')).toBeNull();
    expect(screen.getByText('Suggestions are off. Nothing is offered as you type.')).toBeTruthy();
  });

  it('Command bar: opens from its button or Ctrl+K, and asking the assistant is its own last item', () => {
    render(<CommandBarPattern />);
    expect(screen.queryByRole('combobox')).toBeNull();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const field = screen.getByRole('combobox', { name: 'Search or run a command' });
    fireEvent.change(field, { target: { value: 'who owns the bucket' } });
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain('Ask the assistant: "who owns the bucket"');
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(screen.getByRole('status').textContent).toContain('Asked the assistant: "who owns the bucket"');
    fireEvent.click(screen.getByRole('button', { name: 'Search or run a command' }));
    fireEvent.click(screen.getByRole('option', { name: /^Archive a resource/ }));
    expect(screen.getByRole('status').textContent).toContain('Nothing is archived until you choose one and confirm.');
  });
});
