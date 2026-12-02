import { useState } from 'react';
import { Button, Card, Flow, Select, Toast, type FlowNode } from '@legend-ui/react';

interface Step {
  id: string;
  label: string;
  tool?: string;
  detail?: string;
}

const START: Step[] = [
  { id: 'suggest', label: 'Suggest the most likely owner', tool: 'Analyst agent', detail: 'From CloudTrail, git blame and tags.' },
  { id: 'ask', label: 'Ask them to confirm', tool: 'Slack', detail: 'Waits for your approval before sending.' },
  { id: 'record', label: 'Record the answer on the resource' },
];

// The steps that can be added. Each can be in the flow once.
const MORE: Step[] = [
  { id: 'tag', label: 'Tag the resource "owner asked"', tool: 'Tags' },
  { id: 'wait', label: 'Wait 3 days for an answer' },
  { id: 'lead', label: 'Tell the team lead if nobody answers', tool: 'Slack', detail: 'Waits for your approval before sending.' },
];

export function WorkflowBuilder() {
  const [steps, setSteps] = useState(START);
  const [adding, setAdding] = useState(MORE[0].id);
  const [said, setSaid] = useState('3 steps. Use the buttons on a step to move or remove it.');
  const [removed, setRemoved] = useState<{ step: Step; index: number } | null>(null);
  const [toast, setToast] = useState(false);
  const [saved, setSaved] = useState(false);
  const spare = MORE.filter((step) => !steps.some((item) => item.id === step.id));
  const pick = spare.some((step) => step.id === adding) ? adding : spare[0]?.id;

  function move(index: number, by: number) {
    const next = [...steps];
    const [step] = next.splice(index, 1);
    next.splice(index + by, 0, step);
    setSteps(next);
    setSaved(false);
    setSaid(`Moved "${step.label}" ${by < 0 ? 'up' : 'down'}. It is now step ${index + by + 1} of ${next.length}.`);
  }

  function remove(index: number) {
    setRemoved({ step: steps[index], index });
    setSteps(steps.filter((_, at) => at !== index));
    setSaved(false);
    setSaid(`Removed "${steps[index].label}". ${steps.length - 1} steps left.`);
    setToast(true);
  }

  function add() {
    const step = spare.find((item) => item.id === pick);
    if (!step) return;
    setSteps([...steps, step]);
    setSaved(false);
    setSaid(`Added "${step.label}" as step ${steps.length + 1}.`);
  }

  const nodes: FlowNode[] = [
    { id: 'trigger', kind: 'trigger', label: 'A scan finds a resource with no owner' },
    ...steps.map((step, index) => ({
      ...step,
      action: (
        <>
          <Button size="sm" aria-label={`Move "${step.label}" up`} aria-disabled={index === 0 || undefined} onClick={() => {
              if (index > 0) move(index, -1);
            }}>
            Up
          </Button>
          <Button
            size="sm"
            aria-label={`Move "${step.label}" down`}
            aria-disabled={index === steps.length - 1 || undefined}
            onClick={() => {
              if (index < steps.length - 1) move(index, 1);
            }}
          >
            Down
          </Button>
          <Button size="sm" kind="quiet" aria-label={`Remove "${step.label}"`} onClick={() => remove(index)}>
            Remove
          </Button>
        </>
      ),
    })),
    { id: 'end', kind: 'end', label: 'The resource has an owner, or a person has been told it has none' },
  ];

  return (
    <>
      <Card>
        <p className="lgd-strong">Workflow: claim an unowned resource</p>
        <Flow label="Claim an unowned resource" nodes={nodes} />
        <p role="status">{said}</p>
      </Card>
      {spare.length > 0 ? (
        <Card>
          <Select label="Add a step at the end" value={pick} onChange={(event) => setAdding(event.target.value)}>
            {spare.map((step) => (
              <option key={step.id} value={step.id}>
                {step.label}
              </option>
            ))}
          </Select>
          <div>
            <Button onClick={add}>Add step</Button>
          </div>
        </Card>
      ) : null}
      <div className="lgd-actions">
        <Button kind="primary" disabled={saved || steps.length === 0} onClick={() => setSaved(true)}>
          {saved ? 'Saved' : 'Save workflow'}
        </Button>
      </div>
      {saved ? <p role="status">Saved. It will run after the next scan, inside the limits you have set for the agent.</p> : null}
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={() => {
          if (!removed) return;
          const next = [...steps];
          next.splice(removed.index, 0, removed.step);
          setSteps(next);
          setSaid(`Put "${removed.step.label}" back as step ${removed.index + 1}.`);
        }}
      >
        Step removed
      </Toast>
    </>
  );
}
