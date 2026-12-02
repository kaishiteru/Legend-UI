import { useState } from 'react';
import { Card, RunLog, Select, type RunStep } from '@legend-ui/react';

type Level = 'always' | 'ask' | 'never';

interface Capability {
  id: string;
  label: string;
  hint: string;
  /** The widest level a person may grant. Deleting can never be "always". */
  widest: Level;
  start: Level;
}

const CAPABILITIES: Capability[] = [
  { id: 'read', label: 'Read resources and logs', hint: 'Changes nothing.', widest: 'always', start: 'always' },
  { id: 'tag', label: 'Add or change tags', hint: 'Can be undone.', widest: 'always', start: 'ask' },
  { id: 'message', label: 'Send messages to people', hint: 'Can\'t be taken back once sent.', widest: 'ask', start: 'ask' },
  { id: 'delete', label: 'Delete resources', hint: 'Can\'t be undone. A person always does this.', widest: 'never', start: 'never' },
];

const LEVELS: Array<{ value: Level; label: string }> = [
  { value: 'always', label: 'Always allow' },
  { value: 'ask', label: 'Ask each time' },
  { value: 'never', label: 'Never allow' },
];
const ORDER: Level[] = ['always', 'ask', 'never'];

// One task, and the capability each of its steps needs.
const TASK: Array<{ id: string; label: string; needs: string }> = [
  { id: 'find', label: 'Find who created vol-0a31f2', needs: 'read' },
  { id: 'tag', label: 'Tag it "owner asked"', needs: 'tag' },
  { id: 'send', label: 'Send a note to Dana Okafor', needs: 'message' },
  { id: 'delete', label: 'Delete the volume if nobody claims it', needs: 'delete' },
];

const PREVIEW: Record<Level, Pick<RunStep, 'state' | 'stateLabel'>> = {
  always: { state: 'next', stateLabel: 'Runs by itself' },
  ask: { state: 'approval', stateLabel: 'Will ask you' },
  never: { state: 'skipped', stateLabel: 'Blocked' },
};

export function PerActionAutonomy() {
  const [levels, setLevels] = useState<Record<string, Level>>(() => Object.fromEntries(CAPABILITIES.map((item) => [item.id, item.start])));

  return (
    <>
      <Card>
        <p className="lgd-strong">What the agent may do</p>
        {CAPABILITIES.map((capability) => (
          <Select
            key={capability.id}
            label={capability.label}
            value={levels[capability.id]}
            hint={capability.hint}
            disabled={capability.widest === 'never'}
            onChange={(event) => setLevels({ ...levels, [capability.id]: event.target.value as Level })}
          >
            {/* Only the levels this capability may have are offered. */}
            {LEVELS.filter((level) => ORDER.indexOf(level.value) >= ORDER.indexOf(capability.widest)).map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </Select>
        ))}
      </Card>
      <Card>
        <p className="lgd-strong">With these settings, "Claim vol-0a31f2" goes like this</p>
        <RunLog label="Claim vol-0a31f2, previewed" steps={TASK.map((step) => ({ id: step.id, label: step.label, ...PREVIEW[levels[step.needs]] }))} />
      </Card>
    </>
  );
}
