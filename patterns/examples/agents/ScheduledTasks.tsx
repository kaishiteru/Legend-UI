import { useState } from 'react';
import { Button, Card, Field, Select, Toggle } from '@legend-ui/react';

interface Task {
  id: string;
  name: string;
  when: string;
  next: string;
  last: string;
  on: boolean;
}

const START: Task[] = [
  { id: 'scan', name: 'Scan for unowned resources', when: 'Every day at 09:00', next: 'Tomorrow at 09:00', last: 'Today at 09:00. Found 3.', on: true },
  { id: 'report', name: 'Send the cost report to team leads', when: 'Every Monday at 08:00', next: 'Monday at 08:00', last: 'Last Monday. Sent to 4 people.', on: true },
  { id: 'archive', name: 'Archive volumes idle for 60 days', when: 'On the 1st of each month at 02:00', next: 'Not scheduled while paused', last: '1 March. Archived 5.', on: false },
];

const REPEATS: Record<string, { when: string; next: string }> = {
  daily: { when: 'Every day', next: 'Tomorrow' },
  weekly: { when: 'Every Monday', next: 'Monday' },
  monthly: { when: 'On the 1st of each month', next: 'The 1st of next month' },
};
const TIMES = ['02:00', '08:00', '09:00', '18:00'];

export function ScheduledTasks() {
  const [tasks, setTasks] = useState(START);
  const [name, setName] = useState('');
  const [repeat, setRepeat] = useState('daily');
  const [time, setTime] = useState('09:00');
  const [ran, setRan] = useState<string | null>(null);

  const change = (id: string, patch: Partial<Task>) => setTasks(tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)));

  function add() {
    const { when, next } = REPEATS[repeat];
    setTasks([...tasks, { id: `new-${tasks.length}`, name: name.trim(), when: `${when} at ${time}`, next: `${next} at ${time}`, last: 'Has not run yet.', on: true }]);
    setName('');
  }

  return (
    <>
      {tasks.map((task) => (
        <Card key={task.id} title={task.name}>
          <p className="lgd-detail">
            {task.when}. {task.on ? `Next run: ${task.next}.` : 'Paused: it will not run.'}
          </p>
          <p className="lgd-detail">Last run: {task.last}</p>
          <Toggle
            label={
              <>
                Run on schedule<span className="lgd-visually-hidden">: {task.name}</span>
              </>
            }
            checked={task.on}
            onChange={(event) =>
              change(task.id, { on: event.target.checked, next: event.target.checked ? task.next.replace('Not scheduled while paused', 'At its next scheduled time') : task.next })
            }
          />
          <div>
            <Button size="sm" onClick={() => setRan(task.name)}>
              Run once now<span className="lgd-visually-hidden">: {task.name}</span>
            </Button>
          </div>
        </Card>
      ))}
      {ran ? <p role="status">Started "{ran}" once. Its schedule is unchanged, and it runs inside the same limits as always.</p> : null}
      <Card title="Schedule something new">
        <Field label="What should the agent do" value={name} onChange={(event) => setName(event.target.value)} hint="One task, in plain words." />
        <Select label="Repeat" value={repeat} onChange={(event) => setRepeat(event.target.value)}>
          <option value="daily">Every day</option>
          <option value="weekly">Every Monday</option>
          <option value="monthly">On the 1st of each month</option>
        </Select>
        <Select label="At" value={time} onChange={(event) => setTime(event.target.value)} hint="In your time zone, Europe/London.">
          {TIMES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </Select>
        <p className="lgd-detail">
          First run: {REPEATS[repeat].next.toLowerCase()} at {time}.
        </p>
        <div>
          <Button disabled={!name.trim()} onClick={add}>
            Schedule it
          </Button>
        </div>
      </Card>
    </>
  );
}
