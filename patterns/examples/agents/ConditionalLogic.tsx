import { useState } from 'react';
import { Card, Flow, Select, Slider, type FlowNode } from '@legend-ui/react';

const RESOURCES = [
  { id: 'fn-resize-thumbs', cost: 3 },
  { id: 'logs-export-2023', cost: 96 },
  { id: 'vol-0a31f2', cost: 412 },
  { id: 'db-replica-7', cost: 1180 },
];

export function ConditionalLogic() {
  const [line, setLine] = useState(100);
  const [trying, setTrying] = useState('vol-0a31f2');
  const resource = RESOURCES.find((item) => item.id === trying)!;
  const expensive = resource.cost > line;
  // The path this resource would take is marked on the flow, box by box.
  const here = (on: boolean) => (on ? 'Goes here' : undefined);

  const nodes: FlowNode[] = [
    { id: 'trigger', kind: 'trigger', label: 'A resource has had no owner for 30 days', mark: here(true) },
    {
      id: 'cost',
      kind: 'condition',
      label: `Does it cost more than $${line.toLocaleString()} a month?`,
      detail: `${resource.id} costs $${resource.cost.toLocaleString()} a month.`,
      mark: here(true),
      branches: [
        {
          label: 'Yes',
          nodes: [
            { id: 'ask', label: 'Ask the suggested owner', tool: 'Slack', mark: here(expensive) },
            { id: 'hold', kind: 'end', label: 'Wait for a person to decide', mark: here(expensive) },
          ],
        },
        {
          label: 'No',
          nodes: [
            { id: 'archive', label: 'Archive it', detail: 'Can be restored for 30 days.', mark: here(!expensive) },
            { id: 'tell', kind: 'end', label: 'Tell the suggested owner it was archived', tool: 'Slack', mark: here(!expensive) },
          ],
        },
      ],
    },
  ];

  return (
    <>
      <Card>
        <Slider
          label="The condition: costs more than"
          format={(value) => `$${value.toLocaleString()} a month`}
          min={0}
          max={1500}
          step={50}
          value={line}
          onChange={setLine}
        />
        <Select label="Try it on" value={trying} onChange={(event) => setTrying(event.target.value)} hint="Nothing runs. This only shows the path it would take.">
          {RESOURCES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id}, ${item.cost.toLocaleString()} a month
            </option>
          ))}
        </Select>
        <p role="status">
          {resource.id} would take the "{expensive ? 'Yes' : 'No'}" path: {expensive ? 'the owner is asked and a person decides' : 'it is archived and the owner is told'}.
        </p>
      </Card>
      <Card>
        <p className="lgd-strong">Workflow: deal with a long-unowned resource</p>
        <Flow label="Deal with a long-unowned resource" nodes={nodes} />
      </Card>
    </>
  );
}
