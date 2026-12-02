import { useState } from 'react';
import { BarList, Button, Card, Slider, StatusTile, TileGroup, Toast } from '@legend-ui/react';

interface Volume {
  id: string;
  account: 'production' | 'staging';
  team: 'Payments' | 'Checkout' | 'Platform';
  /** Days since it was last attached to anything. */
  idle: number;
  cost: number;
}

// 24 unattached volumes. The numbers are made up but fixed, so the picture is the same every time.
const TEAMS = ['Payments', 'Checkout', 'Platform'] as const;
const VOLUMES: Volume[] = Array.from({ length: 24 }, (_, index) => ({
  id: String(index + 1).padStart(2, '0'),
  account: index < 16 ? 'production' : 'staging',
  team: TEAMS[(index * 7 + Math.floor(index / 3)) % 3],
  idle: ((index * 37) % 113) + 3,
  cost: 40 + ((index * 53) % 370),
}));

export function BlastRadius() {
  const [days, setDays] = useState(60);
  const [archived, setArchived] = useState(false);
  const [toast, setToast] = useState(false);
  const hit = VOLUMES.filter((volume) => volume.idle >= days);
  const cost = hit.reduce((sum, volume) => sum + volume.cost, 0);
  const accounts = new Set(hit.map((volume) => volume.account)).size;

  return (
    <>
      <Card>
        <p className="lgd-strong">Review before the agent runs: archive idle volumes</p>
        <Slider
          label="Archive volumes unattached for at least"
          unit=" days"
          min={10}
          max={110}
          step={10}
          value={days}
          disabled={archived}
          onChange={setDays}
          hint="Move this to widen or narrow what the agent will touch. The picture below follows it."
        />
        <p role="status">
          {hit.length === 0
            ? `No volume has been unattached for ${days} days. The agent would change nothing.`
            : `This will archive ${hit.length} of ${VOLUMES.length} volumes in ${accounts} ${accounts === 1 ? 'account' : 'accounts'}, worth $${cost.toLocaleString()} a month. The other ${VOLUMES.length - hit.length} are left alone.`}
        </p>
      </Card>
      {(['production', 'staging'] as const).map((account) => (
        <TileGroup key={account} label={account}>
          {VOLUMES.filter((volume) => volume.account === account).map((volume) => {
            const affected = volume.idle >= days;
            return (
              <StatusTile
                key={volume.id}
                label={`vol-${volume.id}, ${volume.team}, unattached ${volume.idle} days`}
                tone={affected ? 'caution' : 'neutral'}
                status={affected ? 'will be archived' : 'left alone'}
              >
                {volume.id}
              </StatusTile>
            );
          })}
        </TileGroup>
      ))}
      {hit.length > 0 ? (
        <BarList
          label="Volumes that will be archived, by team"
          items={TEAMS.map((team) => ({ label: team, value: hit.filter((volume) => volume.team === team).length }))}
        />
      ) : null}
      <div className="lgd-actions">
        <Button
          kind="primary"
          disabled={hit.length === 0 || archived}
          onClick={() => {
            setArchived(true);
            setToast(true);
          }}
        >
          {archived ? 'Archived' : `Archive ${hit.length} ${hit.length === 1 ? 'volume' : 'volumes'}`}
        </Button>
      </div>
      <Toast open={toast} onDismiss={() => setToast(false)} onUndo={() => setArchived(false)}>
        {hit.length} volumes archived
      </Toast>
    </>
  );
}
