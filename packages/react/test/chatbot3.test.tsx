import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConversationTags } from '../../../patterns/examples/chatbot/ConversationTags';
import { ConversationTemplates } from '../../../patterns/examples/chatbot/ConversationTemplates';
import { ExportConversation, buildExport } from '../../../patterns/examples/chatbot/ExportConversation';
import { HistorySearch } from '../../../patterns/examples/chatbot/HistorySearch';
import { MessagePinning } from '../../../patterns/examples/chatbot/MessagePinning';

describe('chatbot simulations, organising', () => {
  it('History search: results show the matching line and its writer, and no match says what to try', () => {
    render(<HistorySearch />);
    expect(screen.getByText('3 of 4 chats mention "cost".')).toBeTruthy();
    expect(screen.getByText('Priya Raman: What does it cost?')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Checkout' }));
    expect(within(screen.getByRole('list', { name: 'Chats' })).getAllByRole('listitem')).toHaveLength(1);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search chats' }), { target: { value: 'kubernetes' } });
    expect(screen.getByText(/No chats match "kubernetes" in checkout\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear the search' }));
    expect(screen.getByText('4 chats, newest first.')).toBeTruthy();
  });

  it('Message pinning: a pin is listed, jumps focus to its message, and unpinning removes only the pin', () => {
    render(<MessagePinning play />);
    expect(screen.getByText(/Nothing is pinned\./)).toBeTruthy();
    const messages = screen.getAllByRole('article');
    fireEvent.click(within(messages[3]).getByRole('button', { name: 'Pin' }));
    expect(within(messages[3]).getByText('Pinned')).toBeTruthy();
    const pins = screen.getByRole('list', { name: 'Pinned messages' });
    expect(within(pins).getAllByRole('listitem')).toHaveLength(1);
    fireEvent.click(within(pins).getByRole('button', { name: 'Jump to' }));
    expect(document.activeElement).toBe(messages[3]);
    fireEvent.click(within(messages[3]).getByRole('button', { name: 'Unpin' }));
    expect(screen.queryByRole('list', { name: 'Pinned messages' })).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });

  it('Conversation tags: a suggestion is added only when pressed, and the list filters by label', () => {
    render(<ConversationTags play />);
    const labels = () => within(screen.getByRole('list', { name: 'Labels' })).getAllByRole('listitem').map((item) => item.textContent);
    expect(labels()).toEqual(['payments', 'ebs']);
    fireEvent.click(screen.getByRole('button', { name: 'Add owner-check' }));
    expect(labels()).toEqual(['payments', 'ebs', 'owner-check']);
    const input = screen.getByRole('textbox', { name: 'Labels' });
    fireEvent.change(input, { target: { value: 'Cost Review' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByText(/has spaces or capitals/)).toBeTruthy();
    fireEvent.change(screen.getByRole('combobox', { name: 'Show chats labelled' }), { target: { value: 'cost-review' } });
    expect(screen.getByText('2 of 4 chats are labelled cost-review.')).toBeTruthy();
  });

  it('Export: every format names the writer and marks AI messages; sources are optional', () => {
    const markdown = buildExport('md', true)!;
    expect(markdown).toContain('# Who owns vol-0a31f2');
    expect(markdown).toContain('**Assistant (AI), 09:14**');
    expect(markdown).toContain('Sources: CloudTrail, 3 March; Git blame, main.tf');
    expect(buildExport('md', false)).not.toContain('Sources:');
    const json = JSON.parse(buildExport('json', true)!);
    expect(json.messages[1]).toMatchObject({ from: 'Assistant', ai: true, sources: ['CloudTrail, 3 March', 'Git blame, main.tf'] });
    expect(json.messages[0].ai).toBe(false);
    expect(buildExport('pdf', true)).toBeNull();

    render(<ExportConversation play />);
    fireEvent.click(screen.getByRole('radio', { name: /^PDF/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Export this chat' }));
    expect(screen.getByRole('status').textContent).toContain('no PDF writer');
  });

  it('Templates: picking one fills the box without sending, and asks for the blanks', () => {
    render(<ConversationTemplates play />);
    const box = screen.getByRole('textbox', { name: 'Ask about your resources' }) as HTMLTextAreaElement;
    expect(box.value).toBe('');
    fireEvent.click(screen.getByRole('button', { name: /Explain a cost/ }));
    expect(box.value).toBe('Why did [resource] cost what it did last month? Break it down.');
    expect(screen.queryByRole('log')).toBeNull();
    expect(screen.getByText(/Replace the words in \[brackets\]/)).toBeTruthy();
    fireEvent.change(box, { target: { value: 'Why did db-replica-7 cost what it did last month?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save as a template' }));
    expect(within(screen.getByRole('list', { name: 'Templates' })).getAllByRole('listitem')).toHaveLength(4);
  });
});
