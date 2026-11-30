// Proof for the 0.1 goal: the ownership flow, built only from Legend UI components and tokens.
// No other component library is imported anywhere in this file.
import { useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmSheet,
  LeadList,
  LeadRow,
  Meter,
  Page,
  PageHead,
  Row,
  RowList,
  Section,
  SelectionBar,
  Sheet,
  StatusTile,
  TileGroup,
  Toast,
} from '@legend-ui/react';

interface Resource {
  id: string;
  name: string;
  kind: string;
  cost: string;
  /** Set only when the resource needs action beyond finding an owner. */
  flag?: string;
  owner: string;
  team: string;
  confidence: 'High' | 'Medium' | 'Low';
  why: string;
  clues: ReadonlyArray<{ source: string; text: string }>;
}

const RESOURCES: ReadonlyArray<Resource> = [
  {
    id: 'vol-0a31f2',
    name: 'vol-0a31f2',
    kind: 'EBS volume in eu-west-1',
    cost: '$412 a month',
    owner: 'Dana Okafor',
    team: 'Payments',
    confidence: 'High',
    why: 'Three separate clues point to the same person.',
    clues: [
      { source: 'CloudTrail', text: 'Created by d.okafor on 3 March' },
      { source: 'Git blame', text: 'Terraform module last edited by Dana Okafor' },
      { source: 'Tags', text: 'cost-centre: payments' },
    ],
  },
  {
    id: 'logs-export',
    name: 'logs-export-2023',
    kind: 'S3 bucket in eu-west-1',
    cost: '$96 a month',
    flag: 'Public',
    owner: 'Lee Tanaka',
    team: 'Data platform',
    confidence: 'Medium',
    why: 'Two clues agree. The creator has left the company.',
    clues: [
      { source: 'Access logs', text: 'Read by the data-platform role every night' },
      { source: 'Tags', text: 'team: data-platform' },
      { source: 'CloudTrail', text: 'Created by an account that was closed in 2024' },
    ],
  },
  {
    id: 'db-replica-7',
    name: 'db-replica-7',
    kind: 'RDS instance in eu-west-1',
    cost: '$1,180 a month',
    owner: 'Priya Raman',
    team: 'Checkout',
    confidence: 'Medium',
    why: 'The source database has an owner. The replica has no tags of its own.',
    clues: [
      { source: 'Replication', text: 'Replica of checkout-primary, owned by Priya Raman' },
      { source: 'Tags', text: 'None' },
    ],
  },
  {
    id: 'fn-resize',
    name: 'fn-resize-thumbs',
    kind: 'Lambda function in eu-west-1',
    cost: '$3 a month',
    owner: 'Platform team',
    team: 'Platform',
    confidence: 'Low',
    why: 'Only one weak clue. No one has changed or called it in 14 months.',
    clues: [{ source: 'Naming', text: 'Matches the fn-* pattern used by the Platform team' }],
  },
];

const OWNED_ELSEWHERE = 38;
const HEALTHY_TILES = ['01', '02', '03', '04', '05', '06', '08', '09'];

interface Notice {
  text: string;
  undo?: () => void;
}

