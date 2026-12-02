import { useState } from 'react';
import { AiLabel, Button, Card, Radio, RadioGroup, Slider, Steps, TextArea } from '@legend-ui/react';

type Goal = 'owners' | 'cost' | 'cleanup';

const GOALS: Record<Goal, string> = {
  owners: 'Find owners for unowned resources',
  cost: 'Cut what unowned resources cost',
  cleanup: 'Clean up what nobody uses',
};

const STEPS = [
  { label: 'Goal', description: 'What it is for' },
  { label: 'Details', description: 'Depends on the goal' },
  { label: 'Review', description: 'Check, then create' },
];

export function MultiStepForm({ initialStep = 1 }: { initialStep?: number }) {
  // At rest the form is on its second step, where the question depends on the first answer.
  const [step, setStep] = useState(initialStep);
  const [goal, setGoal] = useState<Goal>('cost');
  const [accounts, setAccounts] = useState('production');
  const [saving, setSaving] = useState(200);
  const [days, setDays] = useState(60);
  const [summary, setSummary] = useState('');
  const [created, setCreated] = useState(false);

  // What the assistant would write from the answers. The person can change it before creating.
  const drafted =
    goal === 'owners'
      ? `Find the most likely owner of every unowned resource in ${accounts === 'all' ? 'all accounts' : accounts}, and ask each one to confirm. Never send without approval.`
      : goal === 'cost'
        ? `Look for unowned resources that cost more than $${saving} a month and propose what to do with each. Never change anything without approval.`
        : `List resources nobody has used for ${days} days and propose archiving them. Never archive without approval.`;

  function next() {
    if (step === 1) setSummary(drafted);
    setStep(step + 1);
  }

  if (created) {
    return (
      <>
        <p role="status">Agent created. It is switched off until you start it.</p>
        <div>
          <Button
            size="sm"
            kind="quiet"
            onClick={() => {
              setCreated(false);
              setStep(0);
            }}
          >
            Replay simulation
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <Steps label="Set up an agent" current={step} steps={STEPS} />
      <Card>
        {step === 0 ? (
          <RadioGroup label="What should the agent help with?" value={goal} onChange={(value) => setGoal(value as Goal)}>
            <Radio value="owners" label={GOALS.owners} />
            <Radio value="cost" label={GOALS.cost} />
            <Radio value="cleanup" label={GOALS.cleanup} />
          </RadioGroup>
        ) : null}
        {step === 1 ? (
          <>
            <p>You chose: {GOALS[goal].toLowerCase()}. This step asks only what that goal needs.</p>
            {goal === 'owners' ? (
              <RadioGroup label="Which accounts should it look in?" value={accounts} onChange={setAccounts}>
                <Radio value="production" label="Production only" />
                <Radio value="staging" label="Staging only" />
                <Radio value="all" label="All accounts" />
              </RadioGroup>
            ) : null}
            {goal === 'cost' ? (
              <div data-ai="">
                <Slider label="Look at anything that costs more than" format={(value) => `$${value} a month`} min={50} max={1000} step={50} value={saving} onChange={setSaving} />
                <p>
                  <AiLabel /> Started at $200 because 2 of your 3 unowned resources cost more than that. Move it if that is wrong.
                </p>
              </div>
            ) : null}
            {goal === 'cleanup' ? (
              <Slider label="Count a resource as unused after" unit=" days" min={30} max={180} step={30} value={days} onChange={setDays} />
            ) : null}
          </>
        ) : null}
        {step === 2 ? (
          <div data-ai="">
            <TextArea
              label="What the agent will be told"
              rows={4}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              hint={
                <>
                  <AiLabel /> Written from your answers. Change anything that is not what you meant.
                </>
              }
            />
          </div>
        ) : null}
        <div className="lgd-actions">
          {step < 2 ? (
            <Button kind="primary" onClick={next}>
              Next
            </Button>
          ) : (
            <Button kind="primary" disabled={!summary.trim()} onClick={() => setCreated(true)}>
              Create the agent
            </Button>
          )}
          {step > 0 ? <Button onClick={() => setStep(step - 1)}>Back</Button> : null}
        </div>
      </Card>
    </>
  );
}
