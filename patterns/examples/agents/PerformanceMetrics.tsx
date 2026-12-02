import { useState } from 'react';
import { BarList, Card, LineChart, Metric, Segments } from '@legend-ui/react';

type Period = '7' | '30' | '90';

const PERIODS: ReadonlyArray<{ value: Period; label: string }> = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
];

const TARGET = 95;

// What the agent did in each period. Made up, but each period adds up.
const DATA: Record<
  Period,
  { tasks: number; success: number; asked: number; minutes: number; weeks: string[]; done: number[]; handed: number[]; failures: Array<{ label: string; value: number }> }
> = {
  '7': {
    tasks: 96,
    success: 96,
    asked: 9,
    minutes: 1.1,
    weeks: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    done: [94, 97, 95, 98, 96, 100, 93],
    handed: [10, 8, 9, 7, 9, 12, 10],
    failures: [
      { label: 'A tool timed out', value: 2 },
      { label: 'Owner could not be found', value: 1 },
      { label: 'Stopped at its budget', value: 1 },
    ],
  },
  '30': {
    tasks: 412,
    success: 94,
    asked: 12,
    minutes: 1.2,
    weeks: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    done: [91, 93, 95, 96],
    handed: [15, 13, 11, 9],
    failures: [
      { label: 'A tool timed out', value: 11 },
      { label: 'Owner could not be found', value: 8 },
      { label: 'Stopped at its budget', value: 4 },
      { label: 'Stopped by a person', value: 2 },
    ],
  },
  '90': {
    tasks: 1247,
    success: 92,
    asked: 16,
    minutes: 1.4,
    weeks: ['Jan', 'Feb', 'Mar'],
    done: [89, 92, 94],
    handed: [21, 16, 12],
    failures: [
      { label: 'A tool timed out', value: 41 },
      { label: 'Owner could not be found', value: 33 },
      { label: 'Stopped at its budget', value: 17 },
      { label: 'Stopped by a person', value: 9 },
    ],
  },
};

export function PerformanceMetrics() {
  const [period, setPeriod] = useState<Period>('30');
  const data = DATA[period];
  const gap = data.success - TARGET;

  return (
    <>
      <div>
        <Segments label="Period" options={PERIODS} value={period} onChange={setPeriod} />
      </div>
      <Card>
        <Metric
          label="Finished without a failure"
          value={data.success}
          unit="%"
          tone={gap >= 0 ? 'success' : 'caution'}
          trend={gap >= 0 ? 'up' : 'down'}
          change={gap >= 0 ? `Target of ${TARGET}% reached` : `${Math.abs(gap)} ${Math.abs(gap) === 1 ? 'point' : 'points'} under the ${TARGET}% target`}
          history={data.done}
        />
      </Card>
      <Card>
        <Metric label="Needed a person" value={data.asked} unit="%" change="Approvals and hand-overs. Lower is not always better." trend="flat" history={data.handed} />
      </Card>
      <Card>
        <Metric label="Tasks" value={data.tasks.toLocaleString()} change={`About ${data.minutes} minutes each`} trend="flat" />
      </Card>
      <LineChart
        label="How runs ended"
        unit="%"
        yLabel="Share of runs (%)"
        xLabel="When"
        categories={data.weeks}
        series={[
          { name: 'Finished without a failure', values: data.done },
          { name: 'Needed a person', values: data.handed },
        ]}
      />
      <BarList label="Why runs failed (number of runs)" items={data.failures} />
    </>
  );
}