export function OwnershipScreen({ as = 'main', initialOpen = false }: { as?: 'main' | 'div'; initialOpen?: boolean }) {
  const [owners, setOwners] = useState<Record<string, string>>({});
  const [snoozed, setSnoozed] = useState<string[]>([]);
  const [deleted, setDeleted] = useState<string[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(initialOpen ? RESOURCES[0].id : null);
  const [confirming, setConfirming] = useState<'ask' | 'delete' | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const waiting = RESOURCES.filter((r) => !owners[r.id] && !snoozed.includes(r.id) && !deleted.includes(r.id));
  const confirmed = Object.keys(owners).length;
  const total = OWNED_ELSEWHERE + RESOURCES.length - deleted.length;
  const owned = OWNED_ELSEWHERE + confirmed;
  const open = RESOURCES.find((r) => r.id === openId) ?? null;
  const count = picked.length;
  const plural = count === 1 ? 'resource' : 'resources';

  function toggle(id: string) {
    setPicked((now) => (now.includes(id) ? now.filter((item) => item !== id) : [...now, id]));
  }

  function confirmOwner(resource: Resource) {
    setOwners((now) => ({ ...now, [resource.id]: resource.owner }));
    setPicked((now) => now.filter((id) => id !== resource.id));
    setOpenId(null);
    setNotice({
      text: `${resource.owner} now owns ${resource.name}`,
      undo: () => setOwners(({ [resource.id]: _removed, ...rest }) => rest),
    });
  }

  function snooze() {
    const ids = picked;
    setSnoozed((now) => [...now, ...ids]);
    setPicked([]);
    setNotice({
      text: `${ids.length} ${ids.length === 1 ? 'resource' : 'resources'} snoozed for 30 days`,
      undo: () => setSnoozed((now) => now.filter((id) => !ids.includes(id))),
    });
  }

  function ask() {
    setAsked((now) => [...new Set([...now, ...picked])]);
    setNotice({ text: `${count} ${count === 1 ? 'message' : 'messages'} sent` });
    setPicked([]);
    setConfirming(null);
  }

  function remove() {
    setDeleted((now) => [...now, ...picked]);
    setNotice({ text: `${count} ${plural} deleted` });
    setPicked([]);
    setConfirming(null);
  }

  return (
    <Page as={as}>
      <PageHead
        eyebrow="Terra One"
        title="Unowned resources"
        lede={
          waiting.length > 0
            ? `${waiting.length} ${waiting.length === 1 ? 'resource has' : 'resources have'} no owner. Open one to see who it probably belongs to, then confirm.`
            : 'Nothing is waiting for an owner.'
        }
      />

      <Section heading="Coverage">
        <Meter label="Resources with an owner" value={owned} max={total} valueText={`${owned} of ${total}`} />
        <TileGroup label="eu-west-1">
          {HEALTHY_TILES.map((n) => (
            <StatusTile key={n} label={`host-${n}`}>
              {n}
            </StatusTile>
          ))}
          {waiting.map((r) => (
            <StatusTile
              key={r.id}
              label={r.name}
              tone={r.flag ? 'critical' : 'caution'}
              status={r.flag ? `no owner, ${r.flag.toLowerCase()}` : 'no owner'}
              onPress={() => setOpenId(r.id)}
            >
              ?
            </StatusTile>
          ))}
        </TileGroup>
      </Section>

      <Section heading="Needs an owner">
        {waiting.length > 0 ? (
          <Card flush>
            <RowList label="Resources that need an owner">
              {waiting.map((r) => (
                <Row
                  key={r.id}
                  leading={
                    <Checkbox label={`Select ${r.name}`} hideLabel checked={picked.includes(r.id)} onChange={() => toggle(r.id)} />
                  }
                  name={r.name}
                  detail={r.kind}
                  meta={asked.includes(r.id) ? `${r.cost} · Asked ${r.owner} just now` : r.cost}
                  trailing={r.flag ? <Badge tone="critical">{r.flag}</Badge> : undefined}
                  onPress={() => setOpenId(r.id)}
                />
              ))}
            </RowList>
          </Card>
        ) : (
          <Card>
            {confirmed === RESOURCES.length ? (
              <div>
                <Badge tone="success">Goal reached</Badge>
              </div>
            ) : null}
            <p className="lgd-strong">
              {confirmed === RESOURCES.length ? `All ${total} resources have an owner` : 'Nothing left to review'}
            </p>
          </Card>
        )}

        <SelectionBar
          count={count}
          onClear={() => setPicked([])}
          otherActions={
            <>
              <Button onClick={snooze}>Snooze for 30 days</Button>
              <Button kind="destructive" onClick={() => setConfirming('delete')}>
                Delete {plural}
              </Button>
            </>
          }
        >
          <Button kind="primary" onClick={() => setConfirming('ask')}>
            Ask suggested owners
          </Button>
        </SelectionBar>
      </Section>

      <Sheet
        open={open !== null}
        onClose={() => setOpenId(null)}
        title={open?.name ?? ''}
        footer={
          open ? (
            <>
              <Button kind="primary" onClick={() => confirmOwner(open)}>
                Confirm {open.owner} as owner
              </Button>
              <Button onClick={() => setOpenId(null)}>Not now</Button>
            </>
          ) : null
        }
      >
        {open ? (
          <>
            <Section heading="Resource" level={3}>
              <Card flush>
                <LeadList>
                  <LeadRow lead="Type">{open.kind}</LeadRow>
                  <LeadRow lead="Cost">{open.cost}</LeadRow>
                  {open.flag ? (
                    <LeadRow lead="Needs action">
                      <Badge tone="critical">{open.flag}</Badge>
                    </LeadRow>
                  ) : null}
                </LeadList>
              </Card>
            </Section>
            <Section heading="Suggested owner" level={3} ai>
              <Card flush>
                <RowList label="Suggested owner">
                  <Row leading={<Avatar name={open.owner} />} name={open.owner} detail={open.team} />
                </RowList>
                <LeadList>
                  <LeadRow lead="Confidence">
                    {open.confidence}. {open.why}
                  </LeadRow>
                  {open.clues.map((clue) => (
                    <LeadRow key={clue.source} lead={clue.source}>
                      {clue.text}
                    </LeadRow>
                  ))}
                </LeadList>
              </Card>
            </Section>
          </>
        ) : null}
      </Sheet>

      <ConfirmSheet
        open={confirming === 'ask'}
        kind="primary"
        title={`Send ${count} ${count === 1 ? 'message' : 'messages'}?`}
        confirmLabel={`Send ${count} ${count === 1 ? 'message' : 'messages'}`}
        onConfirm={ask}
        onCancel={() => setConfirming(null)}
      >
        Each suggested owner gets one message asking if the resource is theirs. A sent message can't be taken back.
      </ConfirmSheet>

      <ConfirmSheet
        open={confirming === 'delete'}
        title={`Delete ${count} ${plural}?`}
        confirmLabel={`Delete ${count} ${plural}`}
        onConfirm={remove}
        onCancel={() => setConfirming(null)}
      >
        The {plural} and any snapshots are removed for good. This can't be undone.
      </ConfirmSheet>

      <Toast open={notice !== null} onDismiss={() => setNotice(null)} onUndo={notice?.undo}>
        {notice?.text}
      </Toast>
    </Page>
  );
}
