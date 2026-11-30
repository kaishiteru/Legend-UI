import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Meter,
  Notification,
  NotificationList,
  StatusSheet,
  Steps,
  Tabs,
  TopNav,
  TreeView,
  type TreeNode,
} from '@legend-ui/react';

describe('TopNav', () => {
  const links = [
    { label: 'Resources', href: '/resources' },
    { label: 'Owners', href: '/owners' },
  ];

  it('links the brand and marks the current page', () => {
    render(<TopNav brand="Terra One" links={links} current="/owners" />);
    expect(screen.getByRole('link', { name: 'Terra One' }).getAttribute('href')).toBe('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('Owners');
  });

  it('opens the links and actions in a sheet from the menu button', () => {
    render(<TopNav brand="Terra One" links={links} current="/owners" actions={<Button>Settings</Button>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const sheet = screen.getByRole('dialog', { name: 'Menu' });
    expect(sheet.querySelectorAll('a')).toHaveLength(2);
    expect(sheet.querySelector('[aria-current="page"]')?.textContent).toBe('Owners');
    expect(screen.getAllByRole('button', { name: 'Settings' }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('link', { name: 'Resources' }).at(-1)!);
    expect(sheet.hasAttribute('open')).toBe(false);
  });
});

describe('Tabs kind', () => {
  it('adds the contained style only when asked', () => {
    const items = [{ value: 'a', label: 'A' }];
    const { rerender } = render(<Tabs id="t" label="T" items={items} value="a" onChange={() => {}} />);
    expect(screen.getByRole('tablist').className).not.toContain('lgd-tabs--contained');
    rerender(<Tabs id="t" label="T" items={items} value="a" onChange={() => {}} kind="contained" />);
    expect(screen.getByRole('tablist').className).toContain('lgd-tabs--contained');
  });
});

describe('Steps', () => {
  it('marks the current step and announces the others as done or to do', () => {
    render(<Steps label="Claim" current={1} steps={[{ label: 'Find' }, { label: 'Suggest' }, { label: 'Confirm' }]} />);
    const items = screen.getByRole('list', { name: 'Claim' }).querySelectorAll('li');
    expect(items).toHaveLength(3);
    expect(items[0].textContent).toBe('Done: Find');
    expect(items[1].getAttribute('aria-current')).toBe('step');
    expect(items[1].textContent).toBe('2Suggest');
    expect(items[2].textContent).toBe('3To do: Confirm');
  });

  it('shows every step done once current passes the end', () => {
    const { container } = render(<Steps label="Claim" current={2} steps={[{ label: 'Find' }, { label: 'Suggest' }]} />);
    expect(container.querySelectorAll('.lgd-step--done')).toHaveLength(2);
    expect(container.querySelector('[aria-current]')).toBeNull();
  });
});

describe('TreeView', () => {
  const items: TreeNode[] = [
    {
      id: 'prod',
      label: 'production',
      children: [
        { id: 'eu', label: 'eu-west-1', children: [{ id: 'vol', label: 'vol-0a31f2', meta: '$412' }] },
        { id: 'us', label: 'us-east-1' },
      ],
    },
    { id: 'staging', label: 'staging' },
  ];

  function Example({ onSelect }: { onSelect?: (id: string) => void }) {
    const [selected, setSelected] = useState('prod');
    return (
      <TreeView
        label="Resources"
        items={items}
        selected={selected}
        onSelect={(id) => {
          setSelected(id);
          onSelect?.(id);
        }}
      />
    );
  }

  const item = (name: string) => screen.getByRole('treeitem', { name });
  const key = (name: string, k: string) => fireEvent.keyDown(item(name), { key: k });

  it('is a labelled tree with levels and one tab stop on the selected item', () => {
    render(<Example />);
    expect(screen.getByRole('tree', { name: 'Resources' })).toBeTruthy();
    expect(item('production').getAttribute('aria-level')).toBe('1');
    expect(item('production').getAttribute('aria-expanded')).toBe('false');
    expect(item('production').tabIndex).toBe(0);
    expect(item('staging').tabIndex).toBe(-1);
    expect(item('staging').hasAttribute('aria-expanded')).toBe(false);
  });

  it('opens with Right, steps in, steps out with Left and closes', () => {
    render(<Example />);
    item('production').focus();
    key('production', 'ArrowRight');
    expect(item('production').getAttribute('aria-expanded')).toBe('true');
    key('production', 'ArrowRight');
    expect(document.activeElement).toBe(item('eu-west-1'));
    expect(item('eu-west-1').getAttribute('aria-level')).toBe('2');
    key('eu-west-1', 'ArrowLeft');
    expect(document.activeElement).toBe(item('production'));
    key('production', 'ArrowLeft');
    expect(item('production').getAttribute('aria-expanded')).toBe('false');
  });

  it('moves with Up, Down, Home, End and the first letter', () => {
    render(<Example />);
    item('production').focus();
    key('production', 'ArrowRight');
    key('production', 'ArrowDown');
    expect(document.activeElement).toBe(item('eu-west-1'));
    key('eu-west-1', 'End');
    expect(document.activeElement).toBe(item('staging'));
    key('staging', 'Home');
    expect(document.activeElement).toBe(item('production'));
    key('production', 'u');
    expect(document.activeElement).toBe(item('us-east-1'));
    key('us-east-1', 'ArrowUp');
    expect(document.activeElement).toBe(item('eu-west-1'));
  });

  it('selects with Enter and with a click, and names items by their label only', () => {
    const onSelect = vi.fn();
    render(<Example onSelect={onSelect} />);
    item('production').focus();
    key('production', 'End');
    key('staging', 'Enter');
    expect(onSelect).toHaveBeenLastCalledWith('staging');
    expect(item('staging').getAttribute('aria-selected')).toBe('true');
    fireEvent.click(item('production'));
    expect(onSelect).toHaveBeenLastCalledWith('prod');
    // Opened, its name is still its own label, not its children's.
    expect(item('production').getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('treeitem', { name: 'production' })).toBeTruthy();
  });
});

describe('Notification', () => {
  it('lists notifications, announces unread ones and names the dismiss button', () => {
    const onDismiss = vi.fn();
    render(
      <NotificationList label="Notifications">
        <Notification title="Owner confirmed" time="2 min ago" unread onDismiss={onDismiss} />
        <Notification tone="critical" title="3 owners were not notified" />
      </NotificationList>,
    );
    const list = screen.getByRole('list', { name: 'Notifications' });
    const [first, second] = list.querySelectorAll('li');
    expect(first.textContent).toContain('Unread: Owner confirmed');
    expect(second.className).toContain('lgd-notification--critical');
    expect(second.querySelector('button')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss: Owner confirmed' }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe('StatusSheet', () => {
  it('is a dialog for success and closes on Done', () => {
    const onClose = vi.fn();
    render(
      <StatusSheet open tone="success" title="All resources have an owner" onClose={onClose}>
        Everyone was told.
      </StatusSheet>,
    );
    const sheet = screen.getByRole('dialog', { name: 'All resources have an owner' });
    expect(sheet.textContent).toContain('Done. Everyone was told.');
    const done = screen.getByRole('button', { name: 'Done' });
    expect(done.className).toContain('lgd-button--primary');
    fireEvent.click(done);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('is an alert dialog when it failed, and the close button steps back for the action', () => {
    render(
      <StatusSheet open tone="critical" title="Import failed" onClose={() => {}} closeLabel="Close" action={<Button kind="primary">Try again</Button>}>
        Renew the credentials.
      </StatusSheet>,
    );
    expect(screen.getByRole('alertdialog', { name: 'Import failed' }).textContent).toContain('Failed.');
    const close = screen.getAllByRole('button', { name: 'Close' }).find((button) => button.textContent === 'Close')!;
    expect(close.className).toContain('lgd-button--secondary');
  });
});

describe('Meter ring', () => {
  it('keeps the meter role and writes the value in the ring', () => {
    const { container } = render(<Meter shape="ring" label="Owned" value={90} valueText="90%" />);
    const meter = screen.getByRole('meter', { name: 'Owned' });
    expect(meter.getAttribute('aria-valuenow')).toBe('90');
    expect(meter.getAttribute('aria-valuetext')).toBe('90%');
    expect(container.querySelector('svg')).toBeTruthy();
    expect(screen.getByText('90%')).toBeTruthy();
  });
});
