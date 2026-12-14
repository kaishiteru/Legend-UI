import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  AccordionItem,
  Breadcrumbs,
  Button,
  ButtonGroup,
  ConfirmSheet,
  DitherBackdrop,
  GlowBackdrop,
  PathBackdrop,
  Divider,
  Hero,
  LinkButton,
  Radio,
  RadioGroup,
  SearchBar,
  Select,
  Sheet,
  SideNav,
  Tag,
  Toggle,
} from '@legend-ui/react';

describe('Button size and LinkButton', () => {
  it('adds the compact class only for sm', () => {
    render(
      <>
        <Button>Default</Button>
        <Button size="sm">Compact</Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Default' }).className).not.toContain('lgd-button--sm');
    expect(screen.getByRole('button', { name: 'Compact' }).className).toContain('lgd-button--sm');
  });

  it('renders a real link that looks like a button', () => {
    render(
      <LinkButton href="/resources" kind="primary">
        Open resources
      </LinkButton>,
    );
    const link = screen.getByRole('link', { name: 'Open resources' });
    expect(link.getAttribute('href')).toBe('/resources');
    expect(link.className).toContain('lgd-button--primary');
  });
});

describe('ButtonGroup', () => {
  it('is a named group of separate buttons', () => {
    render(
      <ButtonGroup label="Page">
        <Button>Previous</Button>
        <Button>Next</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group', { name: 'Page' }).querySelectorAll('button')).toHaveLength(2);
  });
});

describe('Accordion', () => {
  function group(singleOpen: boolean) {
    return render(
      <Accordion singleOpen={singleOpen} defaultOpenItems={['a']}>
        <AccordionItem id="a" title="First">
          One
        </AccordionItem>
        <AccordionItem id="b" title="Second">
          Two
        </AccordionItem>
      </Accordion>,
    );
  }

  it('links each trigger to its region and starts with the default items open', () => {
    group(false);
    const first = screen.getByRole('button', { name: 'First' });
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(first.closest('h3')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'First' }).textContent).toBe('One');
    expect(screen.getByRole('button', { name: 'Second' }).getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById('b-panel')!.hidden).toBe(true);
  });

  it('keeps several open by default and one with singleOpen', () => {
    const many = group(false);
    fireEvent.click(screen.getByRole('button', { name: 'Second' }));
    expect(screen.getByRole('button', { name: 'First' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'Second' }).getAttribute('aria-expanded')).toBe('true');
    many.unmount();

    group(true);
    fireEvent.click(screen.getByRole('button', { name: 'Second' }));
    expect(screen.getByRole('button', { name: 'First' }).getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByRole('button', { name: 'Second' }).getAttribute('aria-expanded')).toBe('true');
  });

  it('works alone, uncontrolled and controlled', () => {
    const onOpenChange = vi.fn();
    render(
      <>
        <AccordionItem title="Alone" defaultOpen onOpenChange={onOpenChange}>
          Body
        </AccordionItem>
        <AccordionItem title="Held" open={false} onOpenChange={onOpenChange}>
          Body
        </AccordionItem>
        <AccordionItem title="Locked" disabled>
          Body
        </AccordionItem>
      </>,
    );
    const alone = screen.getByRole('button', { name: 'Alone' });
    fireEvent.click(alone);
    expect(alone.getAttribute('aria-expanded')).toBe('false');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    const held = screen.getByRole('button', { name: 'Held' });
    fireEvent.click(held);
    expect(held.getAttribute('aria-expanded')).toBe('false');
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    expect((screen.getByRole('button', { name: 'Locked' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('RadioGroup and Radio', () => {
  function Example({ error }: { error?: string }) {
    const [value, setValue] = useState('30');
    return (
      <RadioGroup label="Snooze for" value={value} onChange={setValue} hint="You can change this later." error={error}>
        <Radio value="7" label="7 days" />
        <Radio value="30" label="30 days" />
        <Radio value="90" label="90 days" disabled />
      </RadioGroup>
    );
  }

  it('is a named group whose radios share a name and report the choice', () => {
    render(<Example />);
    const group = screen.getByRole('radiogroup', { name: 'Snooze for' });
    expect(document.getElementById(group.getAttribute('aria-describedby')!)?.textContent).toBe('You can change this later.');
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(new Set(radios.map((radio) => radio.name)).size).toBe(1);
    expect(radios[1].checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: '7 days' }));
    expect(radios[0].checked).toBe(true);
    expect(radios[2].disabled).toBe(true);
  });

  it('marks the group invalid and shows the error', () => {
    render(<Example error="Choose 30 days or less." />);
    const group = screen.getByRole('radiogroup');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(group.getAttribute('aria-describedby')!)?.textContent).toBe('Choose 30 days or less.');
  });

  it('refuses a Radio with no group', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Radio value="x" label="Alone" />)).toThrow(/RadioGroup/);
    error.mockRestore();
  });
});

describe('Toggle', () => {
  it('is a switch named by its label', () => {
    const onChange = vi.fn();
    render(<Toggle label="Notify me when an owner answers" onChange={onChange} />);
    const toggle = screen.getByRole('switch', { name: 'Notify me when an owner answers' }) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledOnce();
  });
});

describe('Select', () => {
  it('labels a native select and ties the error to it', () => {
    render(
      <Select label="Region" defaultValue="us-east-1" error="Choose a region you have access to.">
        <option value="eu-west-1">eu-west-1</option>
        <option value="us-east-1">us-east-1</option>
      </Select>,
    );
    const select = screen.getByLabelText('Region') as HTMLSelectElement;
    expect(select.tagName).toBe('SELECT');
    expect(select.value).toBe('us-east-1');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(select.getAttribute('aria-describedby')!)?.textContent).toBe('Choose a region you have access to.');
  });
});

describe('SearchBar', () => {
  function Example({ onSearch }: { onSearch?: (value: string) => void }) {
    const [query, setQuery] = useState('');
    return <SearchBar label="Search resources" value={query} onChange={setQuery} onSearch={onSearch} />;
  }

  it('is a search landmark whose label is also the placeholder', () => {
    render(<Example />);
    expect(screen.getByRole('search', { name: 'Search resources' })).toBeTruthy();
    expect(screen.getByRole('searchbox', { name: 'Search resources' }).getAttribute('placeholder')).toBe('Search resources');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('clears and returns focus to the field', () => {
    render(<Example />);
    const input = screen.getByRole('searchbox', { name: 'Search resources' }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'vol' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
  });

  it('reports the query on Enter', () => {
    const onSearch = vi.fn();
    render(<Example onSearch={onSearch} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search resources' }), { target: { value: 'vol' } });
    fireEvent.submit(screen.getByRole('search'));
    expect(onSearch).toHaveBeenCalledWith('vol');
  });
});

describe('Divider', () => {
  it('is an hr, or a vertical separator', () => {
    const { container, rerender } = render(<Divider />);
    expect(container.querySelector('hr')).toBeTruthy();
    rerender(<Divider orientation="vertical" />);
    expect(screen.getByRole('separator').getAttribute('aria-orientation')).toBe('vertical');
  });
});

describe('Tag', () => {
  it('is plain text until it can be removed', () => {
    const onRemove = vi.fn();
    const { rerender } = render(<Tag>eu-west-1</Tag>);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Tag onRemove={onRemove}>eu-west-1</Tag>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove eu-west-1' }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});

describe('Breadcrumbs', () => {
  it('links every level but the current page', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Resources', href: '/resources' },
          { label: 'eu-west-1', href: '/resources/eu-west-1' },
          { label: 'vol-0a31f2', href: '/resources/eu-west-1/vol-0a31f2' },
        ]}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy();
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Resources', 'eu-west-1']);
    expect(screen.getByText('vol-0a31f2').getAttribute('aria-current')).toBe('page');
  });

  it('folds the middle levels into a menu when there are more than four', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Accounts', href: '/a' },
          { label: 'Payments', href: '/a/p' },
          { label: 'Production', href: '/a/p/prod' },
          { label: 'Volumes', href: '/a/p/prod/v' },
          { label: 'vol-0a31f2' },
        ]}
      />,
    );
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Accounts', 'Volumes']);
    expect(screen.getByRole('button', { name: 'Show 2 more levels' })).toBeTruthy();
    expect(screen.getByText('vol-0a31f2').getAttribute('aria-current')).toBe('page');
  });
});

describe('SideNav', () => {
  it('names each group, marks the current page and reports navigation', () => {
    const onNavigate = vi.fn();
    render(
      <SideNav
        label="Main"
        current="/resources"
        onNavigate={onNavigate}
        sections={[
          { items: [{ label: 'Overview', href: '/' }] },
          {
            heading: 'Inventory',
            items: [
              { label: 'Resources', href: '/resources' },
              { label: 'Owners', href: '/owners' },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Inventory' }).querySelectorAll('a')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Resources' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Owners' }).hasAttribute('aria-current')).toBe(false);
    fireEvent.click(screen.getByRole('link', { name: 'Owners' }));
    expect(onNavigate).toHaveBeenCalledWith('/owners');
  });
});

describe('Sheet placement', () => {
  it('is a side panel by default and can be centred', () => {
    const { container, rerender } = render(<Sheet open onClose={() => {}} title="Details" />);
    expect(container.querySelector('dialog')!.className).not.toContain('lgd-sheet--center');
    rerender(<Sheet open onClose={() => {}} title="Details" placement="center" />);
    expect(container.querySelector('dialog')!.className).toContain('lgd-sheet--center');
  });

  it('centres a ConfirmSheet', () => {
    const { container } = render(
      <ConfirmSheet open title="Delete?" confirmLabel="Delete" onConfirm={() => {}} onCancel={() => {}} />,
    );
    expect(container.querySelector('dialog')!.className).toContain('lgd-sheet--center');
  });
});

describe('Hero', () => {
  it('is the page title with its eyebrow, lede and actions', () => {
    render(
      <Hero
        eyebrow="Terra One"
        title="Every resource gets an owner"
        lede="Find who owns each resource."
        actions={<LinkButton href="/start" kind="primary">Start a scan</LinkButton>}
      />,
    );
    const title = screen.getByRole('heading', { level: 1, name: 'Every resource gets an owner' });
    expect(title.className).toContain('lgd-hero__title');
    expect(screen.getByText('Terra One')).toBeTruthy();
    expect(screen.getByText('Find who owns each resource.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Start a scan' }).closest('.lgd-actions')).toBeTruthy();
  });

  it('leaves out the parts it is not given', () => {
    const { container } = render(<Hero title="Owners" />);
    expect(container.querySelectorAll('p')).toHaveLength(0);
    expect(container.querySelector('.lgd-hero__actions')).toBeNull();
  });
});

describe('DitherBackdrop', () => {
  it('is a hidden canvas that falls back quietly without WebGL', () => {
    const { container } = render(<DitherBackdrop />);
    const canvas = container.querySelector('canvas')!;
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect(canvas.className).toContain('lgd-dither-backdrop');
    expect(canvas.hasAttribute('data-fallback')).toBe(true);
  });

  it('sits behind a Hero, hidden from screen readers', () => {
    const { container } = render(<Hero title="Owners" backdrop={<DitherBackdrop />} />);
    const header = container.querySelector('header')!;
    expect(header.className).toContain('lgd-hero--backdrop');
    const layer = header.firstElementChild!;
    expect(layer.getAttribute('aria-hidden')).toBe('true');
    expect(layer.querySelector('canvas')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Owners' })).toBeTruthy();
  });
});

describe('PathBackdrop', () => {
  it('draws hidden, unfocusable lines for each pattern, twice as many when they cross', () => {
    const { container, rerender } = render(<PathBackdrop />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    const flow = container.querySelectorAll('.lgd-path-backdrop__line').length;
    expect(flow).toBeGreaterThan(0);
    rerender(<PathBackdrop pattern="crossing" />);
    expect(container.querySelectorAll('.lgd-path-backdrop__line').length).toBe(flow * 2);
    for (const pattern of ['waves', 'orbits'] as const) {
      rerender(<PathBackdrop pattern={pattern} center={[0.3, 0.5]} />);
      expect(container.querySelectorAll('.lgd-path-backdrop__line').length).toBeGreaterThan(0);
    }
  });
});

describe('GlowBackdrop', () => {
  it('is hidden from screen readers', () => {
    const { container } = render(<GlowBackdrop />);
    expect(container.firstElementChild!.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('DitherBackdrop patterns', () => {
  it('defaults to the spiral and takes any of the five patterns', () => {
    const { container, rerender } = render(<DitherBackdrop />);
    expect(container.querySelector('canvas')!.dataset.pattern).toBe('spiral');
    for (const pattern of ['rings', 'waves', 'clouds', 'rain'] as const) {
      rerender(<DitherBackdrop pattern={pattern} />);
      expect(container.querySelector('canvas')!.dataset.pattern).toBe(pattern);
    }
  });
});

describe('Button loading', () => {
  it('shows a spinner, announces loading and ignores clicks', () => {
    const onClick = vi.fn();
    render(
      <Button kind="primary" loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save Loading' });
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.querySelector('.lgd-button__spinner svg')).toBeTruthy();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('stays loading until the promise from onClick settles', async () => {
    let finish!: () => void;
    const onClick = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<Button onClick={onClick}>Confirm owner</Button>);
    const button = screen.getByRole('button', { name: 'Confirm owner' });
    fireEvent.click(button);
    expect(button.hasAttribute('data-loading')).toBe(true);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    await act(async () => finish());
    expect(button.hasAttribute('data-loading')).toBe(false);
    expect(screen.getByRole('button', { name: 'Confirm owner' })).toBe(button);
  });

  it('does not wait for an onClick that returns nothing', () => {
    render(<Button onClick={() => {}}>Archive</Button>);
    const button = screen.getByRole('button', { name: 'Archive' });
    fireEvent.click(button);
    expect(button.hasAttribute('data-loading')).toBe(false);
  });
});

describe('Divider kind', () => {
  it('is a plain line by default and a slashed strip when asked, in both orientations', () => {
    const { container, rerender } = render(<Divider />);
    expect(container.querySelector('hr')!.className).not.toContain('lgd-divider--slashed');
    rerender(<Divider kind="slashed" />);
    expect(container.querySelector('hr')!.className).toContain('lgd-divider--slashed');
    rerender(<Divider kind="slashed" orientation="vertical" />);
    const separator = screen.getByRole('separator');
    expect(separator.className).toContain('lgd-divider--slashed');
    expect(separator.className).toContain('lgd-divider--vertical');
  });
});
