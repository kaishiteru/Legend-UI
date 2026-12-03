import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CodeBlock, Flow, NewPart } from '@legend-ui/react';
import { ConditionalLogic } from '../../../patterns/examples/agents/ConditionalLogic';
import { Marketplace } from '../../../patterns/examples/agents/Marketplace';
import { MultiStepForm } from '../../../patterns/examples/agents/MultiStepForm';
import { PerformanceMetrics } from '../../../patterns/examples/agents/PerformanceMetrics';
import { ScheduledTasks } from '../../../patterns/examples/agents/ScheduledTasks';
import { Versioning } from '../../../patterns/examples/agents/Versioning';
import { WorkflowBuilder } from '../../../patterns/examples/agents/WorkflowBuilder';

describe('Flow', () => {
  it('is nested ordered lists that say each node’s kind and each branch’s answer', () => {
    render(
      <Flow
        label="Deal with a resource"
        nodes={[
          { id: 't', kind: 'trigger', label: 'A resource has no owner' },
          {
            id: 'c',
            kind: 'condition',
            label: 'Costs more than $100?',
            mark: 'Goes here',
            branches: [
              { label: 'Yes', nodes: [{ id: 'a', label: 'Ask the owner', tool: 'Slack' }] },
              { label: 'No', nodes: [{ id: 'b', label: 'Archive it' }] },
            ],
          },
        ]}
      />,
    );
    const flow = screen.getByRole('list', { name: 'Deal with a resource' });
    expect(flow.tagName).toBe('OL');
    expect(flow.querySelector(':scope > li')!.textContent).toBe('Starts whenA resource has no owner');
    expect(screen.getByText('Goes here')).toBeTruthy();
    expect(within(screen.getByRole('list', { name: 'If yes' })).getByRole('listitem').textContent).toBe('ThenSlackAsk the owner');
    expect(within(screen.getByRole('list', { name: 'If no' })).getByRole('listitem').textContent).toBe('ThenArchive it');
  });
});

