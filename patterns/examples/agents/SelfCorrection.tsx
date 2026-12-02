import { Card, LeadList, LeadRow, RunLog, type RunStep } from '@legend-ui/react';
import { Replay, useFrames } from './sim';

type State = RunStep['state'];

// Each row is one moment: the state of the five steps, in order.
const MOMENTS: State[][] = [
  ['now', 'next', 'next', 'next', 'next'],
  ['done', 'now', 'next', 'next', 'next'],
  ['done', 'failed', 'now', 'next', 'next'],
  ['done', 'failed', 'done', 'now', 'next'],
  ['done', 'failed', 'done', 'done', 'approval'],
];

const STEPS: Array<Omit<RunStep, 'state'>> = [
  { id: 'write', label: 'Write the Terraform change that tags vol-0a31f2', output: 'tag-owner.tf, 7 lines' },
  { id: 'check', label: 'Check it', tool: 'terraform validate', input: 'tag-owner.tf', output: 'Error on line 6: a closing brace is missing.' },
  { id: 'fix', label: 'Correct line 6', stateLabel: undefined, output: 'Added the missing brace. Nothing else was touched.' },
  { id: 'recheck', label: 'Check it again', tool: 'terraform validate', input: 'tag-owner.tf', output: 'Valid. 1 resource would change.' },
  { id: 'apply', label: 'Apply the change', stateLabel: 'Waits for you' },
];

export function SelfCorrection({ play = false }: { play?: boolean }) {
  const frames = useFrames(MOMENTS.length, { play, interval: 1200 });
  const states = MOMENTS[frames.frame];
  const corrected = states[2] === 'done';
  const steps: RunStep[] = STEPS.map((step, index) => ({
    ...step,
    state: states[index],
    // The correction is named as one, so a fixed mistake is never passed off as a clean run.
    stateLabel: step.id === 'fix' && states[index] !== 'next' ? (states[index] === 'done' ? 'Corrected itself' : 'Correcting') : states[index] === 'approval' ? step.stateLabel : undefined,
  }));

  return (
    <>
      <Card>
        <p className="lgd-strong">Draft the change that records the owner</p>
        <RunLog label="Draft the change that records the owner" steps={steps} />
      </Card>
      {corrected ? (
        <Card>
          <p className="lgd-strong">What the agent corrected</p>
          <Card flush>
            <LeadList>
              <LeadRow lead="Found by">terraform validate, not by a person</LeadRow>
              <LeadRow lead="Was">Line 6 ended the tags block without its closing brace</LeadRow>
              <LeadRow lead="Now">Line 6 has the brace. The other 6 lines are unchanged.</LeadRow>
              <LeadRow lead="Tries">1 correction used, of the 2 it is allowed before it must stop and ask</LeadRow>
            </LeadList>
          </Card>
        </Card>
      ) : null}
      {states[4] === 'approval' ? <p role="status">The draft is valid after 1 correction. It is not applied: that step waits for you.</p> : null}
      <Replay onReplay={() => frames.go(0)} />
    </>
  );
}
