import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  AiLabel,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Field,
  LeadList,
  LeadRow,
  Meter,
  Note,
  Page,
  PageHead,
  Row,
  RowList,
  Section,
  Segments,
  SelectionBar,
  StatusTile,
  TabPanel,
  Tabs,
  TextArea,
  TileGroup,
  initials,
} from '@legend-ui/react';

describe('Button', () => {
  it('is a secondary, non-submitting button by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.getAttribute('type')).toBe('button');
    expect(button.className).toContain('lgd-button--secondary');
  });

  it('applies the kind and forwards clicks', () => {
    const onClick = vi.fn();
    render(
      <Button kind="primary" onClick={onClick}>
        Confirm owner
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Confirm owner' });
    fireEvent.click(button);
    expect(button.className).toContain('lgd-button--primary');
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('Badge', () => {
  it('defaults to neutral and carries its tone as a class', () => {
    const { rerender } = render(<Badge>Waiting</Badge>);
    expect(screen.getByText('Waiting').className).toContain('lgd-badge--neutral');
    rerender(<Badge tone="critical">Public</Badge>);
    expect(screen.getByText('Public').className).toContain('lgd-badge--critical');
  });
});

describe('AiLabel', () => {
  it('reads as "AI generated"', () => {
    const { container } = render(<AiLabel />);
    expect(container.textContent).toBe('AI generated');
  });
});

describe('Page, PageHead, Section, Card', () => {
  it('builds the page skeleton with one h1 and labelled sections', () => {
    render(
      <Page>
        <PageHead eyebrow="Terra One" title="Unowned resources" lede="4 resources have no owner." />
        <Section heading="Needs an owner">
          <Card>Content</Card>
        </Section>
      </Page>,
    );
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Needs an owner' })).toBeTruthy();
  });

  it('labels an AI section and marks it with data-ai', () => {
    render(
      <Section heading="Suggested owner" ai>
        <p>Dana Okafor</p>
      </Section>,
    );
    const region = screen.getByRole('region', { name: 'Suggested owner' });
    expect(region.hasAttribute('data-ai')).toBe(true);
    expect(region.querySelector('.lgd-ai-label')).toBeTruthy();
  });

  it('renders a flush card as the element asked for', () => {
    const { container } = render(
      <Card as="article" flush>
        Rows
      </Card>,
    );
    const card = container.querySelector('article');
    expect(card?.className).toContain('lgd-card--flush');
  });
});

describe('Row and LeadRow', () => {
  it('renders a list and makes a pressable row a button', () => {
    const onPress = vi.fn();
    render(
      <RowList label="Resources">
        <Row name="vol-0a31f2" detail="EBS volume" meta="$412 a month" onPress={onPress} />
        <Row name="db-replica-7" href="/db-replica-7" />
        <Row name="static" />
      </RowList>,
    );
    expect(screen.getByRole('list', { name: 'Resources' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'vol-0a31f2' }));
    expect(onPress).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'db-replica-7' }).getAttribute('href')).toBe('/db-replica-7');
  });

  it('pairs a lead with its text as dt and dd', () => {
    const { container } = render(
      <LeadList>
        <LeadRow lead="Tags">cost-centre: payments</LeadRow>
      </LeadList>,
    );
    expect(container.querySelector('dl dt')?.textContent).toBe('Tags');
    expect(container.querySelector('dl dd')?.textContent).toBe('cost-centre: payments');
  });
});

describe('Segments', () => {
  it('is a radio group that reports the chosen value', () => {
    const onChange = vi.fn();
    render(
      <Segments
        label="Show"
        options={[
          { value: 'all', label: 'All' },
          { value: 'mine', label: 'Mine' },
        ]}
        value="all"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Show' })).toBeTruthy();
    expect((screen.getByRole('radio', { name: 'All' }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Mine' }));
    expect(onChange).toHaveBeenCalledWith('mine');
  });
});

describe('Tabs', () => {
  function Example() {
    const [tab, setTab] = useState('evidence');
    return (
      <>
        <Tabs
          id="r"
          label="Resource"
          items={[
            { value: 'evidence', label: 'Evidence' },
            { value: 'history', label: 'History' },
          ]}
          value={tab}
          onChange={setTab}
        />
        <TabPanel tabsId="r" value="evidence" selected={tab === 'evidence'}>
          Clues
        </TabPanel>
        <TabPanel tabsId="r" value="history" selected={tab === 'history'}>
          Events
        </TabPanel>
      </>
    );
  }

  it('links tabs to panels and uses a roving tabindex', () => {
    render(<Example />);
    const evidence = screen.getByRole('tab', { name: 'Evidence' });
    const history = screen.getByRole('tab', { name: 'History' });
    expect(evidence.getAttribute('aria-selected')).toBe('true');
    expect(evidence.tabIndex).toBe(0);
    expect(history.tabIndex).toBe(-1);
    expect(screen.getByRole('tabpanel', { name: 'Evidence' }).textContent).toBe('Clues');
  });

  it('moves with the arrow keys, Home and End', () => {
    render(<Example />);
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Evidence' }), { key: 'ArrowRight' });
    const history = screen.getByRole('tab', { name: 'History' });
    expect(history.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(history);
    expect(screen.getByRole('tabpanel', { name: 'History' }).textContent).toBe('Events');
    fireEvent.keyDown(history, { key: 'Home' });
    expect(screen.getByRole('tab', { name: 'Evidence' }).getAttribute('aria-selected')).toBe('true');
  });
});

describe('Field and TextArea', () => {
  it('labels the input and ties the hint to it', () => {
    render(<Field label="Owner's email" hint="We send one message." />);
    const input = screen.getByLabelText("Owner's email");
    const hint = document.getElementById(input.getAttribute('aria-describedby')!);
    expect(hint?.textContent).toBe('We send one message.');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('marks the input invalid and replaces the hint with the error', () => {
    render(<Field label="Owner's email" hint="Hint" error="Add the part after the @." />);
    const input = screen.getByLabelText("Owner's email");
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)?.textContent).toBe('Add the part after the @.');
    expect(screen.queryByText('Hint')).toBeNull();
  });

  it('uses a hidden label as the placeholder', () => {
    render(<Field label="Search resources" hideLabel />);
    expect(screen.getByLabelText('Search resources').getAttribute('placeholder')).toBe('Search resources');
  });

  it('keeps the TextArea label inside the box', () => {
    const { container } = render(<TextArea label="Reason for the change" />);
    expect(screen.getByLabelText('Reason for the change').tagName).toBe('TEXTAREA');
    expect(container.querySelector('.lgd-textarea label')).toBeTruthy();
  });
});

describe('Checkbox', () => {
  it('toggles and keeps a hidden label as its name', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Select vol-0a31f2" hideLabel onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select vol-0a31f2' }));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('sets the indeterminate state', () => {
    render(<Checkbox label="Select all" indeterminate readOnly />);
    expect((screen.getByRole('checkbox') as HTMLInputElement).indeterminate).toBe(true);
  });
});

describe('SelectionBar', () => {
  it('renders nothing with nothing selected', () => {
    const { container } = render(
      <SelectionBar count={0} onClear={() => {}}>
        <Button>Ask</Button>
      </SelectionBar>,
    );
    expect(container.innerHTML).toBe('');
  });

  it('shows the count, the main action and "Other actions"', () => {
    const onClear = vi.fn();
    render(
      <SelectionBar count={2} onClear={onClear} otherActions={<Button>Snooze</Button>}>
        <Button kind="primary">Ask suggested owners</Button>
      </SelectionBar>,
    );
    expect(screen.getByRole('region', { name: 'Selection' })).toBeTruthy();
    expect(screen.getByText('2 selected')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Other actions' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});

describe('Meter', () => {
  it('exposes the range, the value and its text', () => {
    render(<Meter label="Resources with an owner" value={38} max={42} valueText="38 of 42" />);
    const meter = screen.getByRole('meter', { name: 'Resources with an owner' });
    expect(meter.getAttribute('aria-valuenow')).toBe('38');
    expect(meter.getAttribute('aria-valuemax')).toBe('42');
    expect(meter.getAttribute('aria-valuetext')).toBe('38 of 42');
    expect(screen.getByText('38 of 42')).toBeTruthy();
  });

  it('clamps the fill to the range', () => {
    render(<Meter label="Load" value={140} />);
    expect(screen.getByRole('meter').style.getPropertyValue('--lgd-meter-fraction')).toBe('1');
  });
});

describe('Avatar', () => {
  it('takes initials from the first and last word', () => {
    expect(initials('Dana Okafor')).toBe('DO');
    expect(initials('Ana María de Souza')).toBe('AS');
    expect(initials('platform')).toBe('P');
  });

  it('is hidden beside a name and announced when standalone', () => {
    const { container, rerender } = render(<Avatar name="Dana Okafor" />);
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
    rerender(<Avatar name="Dana Okafor" standalone />);
    expect(screen.getByRole('img', { name: 'Dana Okafor' }).textContent).toBe('DO');
  });
});

describe('Note', () => {
  it('shows a plain-words title and can be an alert', () => {
    render(
      <Note tone="critical" title="3 of 12 owners were not notified" role="alert">
        Try again in a minute.
      </Note>,
    );
    const note = screen.getByRole('alert');
    expect(note.className).toContain('lgd-note--critical');
    expect(note.textContent).toContain('3 of 12 owners were not notified');
  });
});

describe('StatusTile and TileGroup', () => {
  it('names a tile with its label and health', () => {
    render(
      <TileGroup label="eu-west-1">
        <StatusTile label="db-01">01</StatusTile>
        <StatusTile label="db-07" tone="critical">
          07
        </StatusTile>
      </TileGroup>,
    );
    expect(screen.getByRole('group', { name: 'eu-west-1' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'db-01, healthy' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'db-07, critical' }).className).toContain('lgd-status-tile--critical');
  });

  it('becomes a button when it can be pressed', () => {
    const onPress = vi.fn();
    render(
      <StatusTile label="db-02" tone="caution" onPress={onPress}>
        02
      </StatusTile>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'db-02, needs a look' }));
    expect(onPress).toHaveBeenCalledOnce();
  });
});