describe('agent simulations, building and running', () => {
  const labels = () => [...document.querySelectorAll('.lgd-flow__label')].map((label) => label.textContent);

  it('Workflow builder: steps move, are added and removed with buttons, and each change is said', () => {
    render(<WorkflowBuilder />);
    expect(screen.getByRole('button', { name: 'Move "Suggest the most likely owner" up' }).getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Move "Ask them to confirm" up' }));
    expect(labels().slice(1, 3)).toEqual(['Ask them to confirm', 'Suggest the most likely owner']);
    expect(screen.getByText('Moved "Ask them to confirm" up. It is now step 1 of 3.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add step' }));
    expect(labels()).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: 'Remove "Record the answer on the resource"' }));
    expect(labels()).not.toContain('Record the answer on the resource');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(labels()).toContain('Record the answer on the resource');
  });

  it('Conditional logic: the marked path follows the case and the condition', () => {
    render(<ConditionalLogic />);
    const marked = () => [...document.querySelectorAll('.lgd-flow__node--marked .lgd-flow__label')].map((label) => label.textContent);
    expect(marked()).toContain('Ask the suggested owner');
    expect(marked()).not.toContain('Archive it');
    fireEvent.change(screen.getByRole('combobox', { name: 'Try it on' }), { target: { value: 'fn-resize-thumbs' } });
    expect(marked()).toContain('Archive it');
    expect(screen.getByRole('status').textContent).toContain('would take the "No" path');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } });
    expect(marked()).toContain('Ask the suggested owner');
  });

  it('Scheduled tasks: every task says its next run or that it is paused, and a new one says its first run', () => {
    render(<ScheduledTasks />);
    expect(screen.getByText('Every day at 09:00. Next run: Tomorrow at 09:00.')).toBeTruthy();
    expect(screen.getByText(/Paused: it will not run\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('switch', { name: 'Run on schedule: Scan for unowned resources' }));
    expect(screen.getAllByText(/Paused: it will not run\./)).toHaveLength(2);
    fireEvent.change(screen.getByRole('textbox', { name: 'What should the agent do' }), { target: { value: 'Check for public buckets' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Repeat' }), { target: { value: 'weekly' } });
    expect(screen.getByText('First run: monday at 09:00.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Schedule it' }));
    expect(screen.getByText('Every Monday at 09:00. Next run: Monday at 09:00.')).toBeTruthy();
  });

  it('Multi-step form: the second step depends on the first answer, and the review is editable AI text', () => {
    render(<MultiStepForm initialStep={0} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Find owners for unowned resources' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('radiogroup', { name: 'Which accounts should it look in?' })).toBeTruthy();
    expect(screen.queryByRole('slider')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    const told = screen.getByRole('textbox', { name: 'What the agent will be told' }) as HTMLTextAreaElement;
    expect(told.value).toContain('in production');
    expect(told.closest('[data-ai]')!.querySelector('.lgd-ai-label')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Create the agent' }));
    expect(screen.getByRole('status').textContent).toBe('Agent created. It is switched off until you start it.');
  });

  it('Performance metrics: under target it says by how much, and green waits for the target', () => {
    const { container } = render(<PerformanceMetrics />);
    expect(screen.getByText('1 point under the 95% target')).toBeTruthy();
    expect(container.querySelector('.lgd-metric__change--success')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '7 days' }));
    expect(screen.getByText('Target of 95% reached')).toBeTruthy();
    expect(container.querySelector('.lgd-metric__change--success')).toBeTruthy();
  });

  it('Versioning: no winner on too few runs, and switching can be undone', () => {
    render(<Versioning />);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '5' } });
    expect(screen.getByText(/too few to tell the versions apart/)).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Make v2.2 the default' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '25' } });
    fireEvent.click(screen.getByRole('button', { name: 'Make v2.2 the default' }));
    expect(screen.getByText(/v2\.2 is the default for every run\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Make v2.2 the default' })).toBeTruthy();
  });

  it('Marketplace: installing goes through the limits first', () => {
    render(<Marketplace />);
    fireEvent.click(screen.getByRole('button', { name: 'Install Snapshot sweeper' }));
    const sheet = screen.getByRole('dialog', { name: 'Install Snapshot sweeper?' });
    expect(sheet.textContent).toContain("Deleting can't be undone");
    expect(screen.queryByRole('button', { name: 'Remove Snapshot sweeper' })).toBeNull();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Install with these limits' }));
    expect(screen.getByRole('button', { name: 'Remove Snapshot sweeper' })).toBeTruthy();
  });
});

describe('NewPart', () => {
  it('carries its label where tools can read it and adds nothing people see or hear', () => {
    const { container } = render(
      <NewPart as="span" name="shortcut-hint" base="Tag" job="Show which keys run a command" why="No component shows keyboard keys" className="x-shortcut">
        <kbd>K</kbd>
      </NewPart>,
    );
    const part = container.firstElementChild as HTMLElement;
    expect(part.tagName).toBe('SPAN');
    expect(part.dataset).toMatchObject({ new: 'shortcut-hint', job: 'Show which keys run a command', why: 'No component shows keyboard keys', base: 'Tag' });
    expect(part.className).toBe('x-shortcut');
    expect(part.hasAttribute('role')).toBe(false);
    expect(part.textContent).toBe('K');
  });
});

describe('CodeBlock', () => {
  const code = '{\n  "Effect": "Allow",\n  "Principal": "*"\n}';

  it('is a named figure whose marked lines are read as changed, and it wraps by default', () => {
    const { container } = render(<CodeBlock label="Before" language="JSON" marked={[3]} code={code} />);
    expect(screen.getByRole('figure', { name: 'Before' })).toBeTruthy();
    const lines = [...container.querySelectorAll('.lgd-code-block__line')];
    expect(lines).toHaveLength(4);
    expect(lines[2].textContent).toBe('Changed:   "Principal": "*"\n');
    expect(lines[2].className).toContain('lgd-code-block__line--marked');
    expect(container.querySelector('pre')!.hasAttribute('tabindex')).toBe(false);
    expect(screen.getByText('JSON')).toBeTruthy();
  });

  it('copies the code and says so in the button, and a scrolling block can be reached from the keyboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<CodeBlock label="The command" wrap={false} code="aws s3api get-bucket-policy" />);
    expect(screen.getByRole('region', { name: 'The command' }).tabIndex).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Copy The command' }));
    expect(writeText).toHaveBeenCalledWith('aws s3api get-bucket-policy');
    expect(await screen.findByRole('button', { name: 'Copied The command' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('The command copied');
  });
});
