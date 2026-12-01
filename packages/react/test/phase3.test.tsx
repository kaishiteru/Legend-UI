import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  BarChart,
  BarList,
  DonutChart,
  FileCard,
  LineChart,
  Meter,
  Metric,
  Sparkline,
  Table,
  niceTicks,
} from '@legend-ui/react';

describe('niceTicks', () => {
  it('picks round steps that cover the data', () => {
    expect(niceTicks(0, 71)).toEqual([0, 20, 40, 60, 80]);
    expect(niceTicks(0, 1240)).toEqual([0, 500, 1000, 1500]);
    expect(niceTicks(0, 0)).toEqual([0, 0.5, 1]);
    expect(niceTicks(-12, 30)).toEqual([-20, 0, 20, 40]);
  });
});

describe('Table', () => {
  const rows = [
    { id: 'a', name: 'vol-0a31f2', cost: 412 },
    { id: 'b', name: 'db-replica-7', cost: 1180 },
    { id: 'c', name: 'fn-resize-thumbs', cost: 3 },
  ];
  const columns = [
    { key: 'name' as const, label: 'Name', sortable: true },
    { key: 'cost' as const, label: 'Cost', numeric: true, sortable: true },
  ];
  const names = () => within(screen.getByRole('table')).getAllByRole('rowheader').map((cell) => cell.textContent);

  it('is a labelled, focusable scroll region around a captioned table', () => {
    render(<Table label="Unowned resources" columns={columns} rows={rows} />);
    const region = screen.getByRole('region', { name: 'Unowned resources' });
    expect(region.tabIndex).toBe(0);
    expect(screen.getByRole('table', { name: 'Unowned resources' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Cost' }).className).toContain('lgd-table__num');
  });

  it('sorts by a column, and flips direction on a second press', () => {
    render(<Table label="Resources" columns={columns} rows={rows} defaultSort={{ key: 'cost', direction: 'descending' }} />);
    expect(names()).toEqual(['db-replica-7', 'vol-0a31f2', 'fn-resize-thumbs']);
    const cost = screen.getByRole('columnheader', { name: 'Cost' });
    expect(cost.getAttribute('aria-sort')).toBe('descending');
    fireEvent.click(screen.getByRole('button', { name: 'Cost' }));
    expect(cost.getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['fn-resize-thumbs', 'vol-0a31f2', 'db-replica-7']);
    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(names()).toEqual(['db-replica-7', 'fn-resize-thumbs', 'vol-0a31f2']);
    expect(cost.hasAttribute('aria-sort')).toBe(false);
  });

  it('selects rows one by one and all at once', () => {
    const changes: string[][] = [];
    function Example() {
      const [picked, setPicked] = useState<string[]>([]);
      return (
        <Table
          label="Resources"
          columns={columns}
          rows={rows}
          selected={picked}
          onSelectedChange={(ids) => {
            changes.push(ids);
            setPicked(ids);
          }}
        />
      );
    }
    render(<Example />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select vol-0a31f2' }));
    expect(changes.at(-1)).toEqual(['a']);
    const all = screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    fireEvent.click(all);
    expect(changes.at(-1)).toEqual(['a', 'b', 'c']);
    fireEvent.click(all);
    expect(changes.at(-1)).toEqual([]);
  });

  it('says so when there are no rows', () => {
    render(<Table label="Resources" columns={columns} rows={[]} emptyText="Nothing needs an owner." />);
    expect(screen.getByText('Nothing needs an owner.')).toBeTruthy();
  });
});

describe('Metric', () => {
  it('reads label, value, unit and the trend in words', () => {
    const { container } = render(<Metric label="Owned" value={90} unit="%" change="Goal reached" trend="up" tone="success" />);
    expect(container.textContent).toBe('Owned90%Up: Goal reached');
    expect(container.querySelector('.lgd-metric__change--success')).toBeTruthy();
  });

  it('draws its history as a named sparkline', () => {
    render(<Metric label="Unowned resources" value={4} history={[9, 6, 4]} />);
    expect(screen.getByRole('img', { name: 'Unowned resources, recent: 9 to 4' })).toBeTruthy();
  });
});

describe('Sparkline', () => {
  it('is an image named by its first and latest values', () => {
    render(<Sparkline label="CPU" unit="%" data={[40, 52, 71]} />);
    const image = screen.getByRole('img', { name: 'CPU: 40% to 71%' });
    expect(image.querySelector('path')?.getAttribute('d')).toMatch(/^M/);
  });
});

describe('BarList', () => {
  it('lists each label with its value written out', () => {
    render(<BarList label="Cost by team" unit=" $" items={[{ label: 'Checkout', value: 1180 }, { label: 'Payments', value: 412, href: '/payments' }]} />);
    const items = within(screen.getByRole('list', { name: 'Cost by team' })).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['Checkout1,180 $', 'Payments412 $']);
    expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('href')).toBe('/payments');
  });
});

describe('FileCard', () => {
  it('writes out the type, size and meta, and links the name', () => {
    render(<FileCard name="report.pdf" size="1.2 MB" meta="Added today" href="/report.pdf" />);
    expect(screen.getByText('PDF · 1.2 MB · Added today')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'report.pdf' }).getAttribute('href')).toBe('/report.pdf');
  });

  it('keeps an action as its own control', () => {
    const onRemove = vi.fn();
    render(<FileCard name="main.tf" action={<button onClick={onRemove}>Remove</button>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(screen.getByText('TF')).toBeTruthy();
  });
});

describe('LineChart', () => {
  const props = {
    label: 'Load',
    unit: '%',
    xLabel: 'Hour',
    categories: ['09', '10', '11'],
    series: [
      { name: 'cpu', values: [40, 52, 71] },
      { name: 'memory', values: [30, 32, 35] },
    ],
  };

  it('names its series in a legend and keeps every value in a table', () => {
    render(<LineChart {...props} />);
    const legend = screen.getAllByRole('list')[0];
    expect(within(legend).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['cpu', 'memory']);
    const table = screen.getByRole('table', { name: 'Load' });
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Hour', 'cpu', 'memory']);
    expect(within(table).getAllByRole('row').at(-1)?.textContent).toBe('1171%35%');
  });

  it('reads point by point from the keyboard and announces each', () => {
    const { container } = render(<LineChart {...props} />);
    const plot = screen.getByRole('group', { name: 'Load. Use the arrow keys to read each point.' });
    fireEvent.keyDown(plot, { key: 'ArrowLeft' });
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('10: cpu 52%, memory 32%');
    fireEvent.keyDown(plot, { key: 'Home' });
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('09: cpu 40%, memory 30%');
  });

  it('draws at most three series', () => {
    const many = Array.from({ length: 5 }, (_, i) => ({ name: `s${i}`, values: [1, 2, 3] }));
    const { container } = render(<LineChart label="Many" categories={['a', 'b', 'c']} series={many} />);
    expect(container.querySelectorAll('path.lgd-chart__line')).toHaveLength(3);
  });
});

describe('BarChart', () => {
  it('writes a value on every bar and keeps them in a table', () => {
    const { container } = render(
      <BarChart
        label="Cost"
        categories={['Jan', 'Feb']}
        series={[
          { name: 'Checkout', values: [1180, 1240] },
          { name: 'Payments', values: [412, 430] },
        ]}
      />,
    );
    // The plot only: the legend's swatches are small svgs too.
    const plot = container.querySelector('.lgd-chart__plot svg')!;
    const values = [...plot.querySelectorAll('text.lgd-chart__value')].map((text) => text.textContent);
    expect(values).toEqual(['1,180', '412', '1,240', '430']);
    expect(plot.querySelectorAll('rect.lgd-chart__fill--solid')).toHaveLength(2);
    expect(plot.querySelectorAll('rect.lgd-chart__fill--hatch')).toHaveLength(2);
    expect(screen.getByRole('table', { name: 'Cost' })).toBeTruthy();
  });
});

describe('DonutChart', () => {
  it('writes each part with its value and share, and the total in the middle', () => {
    const { container } = render(
      <DonutChart
        label="Owner status"
        totalLabel="Resources"
        slices={[
          { label: 'Confirmed', value: 38 },
          { label: 'Suggested', value: 2 },
        ]}
      />,
    );
    const parts = [...container.querySelectorAll('.lgd-donut-chart__part')].map((part) => part.textContent);
    expect(parts).toEqual(['Confirmed3895%', 'Suggested25%']);
    expect(container.querySelector('.lgd-donut-chart__total')?.textContent).toBe('40Resources');
    expect(container.querySelectorAll('svg path.lgd-chart__fill')).toHaveLength(2);
  });
});

describe('Meter gauge', () => {
  it('keeps the meter role and draws a half-ring', () => {
    const { container } = render(<Meter shape="gauge" label="Disk" value={64} valueText="64%" />);
    expect(screen.getByRole('meter', { name: 'Disk' }).getAttribute('aria-valuetext')).toBe('64%');
    expect(container.querySelector('.lgd-meter__gauge path')).toBeTruthy();
  });
});
